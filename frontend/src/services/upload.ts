import api from "./api";

export type UploadResponse = {
  filename: string;
  characters: number;
  chunks: number;
  message: string;
};

export const uploadDocument = async (
  file: File,
  onProgress?: (progressEvent: any) => void
): Promise<UploadResponse> => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await api.post<UploadResponse>("/upload", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
    onUploadProgress: onProgress,
  });

  return response.data;
};
