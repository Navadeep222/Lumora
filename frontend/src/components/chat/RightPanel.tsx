import {
  FileText,
  PanelRightClose,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

export type UploadedDocument = {
  id: string;
  name: string;
  url: string;
};

type RightPanelProps = {
  documents: UploadedDocument[];
  selectedDocumentId: string | null;
  onSelectDocument: (documentId: string) => void;
  onClose: () => void;
};

export default function RightPanel({
  documents,
  selectedDocumentId,
  onSelectDocument,
  onClose,
}: RightPanelProps) {
  const [width, setWidth] = useState(320);
  const [isDragging, setIsDragging] = useState(false);

  const panelRef = useRef<HTMLElement | null>(null);

  const selectedDocument =
    documents.find(
      (document) => document.id === selectedDocumentId
    ) ?? documents[0] ?? null;

  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      if (!isDragging) return;

      const newWidth =
        document.body.clientWidth - event.clientX;

      if (newWidth >= 250 && newWidth <= 500) {
        setWidth(newWidth);
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      document.addEventListener(
        "mousemove",
        handleMouseMove
      );

      document.addEventListener(
        "mouseup",
        handleMouseUp
      );

      document.body.style.userSelect = "none";
    }

    return () => {
      document.removeEventListener(
        "mousemove",
        handleMouseMove
      );

      document.removeEventListener(
        "mouseup",
        handleMouseUp
      );

      document.body.style.userSelect = "";
    };
  }, [isDragging]);

  return (
    <aside
      ref={panelRef}
      style={{ width: `${width}px` }}
      className="
        relative
        flex
        h-full
        min-h-0
        shrink-0
        flex-col
        overflow-hidden
        rounded-[2rem]
        border
        border-white/10
        bg-white/[0.055]
        shadow-[0_18px_60px_rgba(0,0,0,0.22)]
        backdrop-blur-xl
      "
    >
      {/* Resize handle */}
      <div
        className="
          absolute
          -left-1.5
          top-0
          bottom-0
          z-10
          hidden
          w-3
          cursor-col-resize
          transition-colors
          hover:bg-violet-500/20
          active:bg-violet-500/40
          xl:block
        "
        onMouseDown={() => setIsDragging(true)}
      />

      {/* Header */}
      <header
        className="
          flex
          shrink-0
          items-center
          justify-between
          border-b
          border-white/10
          px-5
          py-4
        "
      >
        <h2 className="font-heading text-sm font-semibold text-white">
          Documents
        </h2>

        <button
          onClick={onClose}
          type="button"
          className="
            grid
            h-8
            w-8
            place-items-center
            rounded-full
            text-zinc-400
            transition
            hover:bg-white/10
            hover:text-white
          "
          aria-label="Close document panel"
        >
          <PanelRightClose size={16} />
        </button>
      </header>

      {/* Everything below header can scroll */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        {/* Uploaded PDFs */}
        <div className="border-b border-white/10 p-4">
          <p
            className="
              mb-3
              px-1
              text-xs
              font-semibold
              uppercase
              tracking-[0.18em]
              text-zinc-500
            "
          >
            Uploaded PDFs
          </p>

          {documents.length > 0 ? (
            <div className="space-y-1">
              {documents.map((document) => {
                const isSelected =
                  document.id === selectedDocument?.id;

                return (
                  <button
                    key={document.id}
                    type="button"
                    onClick={() =>
                      onSelectDocument(document.id)
                    }
                    className={[
                      "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition",
                      isSelected
                        ? "bg-violet-500/10 text-white ring-1 ring-violet-500/20"
                        : "text-zinc-400 hover:bg-white/[0.06] hover:text-white",
                    ].join(" ")}
                  >
                    <div
                      className={[
                        "grid h-8 w-8 shrink-0 place-items-center rounded-lg",
                        isSelected
                          ? "bg-violet-500/15 text-violet-300"
                          : "bg-white/[0.05] text-zinc-500",
                      ].join(" ")}
                    >
                      <FileText size={16} />
                    </div>

                    <span className="min-w-0 flex-1 truncate text-sm font-medium">
                      {document.name}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="px-1 text-sm text-zinc-500">
              No documents uploaded.
            </p>
          )}
        </div>

        {/* PDF Preview */}
        {selectedDocument ? (
          <div className="p-4">
            <div
              className="
                overflow-hidden
                rounded-2xl
                border
                border-white/10
                bg-zinc-950
              "
            >
              <div className="flex h-8 items-center border-b border-white/10 px-3">
                <span className="truncate text-xs text-zinc-500">
                  {selectedDocument.name}
                </span>
              </div>

              <div className="h-[520px] min-h-0">
                <iframe
                  src={selectedDocument.url}
                  className="h-full w-full border-0"
                  title={`Preview of ${selectedDocument.name}`}
                />
              </div>
            </div>
          </div>
        ) : (
          <div
            className="
              flex
              min-h-[300px]
              items-center
              justify-center
              p-6
              text-center
              text-zinc-500
            "
          >
            <div>
              <div
                className="
                  mx-auto
                  mb-3
                  grid
                  h-12
                  w-12
                  place-items-center
                  rounded-2xl
                  bg-white/[0.03]
                "
              >
                <FileText
                  size={24}
                  className="text-zinc-600"
                />
              </div>

              <p className="text-sm font-medium">
                No document selected
              </p>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}