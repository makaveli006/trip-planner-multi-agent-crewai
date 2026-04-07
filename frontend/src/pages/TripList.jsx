import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { tripApi } from "../services/api";
import { Plus, Map } from "lucide-react";

const statusColors = {
  pending: "bg-gray-100 text-gray-600",
  running: "bg-yellow-100 text-yellow-700",
  completed: "bg-green-100 text-green-700",
  failed: "bg-red-100 text-red-600",
};

export default function TripList() {
  const [trips, setTrips] = useState([]);

  useEffect(() => {
    tripApi
      .list()
      .then((r) => setTrips(r.data))
      .catch(() => {});
  }, []);

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Trips</h1>
          <p className="text-gray-500 text-sm">Your planned business trips</p>
        </div>
        <Link
          to="/trips/new"
          className="bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-600 flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Plan Trip
        </Link>
      </div>

      {trips.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-lg mb-2">No trips yet</p>
          <p className="text-sm">
            Create a team first, then start planning a trip.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {trips.map((trip) => (
            <Link
              key={trip.id}
              to={`/trips/${trip.id}`}
              className="flex items-center gap-4 bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow"
            >
              <div className="bg-purple-50 p-2 rounded-lg">
                <Map className="w-5 h-5 text-purple-500" />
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
                className={`text-xs px-2 py-1 rounded-full font-medium ${statusColors[trip.status] || statusColors.pending}`}
              >
                {trip.status}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
