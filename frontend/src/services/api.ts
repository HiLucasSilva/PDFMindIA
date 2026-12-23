const API_BASE_URL = "http://localhost:8000";

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
  const data = await response.json();

  if (!response.ok) {
    const message =
      data && typeof data.detail === "string"
        ? data.detail
        : "Ocorreu um erro ao comunicar com o servidor.";

    throw new Error(message);
  }

  return data as T;
}
