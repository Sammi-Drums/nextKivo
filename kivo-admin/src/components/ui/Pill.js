export default function Pill({ children }) {
  return (
    <span className="inline-flex items-center gap-1 bg-s2 text-t2 text-[11px] font-medium px-2.5 py-1 rounded-full border border-br">
      {children}
    </span>
  );
}
