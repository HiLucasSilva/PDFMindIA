import type { AIProvider } from "./document";

export interface ChatSource {
  page: number;
  distance: number;
}

export interface ChatMessage {
  id: number;
  role: "user" | "assistant";
  content: string;
  provider?: AIProvider | null;
  sources?: ChatSource[];
}

export interface ChatResponse {
  answer: string;
  provider: AIProvider;
  sources?: ChatSource[];
}
