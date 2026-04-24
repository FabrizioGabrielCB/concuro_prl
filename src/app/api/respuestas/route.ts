import { NextResponse } from "next/server";
import { db } from "@/lib/db";

const TABLE_NAME = 'respuestas_cuestionario'


export async function GET() {
  try {
    const [rows] = await db.execute(
      `SELECT 
        nif,
        nombre_completo,
        pregunta_1,
        pregunta_2,
        pregunta_3,
        fecha_creacion
      FROM \`${TABLE_NAME}\`
      ORDER BY fecha_creacion DESC`
    );

    return NextResponse.json(
      { data: rows },
      { status: 200 }
    );

  } catch (error) {
    console.error("DB error:", error);

    return NextResponse.json(
      { message: "Error al obtener los datos" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const {
      nombreCompleto,
      nif,
      pregunta1,
      pregunta2,
      pregunta3,
    } = body;

    // 1. comprobar si existe NIF
    const [rows] = await db.execute(
      `SELECT * FROM \`${TABLE_NAME}\` WHERE nif = ?`,
      [nif]
    );
    if ((rows as any[]).length > 0) {
      return NextResponse.json(
        { message: "NIF ya registrado" },
        { status: 409 }
      );
    }

    // 2. insertar datos
    await db.execute(
`
    INSERT INTO \`${TABLE_NAME}\` (
      nif,
      nombre_completo,
      pregunta_1,
      pregunta_2,
      pregunta_3
    ) VALUES (?, ?, ?, ?, ?)
  `,
      [nif, nombreCompleto, pregunta1, pregunta2, pregunta3]
    );

    return NextResponse.json({ message: "OK" }, { status: 200 });
  } catch (error) {
    console.error("DB error:", error);

    return NextResponse.json(
      { message: "Error en servidor" },
      { status: 500 }
    );
  }
}