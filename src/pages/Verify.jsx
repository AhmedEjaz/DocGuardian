import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { verify } from "../api";
import { hashFile, readQrImage } from "../codes";
import { DashboardLayout } from "../components/Layout";
import { formatDate } from "../dates";

const samples = [
  ["Genuine degree", "daniel-costa-degree.pdf"],
  ["Same degree with a changed grade", "daniel-costa-degree-altered.pdf"],
];

const withdrawn = (hash, record) => ({
  ok: false,
  title: "Degree withdrawn",
  text: "The university issued this degree but later withdrew it.",
  hash,
  record,
});

const checkCode = async ({ hash, signature }) => {
  const { signatureValid, record } = await verify(hash, signature);
  if (!signatureValid) {
    return { ok: false, title: "Not verified", text: "The signature isn't from the university.", hash };
  }
  if (!record) {
    return { ok: false, title: "No record found", text: "The signature is valid, but the contract has no record of this degree. Demo records are cleared when the site restarts.", hash };
  }
  if (record.withdrawnAt) return withdrawn(hash, record);
  return { ok: true, title: "Signature verified", text: "The university signed this code and its record is on the blockchain. To make sure the document itself wasn't changed, check the PDF too.", hash, record };
};

const checkDocument = async (file, codeHash) => {
  const hash = await hashFile(file);
  const { record } = await verify(hash);
  if (!record) {
    return { ok: false, title: "Not verified", text: "The university has no record of this exact file. It may have been changed, or never issued.", hash };
  }
  if (record.withdrawnAt) return withdrawn(hash, record);
  if (codeHash && codeHash !== hash) {
    return { ok: false, title: "Documents don't match", text: "This degree is genuine, but the QR code you checked belongs to a different one.", hash };
  }
  return { ok: true, title: "Document verified", text: "This is exactly the file the university issued.", hash, record };
};

export default function Verify() {
  const inputRef = useRef();
  const [params] = useSearchParams();
  const [codeHash, setCodeHash] = useState(null);
  const [checked, setChecked] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const run = async (name, check) => {
    setChecked(name);
    setResult(null);
    setError(null);
    try {
      setResult(await check());
    } catch (e) {
      setError(e.message);
    }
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
    if (hash && signature) run("QR code", () => runCode({ hash, signature }));
  }, [hash, signature]);

  const handleFile = (file) =>
    run(file.name, async () => {
      if (file.type === "application/pdf") return checkDocument(file, codeHash);
      if (!file.type.startsWith("image/")) {
        throw new Error("Choose a PDF or an image of a QR code.");
      }
      const code = await readQrImage(file).catch(() => null);
      if (!code) throw new Error("No DocGuardian QR code was found in this image.");
      return runCode(code);
    });

  const handleSample = (name) =>
    run(name, async () => {
      const file = await (await fetch(`/samples/${name}`)).blob();
      return checkDocument(file);
    });

  return (
    <DashboardLayout title="Verify">
      <section className="card">
        <h1>Verify a Degree</h1>
        <div className="upload">
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf,image/*"
            hidden
            onChange={(event) => {
              if (event.target.files[0]) handleFile(event.target.files[0]);
              event.target.value = "";
            }}
          />
          <button className="drop" onClick={() => inputRef.current.click()}>
            Choose File
            <span>The degree as a PDF, or an image of its QR code</span>
          </button>
          <p>Your file is checked in your browser and never uploaded.</p>

          {(result || error) && (
            <div className={`result ${result?.ok ? "ok" : "bad"}`} role="status">
              <h2>{result ? result.title : "Couldn't check this file"}</h2>
              <p>{result ? result.text : error}</p>
              <dl>
                <dt>Checked</dt>
                <dd>{checked}</dd>
                {result && (
                  <>
                    <dt>Fingerprint (SHA-256)</dt>
                    <dd>{result.hash}</dd>
                  </>
                )}
                {result?.record && (
                  <>
                    <dt>Recorded on the blockchain</dt>
                    <dd>{formatDate(result.record.registeredAt)}</dd>
                  </>
                )}
                {result?.record?.withdrawnAt && (
                  <>
                    <dt>Withdrawn</dt>
                    <dd>{formatDate(result.record.withdrawnAt)}</dd>
                  </>
                )}
              </dl>
            </div>
          )}
        </div>
      </section>

      <section className="card">
        <h2>Try It With a Sample</h2>
        <ul className="samples">
          {samples.map(([label, name]) => (
            <li key={name}>
              <span>{label}</span>
              <a href={`/samples/${name}`} target="_blank" rel="noreferrer">View PDF</a>
              <button className="button" onClick={() => handleSample(name)}>Check</button>
            </li>
          ))}
        </ul>
      </section>
    </DashboardLayout>
  );
}
