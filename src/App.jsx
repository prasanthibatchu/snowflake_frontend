import { useCallback, useEffect, useState } from 'react';

// const API_URL = `http://${window.location.hostname}:5000/api/data`;
const API_URL = import.meta.env.VITE_API_URL || `http://${window.location.hostname}:5000`;
const COLUMNS = [
  { key: 'ID', label: 'ID' },
  { key: 'NAME', label: 'Name' },
  { key: 'EMAIL', label: 'Email' },
  { key: 'ROLE', label: 'Role' },
  { key: 'CREATED_AT', label: 'Created' },
];

// Show only the YYYY-MM-DD part of the timestamp
const formatValue = (key, value) =>
  key === 'CREATED_AT' && value ? String(value).slice(0, 10) : value;

function App() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');

  const loadUsers = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_URL}/api/data`, { signal });
      if (!res.ok) throw new Error('Failed to fetch data from backend');
      setUsers(await res.json());
    } catch (err) {
      if (err.name !== 'AbortError') setError(err.message);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadUsers(controller.signal);
    return () => controller.abort();
  }, [loadUsers]);

  const roles = [...new Set(users.map((u) => u.ROLE).filter(Boolean))];
  const term = search.trim().toLowerCase();
  const visible = users.filter(
    (u) =>
      (!role || u.ROLE === role) &&
      `${u.NAME} ${u.EMAIL}`.toLowerCase().includes(term)
  );

  return (
    <div style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
      <h2>Snowflake + React Users</h2>

      <input
        aria-label="Search users"
        placeholder="Search by name or email"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />{' '}
      <select aria-label="Filter by role" value={role} onChange={(e) => setRole(e.target.value)}>
        <option value="">All roles</option>
        {roles.map((r) => <option key={r}>{r}</option>)}
      </select>{' '}
      <button onClick={() => loadUsers()} disabled={loading}>Refresh</button>

      {loading && <p>Loading data from Snowflake...</p>}
      {error && <p role="alert" style={{ color: 'red' }}>Error: {error}</p>}

      {!loading && !error && (
        <>
          <p>Showing {visible.length} of {users.length} users</p>
          <table border="1" cellPadding="10" style={{ borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ textAlign: 'left' }}>
                {COLUMNS.map((c) => <th key={c.key}>{c.label}</th>)}
              </tr>
            </thead>
            <tbody>
              {visible.map((user) => (
                <tr key={user.ID}>
                  {COLUMNS.map((c) => <td key={c.key}>{formatValue(c.key, user[c.key])}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}

export default App;