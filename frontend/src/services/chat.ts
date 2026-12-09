import api from "./api";

export type ChatRequestPayload = {
  question: string;
  is_first_message?: boolean;
};

export type ChatResponse = {
  answer: string;
};

export const askQuestion = async (payload: ChatRequestPayload): Promise<ChatResponse> => {
  const response = await api.post<ChatResponse>("/chat", payload);
  return response.data;
};
