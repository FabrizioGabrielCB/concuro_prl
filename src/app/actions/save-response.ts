"use server";

import { logger } from "@/lib/logger";
import { prisma } from "@/lib/prisma";
import type { QuestionnaireData } from "@/interfaces";
import { saveResponseSchema } from "@/dtos/save-response.dto";
import { Prisma } from "@/generated/prisma/client";
import { cookies } from "next/headers";
import { checkNifValidation } from "./check-nif-validation";
import { createToken2 } from "@/lib/token";
import { generarNumeroSorteoDisponible } from "@/lib/numeroSorteo";

const CORRECT_ANSWERS = {
  pregunta1: "a",
  pregunta2: "b",
  pregunta3: "c",
} as const;

function maskNif(nif: string) {
  if (!nif) return "unknown";
  return `${nif.slice(0, 2)}***${nif.slice(-1)}`;
}

export async function saveResponse(input: QuestionnaireData) {
  const requestId = crypto.randomUUID();

  const result = saveResponseSchema.safeParse(input);

  if (!result.success) {
    logger.warn(
      { requestId, issues: result.error.issues },
      "Intento de guardar respuestas con datos inválidos."
    );

    return {
      saved: false,
      message: result.error.issues[0]?.message ?? "Datos inválidos.",
    };
  }

  const { data } = result;

  const nif = data.nif.trim().toUpperCase();
  const maskedNif = maskNif(nif);

  const cookieStore = await cookies();
  const nifValidationToken = cookieStore.get("nif_validated")?.value;

  if (!nifValidationToken) {
    logger.warn(
      { requestId, nif: maskedNif },
      "Intento de guardar respuestas sin token de validacion del NIF."
    );

    return {
      saved: false,
      message: "Debes validar tu NIF antes de enviar el cuestionario.",
    };
  }

  try {
    const validatedData = await checkNifValidation();

    if (validatedData.nif?.trim().toUpperCase() !== nif) {
      logger.warn(
        {
          requestId,
          validatedNif: maskNif(validatedData.nif ?? ""),
          submittedNif: maskedNif,
        },
        "El NIF enviado no coincide con el NIF validado."
      );

      return {
        saved: false,
        message: "El NIF enviado no coincide con el NIF validado.",
      };
    }
  } catch (error) {
    logger.warn(
      { err: error, requestId, nif: maskedNif },
      "No se pudo verificar la validez del token de NIF."
    );

    return {
      saved: false,
      message:
        "La validación del NIF ha caducado. Vuelve a introducir tus datos.",
    };
  }

  const aprobado =
    data.pregunta1 === CORRECT_ANSWERS.pregunta1 &&
    data.pregunta2 === CORRECT_ANSWERS.pregunta2 &&
    data.pregunta3 === CORRECT_ANSWERS.pregunta3;

  let respuestaCreada = false;
  let numeroSorteo: string | null = null;

  for (let intento = 0; intento < 20; intento++) {
    try {
      numeroSorteo = aprobado ? await generarNumeroSorteoDisponible() : null;

      await prisma.respuestas.create({
        data: {
          ...data,
          nif,
          aprobado,
          numeroSorteo,
        },
      });

      respuestaCreada = true;

      logger.info(
        {
          requestId,
          nif: maskedNif,
          aprobado,
          numeroSorteo,
          intento: intento + 1,
        },
        "Respuestas guardadas correctamente."
      );

      break;
    } catch (error) {
      logger.error(
        {
          err: error,
          requestId,
          nif: maskedNif,
          aprobado,
          numeroSorteo,
          intento: intento + 1,
        },
        "Error al guardar las respuestas."
      );

      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        const target = error.meta?.target;

        if (Array.isArray(target) && target.includes("nif")) {
          logger.warn(
            { requestId, nif: maskedNif },
            "Intento de guardar respuestas para un NIF ya registrado."
          );

          return {
            saved: false,
            message: "El NIF introducido ya ha participado en el concurso.",
          };
        }

        if (Array.isArray(target) && target.includes("numeroSorteo")) {
          logger.warn(
            {
              requestId,
              nif: maskedNif,
              numeroSorteo,
              intento: intento + 1,
            },
            "Colisión al asignar número de sorteo. Se reintenta."
          );

          continue;
        }
      }

      return {
        saved: false,
        message: "No se pudieron guardar las respuestas.",
      };
    }
  }

  if (!respuestaCreada) {
    logger.error(
      { requestId, nif: maskedNif, aprobado },
      "No se pudo crear la respuesta tras agotar los reintentos."
    );

    return {
      saved: false,
      message: "No se pudo asignar un número de sorteo. Inténtalo de nuevo.",
    };
  }

  const contestCompletedToken = await createToken2({
    nif,
    nombreCompleto: data.nombreCompleto,
    aprobado,
  });

  cookieStore.set("contest_completed", contestCompletedToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 48,
  });

  logger.info(
    { requestId, nif: maskedNif, aprobado, numeroSorteo },
    "Token de cuestionario completado generado correctamente."
  );

  return {
    saved: true,
    aprobado,
    numeroSorteo,
  };
}