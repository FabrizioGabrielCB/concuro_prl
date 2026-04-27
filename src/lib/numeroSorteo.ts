import { prisma } from "./prisma";

function generarTodosLosNumeros() {
  return Array.from({ length: 1000 }, (_, i) => String(i).padStart(3, "0"));
}

export async function generarNumeroSorteoDisponible() {
  const respuestas = await prisma.respuestas.findMany({
    where: {
      numeroSorteo: {
        not: null,
      },
      aprobado: true,
    },
    select: {
      numeroSorteo: true,
    },
  });

  const usados = new Set(respuestas.map((r) => r.numeroSorteo));

  const disponibles = generarTodosLosNumeros().filter(
    (numero) => !usados.has(numero),
  );

  if (disponibles.length === 0) {
    throw new Error("No quedan números disponibles para el sorteo.");
  }

  const index = Math.floor(Math.random() * disponibles.length);

  return disponibles[index];
}
