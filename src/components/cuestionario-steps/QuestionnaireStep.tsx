"use client";
import { Dispatch, SetStateAction } from "react";
import { motion } from "motion/react";
import type {
  AnswerOption,
  AnswerValue,
  QuestionnaireData,
} from "@/interfaces";
import { saveResponse } from "@/app/actions/save-response";

interface Props {
  QuestionnaireData: QuestionnaireData;
  updatedata: (field: keyof QuestionnaireData, value: string) => void;
  handleCompleted: (value: boolean, value2: string | null | undefined) => void;
  setError: Dispatch<SetStateAction<string>>;
}

export default function QuestionnaireStep({
  QuestionnaireData,
  updatedata,
  handleCompleted,
  setError,
}: Props) {
  const isAnswerOption = (value: AnswerValue): value is AnswerOption => {
    return value === "a" || value === "b" || value === "c";
  };

  const areAllQuestionsAnswered = () => {
    return Object.values([
      QuestionnaireData.pregunta1,
      QuestionnaireData.pregunta2,
      QuestionnaireData.pregunta3,
    ]).every(isAnswerOption);
  };

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    if (!areAllQuestionsAnswered()) return;
    const { saved, aprobado, message, numeroSorteo } =
      await saveResponse(QuestionnaireData);
    if (!saved) {
      setError(message!);
      return;
    }
    setError("");
    handleCompleted(aprobado!, numeroSorteo);
    console.log("respuestas enviadas");
  };

  return (
    <motion.div
      key="cuestionario"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4 }}
    >
      <div className="bg-(--card-bg) rounded-2xl shadow-(--shadow-card) p-8 md:p-12 border-t-4 border-(--accent-yellow)">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="mb-8"
        >
          <h2 className="text-3xl md:text-4xl font-black text-(--text-primary) mb-2 tracking-tight">
            Cuestionario
          </h2>
          <p className="text-(--text-secondary)">
            Selecciona la respuesta correcta para cada pregunta
          </p>
        </motion.div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <motion.div
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.4 }}
            className="space-y-4"
          >
            <h3 className="font-bold text-lg text-(--text-primary)">
              1. ¿Quién son los responsables de prevención de riesgos laborales
              en tu empresa?
            </h3>
            <div className="space-y-3">
              {[
                { value: "a", label: "El departamento de prevención." },
                { value: "b", label: "Los encargados." },
                {
                  value: "c",
                  label: "Todos somos responsables de la prevención.",
                },
              ].map((option, idx) => (
                <motion.label
                  key={option.value}
                  initial={{ x: -10, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.4 + idx * 0.1, duration: 0.3 }}
                  className={`flex items-start gap-3 p-4 rounded-lg border-2 cursor-pointer transition-all ${
                    QuestionnaireData.pregunta1 === option.value
                      ? "border-(--accent-orange) bg-(--accent-orange)/10"
                      : "border-(--border-color) hover:border-(--accent-orange)/50"
                  }`}
                >
                  <input
                    type="radio"
                    name="pregunta1"
                    value={option.value}
                    checked={QuestionnaireData.pregunta1 === option.value}
                    onChange={(e) => updatedata("pregunta1", e.target.value)}
                    className="mt-1 accent-(--accent-orange)"
                    required
                  />
                  <span className="text-(--text-primary)">{option.label}</span>
                </motion.label>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.4 }}
            className="space-y-4"
          >
            <h3 className="font-bold text-lg text-(--text-primary)">
              2. ¿Cuál es el objetivo principal de las medidas de seguridad y
              salud en nuestra empresa?
            </h3>
            <div className="space-y-3">
              {[
                {
                  value: "a",
                  label: "Cumplir con la ley para evitar multas.",
                },
                {
                  value: "b",
                  label: "Que los procesos de trabajo sean más lentos.",
                },
                {
                  value: "c",
                  label: "Evitar accidentes y daños a la salud.",
                },
              ].map((option, idx) => (
                <motion.label
                  key={option.value}
                  initial={{ x: -10, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.6 + idx * 0.1, duration: 0.3 }}
                  className={`flex items-start gap-3 p-4 rounded-lg border-2 cursor-pointer transition-all ${
                    QuestionnaireData.pregunta2 === option.value
                      ? "border-(--accent-orange) bg-(--accent-orange)/10"
                      : "border-(--border-color) hover:border-(--accent-orange)/50"
                  }`}
                >
                  <input
                    type="radio"
                    name="pregunta2"
                    value={option.value}
                    checked={QuestionnaireData.pregunta2 === option.value}
                    onChange={(e) => updatedata("pregunta2", e.target.value)}
                    className="mt-1 accent-(--accent-orange)"
                    required
                  />
                  <span className="text-(--text-primary)">{option.label}</span>
                </motion.label>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.7, duration: 0.4 }}
            className="space-y-4"
          >
            <h3 className="font-bold text-lg text-(--text-primary)">
              3. ¿Qué debes hacer si detectas una situación de riesgo?
            </h3>
            <div className="space-y-3">
              {[
                { value: "a", label: "Ignorarla si no es grave." },
                {
                  value: "b",
                  label: "Comunicarla de inmediato a tu responsable.",
                },
                { value: "c", label: "Seguir trabajando con cuidado." },
              ].map((option, idx) => (
                <motion.label
                  key={option.value}
                  initial={{ x: -10, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.8 + idx * 0.1, duration: 0.3 }}
                  className={`flex items-start gap-3 p-4 rounded-lg border-2 cursor-pointer transition-all ${
                    QuestionnaireData.pregunta3 === option.value
                      ? "border-(--accent-orange) bg-(--accent-orange)/10"
                      : "border-(--border-color) hover:border-(--accent-orange)/50"
                  }`}
                >
                  <input
                    type="radio"
                    name="pregunta3"
                    value={option.value}
                    checked={QuestionnaireData.pregunta3 === option.value}
                    onChange={(e) => updatedata("pregunta3", e.target.value)}
                    className="mt-1 accent-(--accent-orange)"
                    required
                  />
                  <span className="text-(--text-primary)">{option.label}</span>
                </motion.label>
              ))}
            </div>
          </motion.div>

          <motion.button
            type="submit"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.9, duration: 0.4 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full cursor-pointer bg-(--accent-yellow) hover:bg-(--accent-yellow-dark) text-black font-bold py-4 rounded-lg transition-all shadow-lg hover:shadow-xl"
          >
            Enviar respuestas
          </motion.button>
        </form>
      </div>
    </motion.div>
  );
}
