"use client";

import { useEffect, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

interface PdfViewerProps {
  onReadComplete: () => void;
}

const MAX_PAGE_WIDTH = 860;
const VIEWER_HORIZONTAL_PADDING = 32;

export default function PdfViewer({ onReadComplete }: PdfViewerProps) {
  const [numPages, setNumPages] = useState<number>(0);
  const [hasReachedBottom, setHasReachedBottom] = useState(false);
  const [pageWidth, setPageWidth] = useState(MAX_PAGE_WIDTH);
  const containerRef = useRef<HTMLDivElement>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);

  const handlePdfError = (error: Error) => {
    console.error("Error cargando el PDF:", error);

    setPdfError(
      [
        `Mensaje: ${error.message}`,
        `Nombre: ${error.name}`,
        `Stack: ${error.stack ?? "Sin stack"}`,
      ].join("\n"),
    );
  };
  useEffect(() => {
    const container = containerRef.current;

    if (!container) return;

    const updatePageWidth = () => {
      const nextWidth = Math.min(
        MAX_PAGE_WIDTH,
        Math.max(280, container.clientWidth - VIEWER_HORIZONTAL_PADDING),
      );

      setPageWidth(nextWidth);
    };

    updatePageWidth();

    const observer = new ResizeObserver(updatePageWidth);
    observer.observe(container);

    return () => observer.disconnect();
  }, []);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const element = e.currentTarget;

    const reachedBottom =
      element.scrollTop + element.clientHeight >= element.scrollHeight - 20;

    if (reachedBottom && !hasReachedBottom) {
      setHasReachedBottom(true);
      onReadComplete();
    }
  };

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      className="h-full overflow-y-auto rounded-2xl bg-white px-3 py-4 sm:px-4"
    >
      <div className="mx-auto flex w-full max-w-fit justify-center">
        <Document
          file="https://etools.boxpromotions.com/videos/download/magento/BASES%20SORTEO.PDF"
          onLoadSuccess={({ numPages }) => {
            setPdfError(null);
            setNumPages(numPages);
          }}
          onLoadError={handlePdfError}
          onSourceError={handlePdfError}
          loading={<p className="text-sm text-gray-500">Cargando PDF...</p>}
          error={
            <pre className="max-w-full whitespace-pre-wrap rounded-xl bg-red-50 p-4 text-sm text-red-700">
              {pdfError ?? "No se pudo cargar el PDF."}
            </pre>
          }
          className="flex flex-col items-center"
        >
          {Array.from({ length: numPages }, (_, index) => (
            <Page
              key={index + 1}
              pageNumber={index + 1}
              width={pageWidth}
              className="mb-4 last:mb-0"
            />
          ))}
        </Document>
      </div>
    </div>
  );
}
