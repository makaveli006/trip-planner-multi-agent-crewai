import { Pencil, Trash2 } from "lucide-react";

const vibeColors = {
  Professional: "bg-blue-100 text-blue-700",
  Friendly: "bg-green-100 text-green-700",
  Creative: "bg-purple-100 text-purple-700",
  Concise: "bg-gray-100 text-gray-700",
  Casual: "bg-yellow-100 text-yellow-700",
  Expert: "bg-red-100 text-red-700",
};

export default function AgentCard({ agent, onEdit, onDelete }) {
  const avatarUrl = `https://api.dicebear.com/9.x/${agent.avatar_style?.toLowerCase() || "bottts"}/svg?seed=${encodeURIComponent(agent.name)}`;

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start gap-4">
        <img
          src={avatarUrl}
          alt={agent.name}
          className="w-14 h-14 rounded-full bg-gray-100 p-1"
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold text-gray-900 truncate">
              {agent.name}
            </h3>
            <span
              className={`text-xs px-2 py-0.5 rounded-full font-medium ${vibeColors[agent.vibe] || vibeColors.Professional}`}
            >
              {agent.vibe}
            </span>
          </div>
          <p className="text-sm text-gray-600 mb-2">{agent.role}</p>
          <p className="text-xs text-gray-400 line-clamp-2">{agent.goal}</p>
          {agent.tools?.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-3">
              {agent.tools.map((tool) => (
                <span
                  key={tool}
                  className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded"
                >
                  {tool}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
      {(onEdit || onDelete) && (
        <div className="flex items-center justify-end gap-1.5 mt-4 pt-3 border-t border-gray-100">
          {onEdit && (
            <button
              onClick={() => onEdit(agent)}
              title="Edit agent"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50 hover:text-gray-900 transition-all shadow-sm"
            >
              <Pencil className="w-3 h-3" />
              Edit
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(agent.id)}
              title="Delete agent"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-red-200 text-red-500 hover:bg-red-50 hover:border-red-300 hover:text-red-700 transition-all shadow-sm"
            >
              <Trash2 className="w-3 h-3" />
              Delete
            </button>
          )}
        </div>
      )}
    </div>
  );
}
