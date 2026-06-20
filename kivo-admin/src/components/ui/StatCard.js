/**
 * @param {object} props
 * @param {React.ReactNode} props.icon
 * @param {string} props.value
 * @param {string} props.label
 * @param {string} [props.trend]
 * @param {'primary'|'warn'|'info'|'danger'} [props.color]
 */
export default function StatCard({ icon, value, label, trend, color = 'primary' }) {
  const colorMap = {
    primary: 'bg-primary-faint text-primary',
    warn: 'bg-warn-faint text-warn',
    info: 'bg-info-faint text-info',
    danger: 'bg-danger-faint text-danger',
  };

  return (
    <div className="bg-s1 border border-br rounded-rl p-5">
      <div
        className={`w-11 h-11 rounded-r flex items-center justify-center mb-3 ${colorMap[color]}`}
      >
        {icon}
      </div>
      <div className="text-2xl font-extrabold">{value}</div>
      <div className="text-[13px] text-t2 mt-1">{label}</div>
      {trend && <div className="text-xs text-primary mt-2">{trend}</div>}
    </div>
  );
}
