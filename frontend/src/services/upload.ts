import api from "./api";
import type { AxiosProgressEvent } from "axios";

export type UploadResponse = {
  filename: string;
  characters: number;
  chunks: number;
  message: string;
};

export const uploadDocument = async (
  file: File,
  onProgress?: (progressEvent: AxiosProgressEvent) => void
): Promise<UploadResponse> => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await api.post<UploadResponse>("/upload", formData, {
    onUploadProgress: onProgress,
  });

  return response.data;
};
