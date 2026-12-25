import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthLayout } from "../components/Layout";
import { useSession } from "../session";
import { useToast } from "../toasts";

export default function ConnectWallet() {
  const { walletAddress } = useSession();
  const showToast = useToast();
  const navigate = useNavigate();
  const [connected, setConnected] = useState(false);

  const handleConnect = () => {
    setConnected(true);
    showToast({
      type: "success",
      title: "Demo Wallet Connected",
      details: [["Connected to account", walletAddress]],
    });
  };

  return (
    <AuthLayout title="Connect Wallet" text="This demo has its own wallet, so you don't need MetaMask.">
      <button className="button" onClick={handleConnect} disabled={connected}>
        {connected
          ? `Connected: ${walletAddress.slice(0, 6)}…${walletAddress.slice(-4)}`
          : "Connect Demo Wallet"}
      </button>
      <button className="button" onClick={() => navigate("/dashboard")}>Go to Dashboard</button>
    </AuthLayout>
  );
}
