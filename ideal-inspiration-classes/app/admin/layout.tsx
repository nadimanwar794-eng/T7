import Link from 'next/link';
import { LayoutDashboard, Settings, LogOut } from 'lucide-react';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen bg-gray-100">
      <aside className="w-64 bg-white shadow-md flex flex-col">
        <div className="p-6 border-b">
          <h1 className="text-xl font-bold text-blue-900">Admin Panel</h1>
        </div>
        <nav className="p-4 space-y-2 flex-1">
          <Link
            href="/admin/dashboard"
            className="flex items-center space-x-2 p-2 rounded hover:bg-blue-50 text-gray-700 hover:text-blue-600 transition"
          >
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </Link>
          <Link
            href="/admin/settings"
            className="flex items-center space-x-2 p-2 rounded hover:bg-blue-50 text-gray-700 hover:text-blue-600 transition"
          >
            <Settings size={20} />
            <span>Settings</span>
          </Link>
        </nav>
        <div className="p-4 border-t">
          <Link
            href="/api/auth/logout"
            className="flex items-center space-x-2 p-2 rounded hover:bg-red-50 text-red-600 transition"
          >
            <LogOut size={20} />
            <span>Logout</span>
          </Link>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto p-8">
        {children}
      </main>
    </div>
  );
}
