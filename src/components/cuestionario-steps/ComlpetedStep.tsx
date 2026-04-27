import { motion } from "motion/react";
import type { QuestionnaireData } from "@/interfaces";
import { CheckCircle, XCircle } from "lucide-react";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
import { obtenerNumeroSorteo } from "@/app/actions/obtenerNumeroSorteo";

interface Props {
  QuestionnaireData: QuestionnaireData;
  approved: boolean | null;
  numeroSorteo: string | null;
  setError: Dispatch<SetStateAction<string>>;
}

export default function CompletedStep({ approved, setError }: Props) {
  const [numeroSorteo, setNumeroSorteo] = useState<string | null>(null);

  useEffect(() => {
    const getNumeroSorteo = async () => {
      if (!approved) return;
      const response = await obtenerNumeroSorteo();
      if (!response.ok) {
        setError(response.message!);
      }
      setNumeroSorteo(response.numeroSorteo ?? null);
      return;
    };
    getNumeroSorteo();
  }, []);

  return approved ? (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="bg-(--card-bg) rounded-2xl shadow-(--shadow-card) p-8 md:p-12 border-t-4 border-green-500 text-center relative overflow-hidden">
        {/* Success Icon */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{
            delay: 0.2,
            type: "spring",
            stiffness: 200,
            damping: 15,
          }}
          className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6"
        >
          <CheckCircle className="w-14 h-14 text-white" />
        </motion.div>

        {/* Title */}
        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="text-4xl md:text-5xl font-black text-(--text-primary) mb-4 tracking-tight"
        >
          ¡Felicitaciones!
        </motion.h1>

        {/* Message */}
        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="text-lg text-(--text-secondary) mb-8"
        >
          Has respondido correctamente el cuestionario de Cultura Preventiva.
        </motion.p>

        {/* Divider */}
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 0.6, duration: 0.5 }}
          className="h-px bg-(--border-color) mb-8"
        />

        {/* Sorteo Info */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.5 }}
          className="p-8 mb-6"
        >
          <p className="text-sm font-bold text-(--text-primary) mb-3 uppercase tracking-wide">
            Tu número para participar en el sorteo es:
          </p>
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.9, type: "spring", stiffness: 150 }}
            className="bg-white rounded-lg p-6"
          >
            <p className="text-5xl md:text-6xl font-black tracking-wider">
              {numeroSorteo}
            </p>
          </motion.div>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.1, duration: 0.5 }}
            className="text-sm text-(--text-secondary) mt-4"
          >
            Guarda este número. Te contactaremos si resultas ganador.
          </motion.p>
        </motion.div>
      </div>
    </motion.div>
  ) : (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="bg-(--card-bg) rounded-2xl shadow-(--shadow-card) p-8 md:p-12 border-t-4 border-red-500 text-center">
        {/* Error Icon */}
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{
            delay: 0.2,
            type: "spring",
            stiffness: 200,
            damping: 15,
          }}
          className="w-24 h-24 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-6"
        >
          <XCircle className="w-14 h-14 text-white" />
        </motion.div>

        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="text-4xl md:text-5xl font-black text-(--text-primary) mb-4 tracking-tight"
        >
          ¡Ups! Respuesta incorrecta
        </motion.h1>

        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="text-lg text-(--text-secondary) mb-8"
        >
          Lamentablemente, no has respondido correctamente todas las preguntas
          del cuestionario.
        </motion.p>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9, duration: 0.5 }}
          className="text-sm text-(--text-secondary) mt-8"
        >
          Recuerda: la seguridad es responsabilidad de todos.
        </motion.p>
      </div>
    </motion.div>
  );
}
