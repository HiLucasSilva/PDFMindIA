import type { SummaryResponse } from "../types/document";
import SummaryCard from "./SummaryCard"

interface SummaryModalProps {
  document: SummaryResponse;
  onClose: () => void;
}

export default function SummaryModal({ document, onClose }: SummaryModalProps) {
  return (
    <div className="summary-modal-overlay" onClick={onClose}>
      <div
        className="summary-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="summary-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="summary-modal-header">
          <div>
            <span className="eyebrow">PDFMINDIA AI</span>
            <h2 id="summary-modal-title">Resumo do documento</h2>
          </div>

          <button
            type="button"
            className="summary-modal-close"
            onClick={onClose}
            aria-label="Fechar resumo"
          >
            ×
          </button>
        </div>

        <div className="summary-modal-body">
          <SummaryCard document={document} />
        </div>
      </div>
    </div>
  );
}
