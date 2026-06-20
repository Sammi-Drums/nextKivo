/**
 * @param {object} props
 * @param {'ok'|'warn'|'danger'|'info'} props.variant
 * @param {React.ReactNode} props.children
 */
export default function Badge({ variant = 'ok', children }) {
  const variantClass = {
    ok: 'bg-primary-faint text-primary',
    warn: 'bg-warn-faint text-warn',
    danger: 'bg-danger-faint text-danger',
    info: 'bg-info-faint text-info',
  }[variant];

  return (
    <span
      className={`inline-flex items-center gap-1 text-[11px] font-semibold px-[10px] py-1 rounded-full ${variantClass}`}
    >
      {children}
    </span>
  );
}
