import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router";
import ChatPage from "@/react-app/pages/Chat";
import HabitsPage from "@/react-app/pages/Habits";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/chat" replace />} />
        <Route path="/chat" element={<ChatPage />} />
        <Route path="/habits" element={<HabitsPage />} />
      </Routes>
    </Router>
  );
}
