'use client';

import { useState } from 'react';
import { Lock, Download } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
export default function PanelDescargas() {

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);

const handlePasswordSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  try {
    const respuesta = await fetch('api/passwordverify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ password }),
    });

    const data = await respuesta.json();

    if (!respuesta.ok) {
      setError(true);
      setPassword('');
      console.error('Error de API:', data);
      return;
    }

    if (data.valid) {
      setIsAuthenticated(true);
      setError(false);
    } else {
      setError(true);
      setPassword('');
    }
  } catch (error) {
    console.error('Error al validar contraseña:', error);
    setError(true);
    alert('No se pudo validar la contraseña. Intenta de nuevo.');
  }
};

  const handleDownload = async () => {
    try {
      const response = await fetch('/api/respuestas', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

    //   if (!response.ok) {
    //     throw new Error(`Error HTTP ${response.status}`);
    //   }

      const data = await response.json();
const respuestas = data.data;
      if (!Array.isArray(respuestas) || respuestas.length === 0) {
        alert('No hay respuestas disponibles para descargar.');
        return;
      }

      const csvRows = [
        ['Fecha', 'Nombre Completo', 'NIF', 'Pregunta 1', 'Pregunta 2', 'Pregunta 3'],
        ...respuestas.map((r: any) => [
          new Date(r.fechaCreacion || r.fecha || r.fecha_creacion).toLocaleString('es-ES'),
          r.nombreCompleto || r.nombre_completo || '',
          r.nif || '',
          r.pregunta1 || r.pregunta_1 || '',
          r.pregunta2 || r.pregunta_2 || '',
          r.pregunta3 || r.pregunta_3 || '',
        ]),
      ];

      const csv = csvRows
        .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(';'))
        .join('\n');

      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `respuestas-cuestionario-${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
      URL.revokeObjectURL(link.href);
    } catch (error) {
      console.error('Error al descargar respuestas:', error);
      alert('No se pudo descargar las respuestas. Intenta de nuevo.');
    }
  };

  return (
    <div className="size-full flex items-center justify-center bg-[var(--bg-main)] overflow-auto p-6">
      <div className="w-full max-w-2xl">
             <AnimatePresence mode="wait">
        {!isAuthenticated ? (
          <motion.div
            key="login"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
          >
            <div className="bg-[var(--card-bg)] rounded-2xl shadow-[var(--shadow-card)] p-8 md:p-12 border-t-4 border-[var(--text-primary)]">
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.5 }}
                className="text-center mb-8"
              >
                <div className="w-16 h-16 bg-[var(--text-primary)] rounded-full flex items-center justify-center mx-auto mb-4">
                  <Lock className="w-8 h-8 text-white" />
                </div>
                <h1 className="text-3xl md:text-4xl font-black text-[var(--text-primary)] mb-2 tracking-tight">
                  Panel de Descarga
                </h1>
                <p className="text-[var(--text-secondary)]">
                  Ingresa la contraseña para acceder
                </p>
              </motion.div>

              <form onSubmit={handlePasswordSubmit} className="space-y-6">
                <motion.div
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.3, duration: 0.4 }}
                >
                  <label className="block text-sm font-bold text-[var(--text-primary)] mb-2 uppercase tracking-wide">
                    Contraseña
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError(false);
                    }}
                    className={`w-full px-4 py-3 rounded-lg bg-[var(--input-bg)] border-2 ${
                      error
                        ? 'border-red-500 focus:border-red-500'
                        : 'border-[var(--border-color)] focus:border-[var(--accent-orange)]'
                    } focus:outline-none transition-colors text-[var(--text-primary)]`}
                    placeholder="Ingresa la contraseña"
                    required
                  />
                  {error && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-red-500 text-sm mt-2"
                    >
                      Contraseña incorrecta
                    </motion.p>
                  )}
                </motion.div>

                <motion.button
                  type="submit"
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.4, duration: 0.4 }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full bg-[var(--text-primary)] hover:bg-[var(--text-primary)]/90 text-white font-bold py-4 rounded-lg transition-all shadow-lg hover:shadow-xl"
                >
                  Ingresar
                </motion.button>
              </form>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="download"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.5 }}
          >
            <div className="bg-[var(--card-bg)] rounded-2xl shadow-[var(--shadow-card)] p-8 md:p-12 border-t-4 border-green-500">
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.5 }}
                className="text-center mb-8"
              >
                <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Download className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-3xl md:text-4xl font-black text-[var(--text-primary)] mb-2 tracking-tight">
                  Acceso Autorizado
                </h2>
                <p className="text-[var(--text-secondary)]">
                  Descarga las respuestas del cuestionario
                </p>
              </motion.div>

              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.5 }}
                className="space-y-4"
              >
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleDownload}
                  className="w-full bg-[var(--accent-orange)] hover:bg-[var(--accent-orange-dark)] text-white font-bold py-4 rounded-lg transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-3"
                >
                  <Download className="w-5 h-5" />
                  Descargar Respuestas (CSV)
                </motion.button>


              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </div>
  );
}