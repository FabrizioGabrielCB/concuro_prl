import { NextResponse } from "next/server";
import { db } from "@/lib/db";

const TABLE_NAME = "respuestas_cuestionario";

export async function POST(req: Request) {
  try {
    const { nif } = await req.json();

    if (!nif) {
      return NextResponse.json(
        { message: "NIF requerido" },
        { status: 400 }
      );
    }

    const [rows] = await db.execute(
      `SELECT 1 FROM \`${TABLE_NAME}\` WHERE nif = ? LIMIT 1`,
      [nif]
    );

    const exists = (rows as any[]).length > 0;

    return NextResponse.json(
      { exists },
      { status: 200 }
    );

  } catch (error) {
    console.error("DB error:", error);

    return NextResponse.json(
      { message: "Error en servidor" },
      { status: 500 }
    );
  }
}