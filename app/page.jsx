'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '../lib/supabase';

const INITIAL_MANGOES = [];

const INITIAL_CONTENT = {
  hero_eyebrow: "From Sacred Soil to Royal Table",
  hero_title: "Naturally Ripened.<br />Farmer Honored.<br /><em>India Delivered.</em>",
  hero_subtitle: "Every mango from The Rythu is tree-matured, carbide-free, and delivered with the integrity of Indian soil.",
  hero_cta1: "Reserve Harvest",
  hero_cta2: "Our Promise",
  vision_eyebrow: "Why We Exist",
  vision_title: "We Do Not Sell Mangoes.<br />We Deliver <em>Legacy.</em>",
  vision_text: "We partner with cultivators who respect the rhythm of nature, ensuring every mango carries sweetness born from patience, not artificial haste.",
  vision_quote: "\"You are not paying more for mangoes. You are paying for purity, patience, and provenance.\"",
  why_eyebrow: "The Difference",
  why_title: "Why Naturally<br />Ripened Matters.",
  why_text: "Chemical ripening strips a mango of its soul. Natural ripening allows every note of sweetness, aroma, and texture to develop at the pace nature intended.",
  bulk_eyebrow: "For Generous Tables",
  bulk_title: "Offer Heritage,<br /><em>Not Ordinary Fruit.</em>",
  bulk_text: "For generous tables and meaningful gifting. Corporate events, weddings, festivals — make every occasion memorable with India's finest.",
  cta_eyebrow: "Begin Your Journey",
  cta_title: "Experience the Taste of<br /><em>Honest Indian Soil.</em>",
  cta_text: "India's most treasured harvest, delivered with reverence. Reserve your harvest today.",
  footer_text: "From Sacred Soil to Royal Table. We deliver India's naturally ripened legacy, hand-harvested by farmers who honor the land.",
  footer_copyright: "© 2026 The Rythu. All rights reserved. Crafted with reverence for Indian soil."
};

