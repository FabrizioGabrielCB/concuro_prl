export type Step = "datos" | "cuestionario" | "completado";
export type AnswerOption = "a" | "b" | "c";
export type AnswerValue = AnswerOption | "";
export interface InfoStep {
  nombreCompleto: string;
  nif: string;
}

export interface QuestionnaireAnswers {
  pregunta1: AnswerValue;
  pregunta2: AnswerValue;
  pregunta3: AnswerValue;
}

export interface QuestionnaireData extends InfoStep, QuestionnaireAnswers {}
