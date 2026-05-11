'use client';
import { useState } from 'react';

const MOCK_CUSTOMERS = [
  { id: 'CUS-001', name: 'Ananya Mehta', email: 'ananya@email.com', phone: '+91 98765 43210', city: 'Mumbai', orders: 4, ltv: 11384, is_vip: true, status: 'active', joined: '10 Jan 2026' },
  { id: 'CUS-002', name: 'Rajesh Kumar', email: 'rajesh@corp.in', phone: '+91 99876 54321', city: 'Bangalore', orders: 7, ltv: 32450, is_vip: true, status: 'active', joined: '5 Feb 2026' },
  { id: 'CUS-003', name: 'Priya Deshpande', email: 'priya@home.in', phone: '+91 88765 43219', city: 'Pune', orders: 2, ltv: 3594, is_vip: false, status: 'active', joined: '20 Mar 2026' },
  { id: 'CUS-004', name: 'Vikram Singh', email: 'vikram@biz.com', phone: '+91 77654 32198', city: 'Delhi', orders: 11, ltv: 58900, is_vip: true, status: 'active', joined: '1 Jan 2026' },
  { id: 'CUS-005', name: 'Meera Nair', email: 'meera@gm.com', phone: '+91 66543 21987', city: 'Kochi', orders: 1, ltv: 4794, is_vip: false, status: 'inactive', joined: '15 Apr 2026' },
  { id: 'CUS-006', name: 'Sundar Rajan', email: 'sundar@rajan.co', phone: '+91 55432 19876', city: 'Chennai', orders: 3, ltv: 7200, is_vip: false, status: 'active', joined: '8 Mar 2026' },
];

export default function AdminCustomers() {
  const [customers, setCustomers] = useState(MOCK_CUSTOMERS);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  const filtered = customers.filter(c => {
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase()) || c.email.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || (filter === 'vip' && c.is_vip) || (filter === 'active' && c.status === 'active');
    return matchSearch && matchFilter;
  });

  const toggleVIP = (id) => {
    setCustomers(prev => prev.map(c => c.id === id ? { ...c, is_vip: !c.is_vip } : c));
    if (selected?.id === id) setSelected(c => ({ ...c, is_vip: !c.is_vip }));
  };

  return (
    <div>
      <div className="page-header">
        <h1>Customers — CRM</h1>
        <p>Manage customer profiles, VIP status, and lifetime value. {customers.length} total customers.</p>
      </div>

      {/* Stats */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 24 }}>
        <div className="stat-card"><span className="stat-label">Total Customers</span><span className="stat-value">{customers.length}</span></div>
        <div className="stat-card"><span className="stat-label">VIP Customers</span><span className="stat-value" style={{ color: 'var(--gold)' }}>{customers.filter(c => c.is_vip).length}</span></div>
        <div className="stat-card"><span className="stat-label">Avg. LTV</span><span className="stat-value">₹{Math.round(customers.reduce((s, c) => s + c.ltv, 0) / customers.length).toLocaleString()}</span></div>
        <div className="stat-card"><span className="stat-label">Total Revenue</span><span className="stat-value">₹{customers.reduce((s, c) => s + c.ltv, 0).toLocaleString()}</span></div>
      </div>

      <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start' }}>
        {/* Table */}
        <div style={{ flex: 1 }}>
          <div className="filter-bar">
            <div className="search-bar">
              <span className="search-icon">🔍</span>
              <input placeholder="Search by name or email…" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            {['all', 'vip', 'active'].map(f => (
              <button key={f} className={`btn btn-sm ${filter === f ? 'btn-gold' : 'btn-outline'}`}
                onClick={() => setFilter(f)} style={{ textTransform: 'capitalize' }}>{f === 'vip' ? '⭐ VIP' : f.charAt(0).toUpperCase() + f.slice(1)}</button>
            ))}
          </div>

          <div className="admin-card" style={{ padding: 0, overflow: 'hidden' }}>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr><th>Customer</th><th>Location</th><th>Orders</th><th>LTV</th><th>Status</th><th>VIP</th><th>Joined</th></tr>
                </thead>
                <tbody>
                  {filtered.map(c => (
                    <tr key={c.id} style={{ cursor: 'pointer' }} onClick={() => setSelected(c)}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'linear-gradient(135deg, var(--gold), var(--green))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 13, color: 'var(--bg-base)', flexShrink: 0 }}>
                            {c.name[0]}
                          </div>
                          <div>
                            <div style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{c.name}</div>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{c.email}</div>
                          </div>
                        </div>
                      </td>
                      <td>{c.city}</td>
                      <td>{c.orders}</td>
                      <td><strong style={{ color: 'var(--gold)' }}>₹{c.ltv.toLocaleString()}</strong></td>
                      <td><span className={`badge ${c.status === 'active' ? 'badge-green' : 'badge-gray'}`}>{c.status.toUpperCase()}</span></td>
                      <td onClick={e => e.stopPropagation()}>
                        <button className={`badge ${c.is_vip ? 'badge-gold' : 'badge-gray'}`} style={{ cursor: 'pointer', border: 'none' }}
                          onClick={() => toggleVIP(c.id)}>
                          {c.is_vip ? '⭐ VIP' : 'Standard'}
                        </button>
                      </td>
                      <td style={{ fontSize: 11 }}>{c.joined}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Customer Detail */}
        {selected && (
          <div className="admin-card" style={{ width: 300, flexShrink: 0, position: 'sticky', top: 80 }}>
            <div className="admin-card-title" style={{ justifyContent: 'space-between' }}>
              Profile
              <button className="btn btn-icon btn-outline" style={{ fontSize: 16 }} onClick={() => setSelected(null)}>✕</button>
            </div>
            <div style={{ textAlign: 'center', marginBottom: 20 }}>
              <div style={{ width: 60, height: 60, borderRadius: '50%', background: 'linear-gradient(135deg, var(--gold), var(--green))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 22, color: 'var(--bg-base)', margin: '0 auto 10px' }}>
                {selected.name[0]}
              </div>
              <div style={{ fontWeight: 600, fontSize: 15 }}>{selected.name}</div>
              {selected.is_vip && <span className="badge badge-gold" style={{ marginTop: 6 }}>⭐ VIP Customer</span>}
            </div>
            {[
              ['Email', selected.email],
              ['Phone', selected.phone],
              ['City', selected.city],
              ['Total Orders', selected.orders],
              ['Lifetime Value', `₹${selected.ltv.toLocaleString()}`],
              ['Joined', selected.joined],
              ['Status', selected.status],
            ].map(([l, v]) => (
              <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
                <span style={{ color: 'var(--text-muted)' }}>{l}</span>
                <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{String(v)}</span>
              </div>
            ))}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 16 }}>
              <button className={`btn ${selected.is_vip ? 'btn-outline' : 'btn-gold'}`} style={{ width: '100%', justifyContent: 'center' }} onClick={() => toggleVIP(selected.id)}>
                {selected.is_vip ? '↓ Remove VIP Status' : '⭐ Grant VIP Status'}
              </button>
              <button className="btn btn-outline" style={{ width: '100%', justifyContent: 'center' }}>📦 View Orders</button>
              <button className="btn btn-outline" style={{ width: '100%', justifyContent: 'center' }}>💬 WhatsApp</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
