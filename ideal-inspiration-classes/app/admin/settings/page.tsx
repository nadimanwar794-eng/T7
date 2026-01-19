'use client';
import { useEffect, useState } from 'react';

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    appName: '',
    directorName: '',
    downloadUrl: '',
  });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetch('/api/settings')
      .then((res) => res.json())
      .then((data) => {
        setSettings({
          appName: data.appName,
          directorName: data.directorName,
          downloadUrl: data.downloadUrl || '',
        });
        setLoading(false);
      });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    const res = await fetch('/api/settings', {
      method: 'POST',
      body: JSON.stringify(settings),
      headers: { 'Content-Type': 'application/json' },
    });
    if (res.ok) {
      setMessage('Settings updated successfully!');
    } else {
      setMessage('Error updating settings.');
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Global Settings</h2>
      {message && (
        <div className={`p-4 mb-4 rounded ${message.includes('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
          {message}
        </div>
      )}
      <form onSubmit={handleSave} className="bg-white p-6 rounded shadow max-w-lg">
        <div className="mb-4">
          <label className="block mb-1 font-semibold">App Name</label>
          <input
            className="w-full border p-2 rounded"
            value={settings.appName}
            onChange={(e) => setSettings({ ...settings, appName: e.target.value })}
            required
          />
        </div>
        <div className="mb-4">
          <label className="block mb-1 font-semibold">Director Signature / Info</label>
          <input
            className="w-full border p-2 rounded"
            value={settings.directorName}
            onChange={(e) => setSettings({ ...settings, directorName: e.target.value })}
            required
          />
          <small className="text-gray-500">Appears in footer and marksheet.</small>
        </div>
        <div className="mb-4">
          <label className="block mb-1 font-semibold">App Download URL</label>
          <input
            className="w-full border p-2 rounded"
            value={settings.downloadUrl}
            onChange={(e) => setSettings({ ...settings, downloadUrl: e.target.value })}
            placeholder="https://..."
          />
          <small className="text-gray-500">Leave empty to hide the button.</small>
        </div>
        <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
          Save Settings
        </button>
      </form>
    </div>
  );
}
