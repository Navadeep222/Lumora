import { FileText, Sparkles } from "lucide-react";
import { useRef, useState } from "react";
import Badge from "../common/Badge";
import Button from "../common/Button";
import Card from "../common/Card";
import UploadCard from "./UploadCard";
import UploadProgress from "./UploadProgress";

const acceptedDetails = [
  "Multiple PDFs can be selected",
  "Clean file list and progress states",
  "Ready for your upload integration",
];

export default function UploadArea() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<string[]>([
    "Research Notes.pdf",
    "Project Brief.pdf",
  ]);

  const handleFiles = (fileList?: FileList | null) => {
    if (!fileList?.length) {
      return;
    }

    setFiles(Array.from(fileList).map((file) => file.name));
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

        {files.length ? (
          <div className="mt-5 space-y-3">
            {files.map((file) => (
              <UploadProgress fileName={file} key={file} />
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
            After backend upload/indexing is connected, send this selected
            document set into the chat workspace.
          </p>
          <Button className="mt-5 w-full" disabled variant="secondary">
            API wiring pending
          </Button>
        </Card>
      </aside>
    </section>
  );
}
