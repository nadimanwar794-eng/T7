'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Trash2, Plus, ExternalLink } from 'lucide-react';

interface ClassType {
  id: string;
  name: string;
  sessionId: string;
}

interface SessionType {
  id: string;
  name: string;
  classes: ClassType[];
}

export default function Dashboard() {
  const [sessions, setSessions] = useState<SessionType[]>([]);
  const [newSessionName, setNewSessionName] = useState('');
  const [newClassNames, setNewClassNames] = useState<{ [key: string]: string }>({});

  const fetchSessions = useCallback(async () => {
    const res = await fetch('/api/sessions');
    const data = await res.json();
    setSessions(data);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line 
    fetchSessions();
  }, [fetchSessions]);

  const createSession = async () => {
    if (!newSessionName) return;
    await fetch('/api/sessions', {
      method: 'POST',
      body: JSON.stringify({ name: newSessionName }),
      headers: { 'Content-Type': 'application/json' },
    });
    setNewSessionName('');
    fetchSessions();
  };

  const deleteSession = async (id: string) => {
    if (!confirm('Are you sure? This will delete all classes and students in this session.')) return;
    await fetch(`/api/sessions/${id}`, { method: 'DELETE' });
    fetchSessions();
  };

  const createClass = async (sessionId: string) => {
    const name = newClassNames[sessionId];
    if (!name) return;
    await fetch('/api/classes', {
      method: 'POST',
      body: JSON.stringify({ name, sessionId }),
      headers: { 'Content-Type': 'application/json' },
    });
    setNewClassNames({ ...newClassNames, [sessionId]: '' });
    fetchSessions();
  };

  const deleteClass = async (id: string) => {
    if (!confirm('Delete this class?')) return;
    await fetch(`/api/classes/${id}`, { method: 'DELETE' });
    fetchSessions();
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6 text-blue-900">Dashboard</h2>
      
      {/* Add Session */}
      <div className="bg-white p-4 rounded shadow mb-8 flex gap-2 items-center">
        <input
          className="border p-2 rounded flex-1"
          placeholder="New Session Name (e.g. 2024-2025)"
          value={newSessionName}
          onChange={(e) => setNewSessionName(e.target.value)}
        />
        <button onClick={createSession} className="bg-blue-600 text-white p-2 rounded flex items-center gap-1">
          <Plus size={18} /> Add Session
        </button>
      </div>

      <div className="space-y-6">
        {sessions.map((session) => (
          <div key={session.id} className="bg-white rounded shadow border overflow-hidden">
            <div className="bg-gray-50 p-4 flex justify-between items-center border-b">
              <h3 className="text-xl font-bold">{session.name}</h3>
              <button onClick={() => deleteSession(session.id)} className="text-red-500 hover:text-red-700">
                <Trash2 size={20} />
              </button>
            </div>
            <div className="p-4">
              <h4 className="font-semibold mb-2">Classes:</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                {session.classes.map((cls) => (
                  <div key={cls.id} className="border p-3 rounded flex justify-between items-center bg-gray-50 hover:bg-blue-50 transition">
                    <Link href={`/admin/class/${cls.id}`} className="font-medium text-blue-600 hover:underline flex items-center gap-1">
                      {cls.name} <ExternalLink size={14} />
                    </Link>
                    <button onClick={() => deleteClass(cls.id)} className="text-red-400 hover:text-red-600">
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
              
              <div className="flex gap-2 max-w-md">
                <input
                  className="border p-2 rounded flex-1 text-sm"
                  placeholder="New Class Name"
                  value={newClassNames[session.id] || ''}
                  onChange={(e) => setNewClassNames({ ...newClassNames, [session.id]: e.target.value })}
                />
                <button onClick={() => createClass(session.id)} className="bg-green-600 text-white px-3 py-1 rounded text-sm">
                  Add Class
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
