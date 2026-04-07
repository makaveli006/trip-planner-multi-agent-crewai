import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const agentStyles = {
  Blake: {
    bg: "bg-blue-50",
    border: "border-blue-200",
    badge: "bg-blue-100 text-blue-700",
    avatar: "bottts",
  },
  Leo: {
    bg: "bg-amber-50",
    border: "border-amber-200",
    badge: "bg-amber-100 text-amber-700",
    avatar: "bottts",
  },
  Mia: {
    bg: "bg-pink-50",
    border: "border-pink-200",
    badge: "bg-pink-100 text-pink-700",
    avatar: "bottts",
  },
  system: {
    bg: "bg-gray-50",
    border: "border-gray-200",
    badge: "bg-gray-100 text-gray-600",
    avatar: "shapes",
  },
};

export default function ChatMessage({ message }) {
  const style = agentStyles[message.agent] || agentStyles.system;
  const avatarUrl = `https://api.dicebear.com/9.x/${style.avatar}/svg?seed=${encodeURIComponent(message.agent)}`;

  return (
    <div className={`rounded-lg border p-4 ${style.bg} ${style.border}`}>
      <div className="flex items-center gap-2 mb-2">
        <img
          src={avatarUrl}
          alt={message.agent}
          className="w-8 h-8 rounded-full bg-white p-0.5"
        />
        <span
          className={`text-xs font-semibold px-2 py-0.5 rounded-full ${style.badge}`}
        >
          {message.agent}
        </span>
        <span className="text-xs text-gray-400 capitalize">{message.type}</span>
      </div>
      <div className="prose prose-sm max-w-none">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>
          {message.content}
        </ReactMarkdown>
      </div>
    </div>
  );
}
