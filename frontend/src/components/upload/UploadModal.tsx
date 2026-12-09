import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { useRef, useState } from "react";
import Button from "../common/Button";
import Modal from "../common/Modal";
import UploadCard from "./UploadCard";
import UploadProgress from "./UploadProgress";
import { uploadDocument, type UploadResponse } from "../../services/upload";
import { getApiErrorMessage } from "../../services/api";

type UploadModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onUploadComplete: (files: File[], uploadedDocs: UploadResponse[]) => void;
};

type UploadStage = "idle" | "uploading" | "processing" | "success" | "error";

const maxFileSize = 50 * 1024 * 1024;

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
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  
  const dragCounterRef = useRef(0);

  const closeUploadModal = () => {
    if (stage === "uploading" || stage === "processing") return;
    setSelectedFiles([]);
    setDragActive(false);
    setValidationError(null);
    setStage("idle");
    setProgress(0);
    setCurrentLabel("Ready to upload");
    setUploadedFiles([]);
    dragCounterRef.current = 0;
    onClose();
  };

  const handleFiles = (files: FileList | null) => {
    if (!files?.length) return;

    const validFiles: File[] = [];
    const invalidFiles: File[] = [];

    Array.from(files).forEach((file) => {
      if (file.name.toLowerCase().endsWith(".pdf") && file.size <= maxFileSize) {
        validFiles.push(file);
      } else {
        invalidFiles.push(file);
      }
    });

    if (invalidFiles.length > 0) {
      setValidationError(
        `${invalidFiles.length} file${invalidFiles.length > 1 ? "s" : ""} could not be added. Choose PDF files up to 50 MB each.`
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
    const pendingFiles = selectedFiles.filter((file) => !uploadedFiles.includes(file));
    if (!pendingFiles.length || stage === "uploading" || stage === "processing") return;

    setValidationError(null);
    setStage("uploading");
    setProgress(0);
    setCurrentLabel("Uploading files");

    const uploadedDocs: UploadResponse[] = [];
    const completedFiles: File[] = [];

    try {
      for (let i = 0; i < pendingFiles.length; i++) {
        const file = pendingFiles[i];
        setCurrentLabel(`Uploading and indexing ${file.name} (${i + 1}/${pendingFiles.length})`);
        const result = await uploadDocument(file, (progressEvent) => {
          if (progressEvent.total) {
            const fileProgress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            const baseProgress = (i / pendingFiles.length) * 90;
            const currentFileContribution = (fileProgress / pendingFiles.length) * 0.9;
            setProgress(Math.min(90, Math.round(baseProgress + currentFileContribution)));
          }
        });
        
        uploadedDocs.push(result);
        completedFiles.push(file);
      }

      setStage("processing");
      setUploadedFiles((current) => [...current, ...completedFiles]);
      setCurrentLabel("Documents indexed successfully");
      onUploadComplete(completedFiles, uploadedDocs);

      setProgress(100);
      setStage("success");
      setCurrentLabel("Upload complete");

      window.setTimeout(() => {
        closeUploadModal();
      }, 700);
    } catch (err) {
      console.error("Upload error", err);
      if (completedFiles.length) {
        setUploadedFiles((current) => [...current, ...completedFiles]);
        onUploadComplete(completedFiles, uploadedDocs);
      }
      setStage("error");
      setValidationError(getApiErrorMessage(err, "Upload failed. Please try again."));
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
      onClose={closeUploadModal}
      title="Upload documents"
      description="Upload PDFs up to 50 MB each."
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

              {(stage === "uploading" || stage === "processing" || stage === "success" || stage === "error") ? (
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
            disabled={!selectedFiles.some((file) => !uploadedFiles.includes(file)) || stage === "uploading" || stage === "processing"}
          >
            {stage === "uploading" ? "Uploading..." : stage === "processing" ? "Indexing..." : uploadedFiles.length ? "Retry failed files" : "Start upload"}
          </Button>
        </div>

        {stage === "success" ? (
          <div className="mt-5 flex items-center gap-3 rounded-3xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-200">
            <CheckCircle2 size={18} />
          Upload complete. Your documents are indexed and ready in the sidebar.
          </div>
        ) : null}
      </div>
    </Modal>
  );
}
