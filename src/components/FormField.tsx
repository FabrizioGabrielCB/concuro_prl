'use client';
import { motion, type MotionProps } from "motion/react";

type FormFieldProps = MotionProps & {
  label: string;
  value: string;
  pattern?:string;
  onChange: (value: string) => void;
};

export default function FormField({
  label,
  value,
  pattern,
  onChange,
  initial,
  animate,
  transition,
}: FormFieldProps) {
  return (
    <motion.div
      initial={initial}
      animate={animate}
      transition={transition}
    >
      <label className="block text-sm font-bold text-[var(--text-primary)] mb-2 uppercase tracking-wide">
        {label}
      </label>
      {pattern ? (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          pattern={pattern}
          title="Introduce un DNI o NIE válido, por ejemplo 12345678Z o X1234567L"
          className="w-full px-4 py-3 rounded-lg bg-[var(--input-bg)] border-2 border-[var(--border-color)] focus:border-[var(--accent-orange)] focus:outline-none transition-colors text-[var(--text-primary)]"
          required
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full px-4 py-3 rounded-lg bg-[var(--input-bg)] border-2 border-[var(--border-color)] focus:border-[var(--accent-orange)] focus:outline-none transition-colors text-[var(--text-primary)]"
          required
        />
      )}
    </motion.div>
  );
}