export default function Home() {
  const router = useRouter();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [mangoes, setMangoes] = useState(INITIAL_MANGOES);
  const [content, setContent] = useState(INITIAL_CONTENT);
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [mangoRes, contentRes] = await Promise.all([
          fetch('/api/mangoes'),
          fetch('/api/content')
        ]);

        if (mangoRes.ok) {
          const mData = await mangoRes.json();
          if (mData && mData.length > 0) setMangoes(mData);
        }

        if (contentRes.ok) {
          const cData = await contentRes.json();
          setContent(prev => ({ ...prev, ...cData }));
        }
      } catch (err) {
        console.error('Data fetch failed:', err);
      }
    };
    fetchData();

    // Scroll handler for Navbar
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // Re-observe .reveal elements whenever mangoes or content changes
  useEffect(() => {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          revealObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.15,
      rootMargin: '0px 0px -50px 0px'
    });

    // Small delay to let React finish rendering the new elements
    const timer = setTimeout(() => {
      const revealElements = document.querySelectorAll('.reveal:not(.active)');
      revealElements.forEach(el => revealObserver.observe(el));
    }, 100);

    return () => {
      clearTimeout(timer);
      revealObserver.disconnect();
    };
  }, [mangoes, content]);

  const handleSmoothScroll = (e, id) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const Gallery = ({ media, alt, borderRadius = '0' }) => {
    const [idx, setIdx] = useState(0);

    useEffect(() => {
      if (media.length <= 1) return;
      const timer = setInterval(() => setIdx(p => (p + 1) % media.length), 5000);
      return () => clearInterval(timer);
    }, [media.length]);

    return (
      <div className="gallery-container" style={{ borderRadius }}>
        <div className="gallery-track" style={{ transform: `translateX(-${idx * 100}%)` }}>
          {media.map((m, i) => (
            <div key={i} className="gallery-slide">
              {m.type === 'video' ? (
                <video src={m.url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} autoPlay muted loop playsInline />
              ) : (
                <img src={m.url} alt={`${alt} - ${i + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              )}
            </div>
          ))}
        </div>
        {media.length > 1 && (
          <div className="gallery-dots">
            {media.map((_, i) => (
              <button key={i} className={`gallery-dot ${i === idx ? 'active' : ''}`} onClick={() => setIdx(i)} />
            ))}
          </div>
        )}
      </div>
    );
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'contact',
          data: contactForm
        })
      });
      if (res.ok) {
        setSubmitStatus('success');
        setContactForm({ name: '', email: '', message: '' });
        setTimeout(() => setSubmitStatus(null), 5000);
      } else {
        setSubmitStatus('error');
      }
    } catch (err) {
      setSubmitStatus('error');
    }
    setIsSubmitting(false);
  };

  return (
    <>
      <style jsx>{`
        .gallery-container { position: relative; width: 100%; height: 100%; overflow: hidden; }
        .gallery-track { display: flex; width: 100%; height: 100%; transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1); }
        .gallery-slide { flex: 0 0 100%; width: 100%; height: 100%; }
        .gallery-dots { position: absolute; bottom: 20px; left: 50%; transform: translateX(-50%); display: flex; gap: 8px; z-index: 5; }
        .gallery-dot { width: 8px; height: 8px; border-radius: 50%; background: rgba(255,255,255,0.4); border: none; cursor: pointer; transition: 0.3s; }
        .gallery-dot.active { background: #fff; width: 24px; border-radius: 4px; }
      `}</style>

      {/* Navbar */}
      <nav className={`navbar ${isScrolled ? 'scrolled' : ''}`} id="navbar">
        <Link href="/" className="nav-logo" onClick={(e) => handleSmoothScroll(e, 'hero')}>The Rythu.</Link>
        <ul className={`nav-links ${isMenuOpen ? 'open' : ''}`} id="navLinks">
          <li><a href="#vision" onClick={(e) => handleSmoothScroll(e, 'vision')}>Our Vision</a></li>
          <li><a href="#varieties" onClick={(e) => handleSmoothScroll(e, 'varieties')}>Mangoes</a></li>
          <li><a href="#journey" onClick={(e) => handleSmoothScroll(e, 'journey')}>Journey</a></li>
          <li><a href="#bulk" onClick={(e) => handleSmoothScroll(e, 'bulk')}>Bulk Orders</a></li>
          <li><Link href="/shop" className="nav-cta">Reserve Harvest</Link></li>
        </ul>
        <button
          className={`menu-toggle ${isMenuOpen ? 'active' : ''}`}
          id="menuToggle"
          aria-label="Toggle menu"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </nav>

      {/* Hero */}
      <section className="hero" id="hero">
        {(() => {
          const media = JSON.parse(content.hero_media || '[]');
          if (media.length > 0) return (
            <div className="hero-background">
              <Gallery media={media} alt="The Rythu" />
              <div className="hero-overlay"></div>
            </div>
          );
          return null;
        })()}
        <div className="hero-content">
          <p className="hero-eyebrow reveal" style={{ transitionDelay: '0.1s' }}>{content.hero_eyebrow}</p>
          <h1
            className="hero-title reveal"
            style={{ transitionDelay: '0.2s' }}
            dangerouslySetInnerHTML={{ __html: content.hero_title }}
          ></h1>
          <p
            className="hero-subtitle reveal"
            style={{ transitionDelay: '0.3s' }}
            dangerouslySetInnerHTML={{ __html: content.hero_subtitle }}
          ></p>
          <div className="hero-cta-group reveal" style={{ transitionDelay: '0.4s' }}>
            <Link href="/shop" className="btn-primary">{content.hero_cta1}</Link>
            <a href="#vision" className="btn-secondary" onClick={(e) => handleSmoothScroll(e, 'vision')}>{content.hero_cta2}</a>
          </div>
        </div>
      </section>

      {/* Trust Bar */}
      <div className="trust-bar reveal">
        <div className="trust-item">
          <svg className="trust-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
          <span className="trust-text">{content.trust1 || 'Carbide Free'}</span>
        </div>
        <div className="trust-item">
          <svg className="trust-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
            <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
            <line x1="12" y1="22.08" x2="12" y2="12" />
          </svg>
          <span className="trust-text">{content.trust2 || 'Direct from Farmers'}</span>
        </div>
        <div className="trust-item">
          <svg className="trust-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <path d="M8 14s1.5 2 4 2 4-2 4-2" />
            <line x1="9" y1="9" x2="9.01" y2="9" />
            <line x1="15" y1="9" x2="15.01" y2="9" />
          </svg>
          <span className="trust-text">{content.trust3 || 'Naturally Ripened'}</span>
        </div>
        <div className="trust-item">
          <svg className="trust-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="1" y="3" width="15" height="13" />
            <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
            <circle cx="5.5" cy="18.5" r="2.5" />
            <circle cx="18.5" cy="18.5" r="2.5" />
          </svg>
          <span className="trust-text">{content.trust4 || 'Pan India Delivery'}</span>
        </div>
      </div>

      {/* Vision Section */}
      <section className="section vision" id="vision">
        <div className="vision-grid">
          <div className="vision-text">
            <p className="section-eyebrow reveal">{content.vision_eyebrow}</p>
            <h2 className="section-title reveal" dangerouslySetInnerHTML={{ __html: content.vision_title }}></h2>
            <div className="section-divider reveal"></div>
            <p className="section-text reveal" dangerouslySetInnerHTML={{ __html: content.vision_text }}></p>
            <p className="vision-quote reveal" dangerouslySetInnerHTML={{ __html: content.vision_quote }}></p>
          </div>
          <div className="vision-image reveal">
            <div className="vision-image-inner">
               {(() => {
                 const media = JSON.parse(content.vision_media || '[]');
                 if (media.length === 0) return (
                   <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" style={{width: '120px', height: '120px', color: 'var(--mango)'}}>
                     <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" />
                     <path d="M8 12c1.5-1.5 4.5-1.5 6 0" />
                     <path d="M10 8c1-1 3-1 4 0" />
                   </svg>
                 );
                 return <Gallery media={media} alt="The Rythu Vision" />;
               })()}
            </div>
          </div>
        </div>

        <div className="vision-blocks">
          <div className="vision-block reveal">
            <svg className="vision-block-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
              <line x1="7" y1="7" x2="7.01" y2="7" />
            </svg>
            <h3>Protect</h3>
            <p>Traditional farming methods passed through generations of Indian cultivators.</p>
          </div>
          <div className="vision-block reveal">
            <svg className="vision-block-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
            <h3>Preserve</h3>
            <p>Authentic Indian mango varieties that define the essence of seasonal abundance.</p>
          </div>
          <div className="vision-block reveal">
            <svg className="vision-block-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
              <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
            </svg>
            <h3>Provide</h3>
            <p>Premium grade fruit at honest value, honoring both farmer and table.</p>
          </div>
        </div>
      </section>

      {/* Featured Varieties */}
      <section className="section varieties" id="varieties">
        <div className="varieties-header">
          <p className="section-eyebrow reveal">{content.varieties_eyebrow || 'The Collection'}</p>
          <h2 className="section-title reveal" dangerouslySetInnerHTML={{ __html: content.varieties_title || "India's Most Treasured<br /><em>Harvest.</em>" }}></h2>
          <div className="section-divider reveal"></div>
          <p className="section-text reveal" dangerouslySetInnerHTML={{ __html: content.varieties_text || 'Each variety, hand-selected from its sacred terroir. Naturally ripened. Impeccably delivered.' }}></p>
        </div>

        <div className="varieties-grid">
          {mangoes.map(mango => (
            <div key={mango.id} className="variety-card reveal" onClick={() => router.push('/shop')}>
              <div className="variety-image">
                {mango.image_url ? (
                  <img src={mango.image_url} alt={mango.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" style={{color: 'var(--mango-deep)'}}>
                     <circle cx="12" cy="12" r="10" />
                     <path d="M12 2v6" />
                     <path d="M12 2a4 4 0 0 0-4 4" />
                  </svg>
                )}
                <span className="variety-badge" style={{ background: mango.is_sold_out ? 'var(--border)' : 'var(--mango-light)', color: mango.is_sold_out ? 'var(--text-secondary)' : 'var(--mango-deep)' }}>
                  {mango.is_sold_out ? 'Sold Out' : 'Available'}
                </span>
              </div>
              <div className="variety-info">
                <p className="variety-origin">{mango.origin}</p>
                <h3 className="variety-name">{mango.name}</h3>
                <p className="variety-desc">{mango.desc}</p>
                <div className="variety-prices">
                  {mango.price_display ? (
                    <div className="price-tag">{mango.price_display}</div>
                  ) : (
                    <>
                      <div className="price-tag">1 {mango.unit_name || 'Box'} ({mango.box_size_kg || 3} KG)<span>₹{mango.pricePerKg * (mango.box_size_kg || 3)}</span></div>
                      <div className="price-tag">2 {mango.unit_name || 'Boxes'} ({(mango.box_size_kg || 3) * 2} KG)<span>₹{mango.pricePerKg * (mango.box_size_kg || 3) * 2}</span></div>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Why Naturally Ripened */}
      <section className="section why-section" id="why">
        <div className="why-grid">
          <div>
            <p className="section-eyebrow reveal">{content.why_eyebrow}</p>
            <h2 className="section-title reveal" dangerouslySetInnerHTML={{ __html: content.why_title }}></h2>
            <div className="section-divider reveal"></div>
            <p className="section-text reveal" dangerouslySetInnerHTML={{ __html: content.why_text }}></p>
            <div className="why-features">
              <div className="why-feature reveal">
                <div className="why-feature-number">01</div>
                <h4>{content.why_f1_title || 'Tree-Ripened Longer'}</h4>
                <p>{content.why_f1_text || 'Mangoes stay on the tree until they reach full maturity, absorbing sunlight and nutrients naturally.'}</p>
              </div>
              <div className="why-feature reveal">
                <div className="why-feature-number">02</div>
                <h4>{content.why_f2_title || 'Hand-Sorted Grade'}</h4>
                <p>{content.why_f2_text || 'Each fruit is individually inspected by hand, meeting export-grade standards for quality and appearance.'}</p>
              </div>
              <div className="why-feature reveal">
                <div className="why-feature-number">03</div>
                <h4>{content.why_f3_title || 'Zero Chemicals'}</h4>
                <p>{content.why_f3_text || 'No carbide, no ethylene gas. Our mangoes ripen through traditional hay chambers and natural warmth.'}</p>
              </div>
              <div className="why-feature reveal">
                <div className="why-feature-number">04</div>
                <h4>{content.why_f4_title || 'Farm-Direct Value'}</h4>
                <p>{content.why_f4_text || 'By eliminating middlemen, farmers earn fairly and you receive superior quality at honest pricing.'}</p>
              </div>
            </div>
          </div>
          <div className="why-visual reveal">
             {(() => {
               const media = JSON.parse(content.why_media || '[]');
               if (media.length === 0) return (
                 <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" style={{width: '120px', height: '120px', color: 'var(--mango)'}}>
                   <circle cx="12" cy="12" r="10" />
                   <line x1="12" y1="8" x2="12" y2="16" />
                   <line x1="8" y1="12" x2="16" y2="12" />
                 </svg>
               );
               return <Gallery media={media} alt="Naturally Ripened" borderRadius="var(--radius-lg)" />;
             })()}
          </div>
        </div>
      </section>

      {/* Journey Section */}
      <section className="section journey" id="journey">
        <div className="journey-header">
          <p className="section-eyebrow reveal">{content.journey_eyebrow || 'From Orchard to Home'}</p>
          <h2 className="section-title reveal" dangerouslySetInnerHTML={{ __html: content.journey_title || 'The Journey of<br /><em>One Mango.</em>' }}></h2>
          <div className="section-divider reveal"></div>
          <p className="section-text reveal">{content.journey_subtitle || 'Five sacred stages. Every step honored. Every moment deliberate.'}</p>
        </div>

        <div className="journey-steps">
          <div className="journey-step reveal">
            <div className="journey-step-number">01</div>
            <div>
              <h3>{content.journey_s1_title || 'Bloom'}</h3>
              <p>{content.journey_s1_text || 'Blossoms nurtured under seasonal care, guided by centuries of agricultural wisdom passed through farmer families.'}</p>
            </div>
          </div>
          <div className="journey-step reveal">
            <div className="journey-step-number">02</div>
            <div>
              <h3>{content.journey_s2_title || 'Growth'}</h3>
              <p>{content.journey_s2_text || 'Sun-ripened on trees, absorbing the mineral wealth of Indian soil and the warmth of seasonal sunlight.'}</p>
            </div>
          </div>
          <div className="journey-step reveal">
            <div className="journey-step-number">03</div>
            <div>
              <h3>{content.journey_s3_title || 'Harvest'}</h3>
              <p>{content.journey_s3_text || 'Handpicked by experienced farmers at peak maturity, each mango handled with care and reverence.'}</p>
            </div>
          </div>
          <div className="journey-step reveal">
            <div className="journey-step-number">04</div>
            <div>
              <h3>{content.journey_s4_title || 'Rest'}</h3>
              <p>{content.journey_s4_text || 'Natural hay-ripening chambers allow mangoes to develop their full flavor profile without artificial intervention.'}</p>
            </div>
          </div>
          <div className="journey-step reveal">
            <div className="journey-step-number">05</div>
            <div>
              <h3>{content.journey_s5_title || 'Deliver'}</h3>
              <p>{content.journey_s5_text || 'Luxury protective packaging ensures every mango arrives at your doorstep as nature intended — perfect, fragrant, and ready.'}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Bulk Section */}
      <section className="section bulk" id="bulk">
        <div className="bulk-content">
          <p className="section-eyebrow reveal">{content.bulk_eyebrow}</p>
          <h2 className="section-title reveal" dangerouslySetInnerHTML={{ __html: content.bulk_title }}></h2>
          <div className="section-divider reveal"></div>
          <p className="section-text reveal" dangerouslySetInnerHTML={{ __html: content.bulk_text }}></p>
          <a href="#contact" className="btn-primary reveal" style={{ marginTop: '32px' }} onClick={(e) => handleSmoothScroll(e, 'contact')}>Contact Concierge</a>

          <div className="bulk-options">
            <div className="bulk-option reveal">
              <h4>{content.bulk_opt1_title || 'Corporate Gifting'}</h4>
              <p>{content.bulk_opt1_text || 'Custom branded packaging'}</p>
            </div>
            <div className="bulk-option reveal">
              <h4>{content.bulk_opt2_title || 'Weddings'}</h4>
              <p>{content.bulk_opt2_text || 'Seasonal celebration boxes'}</p>
            </div>
            <div className="bulk-option reveal">
              <h4>{content.bulk_opt3_title || 'Festivals'}</h4>
              <p>{content.bulk_opt3_text || 'Curated festival collections'}</p>
            </div>
            <div className="bulk-option reveal">
              <h4>{content.bulk_opt4_title || 'Export'}</h4>
              <p>{content.bulk_opt4_text || 'International shipping'}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="section contact" id="contact" style={{ background: 'var(--bg-secondary)' }}>
        <div className="section-content" style={{ maxWidth: '800px', margin: '0 auto' }}>
          <p className="section-eyebrow reveal" style={{ textAlign: 'center' }}>Concierge Desk</p>
          <h2 className="section-title reveal" style={{ textAlign: 'center' }}>Inquire for Custom<br /><em>Allocations.</em></h2>
          <div className="section-divider reveal" style={{ margin: '24px auto' }}></div>
          
          <form className="contact-form reveal" onSubmit={handleContactSubmit}>
            <div className="contact-grid">
              <div className="input-group">
                <label>Full Name</label>
                <input 
                  required 
                  type="text" 
                  placeholder="Your name" 
                  value={contactForm.name}
                  onChange={e => setContactForm({...contactForm, name: e.target.value})}
                />
              </div>
              <div className="input-group">
                <label>Email Address</label>
                <input 
                  required 
                  type="email" 
                  placeholder="For our response" 
                  value={contactForm.email}
                  onChange={e => setContactForm({...contactForm, email: e.target.value})}
                />
              </div>
            </div>
            <div className="input-group">
              <label>Your Message</label>
              <textarea 
                required 
                rows="5" 
                placeholder="Bulk order inquiries, wedding requests, or special messages..." 
                value={contactForm.message}
                onChange={e => setContactForm({...contactForm, message: e.target.value})}
              ></textarea>
            </div>
            
            <div style={{ textAlign: 'center' }}>
              <button 
                type="submit" 
                disabled={isSubmitting}
                className="btn-primary" 
                style={{ width: '240px', opacity: isSubmitting ? 0.7 : 1 }}
              >
                {isSubmitting ? 'Sending...' : 'Send Message'}
              </button>
              
              {submitStatus === 'success' && (
                <p style={{ marginTop: '16px', color: '#25D366', fontWeight: 500 }}>Message sent! We'll be in touch shortly.</p>
              )}
              {submitStatus === 'error' && (
                <p style={{ marginTop: '16px', color: 'var(--accent-red)', fontWeight: 500 }}>Failed to send message. Please try again.</p>
              )}
            </div>
          </form>
        </div>
      </section>
      <section className="section testimonials" id="testimonials">
        <div className="testimonials-header">
          <p className="section-eyebrow reveal">{content.testimonials_eyebrow || 'Words from Our Table'}</p>
          <h2 className="section-title reveal" dangerouslySetInnerHTML={{ __html: content.testimonials_title || 'Trusted by Those<br />Who <em>Discern.</em>' }}></h2>
          <div className="section-divider reveal"></div>
        </div>
        <div className="testimonials-grid">
          <div className="testimonial-card reveal">
            <p className="testimonial-text">{content.testi1_text || '"The moment you open the box, the fragrance fills the room."'}</p>
            <p className="testimonial-author">{content.testi1_name || 'Ananya Mehta'}</p>
            <p className="testimonial-location">{content.testi1_location || 'Mumbai'}</p>
          </div>
          <div className="testimonial-card reveal">
            <p className="testimonial-text">{content.testi2_text || '"We ordered for our corporate Diwali gifting. Impeccable in every way."'}</p>
            <p className="testimonial-author">{content.testi2_name || 'Rajesh Kumar'}</p>
            <p className="testimonial-location">{content.testi2_location || 'Bangalore'}</p>
          </div>
          <div className="testimonial-card reveal">
            <p className="testimonial-text">{content.testi3_text || '"These Alphonso mangoes taste exactly like my grandmother\'s orchard."'}</p>
            <p className="testimonial-author">{content.testi3_name || 'Priya Deshpande'}</p>
            <p className="testimonial-location">{content.testi3_location || 'Pune'}</p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="cta-content">
          <p className="section-eyebrow reveal">{content.cta_eyebrow}</p>
          <h2 className="section-title reveal" dangerouslySetInnerHTML={{ __html: content.cta_title }}></h2>
          <div className="section-divider reveal"></div>
          <p className="section-text reveal" dangerouslySetInnerHTML={{ __html: content.cta_text }}></p>
          <Link href="/shop" className="btn-primary reveal" style={{ marginTop: '32px' }}>{content.cta_btn || 'Reserve Harvest'}</Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-top">
          <div className="footer-brand">
            <h3>The Rythu.</h3>
            <p dangerouslySetInnerHTML={{ __html: content.footer_text }}></p>
          </div>
          <div className="footer-col">
            <h4>Explore</h4>
            <ul>
              <li><a href="#vision" onClick={(e) => handleSmoothScroll(e, 'vision')}>Our Vision</a></li>
              <li><a href="#varieties" onClick={(e) => handleSmoothScroll(e, 'varieties')}>Mangoes</a></li>
              <li><a href="#journey" onClick={(e) => handleSmoothScroll(e, 'journey')}>Journey</a></li>
              <li><a href="#why" onClick={(e) => handleSmoothScroll(e, 'why')}>Our Promise</a></li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>Services</h4>
            <ul>
              <li><a href="#bulk" onClick={(e) => handleSmoothScroll(e, 'bulk')}>Corporate Gifting</a></li>
              <li><a href="#bulk" onClick={(e) => handleSmoothScroll(e, 'bulk')}>Wedding Orders</a></li>
              <li><a href="#bulk" onClick={(e) => handleSmoothScroll(e, 'bulk')}>Festival Boxes</a></li>
              <li><a href="#bulk" onClick={(e) => handleSmoothScroll(e, 'bulk')}>Export</a></li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>Connect</h4>
            <ul>
              <li><a href="mailto:kandukuriyaswanthveer@gmail.com">kandukuriyaswanthveer@gmail.com</a></li>
              <li><a href="https://wa.me/918121666666" target="_blank" rel="noopener noreferrer">Concierge Line</a></li>
              <li><a href="https://chat.whatsapp.com/JBuI8pfhOJTCg5p2QO0RCD" target="_blank" rel="noopener noreferrer">WhatsApp Community</a></li>
              <li><a href={content.footer_instagram || '#'}>Instagram</a></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <p dangerouslySetInnerHTML={{ __html: content.footer_copyright }}></p>
        </div>
      </footer>
    </>
  );
}
