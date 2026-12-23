
import type { ChangeEvent } from "react";
import type { SummaryResponse } from "../types/document";
import UploadCard from "./UploadCard";
import FeatureCards from "./FeatureCards";
import SummaryCard from "./SummaryCard";

interface OverviewPageProps {
  file: File | null;
  error: string | null;
  isProcessing: boolean;
  summary: SummaryResponse | null;
  onFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onSummarize: () => void;
}

function OverviewPage({
  file,
  error,
  isProcessing,
  summary,
  onFileChange,
  onSummarize,
}: OverviewPageProps) {
  return (
    <>
      <div className="welcome">
        <span className="eyebrow">AI DOCUMENT ASSISTANT</span>

        <h1>
          Transforme PDFs em <span>conhecimento.</span>
        </h1>

        <p>
          Envie seus documentos e utilize inteligência
          artificial para compreender, resumir e explorar
          informações importantes.
        </p>
      </div>

      <UploadCard
        file={file}
        error={error}
        isProcessing={isProcessing}
        onFileChange={onFileChange}
        onSummarize={onSummarize}
      />

      {isProcessing && (
        <div className="processing-message">
          <span className="loader"></span>
          <p>
            A inteligência artificial está analisando
            seu documento...
          </p>
        </div>
      )}

      <FeatureCards />

      {summary && <SummaryCard document={summary} />}
    </>
  );
}

export default OverviewPage;
