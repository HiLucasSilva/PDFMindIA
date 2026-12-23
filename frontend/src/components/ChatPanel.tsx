import type { FormEvent } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { ChatMessage } from "../types/chat";

interface ChatPanelProps {
  messages: ChatMessage[];
  input: string;
  isSending: boolean;
  error: string | null;
  onInputChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export default function ChatPanel({
  messages,
  input,
  isSending,
  error,
  onInputChange,
  onSubmit,
}: ChatPanelProps) {
  return (
    <aside className="workspace-assistant workspace-assistant-focused">
      <div className="assistant-panel-header assistant-panel-header-compact">
        <div className="assistant-icon">✦</div>
        <div>
          <span className="eyebrow">PDFMINDIA AI</span>
          <h2>Assistente do documento</h2>
          <p>Faça perguntas e explore o conteúdo do PDF.</p>
        </div>
        <span className="chat-status">
          <span className="chat-status-dot"></span>
          RAG ativo
        </span>
      </div>

      <section className="assistant-chat assistant-chat-focused">
        <div className="chat-messages" aria-live="polite">
          {messages.length === 0 && (
            <div className="chat-welcome">
              <div className="chat-placeholder-icon">✧</div>
              <strong>O que deseja descobrir?</strong>
              <p>
                Pergunte sobre conceitos, informações ou detalhes presentes neste documento.
              </p>
              <button
                type="button"
                className="chat-suggestion"
                onClick={() => onInputChange("Quais são os principais assuntos abordados neste documento?")}
                disabled={isSending}
              >
                Quais são os principais assuntos?
              </button>
              <button
                type="button"
                className="chat-suggestion"
                onClick={() => onInputChange("Faça uma explicação dos conceitos mais importantes deste documento.")}
                disabled={isSending}
              >
                Explique os conceitos mais importantes
              </button>
            </div>
          )}

          {messages.map((message) => (
            <article
              key={message.id}
              className={`chat-message ${message.role === "user" ? "chat-message-user" : "chat-message-assistant"}`}
            >
              <div className="chat-message-label">
                {message.role === "user"
                  ? "Você"
                  : `PDFMindIA${message.provider ? ` · ${message.provider === "gemini" ? "Gemini" : "Ollama"}` : ""}`}
              </div>
              <div className="chat-message-content">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {message.content}
                </ReactMarkdown>
              </div>
              {message.role === "assistant" && message.sources && message.sources.length > 0 && (
                <div className="chat-sources">
                  <span>Fontes consultadas:</span>
                  {[...new Set(message.sources.map((source) => source.page))]
                    .sort((a, b) => a - b)
                    .map((page) => (
                      <span className="chat-source-page" key={page}>Página {page}</span>
                    ))}
                </div>
              )}
            </article>
          ))}

          {isSending && (
            <div className="chat-typing">
              <span className="loader"></span>
              <span>Analisando o documento...</span>
            </div>
          )}
        </div>

        {error && <div className="error-message chat-error">{error}</div>}

        <form className="chat-input-form" onSubmit={onSubmit}>
          <textarea
            className="chat-input"
            value={input}
            onChange={(event) => onInputChange(event.target.value)}
            placeholder="Digite sua pergunta sobre o PDF..."
            rows={2}
            maxLength={2000}
            disabled={isSending}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                event.currentTarget.form?.requestSubmit();
              }
            }}
          />
          <button
            type="submit"
            className="chat-send-button"
            disabled={!input.trim() || isSending}
          >
            {isSending ? "Enviando..." : "Enviar"}
          </button>
        </form>
        <p className="chat-input-hint">
          Enter para enviar · Shift + Enter para nova linha
        </p>
      </section>
    </aside>
  );
}
