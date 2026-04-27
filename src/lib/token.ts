import { SignJWT, jwtVerify } from "jose";

const secret = new TextEncoder().encode(process.env.TOKEN_SECRET);
const secret2 = new TextEncoder().encode(process.env.TOKEN_SECRET2);

type NifTokenPayload = {
  nif: string;
  nombreCompleto: string;
};

type ContestCompleted = {
  nif: string;
  nombreCompleto: string;
  aprobado: boolean;
  numeroSorteo?: string | null;
};

export async function createToken(payload: NifTokenPayload) {
  if (!process.env.TOKEN_SECRET) {
    throw new Error("TOKEN_SECRET no está configurado.");
  }

  return await new SignJWT({
    nif: payload.nif,
    nombreCompleto: payload.nombreCompleto,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(secret);
}

export async function verifyToken(token: string) {
  if (!process.env.TOKEN_SECRET) {
    throw new Error("TOKEN_SECRET no está configurado.");
  }

  const { payload } = await jwtVerify(token, secret);

  return {
    nif: payload.nif as string,
    nombreCompleto: payload.nombreCompleto as string,
  };
}

export async function createToken2(payload: ContestCompleted) {
  if (!process.env.TOKEN_SECRET2) {
    throw new Error("TOKEN_SECRET2 no está configurado.");
  }

  return await new SignJWT({
    nif: payload.nif,
    nombreCompleto: payload.nombreCompleto,
    aprobado: payload.aprobado,
    numeroSorteo: payload.numeroSorteo ?? null,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(secret2);
}

export async function verifyToken2(token: string) {
  if (!process.env.TOKEN_SECRET2) {
    throw new Error("TOKEN_SECRET2 no está configurado.");
  }

  const { payload } = await jwtVerify(token, secret2);

  return {
    nif: payload.nif as string,
    nombreCompleto: payload.nombreCompleto as string,
    aprobado: payload.aprobado as boolean,
    numeroSorteo: (payload.numeroSorteo as string | null | undefined) ?? null,
  };
}
