import { Link } from "react-router-dom";
import { documentUrl, getChecks, getDocuments } from "../api";
import { DashboardLayout } from "../components/Layout";
import QrCode from "../components/QrCode";
import useLoad from "../components/useLoad";
import { formatDate } from "../dates";
import { useSession } from "../session";

const Failed = ({ message }) => <p className="error" role="alert">{message}</p>;

function UniversityPanel() {
  const { data: documents, error } = useLoad(getDocuments);
  if (error) return <Failed message={error} />;
  if (!documents) return null;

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

function VerifierPanel() {
  const { data, error } = useLoad(getChecks);
  if (error) return <Failed message={error} />;
  if (!data) return null;

  return (
    <>
      <section className="card">
        <h2>Documents Verified</h2>
        <p className="figure">{data.documentsVerified}</p>
        <div className="actions">
          <Link className="button" to="/verify">Verify a Degree</Link>
        </div>
      </section>
      {data.checks.length > 0 && (
        <section className="card">
          <h2>Recent Checks</h2>
          <div className="table-scroll">
            <table className="narrow">
              <thead>
                <tr><th>Checked</th><th>Type</th><th>Result</th></tr>
              </thead>
              <tbody>
                {data.checks.map((check) => (
                  <tr key={check.id}>
                    <td>{formatDate(check.checkedAt / 1000)}</td>
                    <td>{check.type}</td>
                    <td>{check.result}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  );
}

function StudentPanel() {
  const { data: documents, error } = useLoad(getDocuments);
  if (error) return <Failed message={error} />;
  if (!documents) return null;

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

const roles = {
  university: ["University", UniversityPanel],
  verifier: ["Verifier", VerifierPanel],
  student: ["Student", StudentPanel],
};

export default function Dashboard() {
  const { user } = useSession();
  const [roleName, Panel] = roles[user.role];

  return (
    <DashboardLayout title="Dashboard">
      <section className="card welcome">
        <p>Welcome back,</p>
        <h1>{user.name}</h1>
        <p>Role: {roleName}</p>
      </section>
      <Panel />
    </DashboardLayout>
  );
}
