import { Link, NavLink, useNavigate } from "react-router-dom";
import { useSession } from "../session";

const Brand = () => (
  <Link to="/" className="brand">DocGuardian</Link>
);

export function SiteHeader() {
  return (
    <header className="site-header">
      <Brand />
      <nav>
        <Link to="/verify">Verify</Link>
        <Link to="/signin">Sign In</Link>
      </nav>
    </header>
  );
}

export function Footer() {
  return (
    <footer>
      A rebuild of DocGuardian, a 2024 university team project. All students and
      degrees here are made up.
    </footer>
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
        </div>
        <nav>
          {user && <NavLink to="/dashboard">Dashboard</NavLink>}
          {user?.role === "university" && (
            <>
              <NavLink to="/tables">Tables</NavLink>
              <NavLink to="/upload">Upload</NavLink>
            </>
          )}
          <NavLink to="/verify">Verify</NavLink>
          {user ? (
            <button onClick={handleSignOut}>Sign Out</button>
          ) : (
            <NavLink to="/signin">Sign In</NavLink>
          )}
        </nav>
      </header>
      <main>{children}</main>
      <Footer />
    </div>
  );
}
