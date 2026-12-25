import { Navigate, Route, Routes } from "react-router-dom";
import { useSession } from "./session";
import Dashboard from "./pages/Dashboard";
import Home from "./pages/Home";
import SignIn from "./pages/SignIn";
import Tables from "./pages/Tables";
import Upload from "./pages/Upload";
import Verify from "./pages/Verify";

// The server checks the role again on every request. This only decides
// which pages to show.
function Private({ role, children }) {
  const { user, loading } = useSession();

  if (loading) return null;
  if (!user) return <Navigate to="/signin" replace />;
  if (role && user.role !== role) return <Navigate to="/dashboard" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/signin" element={<SignIn />} />
      <Route path="/verify" element={<Verify />} />
      <Route path="/dashboard" element={<Private><Dashboard /></Private>} />
      <Route path="/tables" element={<Private role="university"><Tables /></Private>} />
      <Route path="/upload" element={<Private role="university"><Upload /></Private>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
