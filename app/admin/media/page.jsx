'use client';
import { useState, useRef } from 'react';
import { supabase } from '../../../lib/supabase';

const CATEGORIES = ['All', 'Homepage', 'Products', 'Packaging', 'Testimonials', 'Blog', 'SEO'];
const MOCK_MEDIA = [
  { id: 1, file_name: 'alphonso-hero.jpg', url: '/logo.png', category: 'Homepage', size_bytes: 204800, width: 1920, height: 1080, alt_text: 'Alphonso mangoes in sunlight', created_at: '28 Apr 2026' },
  { id: 2, file_name: 'kesar-farm.jpg', url: '/logo.png', category: 'Products', size_bytes: 153600, width: 800, height: 600, alt_text: 'Kesar mango farm in Gir', created_at: '27 Apr 2026' },
  { id: 3, file_name: 'packaging-box.jpg', url: '/logo.png', category: 'Packaging', size_bytes: 98304, width: 600, height: 600, alt_text: 'The Rythu luxury packaging box', created_at: '26 Apr 2026' },
];

export default function AdminMedia() {
  const [media, setMedia] = useState(MOCK_MEDIA);
  const [category, setCategory] = useState('All');
  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState(null);
  const [selected, setSelected] = useState(null);
  const [editAlt, setEditAlt] = useState('');
  const [view, setView] = useState('grid'); // 'grid' | 'list'
  const fileRef = useRef(null);

  const showToast = (msg, type = 'success') => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };

  const handleUpload = async (files) => {
    if (!files?.length) return;
    setUploading(true);
    for (const file of Array.from(files)) {
      const ext = file.name.split('.').pop();
      const fileName = `media-${Date.now()}-${file.name}`;
      const { error } = await supabase.storage.from('mango-images').upload(fileName, file, { upsert: true });
      if (!error) {
        const { data: urlData } = supabase.storage.from('mango-images').getPublicUrl(fileName);
        setMedia(prev => [{
          id: Date.now(), file_name: file.name, url: urlData.publicUrl,
          category: 'Homepage', size_bytes: file.size, alt_text: '',
          created_at: new Date().toLocaleDateString('en-IN'),
        }, ...prev]);
      }
    }
    setUploading(false);
    showToast('Files uploaded successfully!');
  };

  const handleDrop = (e) => {
    e.preventDefault();
    handleUpload(e.dataTransfer.files);
  };

  const handleDelete = (id) => {
    if (!confirm('Delete this media file?')) return;
    setMedia(prev => prev.filter(m => m.id !== id));
    if (selected?.id === id) setSelected(null);
    showToast('Deleted');
  };

  const handleSaveAlt = () => {
    setMedia(prev => prev.map(m => m.id === selected.id ? { ...m, alt_text: editAlt } : m));
    setSelected(s => ({ ...s, alt_text: editAlt }));
    showToast('Alt text updated!');
  };

  const filtered = media.filter(m => category === 'All' || m.category === category);
  const formatSize = (b) => b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.round(b / 1024)} KB`;

  return (
    <div>
      {toast && <div className={`admin-toast ${toast.type}`}>{toast.msg}</div>}

      <div className="page-header">
        <h1>Media Library</h1>
        <p>All your images and files — upload, organize, edit alt text. {media.length} files.</p>
      </div>

      {/* Upload Zone */}
      <div
        className="image-drop-zone"
        style={{ marginBottom: 24, padding: 40 }}
        onDrop={handleDrop}
        onDragOver={e => e.preventDefault()}
        onClick={() => fileRef.current?.click()}
      >
        <div style={{ fontSize: 32, marginBottom: 8 }}>☁️</div>
        <div style={{ fontSize: 15, fontWeight: 500 }}>{uploading ? 'Uploading…' : 'Drop files here or click to upload'}</div>
        <div style={{ fontSize: 12, marginTop: 4 }}>Supports JPG, PNG, WEBP, SVG, MP4</div>
        <input ref={fileRef} type="file" accept="image/*,video/*" multiple style={{ display: 'none' }} onChange={e => handleUpload(e.target.files)} />
      </div>

      <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start' }}>
        {/* Sidebar */}
        <div className="admin-card" style={{ width: 180, padding: '12px 8px', flexShrink: 0, position: 'sticky', top: 80 }}>
          <div style={{ fontSize: 10, letterSpacing: 1, color: 'var(--text-muted)', padding: '0 8px', marginBottom: 8 }}>CATEGORIES</div>
          {CATEGORIES.map(c => (
            <button key={c} onClick={() => setCategory(c)} style={{
              display: 'block', width: '100%', textAlign: 'left', padding: '7px 12px', borderRadius: 6, border: 'none', cursor: 'pointer', fontSize: 13,
              background: category === c ? 'var(--gold-dim)' : 'transparent',
              color: category === c ? 'var(--gold)' : 'var(--text-secondary)', marginBottom: 2,
            }}>
              {c} <span style={{ float: 'right', fontSize: 11, color: 'var(--text-muted)' }}>{c === 'All' ? media.length : media.filter(m => m.category === c).length}</span>
            </button>
          ))}
        </div>

        {/* Media Grid */}
        <div style={{ flex: 1 }}>
          <div className="filter-bar" style={{ justifyContent: 'flex-end' }}>
            <button className={`btn btn-sm ${view === 'grid' ? 'btn-gold' : 'btn-outline'}`} onClick={() => setView('grid')}>⊞ Grid</button>
            <button className={`btn btn-sm ${view === 'list' ? 'btn-gold' : 'btn-outline'}`} onClick={() => setView('list')}>☰ List</button>
          </div>

          {view === 'grid' ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 12 }}>
              {filtered.map(m => (
                <div key={m.id} onClick={() => { setSelected(m); setEditAlt(m.alt_text || ''); }}
                  style={{ cursor: 'pointer', borderRadius: 10, overflow: 'hidden', border: `2px solid ${selected?.id === m.id ? 'var(--gold)' : 'var(--border)'}`, background: 'var(--bg-card)', transition: 'all 0.15s' }}>
                  <div style={{ height: 120, overflow: 'hidden', background: 'var(--bg-surface2)' }}>
                    <img src={m.url} alt={m.alt_text} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                  <div style={{ padding: '8px 10px' }}>
                    <div style={{ fontSize: 11, fontWeight: 500, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.file_name}</div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>{formatSize(m.size_bytes)}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="admin-card" style={{ padding: 0, overflow: 'hidden' }}>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead><tr><th>Preview</th><th>File</th><th>Category</th><th>Size</th><th>Alt Text</th><th>Uploaded</th><th>Actions</th></tr></thead>
                  <tbody>
                    {filtered.map(m => (
                      <tr key={m.id}>
                        <td><img src={m.url} alt={m.alt_text} style={{ width: 48, height: 40, objectFit: 'cover', borderRadius: 6 }} /></td>
                        <td><strong>{m.file_name}</strong></td>
                        <td><span className="badge badge-gray">{m.category}</span></td>
                        <td>{formatSize(m.size_bytes)}</td>
                        <td style={{ maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.alt_text || <span style={{ color: 'var(--red)', fontSize: 11 }}>⚠ Missing</span>}</td>
                        <td style={{ fontSize: 11 }}>{m.created_at}</td>
                        <td>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button className="btn btn-outline btn-sm" onClick={() => { setSelected(m); setEditAlt(m.alt_text || ''); }}>✏️</button>
                            <button className="btn btn-danger btn-sm" onClick={() => handleDelete(m.id)}>🗑️</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Detail Panel */}
        {selected && (
          <div className="admin-card" style={{ width: 260, flexShrink: 0, position: 'sticky', top: 80 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <span style={{ fontSize: 13, fontWeight: 600 }}>File Details</span>
              <button className="btn btn-icon btn-outline" style={{ fontSize: 14 }} onClick={() => setSelected(null)}>✕</button>
            </div>
            <div style={{ height: 140, background: 'var(--bg-surface2)', borderRadius: 8, overflow: 'hidden', marginBottom: 14 }}>
              <img src={selected.url} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
            </div>
            {[['File', selected.file_name], ['Category', selected.category], ['Uploaded', selected.created_at]].map(([l, v]) => (
              <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border)', fontSize: 12 }}>
                <span style={{ color: 'var(--text-muted)' }}>{l}</span>
                <span style={{ color: 'var(--text-primary)', fontWeight: 500, maxWidth: '55%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{v}</span>
              </div>
            ))}
            <div className="form-group" style={{ marginTop: 14 }}>
              <label className="form-label">Alt Text (SEO)</label>
              <input className="form-input" value={editAlt} onChange={e => setEditAlt(e.target.value)} placeholder="Describe this image…" />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 }}>
              <button className="btn btn-gold" style={{ width: '100%', justifyContent: 'center' }} onClick={handleSaveAlt}>💾 Save Alt Text</button>
              <button className="btn btn-outline" style={{ width: '100%', justifyContent: 'center' }} onClick={() => navigator.clipboard.writeText(selected.url)}>📋 Copy URL</button>
              <button className="btn btn-danger" style={{ width: '100%', justifyContent: 'center' }} onClick={() => handleDelete(selected.id)}>🗑️ Delete File</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
