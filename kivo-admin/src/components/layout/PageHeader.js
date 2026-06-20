export default function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="flex items-start justify-between flex-wrap gap-[14px] mb-6">
      <div>
        <h1 className="text-[22px] font-extrabold">{title}</h1>
        {subtitle && <div className="text-[13px] text-t2 mt-[3px]">{subtitle}</div>}
      </div>
      {actions && <div className="flex gap-[10px] items-center flex-wrap">{actions}</div>}
    </div>
  );
}
