import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { SiteHeader } from "../components/Layout";
import { useSession } from "../session";

const accounts = [
  ["university", "Example University", "Upload a degree and issue its QR code"],
  ["verifier", "Bright Hiring, employer", "Check degrees and see your recent checks"],
  ["student", "Amina Rahman, student", "See your degrees and QR codes"],
];

export default function SignIn() {
  const { signIn } = useSession();
  const navigate = useNavigate();
  const [error, setError] = useState(null);

  const handleSignIn = async (role) => {
    try {
      await signIn(role);
      navigate("/dashboard");
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <div className="sign-in">
      <SiteHeader />
      <div className="sign-in-art">
        <p>
          <span>DocGuardian:</span> Document Verification System
        </p>
      </div>
      <main>
        <h1>Try the demo</h1>
        <p>Choose an account. You don't need a password or a wallet.</p>
        {accounts.map(([role, name, description]) => (
          <button className="account" key={role} onClick={() => handleSignIn(role)}>
            <strong>{name}</strong>
            <span>{description}</span>
          </button>
        ))}
        <p>
          Checking someone's degree? <Link to="/verify">Verify it without an account</Link>
        </p>
        {error && <p className="error" role="alert">{error}</p>}
      </main>
    </div>
  );
}
