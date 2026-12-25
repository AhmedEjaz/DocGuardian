import { useRef, useState } from "react";
import { cidFromHash } from "../../shared/cid.mjs";
import { getStudents, issueDocument } from "../api";
import { hashFile } from "../codes";
import { DashboardLayout } from "../components/Layout";
import QrCode from "../components/QrCode";
import WalletPrompt from "../components/WalletPrompt";
import useLoad from "../components/useLoad";
import { useSession } from "../session";
import { useToast } from "../toasts";

const SAMPLE = "amina-rahman-degree.pdf";

export default function Upload() {
  const { walletAddress } = useSession();
  const { data: students, error } = useLoad(getStudents);
  const showToast = useToast();
  const inputRef = useRef();
  const [studentId, setStudentId] = useState("");
  const [file, setFile] = useState(null);
  const [cid, setCid] = useState(null);
  const [issued, setIssued] = useState(null);
  // "select", then the two wallet steps "sign" and "register", then "sending"
  const [status, setStatus] = useState("select");

  const chooseFile = (chosen) => {
    setFile(chosen);
    setIssued(null);
    setStatus("select");
  };

  const chooseSample = async () => {
    const blob = await (await fetch(`/samples/${SAMPLE}`)).blob();
    chooseFile(new File([blob], SAMPLE, { type: "application/pdf" }));
    setStudentId("amina");
  };

  const handleUpload = async () => {
    if (!studentId) {
      showToast({ type: "error", title: "Select a Student", text: "Choose who this degree belongs to." });
      return;
    }
    setCid(cidFromHash(await hashFile(file)));
    setStatus("sign");
  };

  const handleReject = () => {
    setStatus("select");
    showToast({ type: "error", title: "Request Rejected", text: "The document wasn't uploaded." });
  };

  const handleRegister = async () => {
    setStatus("sending");
    try {
      const document = await issueDocument(studentId, file);
      setIssued({ document, student: students.find((s) => s.id === studentId) });
      setStatus("done");
      showToast({
        type: "success",
        title: "Upload Successful",
        details: [
          ["IPFS Hash", document.cid],
          ["Signature", document.signature],
          ["Transaction Hash", document.transactionHash],
        ],
      });
    } catch (e) {
      setStatus("select");
      showToast({ type: "error", title: "Upload Failed", text: e.message });
    }
  };

  return (
    <DashboardLayout title="Upload">
      <section className="card">
        <h1>Upload Document</h1>
        {error && <p className="error" role="alert">{error}</p>}
        <div className="upload">
          <select
            aria-label="Student"
            value={studentId}
            disabled={status !== "select"}
            onChange={(event) => setStudentId(event.target.value)}
          >
            <option value="">Select a student</option>
            {students?.map((student) => (
              <option key={student.id} value={student.id}>{student.name}</option>
            ))}
          </select>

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
                Please don't upload a real degree. Files aren't published on IPFS.{" "}
                <button className="link" onClick={chooseSample}>Use the sample degree</button>
              </p>
            </>
          )}

          {file && (
            <>
              <div className="file">
                <span>{file.name}</span>
                {status === "select" && (
                  <button className="link" onClick={() => chooseFile(null)}>Cancel</button>
                )}
              </div>
              {status === "done" ? (
                <button className="button" onClick={() => chooseFile(null)}>Done</button>
              ) : (
                <button className="button" onClick={handleUpload} disabled={status !== "select"}>
                  {status === "sending" ? "Uploading…" : "Upload"}
                </button>
              )}
            </>
          )}
        </div>
      </section>

      {issued && (
        <section className="card centered">
          <h2>QR Code</h2>
          <QrCode document={issued.document} studentName={issued.student.name} />
        </section>
      )}

      {status === "sign" && (
        <WalletPrompt key="sign" step="sign" cid={cid} address={walletAddress}
          onConfirm={() => setStatus("register")} onReject={handleReject} />
      )}
      {status === "register" && (
        <WalletPrompt key="register" step="register" cid={cid} address={walletAddress}
          onConfirm={handleRegister} onReject={handleReject} />
      )}
    </DashboardLayout>
  );
}
