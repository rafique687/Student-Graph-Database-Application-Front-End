export default function Metric({ label, value, detail, color }) {
  return <div className={`metric metric-${color}`}>
    <span className="metric-icon">+</span>
    <span className="small-kicker">{label}</span>
    <strong>{value}</strong>
    <small>{detail}</small>
  </div>
}
