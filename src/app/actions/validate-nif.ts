"use server";

import { logger } from "@/lib/logger";
import { prisma } from "@/lib/prisma";
import { createToken } from "@/lib/token";
import { cookies, headers } from "next/headers";

type ValidateNifInput = {
  nombreCompleto: string;
  nif: string;
  checkedPdf: boolean;
  acceptedPrivacy: boolean;
};

function maskNif(nif: string) {
  if (!nif) return "unknown";
  return `${nif.slice(0, 2)}***${nif.slice(-1)}`;
}

export async function validateNifAction(data: ValidateNifInput) {
  const requestId = crypto.randomUUID();

  if (!data.checkedPdf || !data.acceptedPrivacy) {
    logger.warn(
      { requestId },
      "Intento de validacion sin aceptar las bases legales.",
    );

    return {
      validatedNif: false,
      message: "Debes aceptar las bases legales.",
    };
  }

  const nombreCompleto = data.nombreCompleto.trim();
  const nif = data.nif.trim().toUpperCase();
  const maskedNif = maskNif(nif);

  logger.info({ requestId, nif: maskedNif }, "Inicio de validacion de NIF.");

  if (!nombreCompleto || !nif) {
    logger.warn(
      { requestId, nif: maskedNif },
      "Intento de validacion con datos obligatorios incompletos.",
    );

    return {
      validatedNif: false,
      message: "El nombre completo y el NIF son obligatorios.",
    };
  }

  try {
    const authorizedParticipant = await prisma.personasAutorizadas.findFirst({
      where: { nif },
    });

    if (!authorizedParticipant) {
      logger.warn(
        { requestId, nif: maskedNif },
        "NIF no autorizado para participar en el concurso.",
      );

      return {
        validatedNif: false,
        message:
          "El NIF introducido no está autorizado para participar en el concurso.",
      };
    }

    const existingParticipant = await prisma.respuestas.findUnique({
      where: { nif },
    });

    if (existingParticipant) {
      logger.warn(
        { requestId, nif: maskedNif },
        "NIF ya registrado previamente en el concurso.",
      );

      return {
        validatedNif: false,
        message: "El NIF introducido ya ha participado en el concurso.",
      };
    }

    const token = await createToken(data);

    const headersList = await headers();
    const userAgent = headersList.get("user-agent");
    const forwardedFor = headersList.get("x-forwarded-for");
    const realIp = headersList.get("x-real-ip");
    const ip = forwardedFor?.split(",")[0] ?? realIp ?? null;

    await prisma.consentimientoDatos.create({
      data: {
        nif,
        userAgent,
        ip,
      },
    });

    const cookieStore = await cookies();

    cookieStore.set("nif_validated", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60,
    });

    logger.info({ requestId, nif: maskedNif }, "NIF validado correctamente.");

    return {
      validatedNif: true,
      message: null,
    };
  } catch (error) {
    logger.error(
      { err: error, requestId, nif: maskedNif },
      "Error durante la validacion del NIF.",
    );

    return {
      validatedNif: false,
      message: "No se pudo validar el NIF. Intentalo de nuevo.",
    };
  }
}
