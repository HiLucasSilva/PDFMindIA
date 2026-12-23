import type { DocumentHistoryItem } from "../types/document";

interface DocumentHistoryProps {
  documents: DocumentHistoryItem[];
  isLoadingHistory: boolean;
  isLoadingDocument: boolean;
  deletingId: number | null;
  historyError: string | null;
  onRefresh: () => void;
  onNewDocument: () => void;
  onViewDocument: (documentId: number) => void;
  onDeleteDocument: (documentId: number) => void;
  formatDate: (date: string) => string;
}

function DocumentHistory({
  documents,
  isLoadingHistory,
  isLoadingDocument,
  deletingId,
  historyError,
  onRefresh,
  onNewDocument,
  onViewDocument,
  onDeleteDocument,
  formatDate,
}: DocumentHistoryProps) {
  return (
    <>
              <div className="welcome">
                <span className="eyebrow">
                  DOCUMENT MANAGEMENT
                </span>

                <h1>
                  Meus <span>documentos.</span>
                </h1>

                <p>
                  Consulte suas análises anteriores e acesse
                  os resumos gerados pela inteligência artificial.
                </p>
              </div>

              <div className="history-header">
                <div>
                  <h2>Histórico de análises</h2>
                  <p>
                    {documents.length} documento(s) armazenado(s)
                  </p>
                </div>

                <button
                  className="refresh-button"
                  onClick={onRefresh}
                  disabled={isLoadingHistory}
                >
                  {isLoadingHistory ? "Atualizando..." : "↻ Atualizar"}
                </button>
              </div>

              {historyError && (
                <div className="error-message">
                  {historyError}
                </div>
              )}

              {isLoadingHistory ? (
                <div className="history-empty">
                  <span className="loader"></span>
                  <p>Carregando histórico...</p>
                </div>
              ) : documents.length === 0 ? (
                <div className="history-empty">
                  <div className="upload-icon">▤</div>
                  <h3>Nenhum documento encontrado</h3>
                  <p>
                    Seus documentos analisados aparecerão aqui.
                  </p>

                  <button
                    className="process-button"
                    onClick={onNewDocument}
                  >
                    Analisar primeiro documento
                  </button>
                </div>
              ) : (
                <div className="history-list">
                  {documents.map((document) => (
                    <article
                      className="history-item"
                      key={document.id}
                    >
                      <div className="history-file-icon">
                        PDF
                      </div>

                      <div className="history-info">
                        <h3>{document.filename}</h3>

                        <p>
                          {document.pages_count} página(s)
                          {" · "}
                          {formatDate(document.created_at)}
                        </p>

                        <div className="history-tags">
                          <span className="history-provider">
                            {document.provider === "gemini"
                              ? "IA Gemini"
                              : "IA Ollama"}
                          </span>

                          <span>{document.model}</span>

                          {document.truncated && (
                            <span className="history-warning">
                              Texto limitado
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="history-actions">
                        <button
                          className="history-view-button"
                          onClick={() => onViewDocument(document.id)}
                          disabled={isLoadingDocument}
                        >
                          Visualizar
                        </button>

                        <button
                          className="history-delete-button"
                          onClick={() => onDeleteDocument(document.id)}
                          disabled={deletingId === document.id}
                          title="Excluir documento"
                        >
                          {deletingId === document.id
                            ? "Excluindo..."
                            : "Excluir"}
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}

              {isLoadingDocument && (
                <div className="processing-message">
                  <span className="loader"></span>
                  <p>Carregando resumo...</p>
                </div>
              )}
    </>
  );
}

export default DocumentHistory;
