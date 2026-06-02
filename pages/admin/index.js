import { useState, useEffect, useCallback } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';

const PER_PAGE = 25;

function statusStyle(s) {
  if (s === 'ACCEPTED') return { background: 'rgba(26,107,60,0.2)', color: '#4caf7d', border: '1px solid rgba(26,107,60,0.4)' };
  if (s === 'DUPLICATED') return { background: 'rgba(184,146,42,0.15)', color: '#d4a93c', border: '1px solid rgba(184,146,42,0.35)' };
  return { background: 'rgba(192,57,43,0.15)', color: '#e88a7f', border: '1px solid rgba(192,57,43,0.35)' };
}

function Badge({ status }) {
  return (
    <span style={{
      ...statusStyle(status),
      padding: '3px 10px', borderRadius: 20, fontSize: 11,
      fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase',
    }}>{status}</span>
  );
}

function StatCard({ label, value, sub, color }) {
  return (
    <div style={{
      background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: 12, padding: '20px 24px', flex: 1, minWidth: 140,
    }}>
      <div style={{ fontSize: 28, fontWeight: 700, color: color || '#f5f2ec', fontFamily: "'Playfair Display', serif" }}>{value}</div>
      <div style={{ fontSize: 11, color: '#8888a0', textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: 4 }}>{label}</div>
      {sub && <div style={{ fontSize: 12, color: '#5a5a6e', marginTop: 6 }}>{sub}</div>}
    </div>
  );
}

