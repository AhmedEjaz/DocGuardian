import { useRef, useState } from "react";
import { issueDocument } from "../api";
import { DashboardLayout } from "../components/Layout";
import QrCode from "../components/QrCode";
import { useSession } from "../session";

const SAMPLE = "amina-rahman-degree.pdf";

export default function Upload() {
  const { students } = useSession();
  const inputRef = useRef();
  const [studentId, setStudentId] = useState(students[0].id);
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState("select");
  const [issued, setIssued] = useState(null);
  const [error, setError] = useState(null);

  const chooseFile = (chosen) => {
    setFile(chosen);
    setIssued(null);
    setError(null);
    setStatus("select");
  };

  const chooseSample = async () => {
    const blob = await (await fetch(`/samples/${SAMPLE}`)).blob();
    chooseFile(new File([blob], SAMPLE, { type: "application/pdf" }));
    setStudentId("amina");
  };

  const handleUpload = async () => {
    setStatus("uploading");
    setError(null);
    try {
      setIssued(await issueDocument(studentId, file));
      setStatus("done");
    } catch (e) {
      setError(e.message);
      setStatus("select");
    }
  };

  return (
    <DashboardLayout title="Upload">
      <section className="card">
        <h1>Upload Document</h1>
        <div className="upload">
          <label>
            Student
            <select
              value={studentId}
              disabled={status !== "select"}
              onChange={(event) => setStudentId(event.target.value)}
            >
              {students.map((student) => (
                <option key={student.id} value={student.id}>{student.name}</option>
              ))}
            </select>
          </label>

          <input
            ref={inputRef}
            type="file"
            accept="application/pdf"
            hidden
            onChange={(event) => {
              if (event.target.files[0]) chooseFile(event.target.files[0]);
              event.target.value = "";
            }}
          />

          {!file && (
            <>
              <button className="drop" onClick={() => inputRef.current.click()}>
                Upload File
                <span>PDF, up to 2 MB</span>
              </button>
              <p>
                Please don't upload a real degree.{" "}
                <button className="link" onClick={chooseSample}>Use the sample degree</button>
              </p>
            </>
          )}

          {file && (
            <>
              <div className="file">
                <span>{file.name}</span>
                {status === "select" && (
                  <button className="link" onClick={() => chooseFile(null)}>Remove</button>
                )}
              </div>
              {status === "done" ? (
                <button className="button" onClick={() => chooseFile(null)}>Upload Another</button>
              ) : (
                <button className="button" onClick={handleUpload} disabled={status === "uploading"}>
                  {status === "uploading" ? "Signing…" : "Sign and Upload"}
                </button>
              )}
            </>
          )}
          {error && <p className="error" role="alert">{error}</p>}
        </div>
      </section>

      {issued && (
        <section className="card" role="status">
          <h2>Issued to {issued.student.name}</h2>
          <div className="issued">
            <QrCode document={issued} />
            <dl>
              <dt>Fingerprint (SHA-256)</dt>
              <dd>{issued.hash}</dd>
              <dt>University's signature</dt>
              <dd>{issued.signature}</dd>
              <dt>Blockchain</dt>
              <dd>Fingerprint recorded in the DocumentRegistry contract</dd>
            </dl>
          </div>
        </section>
      )}
    </DashboardLayout>
  );
}
