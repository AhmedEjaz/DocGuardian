import { useState } from "react";
import { documentUrl } from "../api";
import { DashboardLayout } from "../components/Layout";
import QrCode from "../components/QrCode";
import useDocuments from "../components/useDocuments";

const formatDate = (seconds) =>
  new Date(seconds * 1000).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

export default function Tables() {
  const { documents, error } = useDocuments();
  const [selected, setSelected] = useState(null);

  return (
    <DashboardLayout title="Tables">
      <section className="card">
        <h1>Issued Documents</h1>
        {error && <p className="error" role="alert">{error}</p>}
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Degree</th>
                <th>Recorded</th>
                <th>QR Code</th>
                <th>Uploaded File</th>
              </tr>
            </thead>
            <tbody>
              {documents.map((document) => (
                <tr key={document.id}>
                  <td>{document.student.name}</td>
                  <td>{document.student.degree}</td>
                  <td>{formatDate(document.registeredAt)}</td>
                  <td>
                    <button className="link" onClick={() => setSelected(document)}>
                      Show QR Code
                    </button>
                  </td>
                  <td><a href={documentUrl(document.id)}>Download File</a></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      {selected && (
        <section className="card">
          <h2>{selected.student.name}</h2>
          <QrCode document={selected} />
        </section>
      )}
    </DashboardLayout>
  );
}
