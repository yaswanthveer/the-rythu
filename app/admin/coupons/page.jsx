'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';

const MOCK_COUPONS = [
  { id: 'CPN-001', code: 'WELCOME10', type: 'percentage', value: 10, min_order: 500, usage_limit: 100, times_used: 23, is_active: true, expires: '31 May 2026' },
  { id: 'CPN-002', code: 'FIRST200', type: 'fixed', value: 200, min_order: 1000, usage_limit: 50, times_used: 50, is_active: false, expires: '15 Apr 2026' },
  { id: 'CPN-003', code: 'VIP500', type: 'fixed', value: 500, min_order: 2500, usage_limit: 0, times_used: 8, is_active: true, expires: '30 Jun 2026' },
  { id: 'CPN-004', code: 'MANGO15', type: 'percentage', value: 15, min_order: 800, usage_limit: 200, times_used: 67, is_active: true, expires: '20 May 2026' },
];

const EMPTY_COUPON = { code: '', type: 'percentage', value: '', min_order: '', usage_limit: '', expires: '', is_active: true };

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCoupons();
  }, []);

  const fetchCoupons = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('coupons')
      .select('*')
      .order('created_at', { ascending: false });
    if (!error && data) setCoupons(data);
    setLoading(false);
  };
  const [form, setForm] = useState(EMPTY_COUPON);
  const [showForm, setShowForm] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = 'success') => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };

  const handleCreate = async (e) => {
    e.preventDefault();
    const payload = { ...form, times_used: 0 };
    const { error } = await supabase.from('coupons').insert([payload]);
    
    if (!error) {
      fetchCoupons();
      setForm(EMPTY_COUPON);
      setShowForm(false);
      showToast('Coupon created!');
    } else {
      showToast('Error: ' + error.message, 'error');
    }
  };

  const toggleCoupon = async (id, currentState) => {
    const { error } = await supabase
      .from('coupons')
      .update({ is_active: !currentState })
      .eq('id', id);
    if (!error) fetchCoupons();
  };

  const deleteCoupon = async (id) => {
    if (!confirm('Delete this coupon?')) return;
    const { error } = await supabase.from('coupons').delete().eq('id', id);
    if (!error) {
      fetchCoupons();
      showToast('Deleted');
    }
  };

  const f = (key) => ({ value: form[key], onChange: e => setForm(p => ({ ...p, [key]: e.target.value })) });

  return (
    <div>
      {toast && <div className={`admin-toast ${toast.type}`}>{toast.msg}</div>}

      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1>Coupons & Discounts</h1>
          <p>Create and manage promotional codes. {coupons.filter(c => c.is_active).length} active coupons.</p>
        </div>
        <button className="btn btn-gold" onClick={() => setShowForm(s => !s)}>
          {showForm ? '← Back' : '+ Create Coupon'}
        </button>
      </div>

      {/* Stats */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 24 }}>
        <div className="stat-card"><span className="stat-label">Total Coupons</span><span className="stat-value">{coupons.length}</span></div>
        <div className="stat-card"><span className="stat-label">Active</span><span className="stat-value" style={{ color: '#4ade80' }}>{coupons.filter(c => c.is_active).length}</span></div>
        <div className="stat-card"><span className="stat-label">Total Redemptions</span><span className="stat-value">{coupons.reduce((s, c) => s + c.times_used, 0)}</span></div>
        <div className="stat-card"><span className="stat-label">Expired/Inactive</span><span className="stat-value" style={{ color: 'var(--red)' }}>{coupons.filter(c => !c.is_active).length}</span></div>
      </div>

      {/* Create Form */}
      {showForm && (
        <div className="admin-card" style={{ marginBottom: 24 }}>
          <div className="admin-card-title">🎟️ Create New Coupon</div>
          <form onSubmit={handleCreate}>
            <div className="form-grid-3" style={{ gap: 16 }}>
              <div className="form-group">
                <label className="form-label">Coupon Code</label>
                <input className="form-input" required {...f('code')} placeholder="SUMMER25" style={{ textTransform: 'uppercase' }} />
              </div>
              <div className="form-group">
                <label className="form-label">Discount Type</label>
                <select className="form-select" {...f('type')}>
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed Amount (₹)</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Discount Value</label>
                <input className="form-input" required type="number" {...f('value')} placeholder={form.type === 'percentage' ? '10' : '200'} />
              </div>
              <div className="form-group">
                <label className="form-label">Min. Order Value (₹)</label>
                <input className="form-input" type="number" {...f('min_order')} placeholder="500" />
              </div>
              <div className="form-group">
                <label className="form-label">Usage Limit (0 = unlimited)</label>
                <input className="form-input" type="number" {...f('usage_limit')} placeholder="100" />
              </div>
              <div className="form-group">
                <label className="form-label">Expiry Date</label>
                <input className="form-input" type="date" {...f('expires')} />
              </div>
            </div>
            <div className="toggle-wrap" style={{ marginTop: 16 }} onClick={() => setForm(p => ({ ...p, is_active: !p.is_active }))}>
              <div className={`toggle ${form.is_active ? 'on' : ''}`}><div className="toggle-thumb" /></div>
              <span className="toggle-label">Active immediately</span>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
              <button type="submit" className="btn btn-gold">+ Create Coupon</button>
              <button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Coupons Table */}
      <div className="admin-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>Code</th><th>Type</th><th>Value</th><th>Min. Order</th><th>Used / Limit</th><th>Expires</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)' }}>Loading coupons…</td></tr>
              ) : coupons.length === 0 ? (
                <tr><td colSpan={8} style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)' }}>No coupons found.</td></tr>
              ) : coupons.map(c => (
                <tr key={c.id}>
                  <td>
                    <strong style={{ fontFamily: 'monospace', background: 'var(--bg-surface2)', padding: '3px 8px', borderRadius: 4, fontSize: 12 }}>{c.code}</strong>
                  </td>
                  <td><span className="badge badge-blue">{c.type === 'percentage' ? '%' : '₹'} {c.type}</span></td>
                  <td><strong style={{ color: 'var(--gold)' }}>{c.type === 'percentage' ? `${c.value}%` : `₹${c.value}`}</strong></td>
                  <td>₹{c.min_order || '—'}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span>{c.times_used} / {c.usage_limit || '∞'}</span>
                      {c.usage_limit > 0 && (
                        <div style={{ width: 60, height: 4, background: 'var(--border)', borderRadius: 2 }}>
                          <div style={{ width: `${Math.min(100, (c.times_used / c.usage_limit) * 100)}%`, height: '100%', background: 'var(--gold)', borderRadius: 2 }} />
                        </div>
                      )}
                    </div>
                  </td>
                  <td style={{ fontSize: 12 }}>{c.expires || '—'}</td>
                  <td>
                    <div className="toggle-wrap" onClick={() => toggleCoupon(c.id, c.is_active)}>
                      <div className={`toggle ${c.is_active ? 'on' : ''}`}><div className="toggle-thumb" /></div>
                      <span className={`badge ${c.is_active ? 'badge-green' : 'badge-gray'}`}>{c.is_active ? 'ACTIVE' : 'OFF'}</span>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-outline btn-sm" onClick={() => navigator.clipboard.writeText(c.code)}>📋</button>
                      <button className="btn btn-danger btn-sm" onClick={() => deleteCoupon(c.id)}>🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
