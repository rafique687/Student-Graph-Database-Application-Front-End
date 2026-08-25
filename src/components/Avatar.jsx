export default function Avatar({ value, color }) {
  return <span className={`avatar avatar-${color}`}>{value}</span>
}
