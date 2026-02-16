import { NavLink } from 'react-router-dom';

const links = [
  { to: '/', label: 'Dashboard', icon: '◉' },
  { to: '/leads', label: 'Leads', icon: '☰' },
];

export default function Sidebar() {
  return (
    <aside className="w-56 shrink-0 border-r border-gray-800 bg-gray-900 flex flex-col">
      <div className="px-5 py-5 border-b border-gray-800">
        <h1 className="text-lg font-bold tracking-tight text-white">Rescraper</h1>
        <p className="text-xs text-gray-500 mt-0.5">Lead Pipeline Dashboard</p>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1">
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                isActive
                  ? 'bg-blue-600/20 text-blue-400 font-medium'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }`
            }
          >
            <span className="text-base">{l.icon}</span>
            {l.label}
          </NavLink>
        ))}
      </nav>
      <div className="px-5 py-4 border-t border-gray-800">
        <a
          href="/api/export/leads.csv"
          className="block text-xs text-gray-500 hover:text-gray-300 transition-colors"
        >
          Export CSV
        </a>
        <a
          href="/api/export/leads.json"
          className="block text-xs text-gray-500 hover:text-gray-300 transition-colors mt-1"
        >
          Export JSON
        </a>
      </div>
    </aside>
  );
}
