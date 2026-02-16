import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  type ColumnDef,
} from '@tanstack/react-table';
import { useNavigate } from 'react-router-dom';
import type { LeadSummary } from '../../api/client';
import TierBadge from './TierBadge';
import ScoreBar from './ScoreBar';

const columns: ColumnDef<LeadSummary, unknown>[] = [
  {
    accessorKey: 'score.tier',
    header: 'Tier',
    size: 60,
    cell: ({ row }) => <TierBadge tier={row.original.score.tier} />,
  },
  {
    accessorKey: 'score.total',
    header: 'Score',
    size: 120,
    cell: ({ row }) => <ScoreBar score={row.original.score.total} />,
  },
  {
    accessorKey: 'name',
    header: 'Name',
    size: 180,
    cell: ({ row }) => (
      <span className="font-medium text-white">{row.original.name}</span>
    ),
  },
  {
    accessorKey: 'brokerage',
    header: 'Brokerage',
    size: 160,
    cell: ({ row }) => (
      <span className="text-gray-400">{row.original.brokerage || '—'}</span>
    ),
  },
  {
    accessorKey: 'phone',
    header: 'Phone',
    size: 130,
    cell: ({ row }) => (
      <span className="text-gray-400 text-xs">{row.original.phone || '—'}</span>
    ),
  },
  {
    accessorKey: 'email',
    header: 'Email',
    size: 200,
    cell: ({ row }) =>
      row.original.email ? (
        <a href={`mailto:${row.original.email}`} className="text-blue-400 hover:underline text-xs truncate block">
          {row.original.email}
        </a>
      ) : (
        <span className="text-gray-600 text-xs">—</span>
      ),
  },
  {
    accessorKey: 'totalListings',
    header: 'Listings',
    size: 80,
    cell: ({ row }) => <span className="text-gray-300">{row.original.totalListings}</span>,
  },
  {
    accessorKey: 'zipCodes',
    header: 'Markets',
    size: 80,
    cell: ({ row }) => <span className="text-gray-400">{row.original.zipCodes.length}</span>,
  },
];

export default function LeadTable({
  leads,
  onSort,
  sortField,
  sortDir,
}: {
  leads: LeadSummary[];
  onSort: (field: string) => void;
  sortField: string;
  sortDir: string;
}) {
  const navigate = useNavigate();

  const table = useReactTable({
    data: leads,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-800">
      <table className="w-full text-sm">
        <thead>
          {table.getHeaderGroups().map((hg) => (
            <tr key={hg.id} className="border-b border-gray-800 bg-gray-900">
              {hg.headers.map((header) => {
                const field = header.column.id;
                const sortable = ['score.total', 'name', 'totalListings'].includes(field);
                const sortKey = field === 'score.total' ? 'score' : field === 'totalListings' ? 'listings' : field;
                const isActive = sortField === sortKey;
                return (
                  <th
                    key={header.id}
                    className={`px-3 py-2.5 text-left text-xs font-medium text-gray-400 ${sortable ? 'cursor-pointer hover:text-white select-none' : ''}`}
                    style={{ width: header.getSize() }}
                    onClick={() => sortable && onSort(sortKey)}
                  >
                    {flexRender(header.column.columnDef.header, header.getContext())}
                    {isActive && (
                      <span className="ml-1">{sortDir === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </th>
                );
              })}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr
              key={row.id}
              onClick={() => navigate(`/leads/${encodeURIComponent(row.original.id)}`)}
              className="border-b border-gray-800/50 hover:bg-gray-800/50 cursor-pointer transition-colors"
            >
              {row.getVisibleCells().map((cell) => (
                <td key={cell.id} className="px-3 py-2.5">
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
