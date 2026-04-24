"use client";
import { motion } from "motion/react";

type ErrorModalProps = {
  message: string;
  onClose: () => void;
};

export default function ErrorModal({ message, onClose }: ErrorModalProps) {
  return (
    <motion.div
      key="nif-error-modal"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
    >
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -20, opacity: 0 }}
        transition={{ duration: 0.25 }}
        className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl ring-1 ring-black/10"
      >
        <div className="mb-5 flex items-center gap-3 text-sm font-semibold uppercase tracking-[0.24em] text-[var(--destructive)]">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            className="h-8 w-8 flex-none text-[var(--destructive)]"
            aria-hidden="true"
          >
            <path
              fill="currentColor"
              d="M12 2a10 10 0 100 20 10 10 0 000-20zm0 14.5h-1.5v-1.5h1.5V16.5zm0-3.75h-1.5V7h1.5v5.75z"
            />
          </svg>
          {message}
        </div>
        {/* <p className="mb-6 text-base text-[var(--text-primary)]">
                    {message}
                  </p> */}
        <button
          type="button"
          onClick={onClose}
          className="inline-flex w-full justify-center rounded-lg bg-[var(--accent-orange)] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[var(--accent-orange-dark)]"
        >
          Cerrar
        </button>
      </motion.div>
    </motion.div>
  );
}
