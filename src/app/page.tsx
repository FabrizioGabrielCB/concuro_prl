"use client";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import type { DatosCuestionario } from "../interfaces";
import FormField from "./components/FormField";
import ErrorModal from "./components/ErrorModal";

type Step = "datos" | "cuestionario" | "completado";

export default function Home() {
  const [step, setStep] = useState<Step>("datos");

  const [DatosCuestionario, setDatosCuestionario] = useState<DatosCuestionario>(
    () => {
      if (typeof window === "undefined") {
        return {
          nombreCompleto: "",
          nif: "",
          pregunta1: "",
          pregunta2: "",
          pregunta3: "",
        };
      }

      const saved = localStorage.getItem("cuestionario");
      const parsed = saved ? JSON.parse(saved) : null;

      if (
        parsed &&
        (parsed.pregunta1 || parsed.pregunta2 || parsed.pregunta3)
      ) {
        setStep("cuestionario");
      }

      return saved
        ? JSON.parse(saved)
        : {
            nombreCompleto: "",
            nif: "",
            pregunta1: "",
            pregunta2: "",
            pregunta3: "",
          };
    },
  );
  const [Error, setError] = useState("");

 const handleDatosSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  if (DatosCuestionario.nombreCompleto && DatosCuestionario.nif) {
    let nifRepetido = false;

    try {
      const res = await fetch("/api/validarnif", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ nif: DatosCuestionario.nif }),
      });

      // if (!res.ok) {
      //   throw new Error("Error en API");
      // }

      const data = await res.json();

      if (data.exists) {
        nifRepetido = true;
      }

    } catch (error) {
      console.error("Error al validar NIF:", error);
      setError("Error al validar el NIF. Intenta de nuevo.");
      return;
    }

    if (nifRepetido) {
      setError("El NIF introducido ya ha participado en el concurso.");

      const resetData = {
        ...DatosCuestionario,
        nif: "",
        pregunta1: "",
        pregunta2: "",
        pregunta3: "",
      };

      setDatosCuestionario(resetData);
      localStorage.setItem("cuestionario", JSON.stringify(resetData));
      setStep("datos");
      return;
    }

    setError("");
    setStep("cuestionario");
  }
};

  const handleCuestionarioSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      DatosCuestionario.pregunta1 &&
      DatosCuestionario.pregunta2 &&
      DatosCuestionario.pregunta3
    ) {
      try {
        const res = await fetch("/api/respuestas", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(DatosCuestionario),
        });

        if (res.status === 409) {
          setError("Este NIF ya ha participado en el concurso.");
          return;
        }

        if (!res.status || res.status !== 200) {
          setError("No se pudo enviar el cuestionario. Intenta de nuevo.");
          return;
        }
        setStep("completado");
        localStorage.setItem("completed", "true");
        setTimeout(() => {
          handleCuestionarioError();
        }, 10000);
      } catch (error) {
        console.error("Error al enviar respuestas:", error);
        setError("No se pudo enviar el cuestionario. Intenta de nuevo.");
      }
    }
  };

  const handleCuestionarioError = () => {
    localStorage.removeItem("cuestionario");
    setError("");
    setDatosCuestionario({
      nombreCompleto: "",
      nif: "",
      pregunta1: "",
      pregunta2: "",
      pregunta3: "",
    });
    setStep("datos");
  };

  useEffect(() => {
    const completed = localStorage.getItem("completed");

    if (completed === "true") {
      handleCuestionarioError(); // o la función que quieras

      localStorage.removeItem("completed");
    }
  }, []);

  const updateDatosCuestionario = (
    field: keyof DatosCuestionario,
    value: string,
  ) => {
    if (field === "nif" && Error) {
      setError("");
    }

    setDatosCuestionario((prev) => {
      const updated = { ...prev, [field]: value };

      localStorage.setItem("cuestionario", JSON.stringify(updated));

      return updated;
    });
  };

  return (
    <AnimatePresence mode="wait">
      {step === "datos" && (
        <motion.div
          key="datos"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.4 }}
        >
          <div className="bg-[var(--card-bg)] rounded-2xl shadow-[var(--shadow-card)] p-8 md:p-12 border-t-4 border-[var(--accent-orange)]">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="mb-8"
            >
              <div className="inline-block bg-[var(--accent-orange)] text-white px-4 py-1 rounded-full text-sm mb-4 font-medium">
                28 de abril
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-[var(--text-primary)] mb-3 tracking-tight">
                Concurso de Cultura Preventiva
              </h1>
              <p className="text-lg text-[var(--text-secondary)] mb-4">
                Tienes hasta el día 30 de abril para participar
              </p>
            </motion.div>

            <form onSubmit={handleDatosSubmit} className="space-y-6">
              <FormField
                label="Nombre Completo"
                value={DatosCuestionario.nombreCompleto}
                onChange={(value) =>
                  updateDatosCuestionario("nombreCompleto", value)
                }
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.4 }}
              />
              <FormField
                label="NIF"
                value={DatosCuestionario.nif}
                pattern="(?:\d{8}|[XYZ]\d{7})[A-Z]"
                onChange={(value) => updateDatosCuestionario("nif", value)}
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.4, duration: 0.4 }}
              />
              <motion.button
                type="submit"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5, duration: 0.4 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full bg-[var(--accent-orange)] hover:bg-[var(--accent-orange-dark)] text-white font-bold py-4 rounded-lg transition-all shadow-lg hover:shadow-xl"
              >
                Continuar al cuestionario →
              </motion.button>
            </form>
          </div>
          <AnimatePresence>
            {Error ? (
              <ErrorModal message={Error} onClose={() => setError("")} />
            ) : null}
          </AnimatePresence>
        </motion.div>
      )}
      {step === "cuestionario" && (
        <motion.div
          key="cuestionario"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.4 }}
        >
          <div className="bg-[var(--card-bg)] rounded-2xl shadow-[var(--shadow-card)] p-8 md:p-12 border-t-4 border-[var(--accent-yellow)]">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="mb-8"
            >
              <h2 className="text-3xl md:text-4xl font-black text-[var(--text-primary)] mb-2 tracking-tight">
                Cuestionario
              </h2>
              <p className="text-[var(--text-secondary)]">
                Selecciona la respuesta correcta para cada pregunta
              </p>
            </motion.div>

            <form onSubmit={handleCuestionarioSubmit} className="space-y-8">
              <motion.div
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.4 }}
                className="space-y-4"
              >
                <h3 className="font-bold text-lg text-[var(--text-primary)]">
                  1. ¿Quién son los responsables de prevención de riesgos
                  laborales en tu empresa?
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
                        DatosCuestionario.pregunta1 === option.value
                          ? "border-[var(--accent-orange)] bg-[var(--accent-orange)]/10"
                          : "border-[var(--border-color)] hover:border-[var(--accent-orange)]/50"
                      }`}
                    >
                      <input
                        type="radio"
                        name="pregunta1"
                        value={option.value}
                        checked={DatosCuestionario.pregunta1 === option.value}
                        onChange={(e) =>
                          updateDatosCuestionario("pregunta1", e.target.value)
                        }
                        className="mt-1 accent-[var(--accent-orange)]"
                        required
                      />
                      <span className="text-[var(--text-primary)]">
                        {option.label}
                      </span>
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
                <h3 className="font-bold text-lg text-[var(--text-primary)]">
                  2. ¿Cuál es el objetivo principal de las medidas de seguridad
                  y salud en nuestra empresa?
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
                        DatosCuestionario.pregunta2 === option.value
                          ? "border-[var(--accent-orange)] bg-[var(--accent-orange)]/10"
                          : "border-[var(--border-color)] hover:border-[var(--accent-orange)]/50"
                      }`}
                    >
                      <input
                        type="radio"
                        name="pregunta2"
                        value={option.value}
                        checked={DatosCuestionario.pregunta2 === option.value}
                        onChange={(e) =>
                          updateDatosCuestionario("pregunta2", e.target.value)
                        }
                        className="mt-1 accent-[var(--accent-orange)]"
                        required
                      />
                      <span className="text-[var(--text-primary)]">
                        {option.label}
                      </span>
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
                <h3 className="font-bold text-lg text-[var(--text-primary)]">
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
                        DatosCuestionario.pregunta3 === option.value
                          ? "border-[var(--accent-orange)] bg-[var(--accent-orange)]/10"
                          : "border-[var(--border-color)] hover:border-[var(--accent-orange)]/50"
                      }`}
                    >
                      <input
                        type="radio"
                        name="pregunta3"
                        value={option.value}
                        checked={DatosCuestionario.pregunta3 === option.value}
                        onChange={(e) =>
                          updateDatosCuestionario("pregunta3", e.target.value)
                        }
                        className="mt-1 accent-[var(--accent-orange)]"
                        required
                      />
                      <span className="text-[var(--text-primary)]">
                        {option.label}
                      </span>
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
                className="w-full bg-[var(--accent-yellow)] hover:bg-[var(--accent-yellow-dark)] text-black font-bold py-4 rounded-lg transition-all shadow-lg hover:shadow-xl"
              >
                Enviar respuestas
              </motion.button>
            </form>
          </div>
          <AnimatePresence>
            {Error ? (
              <ErrorModal
                message={Error}
                onClose={() => handleCuestionarioError()}
              />
            ) : null}
          </AnimatePresence>
        </motion.div>
      )}
      {step === "completado" && (
        <motion.div
          key="completado"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.5 }}
        >
          <div className="bg-[var(--card-bg)] rounded-2xl shadow-[var(--shadow-card)] p-8 md:p-12 border-t-4 border-green-500 text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{
                delay: 0.2,
                type: "spring",
                stiffness: 200,
                damping: 15,
              }}
              className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6"
            >
              <svg
                className="w-10 h-10 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={3}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </motion.div>
            <motion.h2
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="text-3xl md:text-4xl font-black text-[var(--text-primary)] mb-4"
            >
              ¡Cuestionario completado!
            </motion.h2>
            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.5 }}
              className="text-lg text-[var(--text-secondary)] mb-8"
            >
              Gracias por participar en el concurso de Cultura Preventiva,{" "}
              <span className="capitalize">
                {DatosCuestionario.nombreCompleto}
              </span>
              .
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
