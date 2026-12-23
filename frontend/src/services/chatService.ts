import { apiRequest } from "./api";
import type { ChatResponse } from "../types/chat";

export async function sendDocumentQuestion(
  documentId: number,
  question: string
): Promise<ChatResponse> {
  return apiRequest<ChatResponse>(`/api/documents/${documentId}/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ question }),
  });
}
