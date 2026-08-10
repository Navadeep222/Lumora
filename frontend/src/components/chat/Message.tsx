import { UserRound, Copy, Check } from "lucide-react";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";

export type ChatMessage = {
  content: string;
  id: string;
  role: "assistant" | "user";
  isGenerating?: boolean;
};

type MessageProps = {
  message: ChatMessage;
};

/*
 * Formats workflow-style answers for display.
 *
 * Example:
 * "Upload PDF ↓ Extract text ↓ Chunk text ↓ Generate embeddings"
 *
 * becomes:
 *
 * Upload PDF
 *
 * ↓
 *
 * Extract text
 *
 * ↓
 *
 * Chunk text
 *
 * ↓
 *
 * Generate embeddings
 *
 * The original message.content is NOT changed,
 * so Copy still copies the original response.
 */
function formatWorkflowForDisplay(content: string) {
  return content
    .replace(/\s*↓\s*/g, "\n\n↓\n\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export default function Message({ message }: MessageProps) {
  const isAssistant = message.role === "assistant";

  const [displayedContent, setDisplayedContent] = useState("");
  const [isTyping, setIsTyping] = useState(
    message.isGenerating || false
  );
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isAssistant && message.isGenerating) {
      let currentIndex = 0;

      setIsTyping(true);
      setDisplayedContent("");

      const intervalId = window.setInterval(() => {
        if (currentIndex < message.content.length) {
          setDisplayedContent(
            message.content.slice(0, currentIndex + 1)
          );

          currentIndex++;
        } else {
          setDisplayedContent(message.content);
          setIsTyping(false);
          window.clearInterval(intervalId);
        }
      }, 15);

      return () => window.clearInterval(intervalId);
    }

    setDisplayedContent(message.content);
    setIsTyping(false);
  }, [
    message.content,
    message.isGenerating,
    isAssistant,
  ]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);

      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (error) {
      console.error("Copy failed:", error);
    }
  };

  /*
   * Only format the content used for DISPLAY.
   *
   * message.content remains untouched.
   */
  const displayContent = isAssistant
    ? formatWorkflowForDisplay(displayedContent)
    : displayedContent;

  return (
    <motion.article
      initial={{
        opacity: 0,
        y: 10,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.24,
        ease: "easeOut",
      }}
      className={[
        "group flex gap-4",
        isAssistant
          ? "justify-start"
          : "justify-end",
      ].join(" ")}
    >
      {/* Assistant icon */}
      {isAssistant && (
        <div className="mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-violet-500/10 text-violet-300">
          <span className="text-lg">✦</span>
        </div>
      )}

      <div className="flex max-w-[min(48rem,calc(100vw-6rem))] flex-col gap-2">
        {/* Message bubble */}
        <div
          className={[
            "rounded-3xl px-6 py-4 text-sm leading-7 shadow-sm",
            isAssistant
              ? "rounded-tl-none border border-black/10 bg-white/80 text-zinc-700 dark:border-white/10 dark:bg-white/[0.06] dark:text-zinc-200"
              : "rounded-tr-none bg-zinc-950 text-white dark:bg-white dark:text-zinc-950",
          ].join(" ")}
        >
          {isAssistant ? (
            <div
              className="
                prose
                prose-sm
                prose-zinc
                dark:prose-invert
                max-w-none
                break-words

                prose-p:leading-relaxed
                prose-p:my-2

                prose-headings:font-semibold
                prose-headings:text-white

                prose-ul:my-3
                prose-ol:my-3

                prose-pre:m-0
                prose-pre:bg-transparent
                prose-pre:p-0
              "
            >
              <ReactMarkdown
                components={{
                  /*
                   * Workflow arrows are rendered as their own
                   * paragraph, giving the desired visual separation.
                   */
                  p({ children }) {
                    return (
                      <p className="whitespace-pre-wrap leading-7">
                        {children}
                      </p>
                    );
                  },

                  code({
                    node,
                    inline,
                    className,
                    children,
                    ...props
                  }: any) {
                    const match =
                      /language-(\w+)/.exec(
                        className || ""
                      );

                    if (!inline && match) {
                      return (
                        <div className="my-4 overflow-hidden rounded-xl border border-white/10">
                          <div className="flex items-center justify-between border-b border-white/10 bg-zinc-900 px-4 py-2 text-xs text-zinc-400">
                            <span>{match[1]}</span>
                          </div>

                          <SyntaxHighlighter
                            {...props}
                            language={match[1]}
                            style={vscDarkPlus as any}
                            PreTag="div"
                            customStyle={{
                              margin: 0,
                              borderRadius: 0,
                              background: "#0a0a0c",
                            }}
                          >
                            {String(children).replace(
                              /\n$/,
                              ""
                            )}
                          </SyntaxHighlighter>
                        </div>
                      );
                    }

                    return (
                      <code
                        {...props}
                        className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[0.85em]"
                      >
                        {children}
                      </code>
                    );
                  },

                  table({ children }) {
                    return (
                      <div className="my-4 overflow-x-auto">
                        <table className="min-w-full divide-y divide-white/10">
                          {children}
                        </table>
                      </div>
                    );
                  },

                  th({ children }) {
                    return (
                      <th className="px-4 py-2 text-left font-semibold">
                        {children}
                      </th>
                    );
                  },

                  td({ children }) {
                    return (
                      <td className="border-t border-white/5 px-4 py-2">
                        {children}
                      </td>
                    );
                  },
                }}
              >
                {displayContent + (isTyping ? " ▍" : "")}
              </ReactMarkdown>
            </div>
          ) : (
            <p className="whitespace-pre-wrap">
              {displayedContent}
            </p>
          )}
        </div>

        {/* Copy button */}
        {isAssistant && !isTyping && (
          <div className="flex items-center pl-2 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
            <button
              onClick={handleCopy}
              className="rounded-md p-1.5 text-zinc-500 transition hover:bg-white/10 hover:text-white"
              title="Copy response"
              aria-label="Copy response"
              type="button"
            >
              {copied ? (
                <Check size={14} />
              ) : (
                <Copy size={14} />
              )}
            </button>
          </div>
        )}
      </div>

      {/* User icon */}
      {!isAssistant && (
        <div className="mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-2xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950">
          <UserRound size={17} />
        </div>
      )}
    </motion.article>
  );
}