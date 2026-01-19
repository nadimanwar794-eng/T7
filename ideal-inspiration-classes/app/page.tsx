import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { Download } from 'lucide-react';

// Force dynamic rendering since we are fetching data that changes
export const dynamic = 'force-dynamic';

export default async function Home() {
  const settings = await prisma.globalSettings.findFirst();
  const sessions = await prisma.session.findMany({
    include: { classes: true },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <header className="bg-blue-900 text-white p-6 shadow-md text-center">
        <h1 className="text-3xl font-bold uppercase tracking-wider">
          {settings?.appName || 'IDEAL INSPIRATION CLASSES'}
        </h1>
        <p className="mt-2 text-blue-200">Result Portal</p>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto p-6 max-w-4xl">
        
        {settings?.downloadUrl && (
          <div className="flex justify-center mb-10">
            <a 
              href={settings.downloadUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-8 py-4 rounded-full shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition flex items-center gap-3 font-bold text-lg animate-pulse"
            >
              <Download size={24} />
              Download Our Official App
            </a>
          </div>
        )}

        <div className="space-y-8">
          {sessions.map(session => (
            <div key={session.id} className="bg-white rounded-xl shadow-md overflow-hidden">
              <div className="bg-blue-600 text-white p-4">
                <h2 className="text-xl font-bold">Session: {session.name}</h2>
              </div>
              <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {session.classes.map(cls => (
                  <Link 
                    key={cls.id} 
                    href={`/result/class/${cls.id}`}
                    className="block p-4 border border-gray-200 rounded-lg hover:bg-blue-50 hover:border-blue-300 transition group"
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-gray-800 group-hover:text-blue-800">{cls.name}</span>
                      <span className="text-blue-500 text-sm">View Result &rarr;</span>
                    </div>
                  </Link>
                ))}
                {session.classes.length === 0 && (
                  <p className="text-gray-500 italic">No classes added yet.</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-white p-6 text-center">
        <p className="font-serif italic text-lg mb-2">
          {settings?.directorName || 'Since 2014 Director Ehsan Sir'}
        </p>
        <div className="text-xs text-gray-500 mt-4 border-t border-gray-700 pt-4">
          Developed by NADIM ANWAR
        </div>
      </footer>
    </div>
  );
}
