import { Link, useNavigate } from "react-router-dom";
import { upgradePlan } from "../api";
import { useSession } from "../session";
import { useToast } from "../toasts";

// Shows what the original's Stripe page looked like. The card details are
// fixed sample text, so nobody can type in a real card.
const sampleFields = [
  ["Email", "verifier@docguardian.example"],
  ["Card information", "4242 4242 4242 4242     02 / 42     424"],
  ["Cardholder name", "Bright Hiring"],
  ["Country or region", "Portugal"],
];

export default function Payment() {
  const { setUser } = useSession();
  const showToast = useToast();
  const navigate = useNavigate();

  const handlePay = async () => {
    try {
      const { user } = await upgradePlan();
      setUser(user);
      showToast({ type: "success", title: "Plan Upgraded", text: "You're on the Pro Plan. This was a demo, so nothing was charged." });
      navigate("/dashboard");
    } catch (e) {
      showToast({ type: "error", title: "Upgrade Failed", text: e.message });
    }
  };

  return (
    <main className="payment">
      <section>
        <p><Link to="/dashboard">← Back</Link> DocGuardian <span className="badge">DEMO</span></p>
        <p>Pro Plan</p>
        <p className="price">US$20.00</p>
      </section>
      <section>
        <h1>Pay with card</h1>
        <p><strong>This isn't a real payment.</strong> The card is a sample and nothing is charged.</p>
        <dl>
          {sampleFields.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <button className="button" onClick={handlePay}>Pay (demo)</button>
      </section>
    </main>
  );
}
