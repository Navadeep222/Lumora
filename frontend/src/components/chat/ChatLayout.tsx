import {
  CircleUserRound,
  MessageSquareText,
  PanelRightOpen,
  Loader2,
  Sparkles,
} from "lucide-react";

import { useMemo, useState, useEffect, useRef } from "react";

import Button from "../common/Button";
import ChatInput from "./ChatInput";
import Message, { type ChatMessage } from "./Message";
import Sidebar from "./Sidebar";
import UploadModal from "../upload/UploadModal";

import RightPanel, {
  type UploadedDocument,
} from "./RightPanel";

import { askQuestion } from "../../services/chat";
import { type UploadResponse } from "../../services/upload";
import { getApiErrorMessage } from "../../services/api";

type ConversationItem = {
  id: string;
  title: string;
};

export default function ChatLayout() {
  const [conversations, setConversations] = useState<
    ConversationItem[]
  >([]);

  const [messagesByConversation, setMessagesByConversation] =
    useState<Record<string, ChatMessage[]>>({});

  const [selectedConversationId, setSelectedConversationId] =
    useState<string | null>(null);

  // All uploaded PDFs
  const [uploadedDocuments, setUploadedDocuments] = useState<
    UploadedDocument[]
  >([]);

  // Currently selected PDF for preview
  const [selectedDocumentId, setSelectedDocumentId] =
    useState<string | null>(null);

  const [isUploadOpen, setIsUploadOpen] = useState(false);

  const [isRightPanelOpen, setIsRightPanelOpen] =
    useState(false);

  const [toastMessage, setToastMessage] =
    useState<string | null>(null);

  const [isGenerating, setIsGenerating] = useState(false);

  const [focusKey, setFocusKey] = useState(0);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  /*
   * Keep the latest document list in a ref.
   * This prevents old PDF object URLs from being
   * revoked when new PDFs are uploaded.
   */
  const uploadedDocumentsRef =
    useRef<UploadedDocument[]>([]);

  useEffect(() => {
    uploadedDocumentsRef.current = uploadedDocuments;
  }, [uploadedDocuments]);

  /*
   * Revoke PDF object URLs only when the
   * ChatLayout actually unmounts.
   */
  useEffect(() => {
    return () => {
      uploadedDocumentsRef.current.forEach((document) => {
        URL.revokeObjectURL(document.url);
      });
    };
  }, []);

  /*
   * Scroll chat to the latest message.
   */
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [
    messagesByConversation,
    isGenerating,
    selectedConversationId,
  ]);

  const showToast = (message: string) => {
    setToastMessage(message);

    window.setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const selectedConversation = useMemo(
    () =>
      conversations.find(
        (item) => item.id === selectedConversationId
      ) ?? null,
    [conversations, selectedConversationId]
  );

  const currentMessages = useMemo(() => {
    if (!selectedConversationId) {
      return [];
    }

    return (
      messagesByConversation[selectedConversationId] ?? []
    );
  }, [
    messagesByConversation,
    selectedConversationId,
  ]);

  const hasMessages = currentMessages.length > 0;

  /*
   * ============================
   * Upload
   * ============================
   */

  const handleOpenUpload = () => {
    setIsUploadOpen(true);
  };

  const handleCloseUpload = () => {
    setIsUploadOpen(false);
  };

  /*
   * Handle ALL uploaded files.
   */
  const handleUploadComplete = (
    files: File[],
    uploadedDocs: UploadResponse[]
  ) => {
    if (files.length > 0) {
      const newDocuments: UploadedDocument[] =
        files.map((file, index) => {
          const uploadedDoc = uploadedDocs[index];

          return {
            id: crypto.randomUUID(),
            name: uploadedDoc?.filename ?? file.name,
            url: URL.createObjectURL(file),
          };
        });

      /*
       * Preserve previously uploaded documents.
       */
      setUploadedDocuments((current) => [
        ...current,
        ...newDocuments,
      ]);

      /*
       * Automatically select the first newly
       * uploaded PDF.
       */
      if (newDocuments.length > 0) {
        setSelectedDocumentId(newDocuments[0].id);
        setIsRightPanelOpen(true);
      }

      showToast(
        newDocuments.length === 1
          ? `Successfully indexed ${newDocuments[0].name}`
          : `Successfully indexed ${newDocuments.length} PDFs`
      );
    }

    /*
     * Create a chat if one doesn't exist yet.
     */
    if (!selectedConversationId) {
      handleNewChat();
    }
  };

  /*
   * ============================
   * New Chat
   * ============================
   */

  const handleNewChat = () => {
    const conversationId = crypto.randomUUID();

    const newConversation: ConversationItem = {
      id: conversationId,
      title: "",
    };

    setConversations((current) => [
      newConversation,
      ...current,
    ]);

    setSelectedConversationId(conversationId);

    setMessagesByConversation((current) => ({
      ...current,
      [conversationId]: [],
    }));

    window.setTimeout(() => {
      setFocusKey((key) => key + 1);
    }, 50);
  };

  /*
   * ============================
   * Select Conversation
   * ============================
   */

  const handleSelectConversation = (
    conversationId: string
  ) => {
    setSelectedConversationId(conversationId);
  };

  /*
   * ============================
   * Delete Conversation
   * ============================
   */

  const handleDeleteConversation = (
    conversationId: string
  ) => {
    const remainingConversations =
      conversations.filter(
        (conversation) =>
          conversation.id !== conversationId
      );

    setConversations(remainingConversations);

    setMessagesByConversation((current) => {
      const next = { ...current };

      delete next[conversationId];

      return next;
    });

    if (selectedConversationId === conversationId) {
      setSelectedConversationId(null);
    }
  };

  /*
   * ============================
   * Conversation Title
   * ============================
   */

  function formatConversationTitle(text: string) {
    if (!text) return "";

    let title = text.trim();

    const match = title.match(/^(.*?[.?!])\s/);

    if (match && match[1]) {
      title = match[1];
    }

    title = title
      .replace(/[\n\r]+/g, " ")
      .trim();

    title = title.replace(/[.?!]+$/, "");

    if (title.length > 40) {
      return `${title.slice(0, 40).trim()}...`;
    }

    return title;
  }

  /*
   * ============================
   * Send Message
   * ============================
   */

  const handleSend = async (content: string) => {
    if (!selectedConversationId) {
      return;
    }

    const conversationId = selectedConversationId;
    const previousMessages = messagesByConversation[conversationId] ?? [];
    const isFirstAssistantReply = !previousMessages.some(
      (message) => message.role === "assistant"
    );

    const nextMessage: ChatMessage = {
      content,
      id: crypto.randomUUID(),
      role: "user",
    };

    setMessagesByConversation((prev) => {
      const previousMessages =
        prev[conversationId] ?? [];

      const newMessages = [
        ...previousMessages,
        nextMessage,
      ];

      const next = {
        ...prev,
        [conversationId]: newMessages,
      };

      /*
       * First question becomes the chat title.
       */
      const isFirstUserMessage =
        previousMessages.length === 0;

      if (isFirstUserMessage) {
        const newTitle =
          formatConversationTitle(content);

        setConversations((current) =>
          current.map((conversation) =>
            conversation.id === conversationId
              ? {
                  ...conversation,
                  title: newTitle,
                }
              : conversation
          )
        );
      }

      return next;
    });

    setIsGenerating(true);

    try {
      const response = await askQuestion({
        question: content,
        is_first_message: isFirstAssistantReply,
      });

      const aiMessage: ChatMessage = {
        content: response.answer,
        id: crypto.randomUUID(),
        role: "assistant",
      };

      setMessagesByConversation((prev) => {
        const previousMessages =
          prev[conversationId] ?? [];

        return {
          ...prev,
          [conversationId]: [
            ...previousMessages,
            aiMessage,
          ],
        };
      });
    } catch (err) {
      console.error("Chat error:", err);
      showToast(getApiErrorMessage(err, "Failed to get a response from Lumora."));
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <>
      {/* =====================================================
          MAIN WORKSPACE
          IMPORTANT:
          - h-full
          - min-h-0
          - overflow-hidden
          - minmax(0,1fr)
          Prevents the browser/page itself from scrolling.
      ===================================================== */}

      <section
        className={`
          grid
          h-full
          min-h-0
          w-full
          gap-5
          overflow-hidden
          ${
            isRightPanelOpen
              ? "lg:grid-cols-[280px_minmax(0,1fr)_auto]"
              : "lg:grid-cols-[280px_minmax(0,1fr)]"
          }
        `}
      >
        {/* =================================================
            LEFT SIDEBAR
        ================================================= */}

        <div className="h-full min-h-0 overflow-hidden">
          <Sidebar
            conversations={conversations}
            onOpenUpload={handleOpenUpload}
            onSelectConversation={
              handleSelectConversation
            }
            onDeleteConversation={
              handleDeleteConversation
            }
            selectedConversationId={
              selectedConversationId
            }
          />
        </div>

        {/* =================================================
            MAIN CHAT
        ================================================= */}

        <div
          className="
            flex
            h-full
            min-h-0
            min-w-0
            flex-col
            overflow-hidden
            rounded-[2rem]
            border
            border-white/10
            bg-white/[0.045]
            shadow-[0_18px_60px_rgba(0,0,0,0.22)]
            backdrop-blur-xl
          "
        >
          {/* ============================
              HEADER
          ============================ */}

          <header
            className="
              flex
              shrink-0
              items-center
              justify-between
              gap-4
              border-b
              border-white/10
              px-5
              py-4
            "
          >
            <div className="min-w-0">
              {hasMessages &&
              selectedConversation?.title ? (
                <h1
                  className="
                    truncate
                    font-heading
                    text-xl
                    font-semibold
                    text-white
                  "
                >
                  {selectedConversation.title}
                </h1>
              ) : null}
            </div>

            <div className="ml-auto flex shrink-0 items-center gap-2">
              {/* Open Documents */}

              {!isRightPanelOpen &&
              uploadedDocuments.length > 0 ? (
                <button
                  onClick={() =>
                    setIsRightPanelOpen(true)
                  }
                  className="
                    grid
                    h-10
                    w-10
                    place-items-center
                    rounded-full
                    border
                    border-white/10
                    bg-white/[0.06]
                    text-zinc-300
                    transition
                    hover:bg-white/10
                    hover:text-white
                  "
                  title="Open Documents"
                  type="button"
                >
                  <PanelRightOpen size={18} />
                </button>
              ) : null}

              {/* New Chat */}

              <Button
                size="sm"
                variant="secondary"
                onClick={handleNewChat}
              >
                <MessageSquareText size={16} />
                New Chat
              </Button>

              {/* User */}

              <button
                aria-label="User menu"
                className="
                  grid
                  h-10
                  w-10
                  place-items-center
                  rounded-full
                  border
                  border-white/10
                  bg-white/[0.06]
                  text-zinc-300
                  transition
                  hover:bg-white/10
                  hover:text-white
                "
                type="button"
              >
                <CircleUserRound size={20} />
              </button>
            </div>
          </header>

          {/* ============================
              CHAT BODY
          ============================ */}

          <div
            className="
              flex
              min-h-0
              flex-1
              flex-col
              overflow-hidden
            "
          >
            {/* ONLY THIS AREA SCROLLS */}

            <div
              className="
                min-h-0
                min-w-0
                flex-1
                overflow-y-auto
                overflow-x-hidden
                px-4
                py-6
                sm:px-6
              "
            >
              {currentMessages.length === 0 ? (
                /*
                 * Empty state
                 */
                <div
                  className="
                    flex
                    h-full
                    min-h-0
                    items-center
                    justify-center
                  "
                >
                  <div className="max-w-xl text-center">
                    <div
                      className="
                        mx-auto
                        mb-5
                        grid
                        h-14
                        w-14
                        place-items-center
                        rounded-2xl
                        bg-violet-500/10
                        text-violet-300
                      "
                    >
                      <Sparkles size={24} />
                    </div>

                    <h2
                      className="
                        font-heading
                        text-2xl
                        font-semibold
                        text-white
                      "
                    >
                      Hi! I'm Lumora.
                    </h2>

                    <p
                      className="
                        mt-2
                        text-sm
                        text-zinc-400
                      "
                    >
                      Ask questions about your
                      indexed documents.
                    </p>
                  </div>
                </div>
              ) : (
                /*
                 * Messages
                 */
                <div className="space-y-6 pb-4">
                  {currentMessages.map((message) => (
                    <Message
                      key={message.id}
                      message={message}
                    />
                  ))}

                  {isGenerating && (
                    <div
                      className="
                        flex
                        items-center
                        pl-4
                        text-sm
                        text-zinc-400
                      "
                    >
                      <Loader2
                        className="mr-2 animate-spin"
                        size={16}
                      />

                      Lumora is thinking...
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </div>
              )}
            </div>

            {/* ============================
                CHAT INPUT
            ============================ */}

            <div
              className="
                shrink-0
                border-t
                border-white/10
                bg-white/[0.02]
                p-4
                sm:p-5
              "
            >
              <ChatInput
                onSend={handleSend}
                focusKey={focusKey}
                disabled={isGenerating}
              />
            </div>
          </div>
        </div>

        {/* =================================================
            RIGHT DOCUMENT PANEL
        ================================================= */}

        {isRightPanelOpen ? (
          <div className="h-full min-h-0 overflow-hidden">
            <RightPanel
              documents={uploadedDocuments}
              selectedDocumentId={
                selectedDocumentId
              }
              onSelectDocument={
                setSelectedDocumentId
              }
              onClose={() =>
                setIsRightPanelOpen(false)
              }
            />
          </div>
        ) : null}
      </section>

      {/* =====================================================
          TOAST
      ===================================================== */}

      {toastMessage ? (
        <div
          aria-live="polite"
          className="
            fixed
            right-6
            top-6
            z-50
            rounded-lg
            bg-zinc-900/90
            px-4
            py-2
            text-sm
            text-white
            shadow-lg
            backdrop-blur-md
          "
        >
          {toastMessage}
        </div>
      ) : null}

      {/* =====================================================
          UPLOAD MODAL
      ===================================================== */}

      <UploadModal
        isOpen={isUploadOpen}
        onClose={handleCloseUpload}
        onUploadComplete={
          handleUploadComplete
        }
      />
    </>
  );
}
