import { useRef, useState } from "react";
import { deleteDocument, documentUrl, getStudents, getVerifiers } from "../api";
import { downloadQrCode } from "../codes";
import { DashboardLayout } from "../components/Layout";
import useLoad from "../components/useLoad";
import { useSession } from "../session";
import { useToast } from "../toasts";

function VerifiersTable() {
  const { data: verifiers, error } = useLoad(getVerifiers);

  return (
    <section className="card">
      <h2>Verifiers Table</h2>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="table-scroll">
        <table>
          <thead>
            <tr><th>Username</th><th>Email</th><th>Phone Number</th><th>Role</th><th>Plan</th></tr>
          </thead>
          <tbody>
            {verifiers?.map((verifier) => (
              <tr key={verifier.id}>
                <td>{verifier.name}</td>
                <td>{verifier.email}</td>
                <td>{verifier.phone || "None"}</td>
                <td>Verifier</td>
                <td>{verifier.plan}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function StudentsTable({ canDelete }) {
  const { data: students, setData: setStudents, error } = useLoad(getStudents);
  const [deleting, setDeleting] = useState(null);
  const dialogRef = useRef();
  const showToast = useToast();

  // One row for each degree, and one for each student without a degree.
  const rows = students?.flatMap((student) =>
    student.documents.length > 0
      ? student.documents.map((document) => ({ student, document }))
      : [{ student, document: null }]
  );

  const askToDelete = (row) => {
    setDeleting(row);
    dialogRef.current.showModal();
  };

  const handleDelete = async () => {
    dialogRef.current.close();
    try {
      await deleteDocument(deleting.document.id);
      setStudents(await getStudents());
      showToast({
        type: "success",
        title: "Degree Deleted",
        text: "It's also withdrawn on the blockchain, so it no longer verifies.",
      });
    } catch (e) {
      showToast({ type: "error", title: "Delete Failed", text: e.message });
    }
  };

  return (
    <section className="card">
      <h2>Students Table</h2>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Name</th><th>Email</th><th>Phone Number</th><th>Role</th>
              <th>QR Code</th><th>Uploaded File</th>{canDelete && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {rows?.map(({ student, document }) => (
              <tr key={document?.id || student.id}>
                <td>{student.name}</td>
                <td>{student.email}</td>
                <td>{student.phone || "None"}</td>
                <td>Student</td>
                <td>
                  {document ? (
                    <button className="link" onClick={() => downloadQrCode(document, student.name)}>
                      Download QR Code
                    </button>
                  ) : "Not issued"}
                </td>
                <td>
                  {document ? <a href={documentUrl(document.id)}>Download File</a> : "Not issued"}
                </td>
                {canDelete && (
                  <td>
                    {document?.canDelete && (
                      <button className="delete" aria-label={`Delete ${student.name}'s degree`} onClick={() => askToDelete({ student, document })}>
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M4 7h16M10 4h4M6 7l1 13h10l1-13M10 11v5M14 11v5" />
                        </svg>
                      </button>
                    )}
                    {document && !document.canDelete && <span className="muted">Shared sample</span>}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <dialog ref={dialogRef} aria-labelledby="delete-title">
        <h2 id="delete-title">Delete this degree?</h2>
        <p>
          {deleting?.student.name}'s file will be removed and its record marked as
          withdrawn on the blockchain.
        </p>
        <div className="actions">
          <button className="button outline" onClick={() => dialogRef.current.close()}>Keep It</button>
          <button className="button red" onClick={handleDelete}>Delete Degree</button>
        </div>
      </dialog>
    </section>
  );
}

export default function Tables() {
  const { user } = useSession();
  const isAdmin = user.role === "admin";

  return (
    <DashboardLayout title="Tables">
      {isAdmin && <VerifiersTable />}
      <StudentsTable canDelete={isAdmin} />
    </DashboardLayout>
  );
}
