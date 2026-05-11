'use client';
import { useState, useEffect, useRef } from 'react';
import { supabase } from '../../../lib/supabase';
import styles from '../../shop/shop.module.css';

const EMPTY = {
  id: '', name: '', origin: '', desc: '', pricePerKg: '', farmer: '', taste: '',
  nutrition_calories: '', nutrition_carbs: '', nutrition_sugars: '', nutrition_fiber: '',
  image_url: '', is_sold_out: false,
  box_size_kg: 3, unit_name: 'Box', price_display: '',
  media: [],
};

export default function AdminProducts() {
  const [mangoes, setMangoes] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState(null);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => { fetchMangoes(); }, []);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchMangoes = async () => {
    setLoading(true);
    const { data } = await supabase.from('mango_varieties').select('*').order('name');
    if (data) setMangoes(data);
    setLoading(false);
  };

  const handleUpload = async (file) => {
    if (!file) return;
    setUploading(true);
    const ext = file.name.split('.').pop().toLowerCase();
    const type = ['mp4', 'mov', 'webm'].includes(ext) ? 'video' : 'image';
    const fileName = `mango-${Date.now()}.${ext}`;
    
    const { error } = await supabase.storage.from('mango-images').upload(fileName, file, { upsert: true });
    if (error) { showToast('Upload failed: ' + error.message, 'error'); setUploading(false); return; }
    
    const { data: urlData } = supabase.storage.from('mango-images').getPublicUrl(fileName);
    const newMediaItem = { type, url: urlData.publicUrl };
    
    setForm(p => ({ 
      ...p, 
      media: [...(p.media || []), newMediaItem],
      image_url: p.image_url || (type === 'image' ? urlData.publicUrl : p.image_url)
    }));
    
    showToast(`${type.charAt(0).toUpperCase() + type.slice(1)} added!`);
    setUploading(false);
  };

  const removeMedia = (url) => {
    setForm(p => ({
      ...p,
      media: (p.media || []).filter(m => m.url !== url)
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.id) return showToast('Slug ID is required', 'error');
    if (!form.pricePerKg) return showToast('Price is required', 'error');
    setSaving(true);
    
    const payload = {
      id: form.id, 
      name: form.name, 
      origin: form.origin, 
      desc: form.desc,
      pricePerKg: parseInt(form.pricePerKg), 
      farmer: form.farmer, 
      taste: form.taste,
      nutrition: { 
        calories: form.nutrition_calories, 
        carbs: form.nutrition_carbs, 
        sugars: form.nutrition_sugars, 
        fiber: form.nutrition_fiber 
      },
      image_url: form.image_url || (form.media?.[0]?.type === 'image' ? form.media[0].url : ''), 
      is_sold_out: form.is_sold_out || false,
      box_size_kg: parseFloat(form.box_size_kg) || 3,
      unit_name: form.unit_name || 'Box',
      price_display: form.price_display || '',
      media: form.media || [],
    };

    const { error } = await supabase.from('mango_varieties').upsert(payload);
    setSaving(false);
    
    if (!error) { 
      showToast(editing ? 'Product updated successfully!' : 'Product added successfully!'); 
      setIsModalOpen(false);
      fetchMangoes(); 
    } else {
      showToast('Error saving: ' + error.message, 'error');
    }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!confirm(`Are you sure you want to delete "${id}"? This will completely remove it from the live site.`)) return;
    await supabase.from('mango_varieties').delete().eq('id', id);
    showToast('Deleted successfully'); 
    fetchMangoes();
  };

  const handleEdit = (m) => {
    setForm({
      id: m.id, 
      name: m.name || '', 
      origin: m.origin || '', 
      desc: m.desc || '', 
      pricePerKg: m.pricePerKg || '',
      farmer: m.farmer || '', 
      taste: m.taste || '',
      nutrition_calories: m.nutrition?.calories || '', 
      nutrition_carbs: m.nutrition?.carbs || '',
      nutrition_sugars: m.nutrition?.sugars || '', 
      nutrition_fiber: m.nutrition?.fiber || '',
      image_url: m.image_url || '', 
      is_sold_out: m.is_sold_out || false,
      box_size_kg: m.box_size_kg || 3,
      unit_name: m.unit_name || 'Box',
      price_display: m.price_display || '',
      media: m.media || [],
    });
    setEditing(true); 
    setIsModalOpen(true);
  };

  const handleAddNew = () => {
    setForm(EMPTY);
    setEditing(false);
    setIsModalOpen(true);
  };

  const toggleSoldOut = async (e, m) => {
    e.stopPropagation();
    const newValue = !m.is_sold_out;
    const { error } = await supabase.from('mango_varieties').update({ is_sold_out: newValue }).eq('id', m.id);
    if (!error) {
      showToast(newValue ? 'Marked as Sold Out' : 'Marked as Available');
      fetchMangoes();
    }
  };

  const filtered = mangoes.filter(m =>
    m.name?.toLowerCase().includes(search.toLowerCase()) ||
    m.origin?.toLowerCase().includes(search.toLowerCase())
  );

  const handleTestNotification = async () => {
    showToast('Sending test notification...', 'info');
    try {
      const res = await fetch('/api/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'contact',
          data: { name: 'Admin Test', email: 'test@therythu.com', message: 'This is a test notification from the Admin Panel.' }
        })
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.logged ? 'Success! Check your terminal for logs.' : 'Test email sent successfully!');
      } else {
        showToast('Notification failed: ' + data.error, 'error');
      }
    } catch (err) {
      showToast('Network error: ' + err.message, 'error');
    }
  };

  const f = (key) => ({ value: form[key] || '', onChange: e => setForm(p => ({ ...p, [key]: e.target.value })) });

  return (
    <div>
      {toast && <div className={`admin-toast ${toast.type}`} style={{ zIndex: 9999 }}>{toast.msg}</div>}

      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1>Visual Editor — Mango Inventory</h1>
          <p>Edit your mangoes using the exact template from your live shop. {mangoes.length} varieties found.</p>
        </div>
        <button 
          onClick={handleTestNotification}
          style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '99px', padding: '10px 20px', fontSize: '13px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          🔔 Test Notifications
        </button>
      </div>

      {loading ? (
        <div className="admin-loading"><div className="spinner" /> Loading from Supabase…</div>
      ) : (
        <div className={styles.shopGrid} style={{ marginTop: '32px', gridTemplateColumns: '1fr' }}>
          <div className={styles.mangoList}>
            
            <div 
              className={styles.mangoItem} 
              style={{ cursor: 'pointer', border: '2px dashed var(--border)', background: 'transparent', justifyContent: 'center' }}
              onClick={handleAddNew}
            >
              <div style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
                <div style={{ fontSize: '48px', color: 'var(--mango)', marginBottom: '8px' }}>+</div>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--text-primary)' }}>Add New Harvest</h3>
              </div>
            </div>

            {filtered.map(mango => (
              <div key={mango.id} className={styles.mangoItem} style={{ position: 'relative' }}>
                
                <div style={{ position: 'absolute', top: 16, right: 16, zIndex: 10, display: 'flex', gap: 8 }}>
                  <button 
                    onClick={(e) => toggleSoldOut(e, mango)} 
                    style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: '99px', padding: '8px 16px', fontSize: '12px', fontWeight: 600, cursor: 'pointer', boxShadow: 'var(--shadow-sm)' }}
                  >
                    {mango.is_sold_out ? '🔴 Marked Sold Out' : '🟢 Available Live'}
                  </button>
                  <button 
                    onClick={() => handleEdit(mango)} 
                    style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: '99px', padding: '8px 16px', fontSize: '12px', fontWeight: 600, cursor: 'pointer', boxShadow: 'var(--shadow-sm)' }}
                  >
                    ✏️ Edit Details
                  </button>
                  <button 
                    onClick={(e) => handleDelete(e, mango.id)} 
                    style={{ background: 'var(--bg)', border: '1px solid #FF3B30', color: '#FF3B30', borderRadius: '99px', padding: '8px 16px', fontSize: '12px', fontWeight: 600, cursor: 'pointer', boxShadow: 'var(--shadow-sm)' }}
                  >
                    ✕ Delete
                  </button>
                </div>

                <div className={styles.mangoImage}>
                  {mango.image_url ? (
                    <img src={mango.image_url} alt={mango.name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'var(--radius-md)' }} />
                  ) : (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                       <circle cx="12" cy="12" r="10" />
                       <path d="M12 2v6" />
                       <path d="M12 2a4 4 0 0 0-4 4" />
                    </svg>
                  )}
                </div>
                <div className={styles.mangoDetails}>
                  <h3>{mango.name}</h3>
                  <p>{mango.desc}</p>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>Origin: {mango.origin}</div>
                  <div className={styles.mangoActions}>
                    <div className={styles.priceDisplay}>
                      <div className={styles.priceAmount}>
                        {mango.price_display ? (
                          mango.price_display
                        ) : (
                          <>
                            <span style={{ fontSize: '1rem', opacity: 0.6 }}>₹</span>{mango.pricePerKg * (mango.box_size_kg || 3)}
                          </>
                        )}
                      </div>
                      <div className={styles.priceUnit}>
                        {mango.price_display ? 'Starting Price' : `Per 1 ${mango.unit_name || 'Box'} (${mango.box_size_kg || 3} KG)`}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {isModalOpen && (
        <div className={styles.modalOverlay} onClick={() => setIsModalOpen(false)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()} style={{ maxWidth: '1000px', padding: 0 }}>
            
            <div style={{ padding: '24px 48px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0 }}>{editing ? `Editing: ${form.name}` : 'New Mango Harvest'}</h2>
              <button className={styles.closeModal} style={{ position: 'static' }} onClick={() => setIsModalOpen(false)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{width: '20px', height: '20px'}}>
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>

            <form onSubmit={handleSave} className={styles.modalGrid}>
              
              <div className={styles.modalImage} style={{ flexDirection: 'column', height: 'auto', minHeight: '400px', padding: '24px' }}>
                <div style={{ width: '100%', marginBottom: '24px' }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: 1 }}>Product Media Gallery</div>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '12px' }}>
                    {(form.media || []).map((item, i) => (
                      <div key={i} style={{ position: 'relative', aspectRatio: '1/1', borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--border)' }}>
                        {item.type === 'video' ? (
                          <video src={item.url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} muted />
                        ) : (
                          <img src={item.url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        )}
                        <button 
                          type="button"
                          onClick={() => removeMedia(item.url)}
                          style={{ position: 'absolute', top: 4, right: 4, background: 'rgba(255,59,48,0.9)', color: 'white', border: 'none', borderRadius: '50%', width: 20, height: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', fontSize: 10 }}
                        >✕</button>
                        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'rgba(0,0,0,0.5)', color: 'white', fontSize: 8, padding: '2px 4px', textAlign: 'center', textTransform: 'uppercase' }}>
                          {item.type}
                        </div>
                      </div>
                    ))}
                    
                    <button 
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      style={{ aspectRatio: '1/1', borderRadius: '12px', border: '2px dashed var(--border)', background: 'var(--bg-surface2)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', gap: 8 }}
                    >
                      <span style={{ fontSize: 24, color: 'var(--gold)' }}>+</span>
                      <span style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-secondary)' }}>{uploading ? 'Uploading...' : 'Add Media'}</span>
                    </button>
                  </div>
                </div>

                {form.media?.length > 0 ? (
                  <div style={{ width: '100%', borderRadius: '16px', overflow: 'hidden', border: '1px solid var(--border)', background: 'black', aspectRatio: '16/9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {form.media[0].type === 'video' ? (
                      <video src={form.media[0].url} style={{ width: '100%', maxHeight: '100%' }} controls autoPlay muted loop />
                    ) : (
                      <img src={form.media[0].url} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                    )}
                  </div>
                ) : (
                  <div style={{ width: '100%', aspectRatio: '16/9', background: 'var(--bg-surface2)', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border)' }}>
                    <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                       <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" style={{marginBottom: 16}}>
                          <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                          <circle cx="8.5" cy="8.5" r="1.5"/>
                          <polyline points="21 15 16 10 5 21"/>
                       </svg>
                       <div>No media uploaded yet</div>
                    </div>
                  </div>
                )}
                
                <input type="file" ref={fileRef} hidden accept="image/*,video/*" onChange={e => handleUpload(e.target.files[0])} />
              </div>
              
              <div className={styles.modalInfo} style={{ padding: '32px 48px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                
                <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '20px' }}>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Mango Variety Name</label>
                  <input required {...f('name')} placeholder="e.g. Alphonso" style={{ width: '100%', fontSize: '2rem', fontWeight: 700, border: 'none', background: 'transparent', padding: '8px 0', outline: 'none' }} />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div>
                    <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px', display: 'block' }}>Origin / Region</label>
                    <input required {...f('origin')} placeholder="e.g. Ratnagiri" style={{ width: '100%', padding: '12px', border: '1px solid var(--border)', borderRadius: '8px', outline: 'none' }} />
                  </div>
                  <div>
                    <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px', display: 'block' }}>Price per KG (₹)</label>
                    <input required type="number" {...f('pricePerKg')} placeholder="e.g. 799" style={{ width: '100%', padding: '12px', border: '1px solid var(--border)', borderRadius: '8px', outline: 'none' }} />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div>
                    <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px', display: 'block' }}>Box Weight (KG)</label>
                    <input required type="number" step="0.1" {...f('box_size_kg')} placeholder="e.g. 3" style={{ width: '100%', padding: '12px', border: '1px solid var(--border)', borderRadius: '8px', outline: 'none' }} />
                  </div>
                  <div>
                    <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px', display: 'block' }}>Unit Name</label>
                    <input required {...f('unit_name')} placeholder="e.g. Box or Crate" style={{ width: '100%', padding: '12px', border: '1px solid var(--border)', borderRadius: '8px', outline: 'none' }} />
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px', display: 'block' }}>Display Price Override (Optional)</label>
                  <input {...f('price_display')} placeholder="e.g. ₹2000 - ₹3000 (Leaves calculation if empty)" style={{ width: '100%', padding: '12px', border: '1px solid var(--border)', borderRadius: '8px', outline: 'none' }} />
                  <p style={{ fontSize: '11px', color: 'var(--text-tertiary)', marginTop: '4px' }}>Use this to show a price range or custom text. Leave empty to use auto-calculation.</p>
                </div>

                <div>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px', display: 'block' }}>
                    Slug ID {editing && '(Cannot be changed)'}
                  </label>
                  <input required value={form.id} disabled={editing} placeholder="e.g. alphonso-premium" onChange={e => setForm(p => ({ ...p, id: e.target.value.toLowerCase().replace(/\s+/g, '-') }))} style={{ width: '100%', padding: '12px', border: '1px solid var(--border)', borderRadius: '8px', outline: 'none', background: editing ? 'var(--bg-secondary)' : 'transparent', opacity: editing ? 0.7 : 1 }} />
                </div>

                <div>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px', display: 'block' }}>Short Description</label>
                  <textarea required rows={2} {...f('desc')} placeholder="Short description for the shop card..." style={{ width: '100%', padding: '12px', border: '1px solid var(--border)', borderRadius: '8px', resize: 'vertical', outline: 'none', fontFamily: 'inherit' }} />
                </div>

                <div>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px', display: 'block' }}>Farmer Heritage</label>
                  <input required {...f('farmer')} placeholder="e.g. Deshmukh Family Estate" style={{ width: '100%', padding: '12px', border: '1px solid var(--border)', borderRadius: '8px', outline: 'none' }} />
                </div>
                
                <div>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px', display: 'block' }}>Taste Profile</label>
                  <textarea required rows={2} {...f('taste')} placeholder="Notes of saffron, apricot..." style={{ width: '100%', padding: '12px', border: '1px solid var(--border)', borderRadius: '8px', resize: 'vertical', outline: 'none', fontFamily: 'inherit' }} />
                </div>

                <div>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px', display: 'block' }}>Nutrition Facts (Per 100g)</label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
                    <div>
                      <input required {...f('nutrition_calories')} placeholder="60" style={{ width: '100%', padding: '12px', border: '1px solid var(--border)', borderRadius: '8px', outline: 'none', textAlign: 'center', fontWeight: 600 }} />
                      <div style={{ fontSize: '10px', textAlign: 'center', marginTop: '4px', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Calories</div>
                    </div>
                    <div>
                      <input required {...f('nutrition_carbs')} placeholder="15g" style={{ width: '100%', padding: '12px', border: '1px solid var(--border)', borderRadius: '8px', outline: 'none', textAlign: 'center', fontWeight: 600 }} />
                      <div style={{ fontSize: '10px', textAlign: 'center', marginTop: '4px', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Carbs</div>
                    </div>
                    <div>
                      <input required {...f('nutrition_sugars')} placeholder="14g" style={{ width: '100%', padding: '12px', border: '1px solid var(--border)', borderRadius: '8px', outline: 'none', textAlign: 'center', fontWeight: 600 }} />
                      <div style={{ fontSize: '10px', textAlign: 'center', marginTop: '4px', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Sugars</div>
                    </div>
                    <div>
                      <input required {...f('nutrition_fiber')} placeholder="1.6g" style={{ width: '100%', padding: '12px', border: '1px solid var(--border)', borderRadius: '8px', outline: 'none', textAlign: 'center', fontWeight: 600 }} />
                      <div style={{ fontSize: '10px', textAlign: 'center', marginTop: '4px', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Fiber</div>
                    </div>
                  </div>
                </div>

                {/* Admin Save Footer */}
                <div style={{ marginTop: '16px', paddingTop: '24px', borderTop: '1px solid var(--border)', display: 'flex', gap: '16px' }}>
                  <button type="button" onClick={() => setIsModalOpen(false)} style={{ flex: 1, padding: '16px', background: 'transparent', border: '1px solid var(--border)', borderRadius: '99px', fontWeight: 600, cursor: 'pointer' }}>
                    Cancel
                  </button>
                  <button type="submit" disabled={saving || uploading} style={{ flex: 2, padding: '16px', background: 'var(--mango)', color: 'var(--text-primary)', border: 'none', borderRadius: '99px', fontWeight: 600, cursor: 'pointer', opacity: (saving || uploading) ? 0.7 : 1 }}>
                    {saving ? 'Publishing to Live Site...' : editing ? 'Update Harvest' : 'Publish New Harvest'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
