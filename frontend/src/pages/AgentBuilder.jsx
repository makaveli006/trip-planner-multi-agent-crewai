import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { agentApi } from "../services/api";

const vibes = [
  "Professional",
  "Friendly",
  "Creative",
  "Concise",
  "Casual",
  "Expert",
];
const avatarStyles = [
  "bottts",
  "adventurer",
  "lorelei",
  "fun-emoji",
  "thumbs",
  "pixel-art",
];
const toolOptions = [
  {
    id: "web_search",
    label: "Web Search",
    desc: "Search the internet with Tavily",
  },
  {
    id: "website_scraper",
    label: "Website Scraper",
    desc: "Extract content from web pages",
  },
  {
    id: "email_sender",
    label: "Email Sender",
    desc: "Send professional emails via SMTP",
  },
];

export default function AgentBuilder() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);
  const [form, setForm] = useState({
    name: "",
    role: "",
    goal: "",
    backstory: "",
    vibe: "Professional",
    avatar_style: "bottts",
    tools: [],
  });
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(isEdit);

  useEffect(() => {
    if (!isEdit) return;
    agentApi
      .get(id)
      .then((r) => {
        const a = r.data;
        setForm({
          name: a.name,
          role: a.role,
          goal: a.goal,
          backstory: a.backstory,
          vibe: a.vibe || "Professional",
          avatar_style: a.avatar_style || "bottts",
          tools: a.tools || [],
        });
        setLoading(false);
      })
      .catch(() => navigate("/agents"));
  }, [id, isEdit, navigate]);

  const update = (field, value) =>
    setForm((prev) => ({ ...prev, [field]: value }));
  const toggleTool = (id) =>
    setForm((prev) => ({
      ...prev,
      tools: prev.tools.includes(id)
        ? prev.tools.filter((t) => t !== id)
        : [...prev.tools, id],
    }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (isEdit) {
        await agentApi.update(id, form);
      } else {
        await agentApi.create(form);
      }
      navigate("/agents");
    } catch {
      setSaving(false);
    }
  };

  const avatarUrl = `https://api.dicebear.com/9.x/${form.avatar_style}/svg?seed=${encodeURIComponent(form.name || "agent")}`;

  if (loading)
    return <div className="p-8 text-center text-gray-400">Loading...</div>;

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        {isEdit ? "Edit Agent" : "Create Agent"}
      </h1>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-3 gap-8"
      >
        {/* Form */}
        <div className="lg:col-span-2 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Name
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              placeholder="e.g. Blake"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Role
            </label>
            <input
              type="text"
              required
              value={form.role}
              onChange={(e) => update("role", e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              placeholder="e.g. Supplier Research Specialist"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Goal
            </label>
            <textarea
              required
              value={form.goal}
              onChange={(e) => update("goal", e.target.value)}
              rows={2}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              placeholder="What should this agent achieve?"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Backstory
            </label>
            <textarea
              required
              value={form.backstory}
              onChange={(e) => update("backstory", e.target.value)}
              rows={3}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              placeholder="Describe this agent's background and expertise..."
            />
          </div>

          {/* Avatar Style */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Avatar Style
            </label>
            <div className="flex gap-3 flex-wrap">
              {avatarStyles.map((style) => (
                <button
                  key={style}
                  type="button"
                  onClick={() => update("avatar_style", style)}
                  className={`flex flex-col items-center p-2 rounded-lg border-2 transition-colors ${
                    form.avatar_style === style
                      ? "border-emerald-500 bg-emerald-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <img
                    src={`https://api.dicebear.com/9.x/${style}/svg?seed=${encodeURIComponent(form.name || "agent")}`}
                    alt={style}
                    className="w-10 h-10"
                  />
                  <span className="text-xs mt-1 text-gray-600 capitalize">
                    {style}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Vibe */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Vibe
            </label>
            <div className="flex gap-2 flex-wrap">
              {vibes.map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => update("vibe", v)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                    form.vibe === v
                      ? "bg-emerald-500 text-white border-emerald-500"
                      : "bg-white text-gray-600 border-gray-300 hover:border-gray-400"
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          {/* Tools */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tools
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {toolOptions.map((tool) => (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => toggleTool(tool.id)}
                  className={`text-left p-3 rounded-lg border-2 transition-colors ${
                    form.tools.includes(tool.id)
                      ? "border-emerald-500 bg-emerald-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <p className="text-sm font-medium text-gray-800">
                    {tool.label}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">{tool.desc}</p>
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="bg-emerald-500 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-emerald-600 disabled:opacity-50"
          >
            {saving
              ? isEdit
                ? "Saving..."
                : "Creating..."
              : isEdit
                ? "Save Changes"
                : "Create Agent"}
          </button>
        </div>

        {/* Live Preview */}
        <div className="hidden lg:block">
          <div className="sticky top-8 bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="text-sm font-medium text-gray-500 mb-4">Preview</h3>
            <div className="text-center">
              <img
                src={avatarUrl}
                alt="preview"
                className="w-20 h-20 mx-auto rounded-full bg-gray-100 p-2 mb-3"
              />
              <h4 className="font-semibold text-gray-900">
                {form.name || "Agent Name"}
              </h4>
              <p className="text-sm text-gray-500 mt-1">
                {form.role || "Role"}
              </p>
              <span className="inline-block mt-2 text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">
                {form.vibe}
              </span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
