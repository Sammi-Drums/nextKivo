'use client';

/**
 * Stylized driver location map. In production this would be replaced
 * with Mapbox or Google Maps showing real driver coordinates.
 * @param {object} props
 * @param {Array<{x: number, y: number, status: 'online'|'on-trip'|'idle'}>} [props.drivers]
 */
export default function DriverMap({ drivers = DEFAULT_DRIVERS }) {
  const statusColors = {
    online: '#00D46A',
    'on-trip': '#FFB800',
    idle: '#2196F3',
  };

  return (
    <div className="bg-s2 rounded-r overflow-hidden">
      <svg viewBox="0 0 320 215" className="w-full h-[215px]">
        <rect width="320" height="215" fill="#0C1C35" />
        {/* Road grid */}
        <line x1="0" y1="107" x2="320" y2="107" stroke="#1A3356" strokeWidth="4" />
        <line x1="160" y1="0" x2="160" y2="215" stroke="#1A3356" strokeWidth="3" />
        <line x1="0" y1="68" x2="220" y2="155" stroke="#152B48" strokeWidth="2" />
        <line x1="70" y1="0" x2="250" y2="215" stroke="#152B48" strokeWidth="2" />
        <line x1="0" y1="152" x2="320" y2="88" stroke="#1A3356" strokeWidth="2" />
        <line x1="40" y1="0" x2="40" y2="215" stroke="#122440" strokeWidth="1.5" />
        <line x1="280" y1="0" x2="280" y2="215" stroke="#122440" strokeWidth="1.5" />
        <ellipse cx="285" cy="180" rx="44" ry="30" fill="#0A1C38" />

        {/* Active trip line example */}
        <line
          x1="120"
          y1="93"
          x2="175"
          y2="126"
          stroke="#00D46A"
          strokeWidth="2"
          strokeDasharray="5 4"
          opacity=".7"
        />

        {/* Drivers */}
        {drivers.map((d, i) => (
          <g key={i} className="animate-dot-pulse" style={{ animationDelay: `${i * 0.2}s` }}>
            <circle cx={d.x} cy={d.y} r="5" fill={statusColors[d.status]} />
            <circle cx={d.x} cy={d.y} r="11" fill={statusColors[d.status]} opacity=".25" />
          </g>
        ))}

        {/* Legend */}
        <circle cx="10" cy="204" r="4" fill="#00D46A" />
        <text x="18" y="208" fontSize="9" fill="rgba(255,255,255,.45)">Online</text>
        <circle cx="70" cy="204" r="4" fill="#FFB800" />
        <text x="78" y="208" fontSize="9" fill="rgba(255,255,255,.45)">On Trip</text>
        <circle cx="130" cy="204" r="4" fill="#2196F3" />
        <text x="138" y="208" fontSize="9" fill="rgba(255,255,255,.45)">Idle</text>
      </svg>
    </div>
  );
}

const DEFAULT_DRIVERS = [
  { x: 120, y: 93, status: 'online' },
  { x: 175, y: 126, status: 'online' },
  { x: 82, y: 143, status: 'online' },
  { x: 224, y: 80, status: 'online' },
  { x: 148, y: 60, status: 'on-trip' },
  { x: 255, y: 152, status: 'on-trip' },
  { x: 56, y: 73, status: 'idle' },
  { x: 194, y: 44, status: 'idle' },
];
