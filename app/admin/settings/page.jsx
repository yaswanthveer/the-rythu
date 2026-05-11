'use client';
import { useState } from 'react';

const DEFAULT_THEME = {
  gold: '#C9A84C', gold_light: '#E8C572', green: '#2F5D3A', cream: '#F6F0E5',
  heading_font: 'Cormorant Garamond', body_font: 'Inter',
  border_radius: '12', button_style: 'rounded',
};

const FONT_OPTIONS = ['Cormorant Garamond', 'Playfair Display', 'Libre Baskerville', 'Lora', 'EB Garamond'];
const BODY_FONTS = ['Inter', 'DM Sans', 'Nunito', 'Poppins', 'Roboto'];
const BORDER_RADII = [{ label: 'Sharp', val: '0' }, { label: 'Slight', val: '6' }, { label: 'Rounded', val: '12' }, { label: 'Pill', val: '999' }];

export default function AdminSettings() {
  const [theme, setTheme] = useState(DEFAULT_THEME);
  const [tab, setTab] = useState('brand');
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = 'success') => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };

  const handleSave = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 600));
    setSaving(false);
    showToast('Theme settings saved!');
  };

  const ColorField = ({ label, key }) => (
    <div className="form-group">
      <label className="form-label">{label}</label>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <input type="color" value={theme[key]} onChange={e => setTheme(p => ({ ...p, [key]: e.target.value }))}
          style={{ width: 42, height: 42, border: '1px solid var(--border)', borderRadius: 8, cursor: 'pointer', background: 'none', padding: 2 }} />
        <input className="form-input" value={theme[key]} onChange={e => setTheme(p => ({ ...p, [key]: e.target.value }))}
          style={{ fontFamily: 'monospace', textTransform: 'uppercase', letterSpacing: 1 }} />
      </div>
    </div>
  );

  return (
    <div>
      {toast && <div className={`admin-toast ${toast.type}`}>{toast.msg}</div>}

      <div className="page-header">
        <h1>Brand & Theme Control</h1>
        <p>Configure your color palette, typography, and visual identity. Changes apply site-wide.</p>
      </div>

      <div className="admin-tabs">
        {[['brand', '🎨 Colors & Brand'], ['typography', '✍️ Typography'], ['roles', '👥 Roles & Access']].map(([k, l]) => (
          <button key={k} className={`admin-tab ${tab === k ? 'active' : ''}`} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>

      {/* Brand Colors */}
      {tab === 'brand' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 20, alignItems: 'flex-start' }}>
          <div className="admin-card">
            <div className="admin-card-title">🎨 Brand Color Palette</div>
            <div className="form-grid-2" style={{ gap: 20 }}>
              <ColorField label="Primary Gold" key="gold" />
              <ColorField label="Gold Light (Hover)" key="gold_light" />
              <ColorField label="Primary Green" key="green" />
              <ColorField label="Cream / Background" key="cream" />
            </div>
            <div style={{ marginTop: 24 }}>
              <div className="admin-card-title">🔘 Button Border Radius</div>
              <div style={{ display: 'flex', gap: 10 }}>
                {BORDER_RADII.map(r => (
                  <button key={r.val} className={`btn ${theme.border_radius === r.val ? 'btn-gold' : 'btn-outline'}`} onClick={() => setTheme(p => ({ ...p, border_radius: r.val }))}>
                    {r.label}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
              <button className="btn btn-gold" onClick={handleSave} disabled={saving}>{saving ? 'Saving…' : '💾 Save Theme'}</button>
              <button className="btn btn-outline" onClick={() => setTheme(DEFAULT_THEME)}>↺ Reset to Default</button>
            </div>
          </div>

          {/* Live Preview */}
          <div className="admin-card" style={{ position: 'sticky', top: 80 }}>
            <div className="admin-card-title">👁️ Live Preview</div>
            <div style={{ background: theme.cream, borderRadius: 12, padding: 24, color: '#1a1a1a' }}>
              <div style={{ fontSize: 10, letterSpacing: 2, color: theme.gold, marginBottom: 8, fontFamily: theme.body_font }}>EYEBROW TEXT</div>
              <div style={{ fontSize: 22, fontFamily: theme.heading_font, fontWeight: 600, lineHeight: 1.3, marginBottom: 12 }}>
                Naturally Ripened.<br /><em style={{ color: theme.gold }}>Farmer Honored.</em>
              </div>
              <div style={{ fontSize: 12, color: '#555', marginBottom: 16, fontFamily: theme.body_font, lineHeight: 1.6 }}>
                Every mango from The Rythu is tree-matured and carbide-free.
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button style={{ background: theme.gold, color: '#1a1a1a', border: 'none', padding: '8px 16px', borderRadius: `${theme.border_radius}px`, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: theme.body_font }}>
                  Reserve Harvest
                </button>
                <button style={{ background: 'transparent', color: theme.green, border: `1px solid ${theme.green}`, padding: '8px 16px', borderRadius: `${theme.border_radius}px`, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: theme.body_font }}>
                  Our Promise
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Typography */}
      {tab === 'typography' && (
        <div className="admin-card">
          <div className="admin-card-title">✍️ Typography Settings</div>
          <div className="form-grid-2" style={{ gap: 20 }}>
            <div className="form-group">
              <label className="form-label">Heading / Display Font</label>
              <select className="form-select" value={theme.heading_font} onChange={e => setTheme(p => ({ ...p, heading_font: e.target.value }))}>
                {FONT_OPTIONS.map(f => <option key={f}>{f}</option>)}
              </select>
              <div style={{ marginTop: 12, fontFamily: theme.heading_font, fontSize: 28, color: 'var(--text-primary)' }}>
                The Rythu — Harvest
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Body / UI Font</label>
              <select className="form-select" value={theme.body_font} onChange={e => setTheme(p => ({ ...p, body_font: e.target.value }))}>
                {BODY_FONTS.map(f => <option key={f}>{f}</option>)}
              </select>
              <div style={{ marginTop: 12, fontFamily: theme.body_font, fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                From sacred soil to royal table. We deliver India's naturally ripened legacy.
              </div>
            </div>
          </div>
          <button className="btn btn-gold" onClick={handleSave} disabled={saving} style={{ marginTop: 20 }}>
            {saving ? 'Saving…' : '💾 Save Typography'}
          </button>
        </div>
      )}

      {/* Roles & Access */}
      {tab === 'roles' && (
        <div>
          <div className="admin-card" style={{ marginBottom: 20 }}>
            <div className="admin-card-title">👥 Role-Based Access Control</div>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead><tr><th>Role</th><th>Products</th><th>Orders</th><th>Customers</th><th>Content</th><th>Settings</th></tr></thead>
                <tbody>
                  {[
                    { role: '👑 Super Admin', products: true, orders: true, customers: true, content: true, settings: true },
                    { role: '✏️ Content Manager', products: false, orders: false, customers: false, content: true, settings: false },
                    { role: '📦 Order Team', products: false, orders: true, customers: true, content: false, settings: false },
                    { role: '🎨 Product Manager', products: true, orders: false, customers: false, content: false, settings: false },
                  ].map(r => (
                    <tr key={r.role}>
                      <td><strong>{r.role}</strong></td>
                      {['products', 'orders', 'customers', 'content', 'settings'].map(k => (
                        <td key={k}>
                          <span className={`badge ${r[k] ? 'badge-green' : 'badge-gray'}`}>{r[k] ? '✓ Yes' : '— No'}</span>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="admin-card">
            <div className="admin-card-title">🔐 Security Info</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                ['Authentication', 'Supabase Auth — Email/Password', 'badge-green'],
                ['Row Level Security', 'Enabled on all tables', 'badge-green'],
                ['Admin Access', 'Protected by Supabase policies', 'badge-green'],
                ['Data Backup', 'Supabase automatic daily backups', 'badge-blue'],
              ].map(([l, v, badge]) => (
                <div key={l} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                  <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{l}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{v}</span>
                    <span className={`badge ${badge}`}>✓</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
