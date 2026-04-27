"use server";

import { cookies } from "next/headers";
import { verifyToken, verifyToken2 } from "@/lib/token";
import { logger } from "@/lib/logger";

function maskNif(nif: string) {
  if (!nif) return "unknown";
  return `${nif.slice(0, 2)}***${nif.slice(-1)}`;
}

export async function checkNifValidation() {
  const requestId = crypto.randomUUID();

  const cookieStore = await cookies();
  const token = cookieStore.get("nif_validated")?.value;

  if (!token) {
    logger.warn({ requestId }, "No hay token de validacion de NIF.");

    return {
      ok: false,
      message: "No hay token de validación",
    };
  }

  try {
    const payload = await verifyToken(token);
    const maskedNif = maskNif(payload.nif);

    logger.info(
      { requestId, nif: maskedNif },
      "Token de validacion de NIF verificado correctamente."
    );

    return {
      ok: true,
      nif: payload.nif,
      nombreCompleto: payload.nombreCompleto,
    };
  } catch (error) {
    logger.warn(
      { requestId, err: error },
      "Token de validacion de NIF inválido o expirado."
    );

    return {
      ok: false,
      message: "Token inválido o expirado.",
    };
  }
}

export async function checkValidation2() {
  const requestId = crypto.randomUUID();

  const cookieStore = await cookies();
  const token = cookieStore.get("contest_completed")?.value;

  if (!token) {
    logger.warn({ requestId }, "No hay token de cuestionario completado.");

    return {
      ok: false,
      message: "No hay token de validación",
    };
  }

  try {
    const payload = await verifyToken2(token);
    const maskedNif = maskNif(payload.nif);

    logger.info(
      {
        requestId,
        nif: maskedNif,
        aprobado: payload.aprobado,
        numeroSorteo: payload.numeroSorteo,
      },
      "Token de cuestionario completado verificado correctamente."
    );

    return {
      ok: true,
      nif: payload.nif,
      nombreCompleto: payload.nombreCompleto,
      aprobado: payload.aprobado,
      numeroSorteo: payload.numeroSorteo,
    };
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
}