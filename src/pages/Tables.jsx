import { useState } from "react";
import { deleteDocument, documentUrl, getDocuments, getVerifiers } from "../api";
import { DashboardLayout } from "../components/Layout";
import QrCode from "../components/QrCode";
import useLoad from "../components/useLoad";
import { formatDate } from "../dates";

function VerifiersTable() {
  const { data: verifiers, error } = useLoad(getVerifiers);

  return (
    <section className="card">
      <h2>Verifiers Table</h2>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="table-scroll">
        <table className="narrow">
          <thead>
            <tr><th>Name</th><th>Email</th><th>Documents Verified</th></tr>
          </thead>
          <tbody>
            {verifiers?.map((verifier) => (
              <tr key={verifier.email}>
                <td>{verifier.name}</td>
                <td>{verifier.email}</td>
                <td>{verifier.documentsVerified}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function StudentsTable() {
  const { data: documents, setData: setDocuments, error } = useLoad(getDocuments);
  const [selected, setSelected] = useState(null);
  const [confirming, setConfirming] = useState(null);
  const [deleteError, setDeleteError] = useState(null);

  const handleDelete = async (id) => {
    setDeleteError(null);
    try {
      await deleteDocument(id);
      setDocuments((current) => current.filter((document) => document.id !== id));
      setSelected((current) => (current?.id === id ? null : current));
    } catch (e) {
      setDeleteError(e.message);
    }
    setConfirming(null);
  };

  return (
    <>
      <section className="card">
        <h2>Students Table</h2>
        {(error || deleteError) && (
          <p className="error" role="alert">{error || deleteError}</p>
        )}
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Degree</th>
                <th>Recorded</th>
                <th>QR Code</th>
                <th>Uploaded File</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {documents?.map((document) => (
                <tr key={document.id}>
                  <td>{document.student.name}</td>
                  <td>{document.student.email}</td>
                  <td>{document.student.degree}</td>
                  <td>{formatDate(document.registeredAt)}</td>
                  <td>
                    <button className="link" onClick={() => setSelected(document)}>
                      Show QR Code
                    </button>
                  </td>
                  <td><a href={documentUrl(document.id)}>Download File</a></td>
                  <td>
                    {!document.canDelete && <span className="muted">Shared sample</span>}
                    {document.canDelete && confirming !== document.id && (
                      <button className="danger" onClick={() => setConfirming(document.id)}>
                        Delete
                      </button>
                    )}
                    {confirming === document.id && (
                      <span className="confirm">
                        <button className="danger" onClick={() => handleDelete(document.id)}>
                          Withdraw degree
                        </button>
                        <button className="link" onClick={() => setConfirming(null)}>Keep</button>
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>Deleting a degree also withdraws it on the blockchain, so it no longer verifies.</p>
      </section>
      {selected && (
        <section className="card">
          <h2>{selected.student.name}</h2>
          <QrCode document={selected} />
        </section>
      )}
    </>
  );
}

export default function Tables() {
  return (
    <DashboardLayout title="Tables">
      <VerifiersTable />
      <StudentsTable />
    </DashboardLayout>
  );
}
