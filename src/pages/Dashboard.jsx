import { Link } from "react-router-dom";
import { documentUrl } from "../api";
import { DashboardLayout } from "../components/Layout";
import QrCode from "../components/QrCode";
import useDocuments from "../components/useDocuments";
import { useSession } from "../session";

function UniversityPanel({ documents }) {
  return (
    <section className="card">
      <h2>Issued Documents</h2>
      <p className="figure">{documents.length}</p>
      <div className="actions">
        <Link className="button" to="/upload">Upload a Degree</Link>
        <Link className="button outline" to="/tables">See All</Link>
      </div>
    </section>
  );
}

function StudentPanel({ documents }) {
  return (
    <section className="card">
      <h2>Your Documents</h2>
      {documents.length === 0 && (
        <p>
          No degrees yet. Sign out, sign in as Example University and upload one
          for Amina Rahman. It will then show up here.
        </p>
      )}
      <div className="grid three">
        {documents.map((document) => (
          <article key={document.id} className="student-document">
            <h3>{document.fileName}</h3>
            <QrCode document={document} />
            <a href={documentUrl(document.id)}>Download File</a>
          </article>
        ))}
      </div>
    </section>
  );
}

export default function Dashboard() {
  const { user } = useSession();
  const { documents, error, loading } = useDocuments();
  const Panel = user.role === "university" ? UniversityPanel : StudentPanel;

  return (
    <DashboardLayout title="Dashboard">
      <section className="card welcome">
        <p>Welcome back,</p>
        <h1>{user.name}</h1>
        <p>Role: {user.role === "university" ? "University" : "Student"}</p>
      </section>
      {error && <p className="error" role="alert">{error}</p>}
      {!loading && !error && <Panel documents={documents} />}
    </DashboardLayout>
  );
}
