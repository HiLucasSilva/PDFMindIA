import { apiRequest } from "./api";
import type { DocumentHistoryItem, SummaryResponse } from "../types/document";

export async function getDocuments(): Promise<DocumentHistoryItem[]> {
  try {
    return await apiRequest<DocumentHistoryItem[]>("/api/documents");
  } catch (error) {
    if (error instanceof Error && error.message !== "Failed to fetch") {
      throw new Error("Não foi possível carregar o histórico.");
    }
    throw error;
  }
}

export async function summarizeDocument(file: File): Promise<SummaryResponse> {
  const formData = new FormData();
  formData.append("file", file);

  return apiRequest<SummaryResponse>("/api/documents/summarize", {
    method: "POST",
    body: formData,
  });
}

export async function getDocument(documentId: number): Promise<SummaryResponse> {
  return apiRequest<SummaryResponse>(`/api/documents/${documentId}`);
}

export async function deleteDocument(documentId: number): Promise<{ message?: string }> {
  return apiRequest<{ message?: string }>(`/api/documents/${documentId}`, {
    method: "DELETE",
  });
}
