import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { verify } from "../api";
import { hashFile, readQrImage } from "../codes";
import { DashboardLayout } from "../components/Layout";
import { formatDate } from "../dates";
import { useToast } from "../toasts";

const samples = [
  ["Genuine degree", "daniel-costa-degree.pdf"],
  ["Same degree with a changed grade", "daniel-costa-degree-altered.pdf"],
];

const failed = (title, text) => ({ ok: false, title, text });
const withdrawn = failed("Degree Withdrawn", "The university issued this degree but later withdrew it.");

const checkCode = async ({ hash, signature }) => {
  const result = await verify(hash, signature);
  if (!result.signatureValid) {
    return failed("Signature Not Valid", "The university didn't sign this QR code.");
  }
  if (!result.record) {
    return failed("No Record Found", "The signature is valid, but the contract has no record of this degree. Demo records are cleared when the site restarts.");
  }
  if (result.record.withdrawnAt) return withdrawn;
  return {
    ok: true,
    title: "Signature Verified",
    text: "The university issued this QR code. To make sure the document wasn't changed, check the PDF too.",
    details: [
      ["IPFS Hash", result.cid],
      ["Signature", signature],
      ["Recovered Address", result.recoveredAddress],
      ["Signer Address", result.signerAddress],
      ["Recorded", formatDate(result.record.registeredAt)],
    ],
  };
};

const checkDocument = async (file, codeHash) => {
  const hash = await hashFile(file);
  const { cid, record } = await verify(hash);
  if (!record) {
    return failed("Document Not Verified", "The university has no record of this exact file. It may have been changed, or never issued.");
  }
  if (record.withdrawnAt) return withdrawn;
  if (codeHash && codeHash !== hash) {
    return failed("Documents Don't Match", "This degree is genuine, but the QR code you checked belongs to a different one.");
  }
  return {
    ok: true,
    title: "Document Verified",
    text: "This is exactly the file the university issued.",
    details: [["IPFS Hash", cid], ["Recorded", formatDate(record.registeredAt)]],
  };
};

export default function Verify() {
  const inputRef = useRef();
  const showToast = useToast();
  const [params] = useSearchParams();
  const [file, setFile] = useState(null);
  const [codeHash, setCodeHash] = useState(null);
  const [result, setResult] = useState(null);
  const [checking, setChecking] = useState(false);
  const isPdf = file?.type === "application/pdf";

  const run = async (check) => {
    setChecking(true);
    setResult(null);
    let outcome;
    try {
      outcome = await check();
    } catch (e) {
      outcome = failed(e.status === 402 ? "Verification Not Allowed" : "Verification Failed", e.message);
    }
    setResult(outcome);
    setChecking(false);
    showToast({ ...outcome, type: outcome.ok ? "success" : "error" });
  };

  const runCode = async (code) => {
    const outcome = await checkCode(code);
    setCodeHash(outcome.ok ? code.hash : null);
    return outcome;
  };

  // Scanning the QR code with a phone opens this page with the code in the link.
  const hash = params.get("hash");
  const signature = params.get("signature");
  useEffect(() => {
    if (hash && signature) run(() => runCode({ hash, signature }));
  }, [hash, signature]);

  const handleProcess = () =>
    run(async () => {
      if (isPdf) return checkDocument(file, codeHash);
      const code = await readQrImage(file).catch(() => null);
      if (!code) throw new Error("No DocGuardian QR code was found in this image.");
      return runCode(code);
    });

  const handleSample = (name) =>
    run(async () => checkDocument(await (await fetch(`/samples/${name}`)).blob()));

  return (
    <DashboardLayout title="Verify">
      <section className="card">
        <h1>Verify QR Code Image</h1>
        <div className="verify-box">
          <div className="chooser">
            <button onClick={() => inputRef.current.click()}>Choose File</button>
            <span>{file ? file.name : "No file chosen"}</span>
          </div>
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf,image/*"
            hidden
            onChange={(event) => {
              if (event.target.files[0]) setFile(event.target.files[0]);
              setResult(null);
              event.target.value = "";
            }}
          />
          <button className="button teal" onClick={handleProcess} disabled={!file || checking}>
            {isPdf ? "Check Document" : "Process QR Code"}
          </button>
          {result && (
            <p className={result.ok ? "good" : "bad"}>
              <strong>{result.title}{result.ok && "!"}</strong><br />
              {result.text}
            </p>
          )}
        </div>
        <p className="hint">
          Choose a QR code image, or the degree's PDF to check it wasn't changed.
          Files are read in your browser and never uploaded.
        </p>
      </section>

      <section className="card">
        <h2>Try a Sample PDF</h2>
        <ul className="samples">
          {samples.map(([label, name]) => (
            <li key={name}>
              <span>{label}</span>
              <a href={`/samples/${name}`} target="_blank" rel="noreferrer">View PDF</a>
              <button className="button" onClick={() => handleSample(name)} disabled={checking}>Check</button>
            </li>
          ))}
        </ul>
      </section>
    </DashboardLayout>
  );
}
