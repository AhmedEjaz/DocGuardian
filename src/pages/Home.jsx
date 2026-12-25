import { Link } from "react-router-dom";
import { Footer, SiteHeader } from "../components/Layout";

const users = [
  ["Universities", "Issue a degree once and give every graduate a QR code that proves it."],
  ["Students", "Keep your degree and its QR code together, and share the code with anyone."],
  ["Employers", "Check a degree in seconds. No account is needed and nothing is uploaded."],
];

const steps = [
  ["Hash", "The server makes a SHA-256 fingerprint of the PDF. Changing the file at all gives a different fingerprint."],
  ["Sign", "The university's private key signs the fingerprint, which proves who issued it."],
  ["Record", "A smart contract stores the fingerprint. The document and the student's name stay off the blockchain."],
  ["Verify", "The QR code carries the fingerprint and signature, so anyone can check them against the contract."],
];

export default function Home() {
  return (
    <div className="page home">
      <SiteHeader />
      <main>
        <section className="hero">
          <h1>Degrees that can prove themselves</h1>
          <p>
            DocGuardian signs university degrees, records them with a smart
            contract and gives each one a QR code that anyone can check.
          </p>
          <div className="actions">
            <Link className="button" to="/signin">Try the Demo</Link>
            <Link className="button outline" to="/verify">Verify a Degree</Link>
          </div>
        </section>

        <section className="grid three" aria-label="Who it is for">
          {users.map(([title, text]) => (
            <article className="card" key={title}>
              <h2>{title}</h2>
              <p>{text}</p>
            </article>
          ))}
        </section>

        <section className="how">
          <h2>How it works</h2>
          <ol className="grid four">
            {steps.map(([title, text]) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </section>
      </main>
      <Footer />
    </div>
  );
}
