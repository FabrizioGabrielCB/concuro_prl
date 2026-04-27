"use server";

import { logger } from "@/lib/logger";
import { prisma } from "@/lib/prisma";
import { verifyToken2 } from "@/lib/token";
import { cookies } from "next/headers";

function maskNif(nif: string) {
  if (!nif) return "unknown";
  return `${nif.slice(0, 2)}***${nif.slice(-1)}`;
}

export async function obtenerNumeroSorteo() {
  const requestId = crypto.randomUUID();

  const cookieStore = await cookies();
  const completedToken = cookieStore.get("contest_completed")?.value;

  if (!completedToken) {
    logger.warn({ requestId }, "Consulta de número de sorteo sin token.");

    return { ok: false, message: "Falta token." };
  }

  let nif: string;
  let aprobado: boolean;

  try {
    ({ nif, aprobado } = await verifyToken2(completedToken));
  } catch (error) {
    logger.warn(
      { requestId, err: error },
      "Token de cuestionario completado inválido o expirado."
    );

    return {
      ok: false,
      message: "Token inválido o expirado.",
    };
  }

  const maskedNif = maskNif(nif);

  if (!aprobado) {
    logger.info(
      { requestId, nif: maskedNif },
      "Consulta de número de sorteo para participación no aprobada."
    );

    return {
      ok: false,
      message: "No recibiste un número de sorteo.",
    };
  }

  try {
    const foundResponse = await prisma.respuestas.findUnique({
      where: { nif },
      select: {
        numeroSorteo: true,
      },
    });

    if (!foundResponse) {
      logger.warn(
        { requestId, nif: maskedNif },
        "No se encontró la participación asociada al token."
      );

      return {
        ok: false,
        message: "No se encontró la participación asociada al token.",
      };
    }

    logger.info(
      { requestId, nif: maskedNif, numeroSorteo: foundResponse.numeroSorteo },
      "Número de sorteo consultado correctamente."
    );

    return {
      ok: true,
      numeroSorteo: foundResponse.numeroSorteo ?? null,
    };
  } catch (error) {
    logger.error(
      { err: error, requestId, nif: maskedNif },
      "Error al obtener el número de sorteo."
    );

    return {
      ok: false,
      message: "No se pudo consultar el número de sorteo.",
    };
  }
}