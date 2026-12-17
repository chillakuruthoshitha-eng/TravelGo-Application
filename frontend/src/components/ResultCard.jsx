export default function ResultCard({ item, category, onSelect }) {
  const name = item.airline || item.operator || item.name;
  const route = item.from ? `${item.from} → ${item.to}` : item.city;
  return <article className="result-card">
    <div className="result-main"><div className="result-avatar">{category === "flight" ? "✈" : category === "bus" ? "▰" : category === "train" ? "🚆" : "⌂"}</div>
      <div><h3>{name}</h3><p>{route}</p><small>{item.departure || item.rating + " ★ rating"} {item.arrival ? ` · ${item.arrival}` : ""} {item.duration ? ` · ${item.duration}` : ""}</small></div></div>
    <div className="result-price"><small>Starting from</small><strong>₹{Number(item.price).toLocaleString("en-IN")}</strong><button className="btn btn-small" onClick={()=>onSelect(item)}>Select</button></div>
  </article>;
}
