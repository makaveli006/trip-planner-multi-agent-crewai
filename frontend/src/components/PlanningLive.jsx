import { useEffect, useState, useRef } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { useWebSocket } from "../hooks/useWebSocket";
import ChatMessage from "./ChatMessage";

const AGENT_STEPS = [
  {
    key: "Blake",
    role: "Supplier Research",
    emoji: "🔍",
    ring: "ring-blue-400",
    bg: "bg-blue-50",
    dot: "bg-blue-500",
    badge: "bg-blue-100 text-blue-700",
    label: "text-blue-600",
    border: "border-blue-200",
  },
  {
    key: "Leo",
    role: "Trip Planning",
    emoji: "🗺️",
    ring: "ring-amber-400",
    bg: "bg-amber-50",
    dot: "bg-amber-500",
    badge: "bg-amber-100 text-amber-700",
    label: "text-amber-600",
    border: "border-amber-200",
  },
  {
    key: "Mia",
    role: "Communications",
    emoji: "✉️",
    ring: "ring-pink-400",
    bg: "bg-pink-50",
    dot: "bg-pink-500",
    badge: "bg-pink-100 text-pink-700",
    label: "text-pink-600",
    border: "border-pink-200",
  },
];

function AgentPipeline({ currentAgent, isComplete }) {
  const orderMap = { Blake: 0, Leo: 1, Mia: 2 };
  const currentIdx = currentAgent != null ? (orderMap[currentAgent] ?? -1) : -1;

  return (
    <div className="flex items-start p-5 bg-white rounded-xl border border-gray-200 shadow-sm">
      {AGENT_STEPS.map((step, idx) => {
        const isDone = isComplete || currentIdx > idx;
        const isActive = !isComplete && currentIdx === idx;
        const isPending = !isDone && !isActive;
        return (
          <div key={step.key} className="flex items-center flex-1 min-w-0">
            <div className="flex flex-col items-center gap-1.5 flex-shrink-0">
              <div
                className={[
                  "relative w-11 h-11 rounded-full flex items-center justify-center text-xl transition-all duration-500",
                  isDone
                    ? "bg-emerald-100"
                    : isActive
                      ? step.bg
                      : "bg-gray-100",
                  isActive ? `ring-2 ${step.ring} ring-offset-2` : "",
                  isPending ? "opacity-35" : "",
                ].join(" ")}
              >
                {isDone ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                ) : (
                  <span>{step.emoji}</span>
                )}
                {isActive && (
                  <span
                    className={`absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full ${step.dot} animate-ping opacity-75`}
                  />
                )}
              </div>
              <div className="text-center">
                <div
                  className={`text-xs font-semibold ${
                    isDone
                      ? "text-emerald-600"
                      : isActive
                        ? step.label
                        : "text-gray-400"
                  }`}
                >
                  {step.key}
                </div>
                <div
                  className={`text-[10px] ${isPending ? "text-gray-300" : "text-gray-400"}`}
                >
                  {step.role}
                </div>
              </div>
            </div>
            {idx < AGENT_STEPS.length - 1 && (
              <div
                className={`flex-1 h-0.5 mx-3 rounded-full transition-all duration-700 ${
                  isDone ? "bg-emerald-300" : "bg-gray-200"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

function TypingIndicator({ agentKey }) {
  const step = AGENT_STEPS.find((s) => s.key === agentKey) || {
    bg: "bg-gray-50",
    border: "border-gray-200",
    dot: "bg-gray-400",
    badge: "bg-gray-100 text-gray-600",
  };
  return (
    <div className={`rounded-lg border p-4 ${step.bg} ${step.border}`}>
      <div className="flex items-center gap-2 mb-2">
        <img
          src={`https://api.dicebear.com/9.x/bottts/svg?seed=${encodeURIComponent(agentKey)}`}
          alt={agentKey}
          className="w-8 h-8 rounded-full bg-white p-0.5"
        />
        <span
          className={`text-xs font-semibold px-2 py-0.5 rounded-full ${step.badge}`}
        >
          {agentKey}
        </span>
        <span className="text-xs text-gray-400 italic">thinking…</span>
      </div>
      <div className="flex items-center gap-1.5">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className={`w-2 h-2 rounded-full ${step.dot} inline-block animate-bounce`}
            style={{
              animationDelay: `${i * 150}ms`,
              animationDuration: "0.9s",
            }}
          />
        ))}
      </div>
    </div>
  );
}

const SKELETON_WIDTHS = [
  ["w-full", "w-3/4", "w-5/6"],
  ["w-5/6", "w-full", "w-2/3"],
  ["w-4/5", "w-full", "w-3/4"],
];

function WarmingUp({ connected }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-emerald-50 via-blue-50 to-purple-50 rounded-xl border border-emerald-200">
        <Loader2 className="w-5 h-5 text-emerald-500 animate-spin flex-shrink-0" />
        <div>
          <p className="text-sm font-semibold text-gray-800">
            {connected ? "Agents are warming up…" : "Connecting to your crew…"}
          </p>
          <p className="text-xs text-gray-500 mt-0.5">
            {connected
              ? "Your AI team is launching. First results will appear shortly."
              : "Establishing a live channel to your planning crew…"}
          </p>
        </div>
      </div>
      {SKELETON_WIDTHS.map((widths, i) => (
        <div key={i} className="rounded-lg border border-gray-200 p-4 bg-white">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-full bg-gray-200 animate-pulse" />
            <div
              className="w-16 h-4 rounded-full bg-gray-200 animate-pulse"
              style={{ animationDelay: `${i * 80}ms` }}
            />
            <div
              className="w-10 h-3 rounded-full bg-gray-100 animate-pulse"
              style={{ animationDelay: `${i * 80 + 40}ms` }}
            />
          </div>
          <div className="space-y-2">
            {widths.map((w, j) => (
              <div
                key={j}
                className={`h-3 rounded-full bg-gray-200 animate-pulse ${w}`}
                style={{ animationDelay: `${i * 80 + j * 60}ms` }}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * LivePlanningView — self-contained live planning feed.
 * Props:
 *   tripId      — number | string — required, connects to WS immediately
 *   destination — string          — shown in header
 *   onComplete  — () => void      — called when the crew finishes
 *   actions     — ReactNode       — CTA buttons shown after completion
 */
export default function LivePlanningView({
  tripId,
  destination,
  onComplete,
  actions,
}) {
  const { messages, isConnected, isComplete, isDropped, connect } =
    useWebSocket(tripId);

  const lastNonSystem = messages
    .filter((m) => m.agent !== "system")
    .slice(-1)[0];
  const currentAgent = lastNonSystem?.agent ?? null;
  const showWarmup = !isComplete && !isDropped && messages.length === 0;
  const showTyping =
    isConnected && !isComplete && messages.length > 0 && currentAgent;

  const [elapsed, setElapsed] = useState(0);
  const startRef = useRef(Date.now());

  useEffect(() => {
    connect();
  }, [connect]);

  useEffect(() => {
    if (isComplete) {
      if (onComplete) onComplete();
      return;
    }
    const t = setInterval(
      () => setElapsed(Math.floor((Date.now() - startRef.current) / 1000)),
      1000,
    );
    return () => clearInterval(t);
  }, [isComplete, onComplete]);

  const fmt = (s) => (s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${s % 60}s`);

  // Badge shown top-right
  const badge = isComplete ? (
    <span className="flex items-center gap-1.5 text-xs text-gray-500 bg-gray-100 border border-gray-200 px-2.5 py-1 rounded-full font-medium">
      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
      Done
    </span>
  ) : isDropped ? (
    <span className="flex items-center gap-1.5 text-xs text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full font-medium">
      <Loader2 className="w-3 h-3 animate-spin" />
      Working…
    </span>
  ) : isConnected ? (
    <span className="flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full font-medium">
      <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
      Live
    </span>
  ) : null;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">
            Planning: {destination}
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            {isComplete
              ? "Your crew has finished — results are ready."
              : isDropped
                ? "Agents are still working in the background…"
                : "Live agent activity — results appear below as they work."}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {!isComplete && elapsed > 0 && (
            <span className="text-xs text-gray-400 tabular-nums">
              {fmt(elapsed)}
            </span>
          )}
          {badge}
        </div>
      </div>

      {/* Stepper — only green when server confirmed complete */}
      <AgentPipeline currentAgent={currentAgent} isComplete={isComplete} />

      {/* Dropped-connection banner */}
      {isDropped && !isComplete && (
        <div className="flex items-center gap-3 p-4 bg-amber-50 rounded-xl border border-amber-200">
          <Loader2 className="w-5 h-5 text-amber-500 animate-spin flex-shrink-0" />
          <div>
            <p className="text-sm font-semibold text-amber-800">
              Agents are still working…
            </p>
            <p className="text-xs text-amber-600 mt-0.5">
              The live stream ended early but your crew is continuing. Results
              will appear automatically when they finish.
            </p>
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="space-y-3">
        {showWarmup && <WarmingUp connected={isConnected} />}
        {messages.map((msg, i) => (
          <ChatMessage key={i} message={msg} />
        ))}
        {showTyping && <TypingIndicator agentKey={currentAgent} />}
      </div>

      {/* Actions shown after completion */}
      {isComplete && actions && (
        <div className="flex gap-3 pt-2">{actions}</div>
      )}
    </div>
  );
}
