import { BrowserRouter, Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import AgentList from "./pages/AgentList";
import AgentBuilder from "./pages/AgentBuilder";
import TeamList from "./pages/TeamList";
import TeamBuilder from "./pages/TeamBuilder";
import TripList from "./pages/TripList";
import TripChat from "./pages/TripChat";
import TripResults from "./pages/TripResults";

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />
        <main className="flex-1 overflow-auto">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/agents" element={<AgentList />} />
            <Route path="/agents/new" element={<AgentBuilder />} />
            <Route path="/agents/:id/edit" element={<AgentBuilder />} />
            <Route path="/teams" element={<TeamList />} />
            <Route path="/teams/new" element={<TeamBuilder />} />
            <Route path="/teams/:id/edit" element={<TeamBuilder />} />
            <Route path="/trips" element={<TripList />} />
            <Route path="/trips/new" element={<TripChat />} />
            <Route path="/trips/:id" element={<TripResults />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
