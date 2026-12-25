import { Link, NavLink, useNavigate } from "react-router-dom";
import { useSession } from "../session";

const Brand = () => <Link to="/" className="brand">DocGuardian</Link>;

export function Footer() {
  return (
    <footer>
      <p>© 2024, Made by DOCGUARDIAN</p>
      <p>Rebuilt as a demo in 2026. All sample people and degrees are made up.</p>
    </footer>
  );
}

// The split screen used by sign in, sign up and connect wallet.
export function AuthLayout({ title, text, children }) {
  return (
    <div className="auth">
      <header className="auth-header">
        <Brand />
        <nav>
          <NavLink to="/sign-up">Sign Up</NavLink>
          <NavLink to="/sign-in">Sign In</NavLink>
        </nav>
      </header>
      <div className="auth-art">
        <p><span>DocGuardian:</span> Document Verification System</p>
      </div>
      <main>
        <h1>{title}</h1>
        <p>{text}</p>
        {children}
        <Footer />
      </main>
    </div>
  );
}

export function DashboardLayout({ title, children }) {
  const { user, signOut } = useSession();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <div className="page">
      <header className="dashboard-header">
        <div>
          <Brand /> <span className="crumb">/ {title}</span>
          <strong>{title}</strong>
        </div>
        <nav>
          {user && <NavLink to="/dashboard">Dashboard</NavLink>}
          {user && user.role !== "student" && <NavLink to="/tables">Tables</NavLink>}
          {user?.role === "admin" && <NavLink to="/upload">Upload</NavLink>}
          {user?.role !== "student" && <NavLink to="/verify">Verify</NavLink>}
          {user ? (
            <button onClick={handleSignOut}>Sign Out</button>
          ) : (
            <NavLink to="/sign-in">Sign In</NavLink>
          )}
        </nav>
      </header>
      <main>{children}</main>
      <Footer />
    </div>
  );
}
