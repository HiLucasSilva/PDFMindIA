import type { ChangeEvent } from "react";

interface UploadCardProps {
  file: File | null;
  error: string | null;
  isProcessing: boolean;
  onFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onSummarize: () => void;
}

function UploadCard({
  file,
  error,
  isProcessing,
  onFileChange,
  onSummarize,
}: UploadCardProps) {
  return (
    <div className="upload-card">
      <div className="upload-icon">↑</div>

      <h2>Envie seu documento</h2>

      <p>
        Selecione um arquivo PDF para começar
        a explorar seu conteúdo.
      </p>

      <label className="upload-button">
        Selecionar PDF

        <input
          type="file"
          accept=".pdf,application/pdf"
          onChange={onFileChange}
          hidden
        />
      </label>

      <span className="file-limit">
        PDF • Até 10 MB
      </span>

      {file && (
        <div className="selected-file">
          📄 {file.name}
        </div>
      )}

      {file && (
        <button
          className="process-button"
          onClick={onSummarize}
          disabled={isProcessing}
        >
          {isProcessing
            ? "Analisando documento..."
            : "Processar documento"}
        </button>
      )}

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}
    </div>
  );
}

export default UploadCard;
