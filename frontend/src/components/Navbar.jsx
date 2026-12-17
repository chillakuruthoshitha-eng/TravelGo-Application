import { Link, NavLink } from "react-router-dom";
import { Plane, Menu } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  return (
    <header className="navbar">
      <Link to="/" className="brand"><span className="brand-icon"><Plane size={19}/></span> TravelGo</Link>
      <nav className="nav-links">
        <NavLink to="/">Home</NavLink>
        <a href="/#discover">Explore</a>
        <a href="/#about">About</a>
        <Link to="/support">Support</Link>
      </nav>
      <div className="nav-actions">
        {user ? <><Link className="nav-login" to="/dashboard">Dashboard</Link><button className="btn btn-small btn-ghost" onClick={logout}>Logout</button></> :
          <><Link className="nav-login" to="/login">Login</Link><Link className="btn btn-small" to="/register">Sign Up</Link></>}
      </div>
      <Menu className="mobile-menu"/>
    </header>
  );
}
