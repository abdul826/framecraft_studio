import { EmptyState, Skeleton } from '../ui/index.js';

export function AdminDataTable({
  columns = [],
  rows = [],
  rowKey = (row) => row.id,
  isLoading = false,
  emptyTitle = 'No records found',
  emptyDescription = 'Try adjusting your search or filter criteria.',
  emptyAction = null,
}) {
  if (isLoading) {
    return (
      <div className="flex flex-col gap-3 rounded-md border border-light-outline-variant bg-light-surface-container p-gutter-lg dark:border-dark-outline-variant dark:bg-dark-surface-container">
        {Array.from({ length: 4 }).map((_, idx) => (
          <Skeleton key={idx} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }

  return (
    <div className="overflow-x-auto rounded-md border border-light-outline-variant bg-light-surface-container dark:border-dark-outline-variant dark:bg-dark-surface-container">
      <table className="w-full min-w-[640px] border-collapse text-left">
        <thead>
          <tr className="border-b border-light-outline-variant bg-light-surface-container-high/60 dark:border-dark-outline-variant dark:bg-dark-surface-container-high/60">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`px-4 py-3 font-label text-xs font-medium uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant ${col.className ?? ''}`}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
          {rows.map((row) => (
            <tr
              key={rowKey(row)}
              className="transition-colors duration-150 hover:bg-light-surface-container-high/40 dark:hover:bg-dark-surface-container-high/40"
            >
              {columns.map((col) => (
                <td key={col.key} className={`px-4 py-3.5 text-sm ${col.cellClassName ?? ''}`}>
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
