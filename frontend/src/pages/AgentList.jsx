import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { agentApi } from "../services/api";
import AgentCard from "../components/AgentCard";
import { Plus } from "lucide-react";

export default function AgentList() {
  const [agents, setAgents] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    agentApi
      .list()
      .then((r) => setAgents(r.data))
      .catch(() => {});
  }, []);

  const handleDelete = async (id) => {
    await agentApi.delete(id);
    setAgents((prev) => prev.filter((a) => a.id !== id));
  };

  const handleEdit = (agent) => navigate(`/agents/${agent.id}/edit`);

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Agents</h1>
          <p className="text-gray-500 text-sm">Manage your AI agents</p>
        </div>
        <Link
          to="/agents/new"
          className="bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-600 flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Create Agent
        </Link>
      </div>

      {agents.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-lg mb-2">No agents yet</p>
          <p className="text-sm">Create your first AI agent to get started.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {agents.map((agent) => (
            <AgentCard
              key={agent.id}
              agent={agent}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
