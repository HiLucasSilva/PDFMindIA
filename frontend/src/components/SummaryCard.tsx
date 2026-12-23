import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { SummaryResponse } from "../types/document";

interface SummaryCardProps {
  document: SummaryResponse;
}

function formatDate(date: string) {
  return new Date(date).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function SummaryCard({ document }: SummaryCardProps) {
  return (
    <section className="summary-card">
      <div className="summary-header">
        <div>
          <span className="eyebrow">PDFMINDIA AI</span>
          <h2>Resumo inteligente</h2>
          <p>Documento analisado com sucesso.</p>
        </div>

        <span className="summary-badge">
          {document.provider === "gemini" ? "IA Gemini" : "IA Ollama"}
        </span>
      </div>

      <div className="summary-metadata">
        <span>📄 {document.filename}</span>
        <span>📑 {document.pages_count} página(s)</span>
        <span>🤖 {document.model}</span>
      </div>

      <div className="summary-date">
        Analisado em: {formatDate(document.created_at)}
      </div>

      {document.truncated && (
        <div className="error-message">
          Atenção: parte do conteúdo do documento não foi incluída na análise.
        </div>
      )}

      <div className="summary-content">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            h1: ({ children }) => <h2 className="markdown-h1">{children}</h2>,
            h2: ({ children }) => <h2 className="markdown-h2">{children}</h2>,
            h3: ({ children }) => <h3 className="markdown-h3">{children}</h3>,
            p: ({ children }) => <p className="markdown-paragraph">{children}</p>,
            ul: ({ children }) => <ul className="markdown-list">{children}</ul>,
            ol: ({ children }) => <ol className="markdown-list">{children}</ol>,
            li: ({ children }) => <li>{children}</li>,
            strong: ({ children }) => <strong className="markdown-bold">{children}</strong>,
            hr: () => <hr className="markdown-divider" />,
          }}
        >
          {document.summary}
        </ReactMarkdown>
      </div>
    </section>
  );
}
