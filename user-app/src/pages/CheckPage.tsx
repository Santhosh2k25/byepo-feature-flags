import { useState, FormEvent } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

interface CheckResult {
  featureKey: string;
  enabled: boolean;
  exists: boolean;
}

export default function CheckPage() {
  const { logout } = useAuth();
  const [featureKey, setFeatureKey] = useState('');
  const [result, setResult] = useState<CheckResult | null>(null);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setResult(null);
    try {
      const data = await api<CheckResult>('/flags/check', {
        method: 'POST',
        body: JSON.stringify({ featureKey }),
      });
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Check failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md space-y-4">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Check Feature</h1>
          <button onClick={logout} className="text-sm text-gray-600 hover:text-gray-900">
            Logout
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Feature Key</label>
            <input
              type="text"
              value={featureKey}
              onChange={(e) => setFeatureKey(e.target.value)}
              placeholder="e.g. dark_mode"
              className="w-full border rounded px-3 py-2"
              required
            />
          </div>
          <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700">
            Check
          </button>
        </form>

        {error && <p className="text-red-600 text-sm">{error}</p>}

        {result && (
          <div
            className={`p-4 rounded ${
              !result.exists
                ? 'bg-yellow-50 border border-yellow-200'
                : result.enabled
                  ? 'bg-green-50 border border-green-200'
                  : 'bg-gray-50 border border-gray-200'
            }`}
          >
            {!result.exists ? (
              <p>
                Feature <span className="font-mono font-semibold">{result.featureKey}</span> was{' '}
                <strong>not found</strong> for your organization.
              </p>
            ) : (
              <p>
                Feature <span className="font-mono font-semibold">{result.featureKey}</span> is{' '}
                <strong>{result.enabled ? 'enabled' : 'disabled'}</strong> for your organization.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
