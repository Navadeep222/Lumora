import { FileUp, ShieldCheck, Upload } from "lucide-react";
import { motion } from "framer-motion";

type UploadCardProps = {
  className?: string;
  isDragActive?: boolean;
  onBrowse?: () => void;
  compact?: boolean;
};

export default function UploadCard({
  className = "",
  isDragActive = false,
  onBrowse,
  compact = false,
}: UploadCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.2 }}
      className={
        "w-full rounded-[2rem] border border-black/10 bg-white/80 " +
        (compact ? "p-4 " : "p-8 ") +
        "shadow-[0_24px_90px_rgba(15,23,42,0.14)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.06] dark:shadow-[0_24px_90px_rgba(0,0,0,0.3)]" +
        (isDragActive ? " border-violet-400/40 ring-2 ring-violet-400/20" : "") +
        " " +
        className
      }
    >
      <div className="flex flex-col items-center">
        <div className="mb-6 grid h-20 w-20 place-items-center rounded-[1.75rem] bg-violet-500/10 text-violet-600 dark:bg-violet-300/10 dark:text-violet-200">
          <Upload className="h-10 w-10" />
        </div>

        <h3 className="font-heading text-3xl font-semibold text-zinc-950 dark:text-white">
          Upload your document
        </h3>

        {/* <p className="mt-3 max-w-md text-center text-sm leading-7 text-zinc-600 dark:text-zinc-400">
          Drag and drop PDFs here, or browse from your computer. Select
          multiple files to prepare a document set.
        </p> */}

        <button
          className="mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-zinc-950 px-6 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(15,23,42,0.18)] transition hover:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 focus:ring-offset-white dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 dark:focus:ring-offset-zinc-950"
          onClick={onBrowse}
          type="button"
        >
          <FileUp size={18} />
          Choose PDFs
        </button>

        {/* <div className="mt-6 flex items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
          <ShieldCheck size={15} />
          Multiple PDFs supported in the UI.
        </div> */}
      </div>
    </motion.div>
  );
}
