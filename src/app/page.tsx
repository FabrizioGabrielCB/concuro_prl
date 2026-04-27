"use client";

import { useEffect, useState } from "react";
import { AnimatePresence } from "motion/react";
import type { QuestionnaireData, Step } from "../interfaces";
import DataStep from "@/components/cuestionario-steps/DataStep";
import QuestionnaireStep from "@/components/cuestionario-steps/QuestionnaireStep";
import {
  checkNifValidation,
  checkValidation2,
} from "./actions/check-nif-validation";
import CompletedStep from "@/components/cuestionario-steps/ComlpetedStep";
import { recreateTokenCompleted } from "./actions/recreate-completed";
import { XCircle } from "lucide-react";
import { Modal } from "@/components/Modal";

const initialQuestionnaireData: QuestionnaireData = {
  nombreCompleto: "",
  nif: "",
  pregunta1: "",
  pregunta2: "",
  pregunta3: "",
};

const STORAGE_KEY = "cuestionario";

const getInitialQuestionnaireData = (): QuestionnaireData => {
  if (typeof window === "undefined" || !localStorage.getItem(STORAGE_KEY)) {
    return initialQuestionnaireData;
  }

  const saved = localStorage.getItem(STORAGE_KEY)!;

  try {
    return JSON.parse(saved) as QuestionnaireData;
  } catch {
    return initialQuestionnaireData;
  }
};

export default function Home() {
  const [QuestionnaireData, setQuestionnaireData] = useState<QuestionnaireData>(
    getInitialQuestionnaireData,
  );
  const [step, setStep] = useState<Step>("datos");
  const [approved, setApproved] = useState<boolean | null>(null);
  const [numeroSorteo, setNumeroSorteo] = useState<string | null>(null);
  const [error, setError] = useState<string>("");
  // const [hasCheckedCompleted, setHasCheckedCompleted] = useState(false);

  const resetStates = () => {
    localStorage.removeItem("cuestionario");
    setQuestionnaireData(getInitialQuestionnaireData);
    setStep("datos");
    setApproved(null);
    setNumeroSorteo(null);
    console.log("borrado");
  };

  const handleError = () => {
    setError("");
    resetStates();
    console.log("error");
  };

  useEffect(() => {
    const checkInitialState = async () => {
      const completedResponse = await checkValidation2();

      if (completedResponse.ok) {
        setQuestionnaireData((prev) => ({
          ...prev,
          nombreCompleto:
            completedResponse.nombreCompleto ?? prev.nombreCompleto,
          nif: completedResponse.nif ?? prev.nif,
        }));

        setApproved(Boolean(completedResponse.aprobado));
        setNumeroSorteo(completedResponse.numeroSorteo ?? null);
        setStep("completado");
        // setHasCheckedCompleted(true);
        return;
      }

      const nifResponse = await checkNifValidation();

      if (nifResponse.ok && nifResponse.nif) {
        const recreatedResponse = await recreateTokenCompleted(nifResponse.nif);

        if (recreatedResponse.ok) {
          setQuestionnaireData((prev) => ({
            ...prev,
            nombreCompleto:
              recreatedResponse.nombreCompleto ?? prev.nombreCompleto,
            nif: recreatedResponse.nif ?? prev.nif,
          }));

          setApproved(Boolean(recreatedResponse.aprobado));
          setStep("completado");
          // setHasCheckedCompleted(true);
          return;
        }
      }

      const initialData = getInitialQuestionnaireData();

      const hasInfo =
        initialData.nombreCompleto.trim() !== "" &&
        initialData.nif.trim() !== "";

      const hasSomeAnswer =
        initialData.pregunta1 !== "" ||
        initialData.pregunta2 !== "" ||
        initialData.pregunta3 !== "";

      if (nifResponse.ok && (hasInfo || hasSomeAnswer)) {
        setStep("cuestionario");
      } else {
        setStep("datos");
      }

      // setHasCheckedCompleted(true);
    };

    checkInitialState();
  }, []);

  const updatedata = (field: keyof QuestionnaireData, value: string) => {
    setQuestionnaireData((prev) => {
      const updated = { ...prev, [field]: value };

      return updated;
    });
  };

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(QuestionnaireData));
  }, [QuestionnaireData]);

  const handleCompleted = (
    aprobado: boolean,
    numeroSorteo: string | null | undefined,
  ) => {
    localStorage.removeItem(STORAGE_KEY);
    setQuestionnaireData(initialQuestionnaireData);
    setApproved(aprobado);
    setNumeroSorteo(numeroSorteo ?? null);
    setStep("completado");
  };

  return (
    <>
      <AnimatePresence mode="wait">
        {step === "datos" && (
          <DataStep
            QuestionnaireData={QuestionnaireData}
            updatedata={updatedata}
            setStep={setStep}
            setError={setError}
          />
        )}
        {step === "cuestionario" && (
          <QuestionnaireStep
            QuestionnaireData={QuestionnaireData}
            updatedata={updatedata}
            handleCompleted={handleCompleted}
            setError={setError}
          />
        )}
        {step === "completado" && (
          <CompletedStep
            QuestionnaireData={QuestionnaireData}
            approved={approved}
            numeroSorteo={numeroSorteo}
            setError={setError}
          />
        )}
      </AnimatePresence>

      <Modal
        isOpen={Boolean(error)}
        message={error}
        onClose={handleError}
        icon={<XCircle className="w-8 h-8" />}
      />
    </>
  );
}
