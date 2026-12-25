import { Link, useNavigate } from "react-router-dom";
import { AuthLayout } from "../components/Layout";
import { useSession } from "../session";
import { useToast } from "../toasts";

export default function SignUp() {
  const { signIn } = useSession();
  const showToast = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      // Only the role is used. The other fields never leave the browser.
      await signIn(new FormData(event.target).get("role"));
      showToast({
        type: "success",
        title: "Sign Up Successful",
        text: "You're now using a demo account. The details you typed weren't saved.",
      });
      navigate("/connect-wallet");
    } catch (e) {
      showToast({ type: "error", title: "Sign Up Failed", text: e.message });
    }
  };

  return (
    <AuthLayout title="Welcome!" text="Use this form to see how signing up works.">
      <form className="card" onSubmit={handleSubmit}>
        <h2>Register Here</h2>
        <p className="notice">
          <span className="badge">DEMO</span> No account is created and nothing you
          type is sent or saved. You'll get a ready-made account for the role you
          choose.
        </p>
        <label>
          Full Name
          <input name="name" maxLength={60} autoComplete="off" placeholder="Your full name" />
        </label>
        <label>
          Email Address
          <input name="email" type="email" maxLength={100} autoComplete="off" placeholder="name@example.com" />
        </label>
        <label>
          Password
          <input name="password" type="password" maxLength={100} autoComplete="off" placeholder="Your password" />
        </label>
        <label>
          Contact Number
          <input name="phone" type="tel" maxLength={20} autoComplete="off" placeholder="Your contact number" />
        </label>
        <label>
          Home Address
          <input name="address" maxLength={100} autoComplete="off" placeholder="Your home address" />
        </label>
        <label>
          Role
          <select name="role" defaultValue="verifier">
            <option value="verifier">Verifier</option>
            <option value="student">Student</option>
          </select>
        </label>
        <button className="button">SIGN UP</button>
        <p>Already have an account? <Link to="/sign-in">Sign In</Link></p>
      </form>
    </AuthLayout>
  );
}
