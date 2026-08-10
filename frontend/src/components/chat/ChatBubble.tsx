import type { ChatMessage } from "./Message";
import Message from "./Message";

type ChatBubbleProps = {
  message: ChatMessage;
};

export default function ChatBubble({ message }: ChatBubbleProps) {
  return <Message message={message} />;
}
