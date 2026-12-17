import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plane } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Auth({ mode = "login" }) {
  const isRegister = mode === "register";
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({name:"", email:"", password:""});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const update = e => setForm({...form, [e.target.name]:e.target.value});
  async function submit(e) {
    e.preventDefault(); setError(""); setBusy(true);
    try {
      if (isRegister) await register(form.name, form.email, form.password);
      else await login(form.email, form.password);
      navigate("/dashboard");
    } catch (err) { setError(err.response?.data?.message || "Unable to continue. Is the backend running?"); }
    finally { setBusy(false); }
  }
  return <div className="auth-page"><div className="auth-visual"><Link to="/" className="brand"><Plane/> TravelGo</Link><div><span className="eyebrow">DREAM BIG, TRAVEL FAR</span><h1>{isRegister ? "Join the travel revolution." : "Your next journey begins here."}</h1><p>Discover new places, make memories and travel with confidence.</p></div><span className="auth-foot">Explore. Experience. Book.</span></div>
    <div className="auth-form-wrap"><form className="auth-card" onSubmit={submit}><span className="eyebrow">{isRegister ? "CREATE YOUR ACCOUNT" : "WELCOME BACK"}</span><h2>{isRegister ? "Create account" : "Sign in"}</h2><p>{isRegister ? "Start planning your next adventure." : "Sign in to continue your journey."}</p>
      {isRegister && <label className="form-field">Full name<input name="name" value={form.name} onChange={update} required placeholder="Your name"/></label>}
      <label className="form-field">Email address<input type="email" name="email" value={form.email} onChange={update} required placeholder="you@example.com"/></label>
      <label className="form-field">Password<input type="password" name="password" value={form.password} onChange={update} required minLength="8" placeholder="At least 8 characters"/></label>
      {error && <div className="error-message">{error}</div>}
      <button className="btn btn-wide" disabled={busy}>{busy ? "Please wait..." : isRegister ? "Create account" : "Sign in"}</button>
      {!isRegister && <small className="demo-hint">Demo: demo@travelgo.test / TravelGo123!</small>}
      <div className="auth-switch">{isRegister ? "Already have an account?" : "Don't have an account?"} <Link to={isRegister ? "/login" : "/register"}>{isRegister ? "Sign in" : "Sign up"}</Link></div>
    </form></div>
  </div>;
}
