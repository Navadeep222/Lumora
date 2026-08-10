import api from "./api";

export type ChatRequestPayload = {
  question: string;
};

export type ChatResponse = {
  answer: string;
};

export const askQuestion = async (payload: ChatRequestPayload): Promise<ChatResponse> => {
  const response = await api.post<ChatResponse>("/chat", payload);
  return response.data;
};
