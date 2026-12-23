
import { useState } from "react";
import { Document as PDFDocument, Page, pdfjs } from "react-pdf";

import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

interface PDFViewerProps {
  documentId: number;
  filename: string;
}

export default function PDFViewer({
  documentId,
  filename,
}: PDFViewerProps) {
  const [numPages, setNumPages] = useState<number>(0);
  const [scale, setScale] = useState<number>(1);
  const [error, setError] = useState<string | null>(null);

  const pdfUrl = `http://localhost:8000/api/documents/${documentId}/file`;

  function onDocumentLoadSuccess({
    numPages,
  }: {
    numPages: number;
  }) {
    setNumPages(numPages);
    setError(null);
  }

  function zoomIn() {
    setScale((current) => Math.min(current + 0.2, 2));
  }

  function zoomOut() {
    setScale((current) => Math.max(current - 0.2, 0.6));
  }

  return (
    <section className="pdf-viewer">
      <header className="pdf-viewer-header">
        <div className="pdf-viewer-title">
          <h2>Documento original</h2>
          <span>{filename}</span>
        </div>

        <div className="pdf-zoom-controls">
          <button onClick={zoomOut} disabled={scale <= 0.6}>
            −
          </button>

          <span>{Math.round(scale * 100)}%</span>

          <button onClick={zoomIn} disabled={scale >= 2}>
            +
          </button>
        </div>
      </header>

      <div className="pdf-viewer-content">
        {error ? (
          <div className="pdf-viewer-error">{error}</div>
        ) : (
          <PDFDocument
            file={pdfUrl}
            onLoadSuccess={onDocumentLoadSuccess}
            onLoadError={() =>
              setError("Não foi possível carregar o documento PDF.")
            }
            loading={<p>Carregando documento...</p>}
            error={<p>Erro ao carregar o PDF.</p>}
          >
            {Array.from(new Array(numPages), (_, index) => (
              <div
                className="pdf-page-container"
                key={`page_${index + 1}`}
              >
                <Page
                  pageNumber={index + 1}
                  scale={scale}
                  renderTextLayer
                  renderAnnotationLayer
                />
              </div>
            ))}
          </PDFDocument>
        )}
      </div>

      {numPages > 0 && (
        <footer className="pdf-viewer-footer">
          <span>
            {numPages} {numPages === 1 ? "página" : "páginas"} no documento
          </span>
        </footer>
      )}
    </section>
  );
}
