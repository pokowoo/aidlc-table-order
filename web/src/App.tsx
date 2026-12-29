import { Navigate, Route, Routes } from "react-router-dom";
import ModeToggle from "./components/ModeToggle";
import AdminPage from "./pages/AdminPage";
import GuestPage from "./pages/GuestPage";

/** AppShell: 머리 줄(앱 이름, 전환 토글)과 경로 */
export default function App() {
  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title">테이블 주문</h1>
        <ModeToggle />
      </header>
      <main className="app-main">
        <Routes>
          <Route path="/table/:tableNumber" element={<GuestPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<Navigate to="/table/1" replace />} />
        </Routes>
      </main>
    </div>
  );
}
