import { useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';

export default function AdminLogin() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const res = await fetch('/api/admin/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });

    if (res.ok) {
      router.push('/admin');
    } else {
      setError('Incorrect password.');
      setLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Admin Login — Paraquat Leads</title>
        <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=DM+Sans:wght@300;400;500;600&display=swap" rel="stylesheet" />
      </Head>
      <div style={s.page}>
        <div style={s.card}>
          <div style={s.logo}>⚖</div>
          <h1 style={s.title}>Admin Access</h1>
          <p style={s.sub}>Legal Leads Dashboard</p>
          <form onSubmit={handleLogin} style={s.form}>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Enter admin password"
              style={s.input}
              autoFocus
            />
            {error && <div style={s.error}>{error}</div>}
            <button type="submit" disabled={loading} style={s.btn}>
              {loading ? 'Verifying…' : 'Access Dashboard →'}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}

const s = {
  page: {
    minHeight: '100vh',
    background: '#0a0a0f',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: "'DM Sans', sans-serif",
  },
  card: {
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(184,146,42,0.25)',
    borderRadius: 20,
    padding: '52px 44px',
    width: '100%',
    maxWidth: 400,
    textAlign: 'center',
  },
  logo: { fontSize: 40, color: '#b8922a', marginBottom: 20 },
  title: {
    fontFamily: "'Playfair Display', serif",
    fontSize: 28,
    color: '#f5f2ec',
    marginBottom: 6,
    fontWeight: 700,
  },
  sub: { fontSize: 13, color: '#6b6b7e', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 36 },
  form: { display: 'flex', flexDirection: 'column', gap: 14 },
  input: {
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.12)',
    borderRadius: 8,
    padding: '13px 16px',
    color: '#f5f2ec',
    fontSize: 15,
    outline: 'none',
    fontFamily: "'DM Sans', sans-serif",
    textAlign: 'center',
    letterSpacing: '0.1em',
  },
  error: {
    color: '#e74c3c',
    fontSize: 13,
    background: 'rgba(192,57,43,0.1)',
    border: '1px solid rgba(192,57,43,0.3)',
    borderRadius: 6,
    padding: '8px 12px',
  },
  btn: {
    background: 'linear-gradient(135deg, #b8922a, #d4a93c)',
    color: '#0a0a0f',
    border: 'none',
    borderRadius: 8,
    padding: '13px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: 14,
    fontWeight: 700,
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
    cursor: 'pointer',
  },
};
