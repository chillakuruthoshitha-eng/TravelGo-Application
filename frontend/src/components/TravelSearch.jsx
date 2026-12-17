import { useState } from "react";
import { Search, ArrowLeftRight } from "lucide-react";

export default function TravelSearch({ onSearch, hotel = false }) {
  const [from, setFrom] = useState("Hyderabad");
  const [to, setTo] = useState(hotel ? "Bengaluru" : "Bengaluru");
  const [date, setDate] = useState("");
  return <form className="search-panel" onSubmit={(e) => {e.preventDefault(); onSearch({from, to, date, city: to});}}>
    {!hotel && <label className="field"><span>FROM</span><input value={from} onChange={e=>setFrom(e.target.value)} placeholder="Origin"/></label>}
    {!hotel && <button type="button" className="swap-button" onClick={()=>{setFrom(to);setTo(from)}}><ArrowLeftRight size={17}/></button>}
    <label className="field"><span>{hotel ? "DESTINATION" : "TO"}</span><input value={to} onChange={e=>setTo(e.target.value)} placeholder="Destination"/></label>
    <label className="field"><span>{hotel ? "CHECK-IN" : "JOURNEY DATE"}</span><input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label>
    <button className="btn search-submit" type="submit"><Search size={17}/> Search</button>
  </form>;
}
