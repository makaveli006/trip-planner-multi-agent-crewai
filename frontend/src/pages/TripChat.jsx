import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { tripApi, teamApi } from "../services/api";
import { useWebSocket } from "../hooks/useWebSocket";
import ChatMessage from "../components/ChatMessage";
import { Send, Loader2 } from "lucide-react";

export default function TripChat() {
  const navigate = useNavigate();
  const [teams, setTeams] = useState([]);
  const [teamId, setTeamId] = useState("");
  const [destination, setDestination] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [requirements, setRequirements] = useState("");
  const [tripId, setTripId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const { messages, isConnected, isComplete, connect } = useWebSocket(tripId);

  useEffect(() => {
    teamApi
      .list()
      .then((r) => setTeams(r.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (tripId) connect();
  }, [tripId, connect]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await tripApi.create({
        team_id: parseInt(teamId),
        destination,
        start_date: startDate,
        end_date: endDate,
        requirements,
      });
      setTripId(data.id);
    } catch {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Plan a Trip</h1>
      <p className="text-gray-500 text-sm mb-6">
        Tell us where you're going and our AI agents will handle the rest.
      </p>

      {!tripId ? (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-xl border border-gray-200 p-6 space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Destination
              </label>
              <input
                type="text"
                required
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                placeholder="e.g. Guangzhou, China"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Team
              </label>
              <select
                required
                value={teamId}
                onChange={(e) => setTeamId(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              >
                <option value="">Select a team...</option>
                {teams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Start Date
              </label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                End Date
              </label>
              <input
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Requirements
            </label>
            <textarea
              required
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
              rows={4}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              placeholder="Describe your trip needs... e.g. I'm visiting toy suppliers for a sourcing trip. Need factory inspections, quality checks, and appointment scheduling."
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="bg-emerald-500 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-emerald-600 disabled:opacity-50 flex items-center gap-2"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            {submitting ? "Starting..." : "Start Planning"}
          </button>
        </form>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-3 mb-4">
            <h2 className="text-lg font-semibold text-gray-800">
              Planning: {destination}
            </h2>
            {isConnected && !isComplete && (
              <span className="flex items-center gap-1.5 text-xs text-emerald-600">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                Agents working...
              </span>
            )}
            {isComplete && (
              <span className="text-xs text-gray-500">Completed</span>
            )}
          </div>

          <div className="space-y-3">
            {messages.map((msg, i) => (
              <ChatMessage key={i} message={msg} />
            ))}
          </div>

          {isComplete && (
            <div className="flex gap-3 pt-4">
              <button
                onClick={() => navigate(`/trips/${tripId}`)}
                className="bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-600"
              >
                View Full Results
              </button>
              <button
                onClick={() => {
                  setTripId(null);
                  setSubmitting(false);
                }}
                className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-200"
              >
                Plan Another Trip
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
