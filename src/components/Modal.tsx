import { motion, AnimatePresence } from "motion/react";
import { X, Info } from "lucide-react";
import { ReactNode } from "react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  message: string;
  icon?: ReactNode;
  showCloseButton?: boolean;
}

export function Modal({
  isOpen,
  onClose,
  title,
  message,
  icon,
  showCloseButton = true,
}: ModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-start justify-center p-4"
          >
            {/* Modal */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ duration: 0.3, type: "spring", damping: 25 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-(--card-bg) rounded-2xl shadow-(--shadow-card) p-8 max-w-md w-full relative border-t-4 border-destructive"
            >
              {/* Close Button */}
              {showCloseButton && (
                <button
                  onClick={onClose}
                  className="cursor-pointer absolute top-4 right-4 text-(--text-secondary) hover:text-(--text-primary) transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              )}

              {/* Icon */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{
                  delay: 0.2,
                  type: "spring",
                  stiffness: 200,
                  damping: 15,
                }}
                className="w-16 h-16 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center mx-auto mb-6"
              >
                {icon || (
                  <Info className="w-8 h-8 text-destructive-foreground" />
                )}
              </motion.div>

              {/* Title */}
              {title && (
                <motion.h2
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3, duration: 0.4 }}
                  className="text-2xl font-black text-(--text-primary) mb-3 text-center"
                >
                  {title}
                </motion.h2>
              )}

              {/* Message */}
              <motion.p
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4, duration: 0.4 }}
                className="text-(--text-secondary) text-center mb-6"
              >
                {message}
              </motion.p>

            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
