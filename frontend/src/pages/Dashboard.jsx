import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { agentApi, teamApi, tripApi } from "../services/api";
import { Bot, Users, Map, Plus } from "lucide-react";

export default function Dashboard() {
  const [counts, setCounts] = useState({ agents: 0, teams: 0, trips: 0 });

  useEffect(() => {
    Promise.all([agentApi.list(), teamApi.list(), tripApi.list()])
      .then(([a, t, tr]) =>
        setCounts({
          agents: a.data.length,
          teams: t.data.length,
          trips: tr.data.length,
        }),
      )
      .catch(() => {});
  }, []);

  const cards = [
    {
      label: "Agents",
      count: counts.agents,
      icon: Bot,
      color: "text-blue-500 bg-blue-50",
      link: "/agents",
    },
    {
      label: "Teams",
      count: counts.teams,
      icon: Users,
      color: "text-emerald-500 bg-emerald-50",
      link: "/teams",
    },
    {
      label: "Trips",
      count: counts.trips,
      icon: Map,
      color: "text-purple-500 bg-purple-50",
      link: "/trips",
    },
  ];

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">
          Your multi-agent trip planning workspace
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        {cards.map(({ label, count, icon: Icon, color, link }) => (
          <Link
            key={label}
            to={link}
            className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-lg ${color}`}>
                <Icon className="w-6 h-6" />
              </div>
              <span className="text-3xl font-bold text-gray-900">{count}</span>
            </div>
            <p className="text-sm font-medium text-gray-600">{label}</p>
          </Link>
        ))}
      </div>

      <div className="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-xl p-8 text-white">
        <h2 className="text-2xl font-bold mb-2">Ready to plan a trip?</h2>
        <p className="text-emerald-100 mb-6">
          Create agents, assemble a team, and let AI handle the rest.
        </p>
        <div className="flex gap-3">
          <Link
            to="/agents/new"
            className="bg-white text-emerald-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-50 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> New Agent
          </Link>
          <Link
            to="/trips/new"
            className="bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-800 flex items-center gap-2"
          >
            <Map className="w-4 h-4" /> Plan Trip
          </Link>
        </div>
      </div>
    </div>
  );
}
