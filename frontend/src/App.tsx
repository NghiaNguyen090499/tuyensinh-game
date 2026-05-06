import { Route, Routes } from "react-router-dom";
import HomePage from "@/pages/home/HomePage";
import PlayPage from "@/pages/play/PlayPage";
import HostPage from "@/pages/host/HostPage";
import DisplayPage from "@/pages/display/DisplayPage";
import LeaderboardPage from "@/pages/leaderboard/LeaderboardPage";
import AdminPage from "@/pages/admin/AdminPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/play" element={<PlayPage />} />
      <Route path="/play/:roomCode" element={<PlayPage />} />
      <Route path="/host" element={<HostPage />} />
      <Route path="/host/:roomCode" element={<HostPage />} />
      <Route path="/display/:roomCode" element={<DisplayPage />} />
      <Route path="/leaderboard" element={<LeaderboardPage />} />
      <Route path="/admin" element={<AdminPage />} />
    </Routes>
  );
}
