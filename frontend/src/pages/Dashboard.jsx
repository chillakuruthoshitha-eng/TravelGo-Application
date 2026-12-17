import { Link } from "react-router-dom";
import { Plane, Bus, Train, Hotel, ArrowUpRight, Ticket } from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import { useAuth } from "../context/AuthContext";

const tiles = [["Flights","Search air fares",Plane,"/flights"],["Buses","Find your bus",Bus,"/buses"],["Trains","Explore train routes",Train,"/trains"],["Hotels","Find your stay",Hotel,"/hotels"]];
export default function Dashboard() {
  const {user} = useAuth();
  return <DashboardLayout><div className="page-heading"><span className="eyebrow">YOUR TRAVEL SPACE</span><h1>Welcome back, {user?.name || "Traveller"}!</h1><p>Where will your next adventure take you?</p></div>
    <div className="dash-welcome"><div><span className="eyebrow">MAKE IT A JOURNEY TO REMEMBER</span><h2>Big plans start with one search.</h2><p>Compare travel options and plan your next trip.</p><Link to="/flights" className="btn">Find a journey</Link></div></div>
    <h2 className="subheading">Book your next trip</h2><div className="category-grid dashboard-tiles">{tiles.map(([n,d,I,u])=><Link to={u} className="category-card" key={n}><span className="category-icon"><I/></span><h3>{n}</h3><p>{d}</p><span className="card-link">Explore <ArrowUpRight size={14}/></span></Link>)}</div>
    <Link to="/bookings" className="inline-link"><Ticket size={18}/> View all my bookings →</Link>
  </DashboardLayout>;
}
