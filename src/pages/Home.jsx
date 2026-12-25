import { Link } from "react-router-dom";
import { Footer, SiteHeader } from "../components/Layout";

const stakeholders = [
  ["Universities", "Issue a degree once and give every graduate a QR code that proves it."],
  ["Students and job seekers", "Keep your degree and its QR code together, and choose who sees them."],
  ["Employers", "Check a degree in seconds, without contacting the university."],
  ["Admissions offices", "Confirm that an applicant's degree is the one the university issued."],
];

const steps = [
  ["Hash", "The server makes a SHA-256 fingerprint of the PDF. Changing the file at all gives a different fingerprint."],
  ["Sign", "The university's private key signs the fingerprint, which proves who issued it."],
  ["Record", "A smart contract stores the fingerprint. The document and the student's name stay off the blockchain."],
  ["Verify", "The QR code carries the fingerprint and signature, so anyone can check them against the contract."],
];

const dashboards = [
  {
    title: "University Dashboard",
    image: "/previews/university.jpg",
    points: ["Upload a degree and sign it", "Download its QR code", "Withdraw a degree issued by mistake"],
  },
  {
    title: "Verifier Dashboard",
    image: "/previews/verifier.jpg",
    points: ["Check a QR code or the PDF itself", "Spot a degree that was changed", "See your recent checks"],
  },
  {
    title: "Student Dashboard",
    image: "/previews/student.jpg",
    points: ["See the degrees issued to you", "Download the original file", "Share the QR code with an employer"],
  },
];

export default function Home() {
  return (
    <div className="page home">
      <SiteHeader />
      <main>
        <section className="hero">
          <h1>Document Verification System</h1>
          <p>
            DocGuardian signs university degrees, records them with a smart
            contract and gives each one a QR code that anyone can check.
          </p>
          <div className="actions">
            <Link className="button" to="/signin">Start Now</Link>
            <Link className="button outline" to="/verify">Verify a Degree</Link>
          </div>
        </section>

        <section className="band">
          <h2>Who it's for</h2>
          <div className="grid two">
            {stakeholders.map(([title, text]) => (
              <article className="card" key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="band how">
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

        <section className="band">
          <h2>One system, three dashboards</h2>
          {dashboards.map(({ title, image, points }) => (
            <article className="preview" key={title}>
              <div>
                <h3>{title}</h3>
                <ul>
                  {points.map((point) => <li key={point}>{point}</li>)}
                </ul>
              </div>
              <img src={image} alt={`Screenshot of the ${title.toLowerCase()}`} width="1100" height="620" loading="lazy" />
            </article>
          ))}
        </section>

        <section className="ready">
          <h2>Ready to verify?</h2>
          <p>Pick a demo account and try it with a sample degree.</p>
          <Link className="button" to="/signin">Get Started</Link>
        </section>
      </main>
      <Footer />
    </div>
  );
}
