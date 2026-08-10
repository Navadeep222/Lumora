import {
  Home,
  MessageSquareText,
  Trash2,
  Upload,
} from "lucide-react";
import { Link } from "react-router-dom";

import Button from "../common/Button";

type ConversationItem = {
  id: string;
  title: string;
};

type SidebarProps = {
  conversations: ConversationItem[];
  onDeleteConversation: (conversationId: string) => void;
  onOpenUpload: () => void;
  onSelectConversation: (conversationId: string) => void;
  selectedConversationId: string | null;
};

export default function Sidebar({
  conversations,
  onDeleteConversation,
  onOpenUpload,
  onSelectConversation,
  selectedConversationId,
}: SidebarProps) {
  return (
    <aside
      className="
        flex
        h-full
        min-h-0
        flex-col
        overflow-hidden
        rounded-[2rem]
        border
        border-white/10
        bg-white/[0.045]
        p-5
        shadow-[0_18px_60px_rgba(0,0,0,0.22)]
        backdrop-blur-xl
      "
    >
      {/* HOME */}
      <Link
        to="/"
        className="
          flex
          shrink-0
          items-center
          gap-3
          rounded-xl
          px-3
          py-3
          text-left
          text-zinc-400
          transition
          hover:bg-white/[0.06]
          hover:text-white
        "
      >
        <Home size={18} />
        <span className="text-sm font-medium">
          Home
        </span>
      </Link>

      {/* UPLOAD */}
      <Button
        onClick={onOpenUpload}
        variant="primary"
        className="mt-4 w-full shrink-0"
      >
        <Upload size={17} />
        Upload PDF
      </Button>

      {/* CHAT SESSIONS */}
      <div className="mt-8 flex min-h-0 flex-1 flex-col">
        <p
          className="
            shrink-0
            px-2
            text-xs
            font-semibold
            uppercase
            tracking-[0.18em]
            text-zinc-500
          "
        >
          Chat Sessions
        </p>

        {/* ONLY CHAT SESSION LIST SCROLLS */}
        <div
          className="
            mt-3
            min-h-0
            flex-1
            overflow-y-auto
            overflow-x-hidden
            pr-1
          "
        >
          <div className="space-y-1">
            {conversations.length > 0 ? (
              conversations.map((conversation) => (
                <div
                  key={conversation.id}
                  className={[
                    "group flex w-full items-center justify-between gap-3 rounded-2xl px-3 py-3 text-left text-sm font-medium transition duration-200",
                    conversation.id === selectedConversationId
                      ? "bg-white/[0.10] text-white"
                      : "text-zinc-400 hover:bg-white/10 hover:text-white",
                  ].join(" ")}
                >
                  <button
                    className="
                      flex
                      min-w-0
                      flex-1
                      items-center
                      gap-3
                      text-left
                    "
                    onClick={() =>
                      onSelectConversation(conversation.id)
                    }
                    type="button"
                  >
                    <MessageSquareText
                      size={17}
                      className="shrink-0"
                    />

                    <span className="truncate">
                      {conversation.title || "New Chat"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onDeleteConversation(conversation.id)
                    }
                    className="
                      grid
                      h-8
                      w-8
                      shrink-0
                      place-items-center
                      rounded-full
                      text-zinc-400
                      opacity-0
                      transition
                      duration-200
                      group-hover:opacity-100
                      hover:bg-white/10
                      hover:text-white
                    "
                    aria-label={`Delete conversation ${conversation.title}`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))
            ) : (
              <div
                className="
                  rounded-2xl
                  border
                  border-white/10
                  bg-white/[0.03]
                  px-3
                  py-4
                  text-center
                  text-sm
                  text-zinc-500
                "
              >
                Start a new chat.
              </div>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}