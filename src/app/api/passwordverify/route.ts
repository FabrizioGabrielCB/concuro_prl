import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import bcrypt from "bcryptjs";

export async function verificarPassword(password: string) {
  if (typeof password !== "string" || password.length === 0) {
    throw new Error("La contraseña no puede estar vacía");
  }

  try {
    const [rows] = await db.execute(
      `SELECT hash FROM auth_password ORDER BY id DESC LIMIT 1`
    );

    if (!Array.isArray(rows) || rows.length === 0) {
      return false;
    }

    const row = rows[0] as any;

    return await bcrypt.compare(password, row.hash);
  } catch (error) {
    console.error("Error en verificarPassword:", error);
    throw new Error("No se pudo verificar la contraseña");
  }
}

export async function POST(req: Request) {
  try {
    const { password } = await req.json();

    if (!password) {
      return NextResponse.json(
        { error: "Password es requerido" },
        { status: 400 }
      );
    }

    const valid = await verificarPassword(password);

    return NextResponse.json({ valid }, { status: 200 });

  } catch (error: any) {
    console.error("Error al verificar contraseña:", error);

    return NextResponse.json(
      { error: error?.message || "No se pudo verificar la contraseña" },
      { status: 500 }
    );
  }
}