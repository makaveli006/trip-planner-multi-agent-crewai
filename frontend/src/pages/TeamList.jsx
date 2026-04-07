import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { teamApi, agentApi } from "../services/api";
import { Plus, Users, Pencil, Trash2 } from "lucide-react";

export default function TeamList() {
  const [teams, setTeams] = useState([]);
  const [agents, setAgents] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    teamApi
      .list()
      .then((r) => setTeams(r.data))
      .catch(() => {});
    agentApi
      .list()
      .then((r) => setAgents(r.data))
      .catch(() => {});
  }, []);

  const getAgentName = (id) =>
    agents.find((a) => a.id === id)?.name || `Agent #${id}`;

  const handleDelete = async (id) => {
    await teamApi.delete(id);
    setTeams((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Teams</h1>
          <p className="text-gray-500 text-sm">
            Organize agents into collaborative teams
          </p>
        </div>
        <Link
          to="/teams/new"
          className="bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-600 flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Create Team
        </Link>
      </div>

      {teams.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-lg mb-2">No teams yet</p>
          <p className="text-sm">
            Create agents first, then assemble them into a team.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {teams.map((team) => (
            <div
              key={team.id}
              className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="bg-emerald-50 p-2 rounded-lg">
                  <Users className="w-5 h-5 text-emerald-500" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{team.name}</h3>
                  <p className="text-xs text-gray-500">
                    Lead: {getAgentName(team.team_lead_id)} ·{" "}
                    {team.agent_ids.length} members
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-1">
                {team.agent_ids.map((id) => (
                  <span
                    key={id}
                    className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded"
                  >
                    {getAgentName(id)}
                  </span>
                ))}
              </div>
              <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-end gap-1.5">
                <button
                  onClick={() => navigate(`/teams/${team.id}/edit`)}
                  title="Edit team"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50 hover:text-gray-900 transition-all shadow-sm"
                >
                  <Pencil className="w-3 h-3" />
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(team.id)}
                  title="Delete team"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-red-200 text-red-500 hover:bg-red-50 hover:border-red-300 hover:text-red-700 transition-all shadow-sm"
                >
                  <Trash2 className="w-3 h-3" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
