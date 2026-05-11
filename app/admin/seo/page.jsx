'use client';
import { useState } from 'react';
import { supabase } from '../../../lib/supabase';

const PAGES = [
  { id: 'homepage', label: '🏠 Homepage', desc: 'The main landing page' },
  { id: 'shop', label: '🛒 Shop Page', desc: 'Product listing page' },
  { id: 'global', label: '🌐 Global / Default', desc: 'Fallback SEO for all pages' },
];

export default function AdminSEO() {
  const [page, setPage] = useState('homepage');
  const [form, setForm] = useState({
    homepage: { meta_title: 'THE RYTHU — From Sacred Soil to Royal Table', meta_description: 'Naturally ripened Indian mangoes, directly from farmers. Carbide-free, tree-matured, and delivered with the integrity of Indian soil.', keywords: 'Indian mangoes, naturally ripened mangoes, buy mangoes online, Alphonso, Kesar, Langra', og_image: 'https://therythu.in/og-image.jpg', url_slug: '' },
    shop: { meta_title: 'Shop Premium Mangoes — THE RYTHU', meta_description: 'Browse our curated collection of naturally ripened Indian mango varieties. Alphonso, Kesar, Langra, Dasheri and more.', keywords: 'buy mangoes, Alphonso price, Kesar mango, Indian mango order', og_image: '', url_slug: '/shop' },
    global: { meta_title: 'THE RYTHU', meta_description: 'Premium naturally ripened Indian mangoes from The Rythu.', keywords: 'the rythu, mangoes', og_image: '', url_slug: '' },
  });
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = 'success') => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };

  const handleSave = async () => {
    setSaving(true);
    const data = form[page];
    const updates = [
      { id: `seo_${page}_title`, content: data.meta_title },
      { id: `seo_${page}_desc`, content: data.meta_description },
      { id: `seo_${page}_keywords`, content: data.keywords },
      { id: `seo_${page}_og_image`, content: data.og_image },
    ];
    const { error } = await supabase.from('site_content').upsert(updates);
    setSaving(false);
    if (!error) showToast('SEO settings saved!');
    else showToast('Error saving SEO: ' + error.message, 'error');
  };

  const f = (key) => ({
    value: form[page][key] || '',
    onChange: e => setForm(prev => ({ ...prev, [page]: { ...prev[page], [key]: e.target.value } }))
  });

  const currentForm = form[page];
  const titleLen = currentForm.meta_title?.length || 0;
  const descLen = currentForm.meta_description?.length || 0;

  return (
    <div>
      {toast && <div className={`admin-toast ${toast.type}`}>{toast.msg}</div>}

      <div className="page-header">
        <h1>SEO & Metadata</h1>
        <p>Control meta titles, descriptions, Open Graph images, and keywords for every page.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: 20, alignItems: 'flex-start' }}>
        {/* Page Selector */}
        <div className="admin-card" style={{ padding: '12px 8px', position: 'sticky', top: 80 }}>
          <div style={{ fontSize: 10, letterSpacing: 1, color: 'var(--text-muted)', padding: '0 8px', marginBottom: 8 }}>PAGES</div>
          {PAGES.map(p => (
            <button key={p.id} onClick={() => setPage(p.id)} style={{
              display: 'block', width: '100%', textAlign: 'left', padding: '8px 12px',
              borderRadius: 6, border: 'none', cursor: 'pointer', fontSize: 13,
              background: page === p.id ? 'var(--gold-dim)' : 'transparent',
              color: page === p.id ? 'var(--gold)' : 'var(--text-secondary)', marginBottom: 2,
            }}>
              {p.label}
              <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>{p.desc}</div>
            </button>
          ))}
        </div>

        <div>
          {/* Live Preview */}
          <div className="admin-card" style={{ marginBottom: 20 }}>
            <div className="admin-card-title">🔍 Google Search Preview</div>
            <div style={{ background: '#202124', borderRadius: 8, padding: 20, fontFamily: 'Arial, sans-serif' }}>
              <div style={{ fontSize: 18, color: '#8ab4f8', marginBottom: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {currentForm.meta_title || 'Page Title'}
              </div>
              <div style={{ fontSize: 13, color: '#bdc1c6', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                {currentForm.meta_description || 'Page description will appear here.'}
              </div>
            </div>
          </div>

          {/* Fields */}
          <div className="admin-card">
            <div className="admin-card-title">⚙️ SEO Settings — {PAGES.find(p2 => p2.id === page)?.label}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

              <div className="form-group">
                <label className="form-label">
                  Meta Title
                  <span style={{ float: 'right', color: titleLen > 60 ? 'var(--red)' : titleLen > 50 ? 'var(--gold)' : '#4ade80', fontWeight: 400 }}>
                    {titleLen}/60
                  </span>
                </label>
                <input className="form-input" {...f('meta_title')} placeholder="Page Title | Brand Name" />
                <p className="form-hint">Ideal: 50-60 characters. Currently: {titleLen}</p>
              </div>

              <div className="form-group">
                <label className="form-label">
                  Meta Description
                  <span style={{ float: 'right', color: descLen > 160 ? 'var(--red)' : descLen > 140 ? 'var(--gold)' : '#4ade80', fontWeight: 400 }}>
                    {descLen}/160
                  </span>
                </label>
                <textarea className="form-textarea" rows={3} {...f('meta_description')} placeholder="A compelling description of this page for search results…" />
                <p className="form-hint">Ideal: 120-160 characters. Currently: {descLen}</p>
              </div>

              <div className="form-group">
                <label className="form-label">Keywords (comma-separated)</label>
                <textarea className="form-textarea" rows={2} {...f('keywords')} placeholder="mango, buy mangoes, Indian mango online" />
              </div>

              <div className="form-group">
                <label className="form-label">Open Graph / Social Share Image URL</label>
                <input className="form-input" {...f('og_image')} placeholder="https://therythu.in/og-image.jpg" />
                <p className="form-hint">Recommended: 1200×630px image. Shown when page is shared on social media.</p>
              </div>

              {currentForm.og_image && (
                <div>
                  <div style={{ fontSize: 10, letterSpacing: 1, color: 'var(--text-muted)', marginBottom: 8 }}>OG IMAGE PREVIEW</div>
                  <div style={{ background: '#1a1a2e', borderRadius: 10, overflow: 'hidden', maxWidth: 400 }}>
                    <img src={currentForm.og_image} alt="OG preview" style={{ width: '100%', maxHeight: 200, objectFit: 'cover' }} onError={e => e.target.style.display = 'none'} />
                    <div style={{ padding: '10px 14px', borderTop: '1px solid var(--border)' }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{currentForm.meta_title}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>therythu.in</div>
                    </div>
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                <button className="btn btn-gold" onClick={handleSave} disabled={saving}>
                  {saving ? 'Saving…' : '💾 Save SEO Settings'}
                </button>
                <a href="/" target="_blank" className="btn btn-outline">↗ Preview Live Site</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
