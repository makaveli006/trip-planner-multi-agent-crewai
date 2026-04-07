import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { tripApi } from "../services/api";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  ArrowLeft,
  RefreshCw,
  Mail,
  Send,
  X,
  Plus,
  CheckCircle,
  XCircle,
  Loader2,
} from "lucide-react";

export default function TripResults() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [trip, setTrip] = useState(null);
  const [activeTab, setActiveTab] = useState("suppliers");
  const [retrying, setRetrying] = useState(false);

  // Email prompt state
  const [emailPromptOpen, setEmailPromptOpen] = useState(false);
  const [emailInput, setEmailInput] = useState("");
  const [emailList, setEmailList] = useState([]);
  const [sending, setSending] = useState(false);
  const [sendResults, setSendResults] = useState(null);

  const handleRetry = async () => {
    setRetrying(true);
    try {
      await tripApi.retry(id);
      navigate(`/trips/${id}/chat`);
    } catch {
      setRetrying(false);
    }
  };

  useEffect(() => {
    tripApi
      .get(id)
      .then((r) => setTrip(r.data))
      .catch(() => {});
  }, [id]);

  const addEmail = () => {
    const trimmed = emailInput.trim();
    if (!trimmed) return;
    // Split by comma or space to support pasting multiple at once
    const parts = trimmed.split(/[\s,;]+/).filter(Boolean);
    const valid = parts.filter((e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e));
    if (valid.length === 0) return;
    setEmailList((prev) => [...new Set([...prev, ...valid])]);
    setEmailInput("");
  };

  const removeEmail = (email) => {
    setEmailList((prev) => prev.filter((e) => e !== email));
    setSendResults(null);
  };

  const handleSend = async () => {
    if (emailList.length === 0) return;
    setSending(true);
    setSendResults(null);
    try {
      const res = await tripApi.sendReport(id, emailList);
      setSendResults(res.data.results);
    } catch {
      setSendResults([
        { email: "all", status: "failed", note: "Request failed" },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addEmail();
    }
  };

  if (!trip) {
    return <div className="p-8 text-center text-gray-400">Loading...</div>;
  }

  const tabs = [
    { key: "suppliers", label: "Suppliers" },
    { key: "itinerary", label: "Itinerary" },
    { key: "emails", label: "Emails" },
  ];

  const getContent = () => {
    const raw = {
      suppliers: trip.supplier_results,
      itinerary: trip.itinerary_results,
      emails: trip.email_results,
    }[activeTab];

    if (!raw) return "No data available yet.";
    try {
      const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
      return parsed.content || JSON.stringify(parsed, null, 2);
    } catch {
      return String(raw);
    }
  };

  const statusColors = {
    pending: "bg-gray-100 text-gray-600",
    running: "bg-yellow-100 text-yellow-700",
    completed: "bg-green-100 text-green-700",
    failed: "bg-red-100 text-red-600",
  };

  const hasResults =
    trip.supplier_results || trip.itinerary_results || trip.email_results;

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <Link
        to="/trips"
        className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4"
      >
        <ArrowLeft className="w-4 h-4" /> Back to trips
      </Link>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {trip.destination}
          </h1>
          <p className="text-sm text-gray-500">
            {trip.start_date} to {trip.end_date}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span
            className={`text-xs px-3 py-1 rounded-full font-medium ${statusColors[trip.status] || statusColors.pending}`}
          >
            {trip.status}
          </span>
          {trip.status === "failed" && (
            <button
              onClick={handleRetry}
              disabled={retrying}
              className="flex items-center gap-1.5 text-sm px-3 py-1.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              {retrying ? "Resetting..." : "Retry"}
            </button>
          )}
        </div>
      </div>

      {trip.requirements && (
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <p className="text-sm text-gray-600">{trip.requirements}</p>
        </div>
      )}

      <div className="flex gap-1 mb-4 border-b border-gray-200">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab.key
                ? "border-emerald-500 text-emerald-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="prose prose-sm max-w-none">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {getContent()}
          </ReactMarkdown>
        </div>
      </div>

      {/* ── Email Report Prompt ─────────────────────────────────────── */}
      {hasResults && !emailPromptOpen && !sendResults && (
        <div className="mt-8 flex items-center justify-between bg-gradient-to-r from-slate-800 to-emerald-900 text-white rounded-2xl px-6 py-5 shadow-lg">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center">
              <Mail className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <p className="font-semibold text-sm">
                Want this report in your inbox?
              </p>
              <p className="text-xs text-slate-300 mt-0.5">
                I'll send a beautifully formatted HTML summary to your email.
              </p>
            </div>
          </div>
          <button
            onClick={() => setEmailPromptOpen(true)}
            className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors shadow"
          >
            <Send className="w-4 h-4" /> Send Report
          </button>
        </div>
      )}

      {/* ── Email Input Panel ───────────────────────────────────────── */}
      {hasResults && emailPromptOpen && !sendResults && (
        <div className="mt-8 bg-white border border-gray-200 rounded-2xl shadow-lg overflow-hidden">
          {/* Panel header */}
          <div className="flex items-center justify-between bg-gradient-to-r from-slate-800 to-emerald-900 px-6 py-4">
            <div className="flex items-center gap-3">
              <Mail className="w-5 h-5 text-emerald-400" />
              <span className="font-semibold text-white text-sm">
                Send Trip Report
              </span>
            </div>
            <button
              onClick={() => {
                setEmailPromptOpen(false);
                setEmailList([]);
                setEmailInput("");
              }}
              className="text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-6">
            <p className="text-sm text-gray-500 mb-4">
              Enter one or more email addresses — separate with{" "}
              <kbd className="bg-gray-100 px-1.5 py-0.5 rounded text-xs">
                Enter
              </kbd>{" "}
              or{" "}
              <kbd className="bg-gray-100 px-1.5 py-0.5 rounded text-xs">,</kbd>
            </p>

            {/* Input row */}
            <div className="flex gap-2 mb-4">
              <input
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="name@company.com"
                className="flex-1 border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent"
              />
              <button
                onClick={addEmail}
                className="flex items-center gap-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium px-4 py-2.5 rounded-xl transition-colors"
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            </div>

            {/* Email chips */}
            {emailList.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-5">
                {emailList.map((email) => (
                  <span
                    key={email}
                    className="flex items-center gap-1.5 bg-emerald-50 text-emerald-800 text-xs font-medium px-3 py-1.5 rounded-full border border-emerald-200"
                  >
                    {email}
                    <button
                      onClick={() => removeEmail(email)}
                      className="text-emerald-400 hover:text-emerald-700"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={handleSend}
                disabled={sending || emailList.length === 0}
                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-sm font-semibold px-6 py-2.5 rounded-xl transition-colors shadow"
              >
                {sending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Sending…
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" /> Send to {emailList.length}{" "}
                    recipient{emailList.length !== 1 ? "s" : ""}
                  </>
                )}
              </button>
              <button
                onClick={() => {
                  setEmailPromptOpen(false);
                  setEmailList([]);
                  setEmailInput("");
                }}
                className="text-sm text-gray-500 hover:text-gray-700 px-4 py-2.5"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Send Results ────────────────────────────────────────────── */}
      {sendResults && (
        <div className="mt-8 bg-white border border-gray-200 rounded-2xl shadow overflow-hidden">
          <div className="bg-gradient-to-r from-slate-800 to-emerald-900 px-6 py-4 flex items-center gap-3">
            <Mail className="w-5 h-5 text-emerald-400" />
            <span className="text-white font-semibold text-sm">
              Email Delivery Report
            </span>
          </div>
          <div className="p-6 space-y-3">
            {sendResults.map((r, i) => (
              <div
                key={i}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm ${
                  r.status === "sent"
                    ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                    : "bg-red-50 text-red-800 border border-red-200"
                }`}
              >
                {r.status === "sent" ? (
                  <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                ) : (
                  <XCircle className="w-4 h-4 text-red-400 shrink-0" />
                )}
                <span className="font-medium">{r.email}</span>
                {r.note && (
                  <span className="ml-auto text-xs opacity-70">{r.note}</span>
                )}
                <span
                  className={`ml-auto text-xs font-semibold uppercase ${r.status === "sent" ? "text-emerald-600" : "text-red-500"}`}
                >
                  {r.status}
                </span>
              </div>
            ))}
            <button
              onClick={() => {
                setSendResults(null);
                setEmailPromptOpen(false);
                setEmailList([]);
              }}
              className="mt-2 text-sm text-gray-400 hover:text-gray-600"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
