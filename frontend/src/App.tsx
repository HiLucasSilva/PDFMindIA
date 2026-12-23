import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";

import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import OverviewPage from "./components/OverviewPage";
import DocumentHistory from "./components/DocumentHistory";
import DocumentDetailPage from "./components/DocumentDetailPage";

import { getDocuments, summarizeDocument, getDocument, deleteDocument,} from "./services/documentService";
import { sendDocumentQuestion } from "./services/chatService";

import type { SummaryResponse, DocumentHistoryItem,} from "./types/document";
import type { ChatMessage } from "./types/chat";

import "./App.css";

type ActiveView = "overview" | "documents" | "detail";

function App() {
  // ========================================
  // ESTADOS
  // ========================================

  // Navegação e documentos
  const [activeView, setActiveView] = useState<ActiveView>("overview");
  const [file, setFile] = useState<File | null>(null);
  const [summary, setSummary] = useState<SummaryResponse | null>(null);
  const [documents, setDocuments] = useState<DocumentHistoryItem[]>([]);

  // Carregamento e processamento
  const [isProcessing, setIsProcessing] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [isLoadingDocument, setIsLoadingDocument] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // Erros
  const [error, setError] = useState<string | null>(null);
  const [historyError, setHistoryError] = useState<string | null>(null);

  // Chat
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isSendingChat, setIsSendingChat] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  // Modal
  const [isSummaryModalOpen, setIsSummaryModalOpen] = useState(false);

  // ========================================
  // HISTÓRICO
  // ========================================

  async function loadHistory() {
    setIsLoadingHistory(true);
    setHistoryError(null);

    try {
      const data = await getDocuments();
      setDocuments(data);
    } catch (err) {
      setHistoryError(
        err instanceof Error
          ? err.message
          : "Erro ao carregar o histórico."
      );
    } finally {
      setIsLoadingHistory(false);
    }
  }

  async function handleOpenHistory() {
    setActiveView("documents");
    setSummary(null);
    setHistoryError(null);

    await loadHistory();
  }

  async function handleViewDocument(documentId: number) {
    setIsLoadingDocument(true);
    setHistoryError(null);
    setSummary(null);

    try {
      const data = await getDocument(documentId);

      setSummary(data);
      setChatMessages([]);
      setChatInput("");
      setChatError(null);
      setActiveView("detail");
    } catch (err) {
      setHistoryError(
        err instanceof Error
          ? err.message
          : "Erro ao consultar o documento."
      );
    } finally {
      setIsLoadingDocument(false);
    }
  }

  async function handleDeleteDocument(documentId: number) {
    const confirmed = window.confirm(
      "Tem certeza de que deseja excluir este documento do histórico?"
    );

    if (!confirmed) return;

    setDeletingId(documentId);
    setHistoryError(null);

    try {
      await deleteDocument(documentId);

      setDocuments((current) =>
        current.filter((document) => document.id !== documentId)
      );

      if (summary?.id === documentId) {
        setSummary(null);
        setActiveView("documents");
      }
    } catch (err) {
      setHistoryError(
        err instanceof Error
          ? err.message
          : "Erro ao excluir o documento."
      );
    } finally {
      setDeletingId(null);
    }
  }

  // ========================================
  // NAVEGAÇÃO
  // ========================================

  function handleOpenOverview() {
    setActiveView("overview");
    setSummary(null);
    setChatMessages([]);
    setChatInput("");
    setChatError(null);
    setError(null);
  }

  function handleNewDocument() {
    setFile(null);
    setSummary(null);
    setChatMessages([]);
    setChatInput("");
    setChatError(null);
    setError(null);
    setHistoryError(null);
    setActiveView("overview");
  }

  // ========================================
  // UPLOAD E RESUMO
  // ========================================

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const selectedFile = event.target.files?.[0];

    setError(null);
    setSummary(null);

    if (!selectedFile) {
      setFile(null);
      return;
    }

    const isPDF =
      selectedFile.type === "application/pdf" ||
      selectedFile.name.toLowerCase().endsWith(".pdf");

    if (!isPDF) {
      setFile(null);
      setError("Selecione um arquivo PDF válido.");
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setFile(null);
      setError("O arquivo deve ter no máximo 10 MB.");
      return;
    }

    setFile(selectedFile);
  }

  async function handleSummarize() {
    if (!file) {
      setError("Selecione um PDF primeiro.");
      return;
    }

    setIsProcessing(true);
    setSummary(null);
    setChatMessages([]);
    setChatInput("");
    setChatError(null);
    setError(null);

    try {
      const data = await summarizeDocument(file);

      setSummary(data);
      await loadHistory();
    } catch (err) {
      if (err instanceof Error) {
        setError(
          err.message === "Failed to fetch"
            ? "Não foi possível conectar ao servidor. Verifique se o backend está funcionando."
            : err.message
        );
      } else {
        setError("Ocorreu um erro inesperado ao processar o documento.");
      }
    } finally {
      setIsProcessing(false);
    }
  }

  // ========================================
  // CHAT COM DOCUMENTOS
  // ========================================

  async function handleSendChat(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const question = chatInput.trim();

    if (!summary || !question || isSendingChat) return;

    const userMessage: ChatMessage = {
      id: Date.now(),
      role: "user",
      content: question,
    };

    setChatMessages((current) => [...current, userMessage]);
    setChatInput("");
    setChatError(null);
    setIsSendingChat(true);

    try {
      const data = await sendDocumentQuestion(summary.id, question);

      const assistantMessage: ChatMessage = {
        id: Date.now() + 1,
        role: "assistant",
        content: data.answer,
        provider: data.provider,
        sources: Array.isArray(data.sources) ? data.sources : [],
      };

      setChatMessages((current) => [...current, assistantMessage]);
    } catch (err) {
      setChatError(
        err instanceof Error
          ? err.message === "Failed to fetch"
            ? "Não foi possível conectar ao servidor. Verifique se o backend está funcionando."
            : err.message
          : "Ocorreu um erro ao enviar sua pergunta."
      );
    } finally {
      setIsSendingChat(false);
    }
  }

  // ========================================
  // UTILITÁRIOS
  // ========================================

  function formatDate(date: string) {
    return new Date(date).toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  // ========================================
  // INTERFACE
  // ========================================

  return (
    <div className="app">
      <Sidebar
        activeView={activeView}
        onNewDocument={handleNewDocument}
        onOpenOverview={handleOpenOverview}
        onOpenHistory={handleOpenHistory}
      />

      <main className="main">
        <Header activeView={activeView} />

        <section className="content">
          {activeView === "overview" && (
            <OverviewPage
              file={file}
              error={error}
              isProcessing={isProcessing}
              summary={summary}
              onFileChange={handleFileChange}
              onSummarize={handleSummarize}
            />
          )}

          {activeView === "documents" && (
            <DocumentHistory
              documents={documents}
              isLoadingHistory={isLoadingHistory}
              isLoadingDocument={isLoadingDocument}
              deletingId={deletingId}
              historyError={historyError}
              onRefresh={loadHistory}
              onNewDocument={handleNewDocument}
              onViewDocument={handleViewDocument}
              onDeleteDocument={handleDeleteDocument}
              formatDate={formatDate}
            />
          )}

          {activeView === "detail" && summary && (
            <DocumentDetailPage
              document={summary}
              chatMessages={chatMessages}
              chatInput={chatInput}
              isSendingChat={isSendingChat}
              chatError={chatError}
              isSummaryModalOpen={isSummaryModalOpen}
              onBackToHistory={handleOpenHistory}
              onOpenSummary={() => setIsSummaryModalOpen(true)}
              onCloseSummary={() => setIsSummaryModalOpen(false)}
              onChatInputChange={setChatInput}
              onSendChat={handleSendChat}
            />
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
