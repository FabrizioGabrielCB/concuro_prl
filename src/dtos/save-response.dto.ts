import { z } from "zod";

export const answerOptionSchema = z.enum(["a", "b", "c"]);

export const saveResponseSchema = z.object({
  nombreCompleto: z.string().trim().min(1, "El nombre completo es obligatorio."),
  nif: z.string().trim().min(1, "El NIF es obligatorio."),
  pregunta1: answerOptionSchema,
  pregunta2: answerOptionSchema,
  pregunta3: answerOptionSchema,
});

export type SaveResponseDto = z.infer<typeof saveResponseSchema>;