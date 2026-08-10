import { ArrowUp, Square } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import Button from "../common/Button";

type ChatInputProps = {
  onSend: (message: string) => void;
  focusKey?: number;
  disabled?: boolean;
};

export default function ChatInput({
  onSend,
  focusKey,
  disabled = false,
}: ChatInputProps) {
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (focusKey === undefined || disabled) return;

    const el = textareaRef.current;

    if (el) {
      el.focus();
      const len = el.value.length;
      el.setSelectionRange(len, len);
    }
  }, [focusKey, disabled]);

  // Automatically grow the textarea as the user types.
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;

    el.style.height = "auto";

    const maxHeight = 160;
    const newHeight = Math.min(el.scrollHeight, maxHeight);

    el.style.height = `${newHeight}px`;

    // Only allow internal scrolling after reaching max height.
    el.style.overflowY = el.scrollHeight > maxHeight ? "auto" : "hidden";
  }, [value]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();

    if (disabled) return;

    const message = value.trim();

    if (!message) return;

    onSend(message);
    setValue("");

    // Reset textarea height after sending.
    requestAnimationFrame(() => {
      const el = textareaRef.current;

      if (el) {
        el.style.height = "48px";
        el.style.overflowY = "hidden";
      }
    });
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Enter sends the message.
    // Shift + Enter creates a new line.
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();

      if (!disabled && value.trim()) {
        handleSubmit(event as unknown as FormEvent);
      }
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex w-full flex-col"
    >
      <textarea
        ref={textareaRef}
        id="lumora-chat-input"
        rows={1}
        value={value}
        disabled={disabled}
        placeholder="Ask Lumora..."
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={handleKeyDown}
        className="
          min-h-12
          max-h-40
          w-full
          resize-none
          overflow-hidden
          rounded-2xl
          bg-transparent
          px-3
          py-3
          text-sm
          leading-6
          text-zinc-950
          outline-none
          placeholder:text-zinc-400
          dark:text-white
          disabled:opacity-50
        "
      />

      <div className="flex items-center justify-between gap-3 px-2">
        <div className="flex items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
          {/* Reserved for future chat actions */}
        </div>

        {disabled ? (
          <Button
            size="icon"
            type="button"
            aria-label="Stop generating"
            variant="secondary"
          >
            <Square size={14} className="fill-current" />
          </Button>
        ) : (
          <Button
            size="icon"
            type="submit"
            aria-label="Send message"
            disabled={!value.trim()}
          >
            <ArrowUp size={18} />
          </Button>
        )}
      </div>
    </form>
  );
}