'use client';
import { useState, useEffect, useRef } from 'react';
import { supabase } from '../../../lib/supabase';

const INITIAL_CONTENT = {
  hero_eyebrow: "From Sacred Soil to Royal Table",
  hero_title: "Naturally Ripened.<br />Farmer Honored.<br /><em>India Delivered.</em>",
  hero_subtitle: "Every mango from The Rythu is tree-matured, carbide-free, and delivered with the integrity of Indian soil.",
  hero_media: "[]",
  hero_cta1: "Reserve Harvest",
  hero_cta2: "Our Promise",
  vision_eyebrow: "Why We Exist",
  vision_title: "We Do Not Sell Mangoes.<br />We Deliver <em>Legacy.</em>",
  vision_text: "We partner with cultivators who respect the rhythm of nature, ensuring every mango carries sweetness born from patience, not artificial haste.",
  vision_quote: "\"You are not paying more for mangoes. You are paying for purity, patience, and provenance.\"",
  vision_media: "[]",
  why_eyebrow: "The Difference",
  why_title: "Why Naturally<br />Ripened Matters.",
  why_text: "Chemical ripening strips a mango of its soul. Natural ripening allows every note of sweetness, aroma, and texture to develop at the pace nature intended.",
  why_media: "[]",
  journey_eyebrow: "From Orchard to Home",
  journey_title: "The Journey of<br /><em>One Mango.</em>",
  journey_subtitle: "Five sacred stages. Every step honored. Every moment deliberate.",
  bulk_eyebrow: "For Generous Tables",
  bulk_title: "Offer Heritage,<br /><em>Not Ordinary Fruit.</em>",
  bulk_text: "For generous tables and meaningful gifting. Corporate events, weddings, festivals — make every occasion memorable with India's finest.",
  vision_media_url: "",
  vision_media_type: "image",
  why_media_url: "",
  why_media_type: "image",
  floating_video_url: "",
  cta_eyebrow: "Begin Your Journey",
  cta_title: "Experience the Taste of<br /><em>Honest Indian Soil.</em>",
  cta_text: "India's most treasured harvest, delivered with reverence. Reserve your harvest today.",
  cta_btn: "Reserve Harvest",
  footer_text: "From Sacred Soil to Royal Table. We deliver India's naturally ripened legacy, hand-harvested by farmers who honor the land.",
  footer_copyright: "© 2026 The Rythu. All rights reserved. Crafted with reverence for Indian soil."
};

