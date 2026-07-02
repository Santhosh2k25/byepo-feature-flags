import { useState, useEffect, FormEvent } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

interface FeatureFlag {
  _id: string;
  featureKey: string;
  enabled: boolean;
  description?: string;
}

export default function FlagsPage() {
  const { logout } = useAuth();
  const [flags, setFlags] = useState<FeatureFlag[]>([]);
  const [featureKey, setFeatureKey] = useState('');
  const [enabled, setEnabled] = useState(false);
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchFlags = async () => {
    try {
      const data = await api<FeatureFlag[]>('/flags');
      setFlags(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load flags');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFlags();
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await api('/flags', {
        method: 'POST',
        body: JSON.stringify({ featureKey, enabled, description: description || undefined }),
      });
      setFeatureKey('');
      setEnabled(false);
      setDescription('');
      await fetchFlags();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create flag');
    }
  };

  const toggleFlag = async (flag: FeatureFlag) => {
    try {
      await api(`/flags/${flag._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ enabled: !flag.enabled }),
      });
      await fetchFlags();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update flag');
    }
  };

  const deleteFlag = async (id: string) => {
    try {
      await api(`/flags/${id}`, { method: 'DELETE' });
      await fetchFlags();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete flag');
    }
  };

  return (
    <div className="min-h-screen p-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Feature Flags</h1>
        <button onClick={logout} className="text-sm text-gray-600 hover:text-gray-900">
          Logout
        </button>
      </div>

      <form onSubmit={handleCreate} className="bg-white p-4 rounded-lg shadow mb-6 space-y-3">
        <h2 className="font-semibold">Create Flag</h2>
        <input
          type="text"
          placeholder="Feature key (e.g. dark_mode)"
          value={featureKey}
          onChange={(e) => setFeatureKey(e.target.value)}
          className="w-full border rounded px-3 py-2"
          required
        />
        <input
          type="text"
          placeholder="Description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full border rounded px-3 py-2"
        />
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
          Enabled
        </label>
        <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
          Create Flag
        </button>
      </form>

      {error && <p className="text-red-600 mb-4">{error}</p>}

      {loading ? (
        <p>Loading...</p>
      ) : flags.length === 0 ? (
        <p className="text-gray-500">No feature flags yet.</p>
      ) : (
        <table className="w-full bg-white rounded-lg shadow overflow-hidden">
          <thead className="bg-gray-100">
            <tr>
              <th className="text-left p-3">Key</th>
              <th className="text-left p-3">Description</th>
              <th className="text-left p-3">Enabled</th>
              <th className="text-left p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {flags.map((flag) => (
              <tr key={flag._id} className="border-t">
                <td className="p-3 font-mono">{flag.featureKey}</td>
                <td className="p-3 text-sm text-gray-600">{flag.description || '—'}</td>
                <td className="p-3">
                  <button
                    onClick={() => toggleFlag(flag)}
                    className={`px-3 py-1 rounded text-sm ${
                      flag.enabled ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {flag.enabled ? 'Enabled' : 'Disabled'}
                  </button>
                </td>
                <td className="p-3">
                  <button
                    onClick={() => deleteFlag(flag._id)}
                    className="text-red-600 text-sm hover:underline"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
