import { useEffect } from "react";
import { Link } from "react-router-dom";
import { documentUrl, getDocuments, getSession } from "../api";
import { DashboardLayout } from "../components/Layout";
import QrCode from "../components/QrCode";
import useLoad from "../components/useLoad";
import { useSession } from "../session";

const roleNames = { admin: "Admin", verifier: "Verifier", student: "Student" };

function PlanPanel() {
  const { user, setUser } = useSession();

  // The number of verified documents changes on the Verify page.
  useEffect(() => {
    getSession().then((session) => setUser(session.user)).catch(() => {});
  }, []);

  return (
    <section className="card">
      <h2>Your Plan</h2>
      <p>
        Plan: {user.plan}<br />
        Documents Verified: {user.documentsVerified}
      </p>
      {user.plan === "Free Plan" && (
        <Link className="button teal wide" to="/payment">Upgrade to Pro Plan</Link>
      )}
    </section>
  );
}

function StudentPanel() {
  const { user } = useSession();
  const { data: documents, error } = useLoad(getDocuments);

  return (
    <section className="card">
      <h2>Your Documents</h2>
      {error && <p className="error" role="alert">{error}</p>}
      {documents?.length === 0 && (
        <p>
          No degrees yet. Sign in as the admin and upload one for {user.name}.
          It will then show up here.
        </p>
      )}
      {documents?.map((document) => (
        <article key={document.id} className="student-document">
          <h3>File:</h3>
          <p>{document.fileName}</p>
          <a className="button" href={documentUrl(document.id)}>Download File</a>
          <h3>QR Code:</h3>
          <QrCode document={document} studentName={user.name} />
        </article>
      ))}
    </section>
  );
}

export default function Dashboard() {
  const { user } = useSession();

  return (
    <DashboardLayout title="Dashboard">
      <section className="card welcome">
        <p>Welcome back,</p>
        <h1>{user.name}</h1>
        <p>
          Glad to see you again!<br />
          Email: {user.email}<br />
          {user.phone && <>Phone Number: {user.phone}<br /></>}
          Role: {roleNames[user.role]}
        </p>
      </section>
      {user.role === "verifier" && <PlanPanel />}
      {user.role === "student" && <StudentPanel />}
    </DashboardLayout>
  );
}
