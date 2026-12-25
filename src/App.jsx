import { Navigate, Route, Routes } from "react-router-dom";
import ChatBot from "./components/ChatBot";
import { useSession } from "./session";
import ConnectWallet from "./pages/ConnectWallet";
import Dashboard from "./pages/Dashboard";
import Home from "./pages/Home";
import Payment from "./pages/Payment";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import Tables from "./pages/Tables";
import Upload from "./pages/Upload";
import Verify from "./pages/Verify";

// The server checks the role again on every request. This only decides
// which pages to show.
function Private({ roles, children }) {
  const { user, loading } = useSession();

  if (loading) return null;
  if (!user) return <Navigate to="/sign-in" replace />;
  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/sign-in" element={<SignIn />} />
        <Route path="/sign-up" element={<SignUp />} />
        <Route path="/verify" element={<Verify />} />
        <Route path="/connect-wallet" element={<Private><ConnectWallet /></Private>} />
        <Route path="/dashboard" element={<Private><Dashboard /></Private>} />
        <Route path="/tables" element={<Private roles={["admin", "verifier"]}><Tables /></Private>} />
        <Route path="/upload" element={<Private roles={["admin"]}><Upload /></Private>} />
        <Route path="/payment" element={<Private roles={["verifier"]}><Payment /></Private>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ChatBot />
    </>
  );
}
