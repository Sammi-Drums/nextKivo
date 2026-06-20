'use client';

/**
 * @param {object} props
 * @param {Array<{value: string, label: string}>} props.options
 * @param {string} props.value
 * @param {(value: string) => void} props.onChange
 */
export default function FilterChips({ options, value, onChange }) {
  return (
    <div className="flex gap-[10px] overflow-x-auto pb-3 mb-5">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            className={`rounded-full px-4 py-[7px] text-[13px] cursor-pointer transition-all duration-150 whitespace-nowrap flex-shrink-0 border ${
              active
                ? 'bg-primary-faint text-primary border-primary/35'
                : 'bg-s1 text-t2 border-br hover:border-br2'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