function Modal({ lead, onClose }) {
  if (!lead) return null;
  const sections = [
    ['Identity', [
      ['Name', `${lead.first_name} ${lead.last_name}`],
      ['Email', lead.email],
      ['Phone', lead.phone],
      ['Alt Phone', lead.alt_phone],
      ['DOB', lead.date_of_birth],
      ['SSN Last 4', lead.social_security ? '••••' : '—'],
    ]],
    ['Address', [
      ['Street', lead.street],
      ['City', lead.city],
      ['State', lead.state],
      ['ZIP', lead.zip],
    ]],
    ['Medical', [
      ['Diagnosis Date', lead.diagnosis_date],
      ['Cancer / Symptoms', lead.other_cancer_type],
      ['Medication', lead.medication],
      ['Working Doctor', lead.who_is_doctor],
    ]],
    ['Diagnosis Facility', [
      ['Facility', lead.where_diagnosed],
      ['Address', lead.diagnosed_address],
      ['Phone', lead.diagnosed_phone],
      ['Doctor', lead.diagnosing_doctor],
    ]],
    ['Treatment Facility', [
      ['Facility', lead.where_treated],
      ['Address', lead.treated_address],
      ['Phone', lead.treated_phone],
      ['Doctor', lead.treated_doctor],
    ]],
    ['Legal', [
      ['Has Attorney', lead.currently_working_with_attorney],
      ['TrustedForm ID', lead.verification_id],
      ['Jornaya ID', lead.verification_id_2],
      ['Plaid ID', lead.plaid_id],
      ['External ID', lead.external_id],
    ]],
    ['Campaign', [
      ['Agent', lead.agent_name],
      ['Center Code', lead.center_code],
      ['Data Source', lead.data_source],
      ['Sub ID 1', lead.lp_subid1],
      ['Sub ID 2', lead.lp_subid2],
      ['IP Address', lead.ip_address],
      ['Inquiry Date', lead.inquiry_date],
      ['Notes', lead.notes],
    ]],
    ['Documents', [
      ['Proof of Cancer', lead.proof_of_cancer],
      ['Proof of Medication', lead.proof_of_medication],
      ['Photo ID', lead.photo_id_url],
    ]],
    ['LeadProsper', [
      ['LP Lead ID', lead.lead_id],
      ['Status', lead.status],
      ['LP Code', lead.lp_code],
      ['LP Message', lead.lp_message],
      ['Submitted At', lead.submitted_at ? new Date(lead.submitted_at).toLocaleString() : '—'],
    ]],
  ];

  return (
    <div style={m.overlay} onClick={onClose}>
      <div style={m.modal} onClick={e => e.stopPropagation()}>
        <div style={m.modalHeader}>
          <div>
            <h2 style={m.modalName}>{lead.first_name} {lead.last_name}</h2>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 6 }}>
              <Badge status={lead.status} />
              <span style={{ fontSize: 12, color: '#6b6b7e' }}>{lead.email}</span>
            </div>
          </div>
          <button onClick={onClose} style={m.closeBtn}>✕</button>
        </div>
        <div style={m.modalBody}>
          {sections.map(([title, fields]) => (
            <div key={title} style={m.section}>
              <div style={m.sectionTitle}>{title}</div>
              <div style={m.fieldGrid}>
                {fields.map(([k, v]) => v ? (
                  <div key={k} style={m.fieldRow}>
                    <span style={m.fieldKey}>{k}</span>
                    <span style={m.fieldVal}>
                      {v && v.startsWith?.('http') ? (
                        <a href={v} target="_blank" rel="noreferrer" style={{ color: '#b8922a' }}>{v}</a>
                      ) : v}
                    </span>
                  </div>
                ) : null)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const router = useRouter();
  const [leads, setLeads] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [filters, setFilters] = useState({ status: 'ALL', search: '', from: '', to: '' });
  const [stats, setStats] = useState({ total: 0, accepted: 0, duplicated: 0, error: 0 });

  const fetchLeads = useCallback(async (p = 1) => {
    setLoading(true);
    const params = new URLSearchParams({ page: p, limit: PER_PAGE });
    if (filters.status !== 'ALL') params.set('status', filters.status);
    if (filters.search) params.set('search', filters.search);
    if (filters.from) params.set('from', filters.from);
    if (filters.to) params.set('to', filters.to);

    const res = await fetch(`/api/admin/leads?${params}`);
    if (res.status === 401) { router.push('/admin/login'); return; }
    const data = await res.json();
    setLeads(data.leads || []);
    setTotal(data.total || 0);
    setLoading(false);
  }, [filters, router]);

  const fetchStats = useCallback(async () => {
    const res = await fetch('/api/admin/leads?limit=1000&page=1');
    if (!res.ok) return;
    const data = await res.json();
    const all = data.leads || [];
    setStats({
      total: data.total,
      accepted: all.filter(l => l.status === 'ACCEPTED').length,
      duplicated: all.filter(l => l.status === 'DUPLICATED').length,
      error: all.filter(l => l.status === 'ERROR').length,
    });
  }, []);

  useEffect(() => { fetchLeads(1); setPage(1); }, [filters]);
  useEffect(() => { fetchStats(); }, []);

  const handlePageChange = (p) => { setPage(p); fetchLeads(p); };

  const exportCSV = () => {
    if (!leads.length) return;
    const keys = Object.keys(leads[0]);
    const rows = [keys.join(','), ...leads.map(l =>
      keys.map(k => `"${(l[k] ?? '').toString().replace(/"/g, '""')}"`).join(',')
    )].join('\n');
    const blob = new Blob([rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url;
    a.download = `leads-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const logout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.push('/admin/login');
  };

  const totalPages = Math.ceil(total / PER_PAGE);

  return (
    <>
      <Head>
        <title>Admin Dashboard — Paraquat Leads</title>
        <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=DM+Sans:wght@300;400;500;600&display=swap" rel="stylesheet" />
      </Head>

      <div style={s.page}>
        {/* Top nav */}
        <header style={s.nav}>
          <div style={s.navBrand}>
            <span style={{ color: '#b8922a', fontSize: 22 }}>⚖</span>
            <div>
              <div style={s.navTitle}>Legal Leads</div>
              <div style={s.navSub}>Admin Dashboard</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <button onClick={exportCSV} style={s.btnOutline}>↓ Export CSV</button>
            <button onClick={logout} style={s.btnGhost}>Sign Out</button>
          </div>
        </header>

        <div style={s.inner}>
          {/* Stats */}
          <div style={s.statsRow}>
            <StatCard label="Total Leads" value={stats.total} color="#f5f2ec" />
            <StatCard label="Accepted" value={stats.accepted} color="#4caf7d" />
            <StatCard label="Duplicated" value={stats.duplicated} color="#d4a93c" />
            <StatCard label="Rejected" value={stats.error} color="#e88a7f" />
            <StatCard
              label="Accept Rate"
              value={stats.total ? `${Math.round((stats.accepted / stats.total) * 100)}%` : '—'}
              color="#b8922a"
            />
          </div>

          {/* Filters */}
          <div style={s.filterBar}>
            <input
              style={s.searchInput}
              placeholder="🔍  Search name, email, phone…"
              value={filters.search}
              onChange={e => setFilters(f => ({ ...f, search: e.target.value }))}
            />
            <select style={s.select} value={filters.status} onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}>
              <option value="ALL">All Statuses</option>
              <option value="ACCEPTED">Accepted</option>
              <option value="DUPLICATED">Duplicated</option>
              <option value="ERROR">Error</option>
            </select>
            <input type="date" style={s.select} value={filters.from} onChange={e => setFilters(f => ({ ...f, from: e.target.value }))} title="From date" />
            <input type="date" style={s.select} value={filters.to} onChange={e => setFilters(f => ({ ...f, to: e.target.value }))} title="To date" />
            {(filters.search || filters.from || filters.to || filters.status !== 'ALL') && (
              <button style={s.btnGhost} onClick={() => setFilters({ status: 'ALL', search: '', from: '', to: '' })}>
                Clear
              </button>
            )}
            <span style={s.countBadge}>{total.toLocaleString()} result{total !== 1 ? 's' : ''}</span>
          </div>

          {/* Table */}
          <div style={s.tableWrap}>
            {loading ? (
              <div style={s.empty}>Loading leads…</div>
            ) : leads.length === 0 ? (
              <div style={s.empty}>No leads found.</div>
            ) : (
              <table style={s.table}>
                <thead>
                  <tr>
                    {['Date', 'Name', 'Email', 'Phone', 'State', 'Diagnosis', 'Attorney', 'Center Code', 'Status'].map(h => (
                      <th key={h} style={s.th}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {leads.map((lead, i) => (
                    <tr
                      key={lead.id || i}
                      onClick={() => setSelected(lead)}
                      style={s.tr}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                      <td style={s.td}>
                        <span style={{ fontSize: 11, color: '#6b6b7e' }}>
                          {lead.submitted_at ? new Date(lead.submitted_at).toLocaleDateString() : '—'}
                        </span>
                      </td>
                      <td style={s.td}>
                        <span style={{ color: '#f5f2ec', fontWeight: 500 }}>{lead.first_name} {lead.last_name}</span>
                      </td>
                      <td style={s.td}><span style={{ color: '#a0a0b4', fontSize: 13 }}>{lead.email}</span></td>
                      <td style={s.td}><span style={{ color: '#a0a0b4', fontSize: 13 }}>{lead.phone}</span></td>
                      <td style={s.td}><span style={{ color: '#6b6b7e', fontSize: 13 }}>{lead.state || '—'}</span></td>
                      <td style={s.td}><span style={{ color: '#6b6b7e', fontSize: 13 }}>{lead.diagnosis_date || '—'}</span></td>
                      <td style={s.td}>
                        {lead.currently_working_with_attorney === 'Yes'
                          ? <span style={{ color: '#d4a93c', fontSize: 12 }}>✓ Yes</span>
                          : <span style={{ color: '#4a4a5a', fontSize: 12 }}>{lead.currently_working_with_attorney || '—'}</span>}
                      </td>
                      <td style={s.td}><span style={{ color: '#6b6b7e', fontSize: 12 }}>{lead.center_code || '—'}</span></td>
                      <td style={s.td}><Badge status={lead.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={s.pagination}>
              <button style={s.pageBtn} disabled={page === 1} onClick={() => handlePageChange(page - 1)}>← Prev</button>
              <span style={{ color: '#6b6b7e', fontSize: 13 }}>Page {page} of {totalPages}</span>
              <button style={s.pageBtn} disabled={page === totalPages} onClick={() => handlePageChange(page + 1)}>Next →</button>
            </div>
          )}
        </div>
      </div>

      {selected && <Modal lead={selected} onClose={() => setSelected(null)} />}
    </>
  );
}

export async function getServerSideProps({ req, res }) {
  const { parse } = await import('cookie');
  const cookies = parse(req.headers.cookie || '');
  if (!cookies.admin_token) {
    return { redirect: { destination: '/admin/login', permanent: false } };
  }
  return { props: {} };
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const s = {
  page: { minHeight: '100vh', background: '#0a0a0f', fontFamily: "'DM Sans', sans-serif", color: '#f5f2ec' },
  nav: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '16px 32px', borderBottom: '1px solid rgba(184,146,42,0.2)',
    background: 'rgba(10,10,15,0.95)', position: 'sticky', top: 0, zIndex: 50,
  },
  navBrand: { display: 'flex', alignItems: 'center', gap: 12 },
  navTitle: { fontFamily: "'Playfair Display', serif", fontSize: 17, fontWeight: 700, color: '#f5f2ec' },
  navSub: { fontSize: 10, color: '#b8922a', letterSpacing: '0.18em', textTransform: 'uppercase' },
  inner: { padding: '32px', maxWidth: 1400, margin: '0 auto' },
  statsRow: { display: 'flex', gap: 16, marginBottom: 28, flexWrap: 'wrap' },
  filterBar: { display: 'flex', gap: 12, alignItems: 'center', marginBottom: 20, flexWrap: 'wrap' },
  searchInput: {
    background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 8, padding: '10px 16px', color: '#f5f2ec', fontSize: 14,
    outline: 'none', fontFamily: "'DM Sans', sans-serif", minWidth: 240, flex: 1,
  },
  select: {
    background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 8, padding: '10px 14px', color: '#a0a0b4', fontSize: 13,
    outline: 'none', fontFamily: "'DM Sans', sans-serif",
  },
  countBadge: {
    marginLeft: 'auto', fontSize: 12, color: '#6b6b7e',
    letterSpacing: '0.06em', whiteSpace: 'nowrap',
  },
  tableWrap: {
    background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)',
    borderRadius: 12, overflow: 'auto',
  },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: 14 },
  th: {
    padding: '13px 16px', textAlign: 'left', fontSize: 10, letterSpacing: '0.12em',
    textTransform: 'uppercase', color: '#4a4a5a', fontWeight: 600,
    borderBottom: '1px solid rgba(255,255,255,0.06)', whiteSpace: 'nowrap',
    background: 'rgba(255,255,255,0.02)',
  },
  tr: { cursor: 'pointer', transition: 'background 0.15s', borderBottom: '1px solid rgba(255,255,255,0.04)' },
  td: { padding: '13px 16px', whiteSpace: 'nowrap' },
  empty: { padding: '60px 32px', textAlign: 'center', color: '#3a3a4a', fontSize: 14 },
  pagination: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, marginTop: 24 },
  pageBtn: {
    background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 7, padding: '8px 18px', color: '#a0a0b4', fontSize: 13,
    cursor: 'pointer', fontFamily: "'DM Sans', sans-serif',",
  },
  btnOutline: {
    background: 'transparent', border: '1px solid rgba(184,146,42,0.4)',
    color: '#b8922a', borderRadius: 7, padding: '8px 18px', fontSize: 13,
    cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", fontWeight: 500,
  },
  btnGhost: {
    background: 'transparent', border: '1px solid rgba(255,255,255,0.08)',
    color: '#6b6b7e', borderRadius: 7, padding: '8px 16px', fontSize: 13,
    cursor: 'pointer', fontFamily: "'DM Sans', sans-serif",
  },
};

const m = {
  overlay: {
    position: 'fixed', inset: 0, background: 'rgba(5,5,10,0.85)',
    backdropFilter: 'blur(8px)', zIndex: 100,
    display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
  },
  modal: {
    background: '#0f0f18', border: '1px solid rgba(184,146,42,0.25)',
    borderRadius: 16, width: '100%', maxWidth: 720, maxHeight: '90vh',
    display: 'flex', flexDirection: 'column', overflow: 'hidden',
  },
  modalHeader: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
    padding: '24px 28px', borderBottom: '1px solid rgba(255,255,255,0.07)',
    background: 'rgba(255,255,255,0.02)',
  },
  modalName: {
    fontFamily: "'Playfair Display', serif", fontSize: 22, color: '#f5f2ec', fontWeight: 700,
  },
  closeBtn: {
    background: 'none', border: 'none', color: '#4a4a5a', fontSize: 20,
    cursor: 'pointer', padding: '4px 8px', lineHeight: 1,
  },
  modalBody: { overflowY: 'auto', padding: '20px 28px 28px', flex: 1 },
  section: { marginBottom: 24 },
  sectionTitle: {
    fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase',
    color: '#b8922a', fontWeight: 600, marginBottom: 10,
    paddingBottom: 6, borderBottom: '1px solid rgba(184,146,42,0.2)',
  },
  fieldGrid: { display: 'flex', flexDirection: 'column', gap: 0 },
  fieldRow: {
    display: 'flex', padding: '7px 0', gap: 16,
    borderBottom: '1px solid rgba(255,255,255,0.03)',
  },
  fieldKey: { fontSize: 11, color: '#4a4a5a', width: 130, flexShrink: 0, letterSpacing: '0.04em' },
  fieldVal: { fontSize: 13, color: '#c4c4d4', wordBreak: 'break-all' },
};
