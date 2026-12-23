export type AIProvider = "gemini" | "ollama";

export interface SummaryResponse {
  id: number;
  filename: string;
  pages_count: number;
  summary: string;
  provider: AIProvider;
  model: string;
  truncated: boolean;
  created_at: string;
}

export interface DocumentHistoryItem {
  id: number;
  filename: string;
  pages_count: number;
  provider: AIProvider;
  model: string;
  truncated: boolean;
  created_at: string;
}
