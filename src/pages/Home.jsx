import { Link } from "react-router-dom";
import { Footer } from "../components/Layout";

const stakeholders = [
  ["Employers", "Verify and evaluate credentials on one platform and streamline your hiring process."],
  ["Students & job seekers", "Use DocGuardian as your credentials vault. Take control of your verified documents and choose when to share."],
  ["Universities", "Issue and verify academic credentials digitally and guarantee the authenticity of students' transcripts."],
  ["Agents", "Verify and share credentials using DocGuardian to support a visa or university admission."],
];

// Each icon is an SVG path on a 24 by 24 grid.
const features = [
  ["BlockChain", "Blockchain technology allows DocGuardian to digitize verified credentials securely.", "M9 3h6v6H9zM3 15h6v6H3zM15 15h6v6h-6zM12 9v3M6 15v-3h12v3"],
  ["Secure", "The university signs every degree, so nobody else can issue one in its name.", "M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6zM9 12l2 2 4-4"],
  ["Digital Credential Wallet", "Students keep their degrees and QR codes together in one place.", "M4 7h14a2 2 0 0 1 2 2v9H4zM4 7l11-3v3M16 13h2"],
  ["Immutable Record", "Once a degree is recorded on the blockchain, its record can't be erased or altered. It can only be marked as withdrawn.", "M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5zM12 15v2"],
  ["Credential Verification", "Credentials are issued, authenticated and verified on one platform.", "M4 5h16v11H4zM8 9h8M8 12h5M14 16l2 5 2-5"],
  ["Credential Management", "Issue, download and withdraw degrees from a single dashboard.", "M4 6h10M18 6h2M4 12h2M10 12h10M4 18h8M16 18h4M14 4v4M6 10v4M12 16v4"],
];

const dashboards = [
  {
    title: "Admin Dashboard",
    subtitle: "Keep records authentic",
    text: "The admin makes sure that only authentic documents are uploaded, and stores their hashes on the blockchain.",
    image: "/previews/admin.jpg",
    points: ["Authentic uploads", "Hash is generated", "Hash and signature stored in the QR code"],
  },
  {
    title: "Verifier Dashboard",
    subtitle: "Keep documents verified",
    text: "Verifiers make sure that the documents they receive from applicants are genuine.",
    image: "/previews/verifier.jpg",
    points: ["Up to 50 verifications on the Pro Plan", "Checks QR codes and PDFs", "Spots documents that were changed"],
  },
  {
    title: "Student Dashboard",
    subtitle: "Keep the QR code and original documents",
    text: "Students can get their official degrees along with their QR codes from their profiles.",
    image: "/previews/student.jpg",
    points: ["Can download the QR code", "Can download the original document", "Can share it with anyone"],
  },
];

const steps = [
  ["Upload", "The admin uploads a student's degree as a PDF."],
  ["Sign", "Its IPFS hash is signed with the university's key."],
  ["Record", "A smart contract stores the hash. The document and the student's name stay off the blockchain."],
  ["Verify", "Anyone with the QR code or the PDF can check it against that record."],
];

export default function Home() {
  return (
    <div className="page home">
      <header>
        <Link to="/" className="brand">DocGuardian</Link>
        <Link to="/sign-in" className="pill">Sign In</Link>
      </header>
      <main>
        <section className="hero">
          <h1>Document Verification System</h1>
          <p>A blockchain-based document verification system</p>
          <Link className="button" to="/sign-in">Start Now!</Link>
        </section>

        <section className="intro">
          <div className="card centered">
            <h2>Document Verification System</h2>
            <p>
              DocGuardian aims to transform degree verification. Using blockchain
              technology, it offers a simple way to verify university degrees,
              such as those attested by the Higher Education Commission (HEC).
            </p>
            <Link className="button" to="/sign-up">Register Now!</Link>
          </div>
          <div className="card">
            <h2>Our Stakeholders</h2>
            <div className="stakeholders">
              {stakeholders.map(([title, text]) => (
                <article key={title}>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="band">
          <h2>Verification shouldn't be hard to understand.</h2>
          <p>We use smart contracts that help verify documents and keep the data secure.</p>
          <div className="features">
            {features.map(([title, text, icon]) => (
              <article key={title}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icon} /></svg>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="band">
          <span className="tag">Reach goals that matter</span>
          <h2>One product, three dashboards</h2>
          <p>Our system gives you a QR code for your degree along with the original document.</p>
          {dashboards.map(({ title, subtitle, text, image, points }) => (
            <article className="preview" key={title}>
              <img src={image} alt={`Screenshot of the ${title.toLowerCase()}`} width="1100" height="560" loading="lazy" />
              <div>
                <h3>{title}</h3>
                <p>{subtitle}</p>
                <p>{text}</p>
                <ul>{points.map((point) => <li key={point}>{point}</li>)}</ul>
              </div>
            </article>
          ))}
        </section>

        <section className="band">
          <h2>How It Works</h2>
          <p>See how DocGuardian verifies a degree.</p>
          <ol className="steps">
            {steps.map(([title, text]) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="band ready">
          <h2>Ready to Verify?</h2>
          <p>Open the demo and try secure document verification.</p>
          <Link className="button" to="/sign-up">Get Started</Link>
        </section>
      </main>
      <Footer />
    </div>
  );
}
