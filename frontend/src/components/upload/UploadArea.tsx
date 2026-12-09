import { FileText, Sparkles } from "lucide-react";
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import Badge from "../common/Badge";
import Button from "../common/Button";
import Card from "../common/Card";
import UploadCard from "./UploadCard";
import UploadProgress from "./UploadProgress";
import { uploadDocument } from "../../services/upload";
import { getApiErrorMessage } from "../../services/api";

const acceptedDetails = [
  "Multiple PDFs up to 50 MB each",
  "Files are indexed as they upload",
  "Ask questions in the chat workspace",
];

type UploadItem = { file: File; status: "queued" | "uploading" | "done" | "error" };

export default function UploadArea() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<UploadItem[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFiles = (fileList?: FileList | null) => {
    if (!fileList?.length) {
      return;
    }

    const selected = Array.from(fileList).filter((file) =>
      file.name.toLowerCase().endsWith(".pdf") && file.size <= 50 * 1024 * 1024
    );
    setError(selected.length !== fileList.length ? "Choose PDF files up to 50 MB each." : null);
    setFiles((current) => [
      ...current,
      ...selected.filter((file) => !current.some((item) => item.file.name === file.name && item.file.size === file.size))
        .map((file) => ({ file, status: "queued" as const })),
    ]);
  };

  const startUpload = async () => {
    setIsUploading(true);
    setError(null);
    const pendingFiles = files.filter(({ status }) => status !== "done");
    for (const item of pendingFiles) {
      const index = files.findIndex(({ file }) => file === item.file);
      setFiles((current) => current.map((entry, i) => i === index ? { ...entry, status: "uploading" } : entry));
      try {
        await uploadDocument(item.file);
        setFiles((current) => current.map((entry, i) => i === index ? { ...entry, status: "done" } : entry));
      } catch (uploadError) {
        setFiles((current) => current.map((entry, i) => i === index ? { ...entry, status: "error" } : entry));
        setError(getApiErrorMessage(uploadError, "Upload failed. Please try again."));
        break;
      }
    }
    setIsUploading(false);
  };

  return (
    <section className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1fr_360px]">
      <div>
        <Badge>
          <Sparkles size={14} />
          Multi-document upload
        </Badge>
        <h1 className="mt-5 max-w-3xl font-heading text-5xl font-bold text-white">
          Upload the documents you want Lumora to answer from.
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-8 text-zinc-400">
          Keep the flow simple: choose several PDFs, review the set, then move
          into chat when your backend has indexed them.
        </p>

        <div
          className="mt-8"
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            handleFiles(event.dataTransfer.files);
          }}
        >
          <UploadCard onBrowse={() => inputRef.current?.click()} />
          <input
            accept="application/pdf"
            className="sr-only"
            multiple
            onChange={(event) => handleFiles(event.target.files)}
            ref={inputRef}
            type="file"
          />
        </div>

        {error ? <p role="alert" className="mt-4 text-sm text-red-300">{error}</p> : null}
        {files.length ? (
          <div className="mt-5 space-y-3">
            {files.map(({ file, status }) => (
              <UploadProgress
                description={status === "done" ? "Indexed" : status === "error" ? "Upload failed" : status === "uploading" ? "Uploading" : "Ready to upload"}
                fileName={file.name}
                key={`${file.name}-${file.size}`}
                progress={status === "done" ? 100 : status === "uploading" ? 50 : 0}
              />
            ))}
          </div>
        ) : null}
      </div>

      <aside className="space-y-4">
        <Card className="p-5" elevated>
          <h2 className="font-heading text-xl font-semibold text-zinc-950 dark:text-white">
            Upload checklist
          </h2>
          <div className="mt-5 space-y-3">
            {acceptedDetails.map((detail) => (
              <div
                className="flex items-center gap-3 rounded-2xl bg-white/[0.05] px-4 py-3 text-sm font-medium text-zinc-200"
                key={detail}
              >
                <FileText size={17} className="text-violet-500" />
                {detail}
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="font-heading text-xl font-semibold text-zinc-950 dark:text-white">
            Next step
          </h2>
          <p className="mt-3 text-sm leading-7 text-zinc-600 dark:text-zinc-400">
            Upload and index the selected PDFs, then ask questions across them.
          </p>
          <Button className="mt-5 w-full" onClick={startUpload} disabled={!files.length || isUploading || files.every(({ status }) => status === "done")}>
            {isUploading ? "Uploading..." : "Upload and index"}
          </Button>
          <Button asChild className="mt-3 w-full" variant="secondary">
            <Link to="/chat">Open chat</Link>
          </Button>
        </Card>
      </aside>
    </section>
  );
}
