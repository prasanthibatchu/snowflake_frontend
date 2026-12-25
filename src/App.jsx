import { useEffect, useState } from 'react';

function App() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Automatically works whether you open the app via localhost or your local IP address
    const host = window.location.hostname;

    fetch(`http://${host}:5000/api/data`)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch data from backend');
        return res.json();
      })
      .then((data) => {
        setUsers(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  return (
    <div style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
      <h2>Snowflake + React Users</h2>

      {loading && <p>Loading data from Snowflake...</p>}
      {error && <p style={{ color: 'red' }}>Error: {error}</p>}

      {!loading && !error && (
        <table border="1" cellPadding="10" style={{ borderCollapse: 'collapse', minWidth: '300px' }}>
          <thead>
            <tr style={{ backgroundColor: '#f4f4f4', textAlign: 'left' }}>
              <th>ID</th>
              <th>NAME</th>
              <th>ROLE</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.ID}>
                <td>{user.ID}</td>
                <td>{user.NAME}</td>
                <td>{user.ROLE}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default App;