export default function AdminContent() {
  const [content, setContent] = useState(INITIAL_CONTENT);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(null); // section id
  const [toast, setToast] = useState(null);
  const [unsaved, setUnsaved] = useState(false);
  const fileRef = useRef(null);
  const activeSectionRef = useRef(null);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      const { data } = await supabase.from('site_content').select('*');
      if (data && data.length > 0) {
        const c = { ...INITIAL_CONTENT };
        data.forEach(i => c[i.id] = i.content);
        setContent(c);
      }
      setLoading(false);
    };
    fetch();
  }, []);

  const showToast = (msg, type = 'success') => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };

  const handleSave = async () => {
    setSaving(true);
    const updates = Object.keys(content).map(key => ({ id: key, content: content[key] }));
    const { error } = await supabase.from('site_content').upsert(updates);
    setSaving(false);
    if (!error) { showToast('🚀 Changes published to live site!'); setUnsaved(false); }
    else showToast('Error: ' + error.message, 'error');
  };

  const handleChange = (key, value) => {
    setContent(p => ({ ...p, [key]: value }));
    setUnsaved(true);
  };

  const handleUpload = async (file) => {
    if (!file || !activeSectionRef.current) return;
    const section = activeSectionRef.current;
    setUploading(section);
    
    const ext = file.name.split('.').pop().toLowerCase();
    const type = ['mp4', 'mov', 'webm'].includes(ext) ? 'video' : 'image';
    const fileName = `content-${section}-${Date.now()}.${ext}`;
    
    const { error } = await supabase.storage.from('mango-images').upload(fileName, file, { upsert: true });
    if (error) { showToast('Upload failed: ' + error.message, 'error'); setUploading(null); return; }
    
    const { data: urlData } = supabase.storage.from('mango-images').getPublicUrl(fileName);
    
    if (section === 'floating_video') {
      handleChange('floating_video_url', urlData.publicUrl);
    } else {
      const currentMedia = JSON.parse(content[`${section}_media`] || '[]');
      handleChange(`${section}_media`, JSON.stringify([...currentMedia, { url: urlData.publicUrl, type }]));
    }
    
    showToast(`${type.charAt(0).toUpperCase() + type.slice(1)} added to ${section}!`);
    setUploading(null);
  };

  const removeMedia = (section, url) => {
    const currentMedia = JSON.parse(content[`${section}_media`] || '[]');
    handleChange(`${section}_media`, JSON.stringify(currentMedia.filter(m => m.url !== url)));
  };

  const triggerUpload = (section) => {
    activeSectionRef.current = section;
    fileRef.current?.click();
  };

  // Editable Field Component
  const EditableField = ({ id, as = 'textarea', style = {}, ...props }) => {
    const value = content[id] || '';
    const Component = as;
    
    // Auto resize textarea
    const handleInput = (e) => {
      if (as === 'textarea') {
        e.target.style.height = 'auto';
        e.target.style.height = e.target.scrollHeight + 'px';
      }
      handleChange(id, e.target.value);
    };

    const isHTML = value.includes('<');

    return (
      <div style={{ position: 'relative', display: 'inline-block', width: '100%', ...style }}>
        <Component
          value={value}
          onChange={handleInput}
          onFocus={(e) => {
            if (as === 'textarea') {
              e.target.style.height = 'auto';
              e.target.style.height = e.target.scrollHeight + 'px';
            }
          }}
          className="admin-editable"
          style={{
            width: '100%',
            background: 'rgba(255,184,0,0.05)',
            border: '1px dashed transparent',
            borderRadius: '4px',
            color: 'inherit',
            font: 'inherit',
            letterSpacing: 'inherit',
            textAlign: 'inherit',
            resize: 'none',
            outline: 'none',
            padding: '4px 8px',
            margin: '-4px -8px',
            transition: 'all 0.2s',
            overflow: 'hidden',
          }}
          title={isHTML ? "Contains HTML tags (<br/>, <em>). Edit carefully." : "Click to edit"}
          {...props}
        />
        {/* Style injection for hover states */}
        <style dangerouslySetInnerHTML={{__html: `
          .admin-editable:hover { border-color: rgba(255,184,0,0.4) !important; background: rgba(255,184,0,0.1) !important; }
          .admin-editable:focus { border-color: var(--mango) !important; background: #fff !important; color: #000 !important; box-shadow: 0 0 0 4px rgba(255,184,0,0.2) !important; }
        `}} />
      </div>
    );
  };

  if (loading) {
    return <div className="admin-loading"><div className="spinner" /> Loading visual editor…</div>;
  }

  return (
    <div style={{ paddingBottom: '120px' }}>
      {toast && <div className={`admin-toast ${toast.type}`} style={{ top: 20, bottom: 'auto', zIndex: 9999 }}>{toast.msg}</div>}

      <div className="page-header" style={{ marginBottom: 40 }}>
        <h1>Visual Content Editor</h1>
        <p>Edit your website exactly as your customers see it. Click any text to type.</p>
      </div>

      {/* VISUAL EDITOR CANVAS - Mirrors Live Site */}
      <div style={{ 
        background: '#ffffff', 
        borderRadius: '16px', 
        border: '1px solid var(--border)', 
        overflow: 'hidden',
        boxShadow: 'var(--shadow-md)',
        position: 'relative',
        color: '#1D1D1F' // Apple dark text
      }}>
        
        {/* HERO SECTION */}
        <section className="hero" style={{ 
          padding: '160px 40px', 
          textAlign: 'center', 
          background: content.hero_media_url ? 'transparent' : '#FAFAFA',
          position: 'relative',
          overflow: 'hidden',
          minHeight: '600px',
          display: 'flex',
          alignItems: 'center'
        }}>
          {JSON.parse(content.hero_media || '[]').length > 0 && (
            <div style={{ position: 'absolute', inset: 0, zIndex: -1 }}>
               {(() => {
                 const first = JSON.parse(content.hero_media)[0];
                 return first.type === 'video' ? <video src={first.url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} autoPlay muted loop /> : <img src={first.url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />;
               })()}
              <div style={{ position: 'absolute', inset: 0, background: 'rgba(255,255,255,0.4)' }}></div>
            </div>
          )}
          
          <div className="hero-content" style={{ maxWidth: '800px', margin: '0 auto', position: 'relative', zIndex: 1 }}>
            <div style={{ marginBottom: '24px' }}>
              <EditableField id="hero_eyebrow" as="input" style={{ fontSize: '14px', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-secondary)' }} />
            </div>
            <div style={{ marginBottom: '32px' }}>
              <EditableField id="hero_title" style={{ fontSize: '56px', fontWeight: 700, lineHeight: 1.1, letterSpacing: '-0.03em' }} rows={3} />
            </div>
            <div style={{ marginBottom: '48px', maxWidth: '600px', margin: '0 auto' }}>
              <EditableField id="hero_subtitle" style={{ fontSize: '18px', color: 'var(--text-secondary)', lineHeight: 1.6 }} rows={2} />
            </div>

            <div style={{ background: 'rgba(0,0,0,0.05)', padding: '20px', borderRadius: '16px', marginBottom: '32px' }}>
               <p style={{ fontSize: '12px', fontWeight: 600, marginBottom: '12px', textTransform: 'uppercase' }}>Hero Media Gallery</p>
               <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '8px' }}>
                  {JSON.parse(content.hero_media || '[]').map((m, i) => (
                    <div key={i} style={{ position: 'relative', width: '60px', height: '60px', borderRadius: '8px', overflow: 'hidden', flexShrink: 0 }}>
                      {m.type === 'video' ? <video src={m.url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} muted /> : <img src={m.url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                      <button onClick={() => removeMedia('hero', m.url)} style={{ position: 'absolute', top: 2, right: 2, background: 'red', color: 'white', border: 'none', borderRadius: '50%', width: 14, height: 14, fontSize: 8, cursor: 'pointer' }}>✕</button>
                    </div>
                  ))}
                  <button onClick={() => triggerUpload('hero')} style={{ width: '60px', height: '60px', borderRadius: '8px', border: '2px dashed #ccc', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--mango)', flexShrink: 0 }}>+</button>
               </div>
            </div>

            <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', marginBottom: '32px' }}>
              <div style={{ padding: '16px 32px', background: 'var(--mango)', color: '#fff', borderRadius: '99px', fontWeight: 600 }}>
                <EditableField id="hero_cta1" as="input" style={{ color: '#fff', textAlign: 'center', width: '150px', background: 'transparent' }} />
              </div>
              <div style={{ padding: '16px 32px', background: '#fff', color: '#000', border: '1px solid #E5E5E5', borderRadius: '99px', fontWeight: 600 }}>
                <EditableField id="hero_cta2" as="input" style={{ color: '#000', textAlign: 'center', width: '150px', background: 'transparent' }} />
              </div>
            </div>
          </div>
        </section>

        {/* VISION SECTION */}
        <section className="vision" style={{ padding: '120px 40px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '80px', maxWidth: '1200px', margin: '0 auto' }}>
            <div>
              <EditableField id="vision_eyebrow" as="input" style={{ fontSize: '14px', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '16px' }} />
              <EditableField id="vision_title" style={{ fontSize: '48px', fontWeight: 700, lineHeight: 1.1, letterSpacing: '-0.02em', marginBottom: '32px' }} rows={2} />
              <div style={{ width: '60px', height: '4px', background: 'var(--mango)', marginBottom: '32px' }}></div>
              <EditableField id="vision_text" style={{ fontSize: '16px', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '40px' }} rows={4} />
              <EditableField id="vision_quote" style={{ fontSize: '24px', fontStyle: 'italic', color: '#1D1D1F', borderLeft: '4px solid var(--mango)', paddingLeft: '24px' }} rows={3} />
            </div>
            <div style={{ position: 'relative' }}>
              <div style={{ 
                background: '#FAFAFA', 
                borderRadius: '24px', 
                minHeight: '400px',
                overflow: 'hidden',
                border: '1px solid var(--border)',
                position: 'relative'
              }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '8px', padding: '16px', background: 'rgba(0,0,0,0.02)', borderBottom: '1px solid var(--border)' }}>
                  {JSON.parse(content.vision_media || '[]').map((m, i) => (
                    <div key={i} style={{ position: 'relative', aspectRatio: '1/1', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border)' }}>
                      {m.type === 'video' ? <video src={m.url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} muted /> : <img src={m.url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                      <button onClick={() => removeMedia('vision', m.url)} style={{ position: 'absolute', top: 2, right: 2, background: 'red', color: 'white', border: 'none', borderRadius: '50%', width: 16, height: 16, fontSize: 8, cursor: 'pointer' }}>✕</button>
                    </div>
                  ))}
                  <button 
                    onClick={() => triggerUpload('vision')}
                    style={{ aspectRatio: '1/1', borderRadius: '8px', border: '2px dashed var(--border)', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', color: 'var(--mango)' }}
                  >
                    +
                  </button>
                </div>
                
                <div style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                  {uploading === 'vision' ? <div className="spinner" /> : (
                    JSON.parse(content.vision_media || '[]').length > 0 ? (
                      (() => {
                        const first = JSON.parse(content.vision_media)[0];
                        return first.type === 'video' ? <video src={first.url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} autoPlay muted loop /> : <img src={first.url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />;
                      })()
                    ) : (
                      <div style={{ textAlign: 'center', opacity: 0.5 }}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" style={{width: '64px', height: '64px', marginBottom: '8px'}}><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" /></svg>
                        <p>No Vision Media</p>
                      </div>
                    )
                  )}
                </div>
              </div>
              <p style={{ fontSize: '11px', color: 'var(--text-tertiary)', marginTop: '8px' }}>First item in gallery will be the primary display on live site.</p>
            </div>
          </div>
        </section>

        {/* WHY SECTION */}
        <section className="why" style={{ padding: '120px 40px', background: '#FAFAFA' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '80px', maxWidth: '1200px', margin: '0 auto' }}>
            <div>
              <EditableField id="why_eyebrow" as="input" style={{ fontSize: '14px', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '16px' }} />
              <EditableField id="why_title" style={{ fontSize: '48px', fontWeight: 700, lineHeight: 1.1, letterSpacing: '-0.02em', marginBottom: '32px' }} rows={2} />
              <div style={{ width: '60px', height: '4px', background: 'var(--mango)', marginBottom: '32px' }}></div>
              <EditableField id="why_text" style={{ fontSize: '16px', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '48px' }} rows={3} />
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
                <div style={{ display: 'flex', gap: '24px' }}>
                  <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--mango)' }}>01</div>
                  <div>
                    <EditableField id="why_f1_title" as="input" style={{ fontSize: '20px', fontWeight: 600, marginBottom: '8px' }} />
                    <EditableField id="why_f1_text" style={{ fontSize: '15px', color: 'var(--text-secondary)', lineHeight: 1.5 }} rows={2} />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '24px' }}>
                  <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--mango)' }}>02</div>
                  <div>
                    <EditableField id="why_f2_title" as="input" style={{ fontSize: '20px', fontWeight: 600, marginBottom: '8px' }} />
                    <EditableField id="why_f2_text" style={{ fontSize: '15px', color: 'var(--text-secondary)', lineHeight: 1.5 }} rows={2} />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '24px' }}>
                  <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--mango)' }}>03</div>
                  <div>
                    <EditableField id="why_f3_title" as="input" style={{ fontSize: '20px', fontWeight: 600, marginBottom: '8px' }} />
                    <EditableField id="why_f3_text" style={{ fontSize: '15px', color: 'var(--text-secondary)', lineHeight: 1.5 }} rows={2} />
                  </div>
                </div>
              </div>
            </div>
            <div style={{ position: 'relative' }}>
              <div style={{ 
                background: '#fff', 
                borderRadius: '24px', 
                minHeight: '400px',
                overflow: 'hidden',
                border: '1px solid var(--border)',
                position: 'relative'
              }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '8px', padding: '16px', background: 'rgba(0,0,0,0.02)', borderBottom: '1px solid var(--border)' }}>
                  {JSON.parse(content.why_media || '[]').map((m, i) => (
                    <div key={i} style={{ position: 'relative', aspectRatio: '1/1', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border)' }}>
                      {m.type === 'video' ? <video src={m.url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} muted /> : <img src={m.url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                      <button onClick={() => removeMedia('why', m.url)} style={{ position: 'absolute', top: 2, right: 2, background: 'red', color: 'white', border: 'none', borderRadius: '50%', width: 16, height: 16, fontSize: 8, cursor: 'pointer' }}>✕</button>
                    </div>
                  ))}
                  <button 
                    onClick={() => triggerUpload('why')}
                    style={{ aspectRatio: '1/1', borderRadius: '8px', border: '2px dashed var(--border)', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', color: 'var(--mango)' }}
                  >
                    +
                  </button>
                </div>
                
                <div style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                  {uploading === 'why' ? <div className="spinner" /> : (
                    JSON.parse(content.why_media || '[]').length > 0 ? (
                      (() => {
                        const first = JSON.parse(content.why_media)[0];
                        return first.type === 'video' ? <video src={first.url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} autoPlay muted loop /> : <img src={first.url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />;
                      })()
                    ) : (
                      <div style={{ textAlign: 'center', opacity: 0.5 }}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" style={{width: '64px', height: '64px', marginBottom: '8px'}}><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="16" /><line x1="8" y1="12" x2="16" y2="12" /></svg>
                        <p>No Why Media</p>
                      </div>
                    )
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* BULK SECTION */}
        <section className="bulk" style={{ padding: '120px 40px', textAlign: 'center' }}>
          <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <EditableField id="bulk_eyebrow" as="input" style={{ fontSize: '14px', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '16px', textAlign: 'center' }} />
            <EditableField id="bulk_title" style={{ fontSize: '48px', fontWeight: 700, lineHeight: 1.1, letterSpacing: '-0.02em', marginBottom: '32px', textAlign: 'center' }} rows={2} />
            <div style={{ width: '60px', height: '4px', background: 'var(--mango)', margin: '0 auto 32px' }}></div>
            <EditableField id="bulk_text" style={{ fontSize: '16px', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '48px', textAlign: 'center' }} rows={3} />
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px', textAlign: 'left', marginTop: '48px' }}>
              <div style={{ padding: '24px', background: '#FAFAFA', borderRadius: '16px' }}>
                <EditableField id="bulk_opt1_title" as="input" style={{ fontSize: '18px', fontWeight: 600, marginBottom: '8px' }} />
                <EditableField id="bulk_opt1_text" as="input" style={{ fontSize: '14px', color: 'var(--text-secondary)' }} />
              </div>
              <div style={{ padding: '24px', background: '#FAFAFA', borderRadius: '16px' }}>
                <EditableField id="bulk_opt2_title" as="input" style={{ fontSize: '18px', fontWeight: 600, marginBottom: '8px' }} />
                <EditableField id="bulk_opt2_text" as="input" style={{ fontSize: '14px', color: 'var(--text-secondary)' }} />
              </div>
              <div style={{ padding: '24px', background: '#FAFAFA', borderRadius: '16px' }}>
                <EditableField id="bulk_opt3_title" as="input" style={{ fontSize: '18px', fontWeight: 600, marginBottom: '8px' }} />
                <EditableField id="bulk_opt3_text" as="input" style={{ fontSize: '14px', color: 'var(--text-secondary)' }} />
              </div>
              <div style={{ padding: '24px', background: '#FAFAFA', borderRadius: '16px' }}>
                <EditableField id="bulk_opt4_title" as="input" style={{ fontSize: '18px', fontWeight: 600, marginBottom: '8px' }} />
                <EditableField id="bulk_opt4_text" as="input" style={{ fontSize: '14px', color: 'var(--text-secondary)' }} />
              </div>
            </div>
          </div>
        </section>

        {/* CTA SECTION */}
        <section className="cta" style={{ padding: '120px 40px', background: 'var(--mango)', color: '#fff', textAlign: 'center' }}>
          <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <EditableField id="cta_eyebrow" as="input" style={{ fontSize: '14px', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.8)', marginBottom: '16px', textAlign: 'center' }} />
            <EditableField id="cta_title" style={{ fontSize: '48px', fontWeight: 700, lineHeight: 1.1, letterSpacing: '-0.02em', marginBottom: '32px', textAlign: 'center', color: '#fff' }} rows={2} />
            <div style={{ width: '60px', height: '4px', background: '#fff', margin: '0 auto 32px' }}></div>
            <EditableField id="cta_text" style={{ fontSize: '18px', color: 'rgba(255,255,255,0.9)', lineHeight: 1.6, marginBottom: '48px', textAlign: 'center' }} rows={2} />
            <div style={{ padding: '16px 32px', background: '#fff', color: 'var(--mango)', borderRadius: '99px', fontWeight: 700, display: 'inline-block' }}>
              <EditableField id="cta_btn" as="input" style={{ color: 'var(--mango)', textAlign: 'center', background: 'transparent' }} />
            </div>
          </div>
        </section>

        {/* FLOATING VIDEO MANAGEMENT SECTION */}
        <section style={{ padding: '60px 40px', background: '#f8f8f8', borderTop: '1px solid var(--border)', textAlign: 'center' }}>
           <h3 style={{ marginBottom: '24px', fontWeight: 600 }}>Global Floating Video (Bottom Right)</h3>
           <div style={{ 
             width: '180px', 
             height: '280px', 
             margin: '0 auto', 
             background: '#000', 
             borderRadius: '20px', 
             overflow: 'hidden',
             position: 'relative',
             cursor: 'pointer',
             boxShadow: 'var(--shadow-lg)'
           }} onClick={() => triggerUpload('floating_video')}>
             {uploading === 'floating_video' ? (
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><div className="spinner" /></div>
             ) : content.floating_video_url ? (
               <video src={content.floating_video_url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} autoPlay muted loop />
             ) : (
               <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#fff', padding: '20px' }}>
                 <span style={{ fontSize: '24px', marginBottom: '8px' }}>📹</span>
                 <span style={{ fontSize: '12px' }}>Click to Upload Floating Video</span>
               </div>
             )}
             {content.floating_video_url && (
                <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.4)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0, transition: '0.2s' }} onMouseEnter={e => e.currentTarget.style.opacity = 1} onMouseLeave={e => e.currentTarget.style.opacity = 0}>
                   <span style={{ fontSize: '12px', fontWeight: 600 }}>Change Video</span>
                </div>
             )}
           </div>
           <p style={{ marginTop: '16px', fontSize: '13px', color: 'var(--text-secondary)' }}>This video will appear in the bottom right corner across the entire website.</p>
        </section>

      </div>

      {/* FLOATING PUBLISH BAR */}
      {unsaved && (
        <div style={{
          position: 'fixed', bottom: 40, left: '50%', transform: 'translateX(-50%)',
          background: '#1D1D1F', color: '#fff', padding: '16px 24px', borderRadius: '99px',
          display: 'flex', alignItems: 'center', gap: '24px', boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
          zIndex: 9999, animation: 'slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
        }}>
          <span style={{ fontWeight: 500, fontSize: '14px' }}>✨ You have unsaved visual edits</span>
          <button 
            onClick={handleSave} 
            disabled={saving}
            style={{ 
              background: 'var(--mango)', color: '#fff', border: 'none', padding: '10px 20px', 
              borderRadius: '99px', fontWeight: 600, cursor: 'pointer', fontSize: '14px' 
            }}
          >
            {saving ? 'Publishing...' : 'Publish to Live Site'}
          </button>
        </div>
      )}
      <input type="file" ref={fileRef} hidden accept="image/*,video/*" onChange={e => handleUpload(e.target.files[0])} />
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes slideUp { from { transform: translate(-50%, 100%); opacity: 0; } to { transform: translate(-50%, 0); opacity: 1; } }
      `}} />
    </div>
  );
}
