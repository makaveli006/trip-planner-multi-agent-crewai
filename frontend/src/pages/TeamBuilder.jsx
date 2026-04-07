import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { teamApi, agentApi } from "../services/api";

export default function TeamBuilder() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);
  const [agents, setAgents] = useState([]);
  const [name, setName] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [leadId, setLeadId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(isEdit);

  useEffect(() => {
    agentApi
      .list()
      .then((r) => setAgents(r.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!isEdit) return;
    teamApi
      .get(id)
      .then((r) => {
        const t = r.data;
        setName(t.name);
        setSelectedIds(t.agent_ids || []);
        setLeadId(t.team_lead_id);
        setLoading(false);
      })
      .catch(() => navigate("/teams"));
  }, [id, isEdit, navigate]);

  const toggleAgent = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
    if (leadId === id) setLeadId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!leadId) return;
    setSaving(true);
    try {
      const payload = { name, team_lead_id: leadId, agent_ids: selectedIds };
      if (isEdit) {
        await teamApi.update(id, payload);
      } else {
        await teamApi.create(payload);
      }
      navigate("/teams");
    } catch {
      setSaving(false);
    }
  };

  if (loading)
    return <div className="p-8 text-center text-gray-400">Loading...</div>;

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        {isEdit ? "Edit Team" : "Create Team"}
      </h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Team Name
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
            placeholder="e.g. Guangzhou Trip Squad"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Agents
          </label>
          {agents.length === 0 ? (
            <p className="text-sm text-gray-400">
              No agents available. Create some first.
            </p>
          ) : (
            <div className="space-y-2">
              {agents.map((agent) => {
                const selected = selectedIds.includes(agent.id);
                const avatarUrl = `https://api.dicebear.com/9.x/${agent.avatar_style?.toLowerCase() || "bottts"}/svg?seed=${encodeURIComponent(agent.name)}`;
                return (
                  <div
                    key={agent.id}
                    onClick={() => toggleAgent(agent.id)}
                    className={`flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-colors ${
                      selected
                        ? "border-emerald-500 bg-emerald-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <img
                      src={avatarUrl}
                      alt={agent.name}
                      className="w-10 h-10 rounded-full bg-white p-0.5"
                    />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">
                        {agent.name}
                      </p>
                      <p className="text-xs text-gray-500">{agent.role}</p>
                    </div>
                    {selected && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setLeadId(agent.id);
                        }}
                        className={`text-xs px-2 py-1 rounded-full font-medium ${
                          leadId === agent.id
                            ? "bg-emerald-500 text-white"
                            : "bg-gray-200 text-gray-600 hover:bg-gray-300"
                        }`}
                      >
                        {leadId === agent.id ? "★ Lead" : "Set Lead"}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={saving || selectedIds.length === 0 || !leadId}
          className="bg-emerald-500 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-emerald-600 disabled:opacity-50"
        >
          {saving
            ? isEdit
              ? "Saving..."
              : "Creating..."
            : isEdit
              ? "Save Changes"
              : "Create Team"}
        </button>
      </form>
    </div>
  );
}
