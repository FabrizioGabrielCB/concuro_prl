"use client";

import React, { useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import { motion } from "motion/react";
import FormField from "../FormField";
import type { QuestionnaireData, Step } from "@/interfaces";
import { validateNifAction } from "@/app/actions/validate-nif";
import { PdfModal } from "../PdfModal";

interface Props {
  QuestionnaireData: QuestionnaireData;
  updatedata: (field: keyof QuestionnaireData, value: string) => void;
  setStep: Dispatch<SetStateAction<Step>>;
  setError: Dispatch<SetStateAction<string>>;
}

export default function DataStep({
  QuestionnaireData,
  updatedata,
  setStep,
  setError,
}: Props) {
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [openPdf, setOpenPdf] = useState(false);
  const [checkedPdf, setCheckedPdf] = useState(false);

  const hasEmptyFields = (fields: string[]) => {
    const vacio = fields.every((v) => v == "");
    return vacio;
  };

  const closeModalPdf = () => {
    setOpenPdf(false);
    setCheckedPdf(true);
  };

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    if (!acceptedPrivacy) return;

    if (!checkedPdf) return;

    if (
      hasEmptyFields([QuestionnaireData.nombreCompleto, QuestionnaireData.nif])
    ) {
      return;
    }
    const response = await validateNifAction({
      nombreCompleto: QuestionnaireData.nombreCompleto,
      nif: QuestionnaireData.nif,
      checkedPdf,
      acceptedPrivacy,
    });
    if (!response.validatedNif) {
      setError(response.message!);
      setAcceptedPrivacy(false);
      setOpenPdf(false);
      setCheckedPdf(false);
      return;
    }
    setError("");
    setStep("cuestionario");
    console.log("enviado");
  };

  return (
    <motion.div
      key="datos"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4 }}
    >
      <div className="bg-(--card-bg) rounded-2xl shadow-(--shadow-card) p-8 md:p-12 border-t-4 border-(--accent-orange)">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="mb-8"
        >
          <div className="inline-block bg-(--accent-orange) text-white px-4 py-1 rounded-full text-sm mb-4 font-medium">
            28 de abril
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-(--text-primary) mb-3 tracking-tight">
            Concurso de Cultura Preventiva
          </h1>
          <p className="text-lg text-(--text-secondary) mb-4">
            Tienes hasta el día 30 de abril para participar
          </p>
        </motion.div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <FormField
            label="Nombre Completo"
            value={QuestionnaireData.nombreCompleto}
            onChange={(value) => updatedata("nombreCompleto", value)}
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.4 }}
          />
          <FormField
            label="NIF"
            value={QuestionnaireData.nif}
            // pattern="(?:\d{8}|[XYZ]\d{7})[A-Z]"
            onChange={(value) => updatedata("nif", value)}
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.4 }}
          />
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.4 }}
            className="bg-(--input-bg) rounded-lg p-6 border border-(--border-color)"
          >
            <h3 className="font-bold text-sm text-(--text-primary) mb-3 uppercase tracking-wide">
              Cláusula Informativa Formulario de Sorteo
            </h3>
            <div className="text-sm text-(--text-secondary) space-y-2">
              <p>
                <strong className="text-(--text-primary)">Responsable:</strong>{" "}
                MKTO CATAL IMPORTACIONES, S.L.
              </p>
              <p>
                <strong className="text-(--text-primary)">Finalidad:</strong>{" "}
                Asegurar la correcta gestión del sorteo en el que solicita
                participar.
              </p>
              <p>
                <strong className="text-(--text-primary)">Legitimación:</strong>{" "}
                Consentimiento de la persona interesada.
              </p>
              <p>
                <strong className="text-(--text-primary)">
                  Destinatarios:
                </strong>{" "}
                No se cederán datos salvo obligación legal.
              </p>
              <p>
                <strong className="text-(--text-primary)">Derechos:</strong>{" "}
                Tiene derecho a acceder, rectificar y suprimir los datos, así
                como otros derechos, como se explica en la información
                adicional.
              </p>
              <p>
                <strong className="text-(--text-primary)">
                  Información adicional:
                </strong>{" "}
                Puede consultar la información adicional en la Política de
                Privacidad de la entidad.
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.55, duration: 0.4 }}
            className="text-sm text-(--text-secondary) space-y-3"
          >
            <p>
              Antes de participar en el sorteo, puedes consultar la información
              legal aplicable en el siguiente enlace:
            </p>
            <ul className="list-disc list-inside space-y-1 ml-2">
              <li
                onClick={() => setOpenPdf(true)}
                className="text-(--accent-orange) hover:underline cursor-pointer"
              >
                Bases legales del sorteo
              </li>
            </ul>
            <p className="font-medium text-(--text-primary)">
              Para continuar, es necesario confirmar la lectura y aceptación de
              la Política de Privacidad.
            </p>
          </motion.div>

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.4 }}
          >
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                disabled={!checkedPdf}
                checked={acceptedPrivacy}
                onChange={(e) => setAcceptedPrivacy(e.target.checked)}
                className="mt-1 w-4 h-4 accent-(--accent-orange) cursor-pointer"
                style={{ marginTop: 1 }}
                required
              />
              <span className="text-sm text-(--text-primary)">
                He leído y acepto la Política de Privacidad
              </span>
            </label>
          </motion.div>

          <motion.button
            type="submit"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.4 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full cursor-pointer  bg-(--accent-orange) hover:bg-(--accent-orange-dark) text-white font-bold py-4 rounded-lg transition-all shadow-lg hover:shadow-xl"
          >
            Continuar al cuestionario →
          </motion.button>
        </form>
      </div>
      <PdfModal isOpen={openPdf} onClose={closeModalPdf} />
    </motion.div>
  );
}
