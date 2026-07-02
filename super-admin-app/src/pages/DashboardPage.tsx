import { useState, useEffect, FormEvent } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

interface Organization {
  _id: string;
  name: string;
  createdAt: string;
}

export default function DashboardPage() {
  const { logout } = useAuth();
  const [orgs, setOrgs] = useState<Organization[]>([]);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchOrgs = async () => {
    try {
      const data = await api<Organization[]>('/organizations');
      setOrgs(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load organizations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrgs();
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await api<Organization>('/organizations', {
        method: 'POST',
        body: JSON.stringify({ name }),
      });
      setName('');
      await fetchOrgs();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create organization');
    }
  };

  const copyId = (id: string) => {
    navigator.clipboard.writeText(id);
  };

  return (
    <div className="min-h-screen p-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Organizations</h1>
        <button onClick={logout} className="text-sm text-gray-600 hover:text-gray-900">
          Logout
        </button>
      </div>

      <form onSubmit={handleCreate} className="bg-white p-4 rounded-lg shadow mb-6 flex gap-3">
        <input
          type="text"
          placeholder="Organization name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="flex-1 border rounded px-3 py-2"
          required
        />
        <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
          Create
        </button>
      </form>

      {error && <p className="text-red-600 mb-4">{error}</p>}

      {loading ? (
        <p>Loading...</p>
      ) : orgs.length === 0 ? (
        <p className="text-gray-500">No organizations yet.</p>
      ) : (
        <table className="w-full bg-white rounded-lg shadow overflow-hidden">
          <thead className="bg-gray-100">
            <tr>
              <th className="text-left p-3">Name</th>
              <th className="text-left p-3">Organization ID</th>
              <th className="text-left p-3">Created</th>
            </tr>
          </thead>
          <tbody>
            {orgs.map((org) => (
              <tr key={org._id} className="border-t">
                <td className="p-3">{org.name}</td>
                <td className="p-3 font-mono text-sm">
                  {org._id}
                  <button
                    onClick={() => copyId(org._id)}
                    className="ml-2 text-blue-600 text-xs hover:underline"
                  >
                    Copy
                  </button>
                </td>
                <td className="p-3 text-sm text-gray-500">
                  {new Date(org.createdAt).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
