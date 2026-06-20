/**
 * @param {object} props
 * @param {string} props.initials
 * @param {'primary'|'warn'|'info'|'danger'|'purple'} [props.color]
 * @param {'sm'|'md'} [props.size]
 */
export default function Avatar({ initials, color = 'primary', size = 'sm' }) {
  const colorMap = {
    primary: 'bg-primary-faint text-primary',
    warn: 'bg-warn-faint text-warn',
    info: 'bg-info-faint text-info',
    danger: 'bg-danger-faint text-danger',
    purple: 'bg-purple-faint text-purple',
  };

  const sizeClass = size === 'sm' ? 'w-7 h-7 text-[10px]' : 'w-10 h-10 text-[13px]';

  return (
    <div
      className={`rounded-full flex items-center justify-center font-bold flex-shrink-0 ${sizeClass} ${colorMap[color]}`}
    >
      {initials}
    </div>
  );
}
