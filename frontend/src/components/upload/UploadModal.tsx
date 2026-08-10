import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Button from "../common/Button";
import Modal from "../common/Modal";
import UploadCard from "./UploadCard";
import UploadProgress from "./UploadProgress";
import { uploadDocument, type UploadResponse } from "../../services/upload";

type UploadModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onUploadComplete: (files: File[], uploadedDocs: UploadResponse[]) => void;
};

type UploadStage = "idle" | "uploading" | "processing" | "success" | "error";

const allowedFileTypes = ["application/pdf"];

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} bytes`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

export default function UploadModal({
  isOpen,
  onClose,
  onUploadComplete,
}: UploadModalProps) {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  
  const [stage, setStage] = useState<UploadStage>("idle");
  const [progress, setProgress] = useState(0);
  const [currentLabel, setCurrentLabel] = useState("Ready to upload");
  
  const dragCounterRef = useRef(0);

  useEffect(() => {
    if (!isOpen) {
      setSelectedFiles([]);
      setDragActive(false);
      setValidationError(null);
      setStage("idle");
      setProgress(0);
      setCurrentLabel("Ready to upload");
    }
  }, [isOpen]);

  const handleFiles = (files: FileList | null) => {
    if (!files?.length) return;

    const validFiles: File[] = [];
    const invalidFiles: File[] = [];

    Array.from(files).forEach((file) => {
      if (allowedFileTypes.includes(file.type) || file.name.toLowerCase().endsWith(".pdf")) {
        validFiles.push(file);
      } else {
        invalidFiles.push(file);
      }
    });

    if (invalidFiles.length > 0) {
      setValidationError(
        `${invalidFiles.length} invalid file${invalidFiles.length > 1 ? "s" : ""}. Only PDF files are accepted.`
      );
    } else {
      setValidationError(null);
    }

    if (validFiles.length > 0) {
      setSelectedFiles((current) => [
        ...current,
        ...validFiles.filter(
          (file) => !current.some((item) => item.name === file.name && item.size === file.size)
        ),
      ]);
    }
  };

  const handleRemoveFile = (index: number) => {
    setSelectedFiles((current) => current.filter((_, fileIndex) => fileIndex !== index));
  };

  const startUpload = async () => {
    if (!selectedFiles.length || stage === "uploading") return;

    setValidationError(null);
    setStage("uploading");
    setProgress(0);
    setCurrentLabel("Uploading files");

    try {
      const uploadedDocs: UploadResponse[] = [];
      
      for (let i = 0; i < selectedFiles.length; i++) {
        const file = selectedFiles[i];
        const result = await uploadDocument(file, (progressEvent) => {
          if (progressEvent.total) {
            const fileProgress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            // Calculate overall progress across multiple files
            const baseProgress = (i / selectedFiles.length) * 100;
            const currentFileContribution = (fileProgress / selectedFiles.length);
            setProgress(Math.min(90, Math.round(baseProgress + currentFileContribution)));
          }
        });
        
        uploadedDocs.push(result);
      }

      setStage("processing");
      setProgress(95);
      setCurrentLabel("Processing document");
      
      // Simulate slight delay for processing
      await new Promise(resolve => setTimeout(resolve, 600));

      setProgress(100);
      setStage("success");
      setCurrentLabel("Upload complete");

      window.setTimeout(() => {
        onUploadComplete(selectedFiles, uploadedDocs);
        onClose();
      }, 700);
    } catch (err) {
      console.error("Upload error", err);
      setStage("error");
      setValidationError("An error occurred during upload. Please try again.");
    }
  };

  const fileSummary = selectedFiles.map((file, index) => (
    <div
      className="flex items-center justify-between gap-4 rounded-3xl border border-white/10 bg-zinc-950/80 px-4 py-3 text-sm text-white shadow-sm dark:border-white/10 dark:bg-zinc-950/80"
      key={`${file.name}-${file.size}-${index}`}
    >
      <div className="min-w-0">
        <p className="truncate font-semibold">{file.name}</p>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{formatFileSize(file.size)}</p>
      </div>
      <button
        type="button"
        className="rounded-full p-2 text-zinc-500 transition hover:bg-white/10 hover:text-white dark:hover:bg-white/10 disabled:opacity-50"
        onClick={() => handleRemoveFile(index)}
        aria-label={`Remove ${file.name}`}
        disabled={stage === "uploading" || stage === "processing"}
      >
        <span className="text-base">✕</span>
      </button>
    </div>
  ));

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Upload documents"
      description="Drag and Drop PDFs."
    >
      <div className="flex max-h-[72vh] min-h-[32rem] flex-col gap-6 overflow-hidden">
        <div
          onDragEnter={(event) => {
            event.preventDefault();
            dragCounterRef.current += 1;
            setDragActive(true);
          }}
          onDragOver={(event) => {
            event.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={(event) => {
            event.preventDefault();
            dragCounterRef.current -= 1;
            if (dragCounterRef.current <= 0) {
              dragCounterRef.current = 0;
              setDragActive(false);
            }
          }}
          onDrop={(event) => {
            event.preventDefault();
            dragCounterRef.current = 0;
            setDragActive(false);
            if (stage === "idle" || stage === "error") {
              handleFiles(event.dataTransfer.files);
            }
          }}
        >
          <UploadCard
            className={dragActive ? "ring-2 ring-violet-400/20" : ""}
            isDragActive={dragActive}
            compact={selectedFiles.length > 0}
            onBrowse={() => {
              if (stage === "uploading" || stage === "processing") return;
              const fileInput = document.createElement("input");
              fileInput.type = "file";
              fileInput.accept = "application/pdf";
              fileInput.multiple = true;
              fileInput.onchange = () => handleFiles(fileInput.files);
              fileInput.click();
            }}
          />
        </div>

        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          {validationError ? (
            <div className="mt-0 rounded-3xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-200">
              <div className="flex items-center gap-2">
                <AlertTriangle size={18} />
                <span>{validationError}</span>
              </div>
            </div>
          ) : null}

          {selectedFiles.length > 0 ? (
            <div className="mt-5 flex min-h-0 flex-1 flex-col overflow-hidden">
              <div className="max-h-[300px] min-h-0 overflow-y-auto pr-4 space-y-3">
                {fileSummary}
              </div>

              {(stage === "uploading" || stage === "processing" || stage === "success") ? (
                <div className="mt-5">
                  <UploadProgress
                    fileName={selectedFiles.length === 1 ? selectedFiles[0].name : `${selectedFiles.length} documents`}
                    progress={progress}
                    description={currentLabel}
                  />
                </div>
              ) : null}
            </div>
          ) : (
            <p className="mt-5 text-sm leading-7 text-zinc-500 dark:text-zinc-400">
              {/* Drop PDFs here or click the button above to choose files from your device. */}
            </p>
          )}
        </div>

        <div className="mt-auto flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm text-zinc-500 dark:text-zinc-400">
            {selectedFiles.length > 0
              ? `${selectedFiles.length} file${selectedFiles.length > 1 ? "s" : ""} selected`
              : "No files selected yet."}
          </div>
          <Button
            type="button"
            onClick={startUpload}
            variant="primary"
            className="w-full sm:w-auto"
            disabled={!selectedFiles.length || stage === "uploading" || stage === "processing"}
          >
            {stage === "uploading" ? "Uploading..." : stage === "processing" ? "Processing..." : "Start upload"}
          </Button>
        </div>

        {stage === "success" ? (
          <div className="mt-5 flex items-center gap-3 rounded-3xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-200">
            <CheckCircle2 size={18} />
            Upload complete. Your document is ready in the sidebar.
          </div>
        ) : null}
      </div>
    </Modal>
  );
}
