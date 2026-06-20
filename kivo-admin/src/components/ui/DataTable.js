'use client';

/**
 * @typedef {object} Column
 * @property {string} key
 * @property {string} header
 * @property {(row: any) => React.ReactNode} [render]
 * @property {string} [className]
 */

/**
 * @param {object} props
 * @param {Column[]} props.columns
 * @param {any[]} props.rows
 * @param {(row: any) => void} [props.onRowClick]
 * @param {string} [props.emptyText]
 */
export default function DataTable({ columns, rows, onRowClick, emptyText = 'No data' }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b border-br">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`text-left text-[11px] font-semibold uppercase text-t3 tracking-wider px-3 py-3 ${
                  col.className || ''
                }`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="text-center py-10 text-t2 text-sm">
                {emptyText}
              </td>
            </tr>
          )}
          {rows.map((row, i) => (
            <tr
              key={row.id ?? i}
              onClick={() => onRowClick?.(row)}
              className={`border-b border-br/50 transition-colors duration-150 ${
                onRowClick ? 'cursor-pointer hover:bg-s2' : ''
              }`}
            >
              {columns.map((col) => (
                <td key={col.key} className={`px-3 py-3.5 text-[13px] ${col.className || ''}`}>
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
