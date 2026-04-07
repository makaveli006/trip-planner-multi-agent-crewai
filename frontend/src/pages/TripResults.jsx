import { useEffect, useState, useCallback, useRef } from "react";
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
  const [runElapsed, setRunElapsed] = useState(0);
  const pollRef = useRef(null);
  const elapsedRef = useRef(null);
  const startRef = useRef(null);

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

  const fetchTrip = useCallback(() => {
    tripApi
      .get(id)
      .then((r) => setTrip(r.data))
      .catch(() => {});
  }, [id]);

  // Poll while running/pending — auto-renders results when status changes
  useEffect(() => {
    if (!trip) return;
    if (trip.status === "running" || trip.status === "pending") {
      if (!startRef.current) startRef.current = Date.now();
      elapsedRef.current = setInterval(
        () => setRunElapsed(Math.floor((Date.now() - startRef.current) / 1000)),
        1000,
      );
      pollRef.current = setInterval(() => {
        tripApi
          .get(id)
          .then((r) => setTrip(r.data))
          .catch(() => {});
      }, 2000);
    } else {
      clearInterval(pollRef.current);
      clearInterval(elapsedRef.current);
    }
    return () => {
      clearInterval(pollRef.current);
      clearInterval(elapsedRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trip?.status, id]);

  useEffect(() => {
    fetchTrip();
  }, [fetchTrip]);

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

  const fmtElapsed = (s) =>
    s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${s % 60}s`;

  // --- Running / pending: polling progress view (no WebSocket) ---
  if (trip.status === "running" || trip.status === "pending") {
    const RUN_STEPS = [
      {
        key: "Blake",
        role: "Supplier Research",
        emoji: "\uD83D\uDD0D",
        bg: "bg-blue-50",
        dot: "bg-blue-500",
        ring: "ring-blue-300",
        label: "text-blue-600",
      },
      {
        key: "Leo",
        role: "Trip Planning",
        emoji: "\uD83D\uDDFA\uFE0F",
        bg: "bg-amber-50",
        dot: "bg-amber-500",
        ring: "ring-amber-300",
        label: "text-amber-600",
      },
      {
        key: "Mia",
        role: "Communications",
        emoji: "\u2709\uFE0F",
        bg: "bg-pink-50",
        dot: "bg-pink-500",
        ring: "ring-pink-300",
        label: "text-pink-600",
      },
    ];
    return (
      <div className="p-8 max-w-4xl mx-auto">
        <Link
          to="/trips"
          className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-6"
        >
          <ArrowLeft className="w-4 h-4" /> Back to trips
        </Link>
        <div className="space-y-5">
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-gray-800">
                Planning: {trip.destination}
              </h2>
              <p className="text-xs text-gray-400 mt-0.5">
                Live agent activity — your crew is working right now.
              </p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              {runElapsed > 0 && (
                <span className="text-xs text-gray-400 tabular-nums">
                  {fmtElapsed(runElapsed)}
                </span>
              )}
              <span className="flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full font-medium">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                Live
              </span>
            </div>
          </div>

          {/* Agent pipeline — all steps animating */}
          <div className="flex items-start p-5 bg-white rounded-xl border border-gray-200 shadow-sm">
            {RUN_STEPS.map((step, idx) => (
              <div key={step.key} className="flex items-center flex-1 min-w-0">
                <div className="flex flex-col items-center gap-1.5 flex-shrink-0">
                  <div
                    className={`relative w-11 h-11 rounded-full ${step.bg} flex items-center justify-center text-xl ring-2 ${step.ring} ring-offset-2`}
                  >
                    <span>{step.emoji}</span>
                    <span
                      className={`absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full ${step.dot} animate-ping opacity-75`}
                    />
                  </div>
                  <div className={`text-xs font-semibold ${step.label}`}>
                    {step.key}
                  </div>
                  <div className="text-[10px] text-gray-400">{step.role}</div>
                </div>
                {idx < RUN_STEPS.length - 1 && (
                  <div className="flex-1 h-0.5 mx-3 rounded-full bg-gray-200 animate-pulse" />
                )}
              </div>
            ))}
          </div>

          {/* Banner */}
          <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-emerald-50 via-blue-50 to-purple-50 rounded-xl border border-emerald-200">
            <Loader2 className="w-5 h-5 text-emerald-500 animate-spin flex-shrink-0" />
            <div>
              <p className="text-sm font-semibold text-gray-800">
                Agents are working…
              </p>
              <p className="text-xs text-gray-500 mt-0.5">
                Results will appear automatically when they finish.
              </p>
            </div>
          </div>

          {/* Skeleton cards */}
          {[
            ["w-full", "w-3/4", "w-5/6"],
            ["w-5/6", "w-full", "w-2/3"],
            ["w-4/5", "w-full", "w-3/4"],
          ].map((widths, i) => (
            <div
              key={i}
              className="rounded-lg border border-gray-200 p-4 bg-white"
            >
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-full bg-gray-200 animate-pulse" />
                <div
                  className="w-16 h-4 rounded-full bg-gray-200 animate-pulse"
                  style={{ animationDelay: `${i * 80}ms` }}
                />
                <div className="w-10 h-3 rounded-full bg-gray-100 animate-pulse" />
              </div>
              <div className="space-y-2">
                {widths.map((cls, j) => (
                  <div
                    key={j}
                    className={`h-3 rounded-full bg-gray-200 animate-pulse ${cls}`}
                    style={{ animationDelay: `${i * 80 + j * 60}ms` }}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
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

  // Per-tab accent colours
  const tabStyles = {
    suppliers: {
      hd: "bg-blue-600",
      badge: "text-blue-700",
      even: "bg-blue-50/40",
    },
    itinerary: {
      hd: "bg-amber-600",
      badge: "text-amber-700",
      even: "bg-amber-50/40",
    },
    emails: {
      hd: "bg-purple-700",
      badge: "text-purple-700",
      even: "bg-purple-50/40",
    },
  };
  const ts = tabStyles[activeTab] || tabStyles.suppliers;

  const mdComponents = {
    // Wrap table in a scrollable container so it stays within the card
    table: ({ children }) => (
      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">{children}</table>
      </div>
    ),
    thead: ({ children }) => <thead className={ts.hd}>{children}</thead>,
    th: ({ children }) => (
      <th className="px-5 py-3.5 text-left text-xs font-semibold text-white uppercase tracking-wider whitespace-nowrap first:rounded-tl-xl last:rounded-tr-xl">
        {children}
      </th>
    ),
    tbody: ({ children }) => (
      <tbody className="divide-y divide-gray-100">{children}</tbody>
    ),
    tr: ({ children }) => (
      <tr className="hover:bg-gray-50 transition-colors even:bg-gray-50/60">
        {children}
      </tr>
    ),
    td: ({ children }) => {
      // Detect email status cells and render coloured pill
      const text = typeof children === "string" ? children : "";
      if (
        text.toLowerCase().includes("sent successfully") ||
        text.toLowerCase().includes("email sent")
      ) {
        return (
          <td className="px-5 py-3.5 align-top">
            <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 text-xs font-semibold px-2.5 py-1 rounded-full border border-emerald-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Sent
            </span>
          </td>
        );
      }
      if (
        text.toLowerCase().includes("failed") ||
        text.toLowerCase().includes("bounced")
      ) {
        return (
          <td className="px-5 py-3.5 align-top">
            <span className="inline-flex items-center gap-1 bg-red-50 text-red-700 text-xs font-semibold px-2.5 py-1 rounded-full border border-red-200">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
              Failed
            </span>
          </td>
        );
      }
      if (text === "N/A" || text === "n/a") {
        return (
          <td className="px-5 py-3.5 align-top">
            <span className="text-gray-300 text-xs">—</span>
          </td>
        );
      }
      return (
        <td className="px-5 py-3.5 text-gray-700 align-top leading-snug">
          {children}
        </td>
      );
    },
    strong: ({ children }) => (
      <strong className="font-semibold text-gray-900">{children}</strong>
    ),
    a: ({ href, children }) => (
      <a
        href={href}
        className="text-emerald-600 hover:text-emerald-700 hover:underline"
        target="_blank"
        rel="noopener noreferrer"
      >
        {children}
      </a>
    ),
    p: ({ children }) => (
      <p className="text-sm text-gray-600 leading-relaxed px-1 py-1">
        {children}
      </p>
    ),
    blockquote: ({ children }) => (
      <blockquote className="border-l-4 border-emerald-300 pl-4 italic text-gray-500 my-3 mx-1">
        {children}
      </blockquote>
    ),
  };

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

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <ReactMarkdown remarkPlugins={[remarkGfm]} components={mdComponents}>
          {getContent()}
        </ReactMarkdown>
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
