"use server";

import { logger } from "@/lib/logger";
import { prisma } from "@/lib/prisma";
import { createToken2 } from "@/lib/token";
import { cookies } from "next/headers";

function maskNif(nif: string) {
  if (!nif) return "unknown";
  return `${nif.slice(0, 2)}***${nif.slice(-1)}`;
}

export async function recreateTokenCompleted(nif: string) {
  const requestId = crypto.randomUUID();

  nif = nif.trim().toUpperCase();
  const maskedNif = maskNif(nif);

  if (!nif) {
    logger.warn({ requestId }, "Intento de recrear token con NIF vacío.");

    return {
      ok: false,
      message: "Token inválido o expirado.",
    };
  }

  try {
    const foundResponse = await prisma.respuestas.findUnique({
      where: { nif },
    });

    if (!foundResponse) {
      logger.warn(
        { requestId, nif: maskedNif },
        "No se encontró respuesta para recrear token completado."
      );

      return {
        ok: false,
        message: "Token inválido o expirado.",
      };
    }

    const data = {
      nif: foundResponse.nif,
      nombreCompleto: foundResponse.nombreCompleto,
      aprobado: foundResponse.aprobado,
      numeroSorteo: foundResponse.numeroSorteo,
    };

    const token = await createToken2(data);

    const cookieStore = await cookies();

    cookieStore.set("contest_completed", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60,
    });

    logger.info(
      {
        requestId,
        nif: maskedNif,
        aprobado: foundResponse.aprobado,
        numeroSorteo: foundResponse.numeroSorteo,
      },
      "Token completado recreado correctamente."
    );

    return {
      ok: true,
      message: null,
      nif: foundResponse.nif,
      nombreCompleto: foundResponse.nombreCompleto,
      aprobado: foundResponse.aprobado,
      numeroSorteo: foundResponse.numeroSorteo ?? null,
    };
  } catch (error) {
    logger.error(
      { err: error, requestId, nif: maskedNif },
      "Error al recrear token completado."
    );

    return {
      ok: false,
      message: "No se pudo recuperar la participación.",
    };
  }
}