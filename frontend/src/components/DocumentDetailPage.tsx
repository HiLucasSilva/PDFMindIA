
import type { FormEvent } from "react";

import PDFViewer from "./PDFViewer";
import ChatPanel from "./ChatPanel";
import SummaryModal from "./SummaryModal";

import type { SummaryResponse } from "../types/document";
import type { ChatMessage } from "../types/chat";

interface DocumentDetailPageProps {
  document: SummaryResponse;
  chatMessages: ChatMessage[];
  chatInput: string;
  isSendingChat: boolean;
  chatError: string | null;
  isSummaryModalOpen: boolean;

  onBackToHistory: () => void;
  onOpenSummary: () => void;
  onCloseSummary: () => void;
  onChatInputChange: (value: string) => void;
  onSendChat: (event: FormEvent<HTMLFormElement>) => void;
}

function DocumentDetailPage({
  document,
  chatMessages,
  chatInput,
  isSendingChat,
  chatError,
  isSummaryModalOpen,
  onBackToHistory,
  onOpenSummary,
  onCloseSummary,
  onChatInputChange,
  onSendChat,
}: DocumentDetailPageProps) {
  return (
    <div className="document-detail document-detail-workspace">
      <div className="detail-heading detail-heading-compact">
        <button
          className="back-history-button"
          onClick={onBackToHistory}
        >
          ← Voltar ao histórico
        </button>

        <div className="detail-title-row detail-title-row-compact">
          <div className="detail-document-heading">
            <span className="eyebrow">
              PDFMINDIA WORKSPACE
            </span>

            <h1>Converse com seu documento</h1>

            <p
              className="detail-document-name"
              title={document.filename}
            >
              {document.filename}
              <span> · </span>
              {document.pages_count} página(s)
            </p>
          </div>

          <div className="detail-header-actions">
            <button
              type="button"
              className="view-summary-button"
              onClick={onOpenSummary}
            >
              ✦ Ver resumo da IA
            </button>

            <span className="detail-ai-provider">
              <span className="chat-status-dot"></span>
              {document.provider === "gemini"
                ? "Google Gemini"
                : "Ollama"}
            </span>
          </div>
        </div>
      </div>

      <div className="analysis-workspace analysis-workspace-focused">
        <div className="workspace-document">
          <PDFViewer
            key={document.id}
            documentId={document.id}
            filename={document.filename}
          />
        </div>

        <ChatPanel
          messages={chatMessages}
          input={chatInput}
          isSending={isSendingChat}
          error={chatError}
          onInputChange={onChatInputChange}
          onSubmit={onSendChat}
        />
      </div>

      {isSummaryModalOpen && (
        <SummaryModal
          document={document}
          onClose={onCloseSummary}
        />
      )}
    </div>
  );
}

export default DocumentDetailPage;
