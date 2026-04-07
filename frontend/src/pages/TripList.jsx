import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { tripApi } from "../services/api";
import { Plus, Map, Trash2, CheckSquare, Square } from "lucide-react";

const statusColors = {
  pending: "bg-gray-100 text-gray-500",
  running: "bg-yellow-100 text-yellow-700",
  completed: "bg-emerald-100 text-emerald-700",
  failed: "bg-red-100 text-red-600",
};

export default function TripList() {
  const [trips, setTrips] = useState([]);
  const [selected, setSelected] = useState(new Set());
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    tripApi
      .list()
      .then((r) => setTrips(r.data))
      .catch(() => {});
  }, []);

  const allSelected = trips.length > 0 && selected.size === trips.length;
  const someSelected = selected.size > 0;

  const toggleAll = () => {
    setSelected(allSelected ? new Set() : new Set(trips.map((t) => t.id)));
  };

  const toggleOne = (e, id) => {
    e.preventDefault();
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const deleteSelected = async () => {
    if (selected.size === 0) return;
    setDeleting(true);
    try {
      await Promise.all([...selected].map((id) => tripApi.delete(id)));
      setTrips((prev) => prev.filter((t) => !selected.has(t.id)));
      setSelected(new Set());
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Trips</h1>
          <p className="text-gray-500 text-sm">Your planned business trips</p>
        </div>
        <div className="flex items-center gap-2">
          {someSelected && (
            <button
              onClick={deleteSelected}
              disabled={deleting}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-red-200 text-red-500 hover:bg-red-50 hover:border-red-300 hover:text-red-700 transition-all shadow-sm disabled:opacity-50"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {deleting ? "Deleting…" : `Delete ${selected.size}`}
            </button>
          )}
          <Link
            to="/trips/new"
            className="inline-flex items-center gap-1.5 bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-600 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" /> Plan Trip
          </Link>
        </div>
      </div>

      {trips.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-lg mb-2">No trips yet</p>
          <p className="text-sm">
            Create a team first, then start planning a trip.
          </p>
        </div>
      ) : (
        <>
          {/* Select-all row */}
          <div className="flex items-center gap-2 mb-2 px-1">
            <button
              onClick={toggleAll}
              className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-600 transition-colors select-none"
            >
              {allSelected ? (
                <CheckSquare className="w-4 h-4 text-emerald-500" />
              ) : (
                <Square className="w-4 h-4" />
              )}
              {allSelected ? "Deselect all" : "Select all"}
            </button>
            {someSelected && (
              <span className="text-xs text-gray-400">
                — {selected.size} of {trips.length} selected
              </span>
            )}
          </div>

          {/* Trip rows */}
          <div className="space-y-3">
            {trips.map((trip) => {
              const isSelected = selected.has(trip.id);
              return (
                <div
                  key={trip.id}
                  className={`flex items-center gap-3 bg-white rounded-xl border transition-all ${
                    isSelected
                      ? "border-red-200 shadow-sm ring-1 ring-red-100"
                      : "border-gray-200 hover:shadow-md"
                  }`}
                >
                  {/* Checkbox */}
                  <button
                    onClick={(e) => toggleOne(e, trip.id)}
                    className="pl-4 py-5 flex-shrink-0 text-gray-300 hover:text-gray-500 transition-colors"
                    title={isSelected ? "Deselect" : "Select"}
                  >
                    {isSelected ? (
                      <CheckSquare className="w-4 h-4 text-red-400" />
                    ) : (
                      <Square className="w-4 h-4" />
                    )}
                  </button>

                  {/* Clickable trip row */}
                  <Link
                    to={`/trips/${trip.id}`}
                    className="flex items-center gap-4 flex-1 pr-5 py-5"
                  >
                    <div
                      className={`p-2 rounded-lg ${isSelected ? "bg-red-50" : "bg-purple-50"}`}
                    >
                      <Map
                        className={`w-5 h-5 ${isSelected ? "text-red-400" : "text-purple-500"}`}
                      />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">
                        {trip.destination}
                      </h3>
                      <p className="text-xs text-gray-500">
                        {trip.start_date} to {trip.end_date}
                      </p>
                    </div>
                    <span
                      className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                        statusColors[trip.status] || statusColors.pending
                      }`}
                    >
                      {trip.status}
                    </span>
                  </Link>

                  {/* Per-row delete button */}
                  <button
                    onClick={async (e) => {
                      e.preventDefault();
                      await tripApi.delete(trip.id);
                      setTrips((prev) => prev.filter((t) => t.id !== trip.id));
                      setSelected((prev) => {
                        const next = new Set(prev);
                        next.delete(trip.id);
                        return next;
                      });
                    }}
                    className="mr-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-red-200 text-red-500 hover:bg-red-50 hover:border-red-300 hover:text-red-700 transition-all shadow-sm"
                    title="Delete trip"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
