import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthLayout } from "../components/Layout";
import { useSession } from "../session";
import { useToast } from "../toasts";

const roles = ["admin", "verifier", "student"];
const demoEmail = (role) => `${role}@docguardian.example`;
const DEMO_PASSWORD = "demo1234";

export default function SignIn() {
  const { signIn, walletAddress } = useSession();
  const showToast = useToast();
  const navigate = useNavigate();
  const [email, setEmail] = useState(demoEmail("admin"));
  const [password, setPassword] = useState(DEMO_PASSWORD);

  const enter = async (role) => {
    try {
      await signIn(role);
      showToast({
        type: "success",
        title: "Demo Wallet Connected",
        details: [["Connected to account", walletAddress]],
      });
      navigate("/dashboard");
    } catch (e) {
      showToast({ type: "error", title: "Sign In Failed", text: e.message });
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    // Checked here so that nothing typed into the form leaves the browser.
    const role = roles.find((r) => demoEmail(r) === email.trim().toLowerCase());
    if (role && password === DEMO_PASSWORD) {
      enter(role);
    } else {
      showToast({ type: "error", title: "Sign In Failed", text: "Only the demo accounts work here. Choose one above the form." });
    }
  };

  return (
    <AuthLayout title="Nice to see you!" text="Enter your email and password to sign in">
      <div className="demo-accounts">
        <strong>Choose a demo account:</strong>
        <div className="actions">
          {roles.map((role) => (
            <button key={role} className="button outline" onClick={() => enter(role)}>
              {role[0].toUpperCase() + role.slice(1)}
            </button>
          ))}
        </div>
      </div>
      <form onSubmit={handleSubmit}>
        <label>
          Email
          <input type="email" required autoComplete="off" placeholder="Your email address"
            value={email} onChange={(event) => setEmail(event.target.value)} />
        </label>
        <label>
          Password
          <input type="password" required autoComplete="off" placeholder="Your password"
            value={password} onChange={(event) => setPassword(event.target.value)} />
        </label>
        <button className="button">SIGN IN</button>
      </form>
      <p>Don't have an account? <Link to="/sign-up">Sign Up</Link></p>
    </AuthLayout>
  );
}
