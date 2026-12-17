import { NavLink } from "react-router-dom";
import { LayoutDashboard, Plane, Bus, Train, Hotel, Ticket, User, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const links = [
  ["/dashboard", "Dashboard", LayoutDashboard],
  ["/flights", "Flights", Plane],
  ["/buses", "Buses", Bus],
  ["/trains", "Trains", Train],
  ["/hotels", "Hotels", Hotel],
  ["/bookings", "My Bookings", Ticket],
  ["/profile", "Profile", User]
];

export default function Sidebar() {
  const { logout } = useAuth();
  return <aside className="sidebar">
    <div className="sidebar-brand">✈ TravelGo</div>
    <div className="sidebar-label">MENU</div>
    {links.map(([to, label, Icon]) => <NavLink key={to} to={to} className={({isActive}) => `side-link ${isActive ? "active" : ""}`}><Icon size={17}/>{label}</NavLink>)}
    <button className="side-link logout-link" onClick={logout}><LogOut size={17}/>Logout</button>
  </aside>;
}
