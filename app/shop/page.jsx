'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from './shop.module.css';
import { supabase } from '../../lib/supabase';

const INITIAL_MANGOES = [];

export default function ShopPage() {
  const [activeTab, setActiveTab] = useState('shop'); // shop, checkout, tracking
  const [mangoes, setMangoes] = useState(INITIAL_MANGOES);
  const [cart, setCart] = useState([]);
  const [quantities, setQuantities] = useState({});
  const [orderId, setOrderId] = useState('');
  const [trackIdInput, setTrackIdInput] = useState('');
  const [trackedOrder, setTrackedOrder] = useState(null);
  const [selectedMango, setSelectedMango] = useState(null);
  const [activeMedia, setActiveMedia] = useState(null);

  useEffect(() => {
    const fetchMangoes = async () => {
      try {
        const res = await fetch('/api/mangoes');
        if (res.ok) {
          const data = await res.json();
          if (data && data.length > 0) setMangoes(data);
        }
      } catch (err) {
        console.error('Failed to fetch mangoes:', err);
      }
    };
    fetchMangoes();
    if (selectedMango && selectedMango.media?.length > 0) {
      setActiveMedia(selectedMango.media[0]);
    } else {
      setActiveMedia(null);
    }
  }, [selectedMango]);

  // Booking Form State
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', address: '', delivery_date: '' });

  const handleQuantityChange = (id, value) => {
    setQuantities(prev => ({ ...prev, [id]: parseInt(value) }));
  };

  const addToCart = (mango) => {
    const kg = quantities[mango.id] || 1;
    const price = mango.pricePerKg * kg * (mango.box_size_kg || 3);
    
    setCart(prev => {
      const existing = prev.find(item => item.id === mango.id && item.kg === kg);
      if (existing) {
        return prev.map(item => item.id === mango.id && item.kg === kg ? { ...item, qty: item.qty + 1 } : item);
      }
      return [...prev, { ...mango, kg, price, qty: 1, cartId: `${mango.id}-${kg}` }];
    });
  };

  const removeFromCart = (cartId) => {
    setCart(prev => prev.filter(item => item.cartId !== cartId));
  };

  const cartTotal = cart.reduce((total, item) => total + (item.price * item.qty), 0);

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return alert('Your cart is empty');
    
    const generatedOrderId = 'RYTHU-' + Math.floor(100000 + Math.random() * 900000);
    
    // Insert into Supabase
    const { error } = await supabase.from('orders').insert([
      {
        id: generatedOrderId,
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        total_amount: cartTotal,
        status: 1,
        items: cart,
        delivery_date: formData.delivery_date
      }
    ]);

    if (error) {
      console.error('Error saving order:', error);
      alert('Failed to place order: ' + error.message + '. Ensure you have run the latest SQL update in Supabase.');
      return;
    }

    // Send Notification
    try {
      await fetch('/api/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'order',
          data: {
            id: generatedOrderId,
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            address: formData.address,
            total_amount: cartTotal,
            items: cart,
            delivery_date: formData.delivery_date
          }
        })
      });
    } catch (err) {
      console.error('Failed to send notification:', err);
    }

    setOrderId(generatedOrderId);
    setCart([]);
    // Keep form data for WhatsApp redirect if needed, but clear it for the UI
    const orderDetails = { ...formData, id: generatedOrderId, total: cartTotal };
    setFormData({ name: '', email: '', phone: '', address: '', delivery_date: '' });
    setActiveTab('tracking');
    
    // Automatically track the new order
    setTrackIdInput(generatedOrderId);
    setTrackedOrder({ id: generatedOrderId, status: 1, ...orderDetails });
  };

  const sendWhatsAppConfirmation = () => {
    if (!trackedOrder) return;
    const message = `Hello! I've just placed an order on The Rythu.\n\nOrder ID: ${trackedOrder.id}\nName: ${trackedOrder.name}\nTotal: ₹${trackedOrder.total}\n\nPlease confirm my harvest allocation.`;
    window.open(`https://wa.me/918121666666?text=${encodeURIComponent(message)}`, '_blank'); // Using a placeholder number, they can join community too
  };

  const handleTrackOrder = async () => {
    if (!trackIdInput) return;
    
    // Query Supabase
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('id', trackIdInput)
      .single();

    if (error || !data) {
      alert('Order not found. Please check your Order ID.');
      setTrackedOrder(null);
    } else {
      setTrackedOrder({ id: data.id, status: data.status });
    }
  };

  return (
    <>
      <nav className="navbar scrolled">
        <Link href="/" className="nav-logo">The Rythu.</Link>
        <ul className="nav-links">
          <li><Link href="/">Return Home</Link></li>
        </ul>
      </nav>

      <div className={styles.shopContainer}>
        <div className={styles.shopHeader}>
          <div>
            <p className="section-eyebrow">The Marketplace</p>
            <h1>Reserve Your<br /><em>Harvest.</em></h1>
          </div>
          <div className={styles.tabs}>
            <button className={`${styles.tab} ${activeTab === 'shop' ? styles.active : ''}`} onClick={() => setActiveTab('shop')}>Reserve</button>
            <button className={`${styles.tab} ${activeTab === 'checkout' ? styles.active : ''}`} onClick={() => setActiveTab('checkout')}>Booking</button>
            <button className={`${styles.tab} ${activeTab === 'tracking' ? styles.active : ''}`} onClick={() => setActiveTab('tracking')}>Track Order</button>
          </div>
        </div>

        {activeTab === 'shop' && (
          <div className={styles.shopGrid}>
            <div className={styles.mangoList}>
              {mangoes.map(mango => (
                <div key={mango.id} className={styles.mangoItem}>
                  <div className={styles.mangoImage} onClick={() => setSelectedMango(mango)} style={{ cursor: 'pointer' }}>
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
                    <h3 onClick={() => setSelectedMango(mango)} style={{ cursor: 'pointer' }}>{mango.name}</h3>
                    <p>{mango.desc}</p>
                    <button onClick={() => setSelectedMango(mango)} style={{ background: 'none', border: 'none', padding: 0, color: 'var(--mango-deep)', textDecoration: 'underline', cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.85rem', fontWeight: 500, marginBottom: '24px' }}>View Details & Origins</button>
                    
                    <div className={styles.priceDisplay} style={{ marginBottom: '20px' }}>
                      <div className={styles.priceAmount}>
                        {mango.price_display ? (
                          mango.price_display
                        ) : (
                          <>
                            <span style={{ fontSize: '1rem', opacity: 0.6 }}>₹</span>{mango.pricePerKg * (quantities[mango.id] || 1) * (mango.box_size_kg || 3)}
                          </>
                        )}
                      </div>
                      <div className={styles.priceUnit}>
                        {mango.price_display ? 'Price Range' : `${quantities[mango.id] || 1} ${mango.unit_name || 'Box'} (${ (quantities[mango.id] || 1) * (mango.box_size_kg || 3) } KG) Allocation`}
                      </div>
                    </div>

                    <div className={styles.mangoActions}>
                      <select 
                        className={styles.quantitySelect} 
                        value={quantities[mango.id] || 1}
                        onChange={(e) => handleQuantityChange(mango.id, e.target.value)}
                        disabled={mango.is_sold_out}
                      >
                        <option value="1">1 {mango.unit_name || 'Box'} ({mango.box_size_kg || 3} KG) - ₹{mango.pricePerKg * (mango.box_size_kg || 3)}</option>
                        <option value="2">2 {mango.unit_name || 'Boxes'} ({ (mango.box_size_kg || 3) * 2 } KG) - ₹{mango.pricePerKg * (mango.box_size_kg || 3) * 2}</option>
                        <option value="3">3 {mango.unit_name || 'Boxes'} ({ (mango.box_size_kg || 3) * 3 } KG) - ₹{mango.pricePerKg * (mango.box_size_kg || 3) * 3}</option>
                      </select>
                      <button className={styles.addBtn} onClick={() => addToCart(mango)} disabled={mango.is_sold_out} style={{ opacity: mango.is_sold_out ? 0.5 : 1, cursor: mango.is_sold_out ? 'not-allowed' : 'pointer', background: mango.is_sold_out ? 'var(--bg-tertiary)' : '' }}>
                        {mango.is_sold_out ? 'Sold Out' : 'Add to Order'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className={styles.cartSidebar}>
              <h2>Your Allocation</h2>
              {cart.length === 0 ? (
                <div className={styles.emptyState}>Your harvest basket is empty.</div>
              ) : (
                <>
                  {cart.map(item => (
                    <div key={item.cartId} className={styles.cartItem}>
                      <div>
                        <div className={styles.cartItemName}>{item.name}</div>
                        <div className={styles.cartItemVariant}>{item.qty} × {item.kg * 3} KG Box</div>
                        <button className={styles.cartItemRemove} onClick={() => removeFromCart(item.cartId)}>Remove</button>
                      </div>
                      <div style={{fontWeight: 600, color: 'var(--text-primary)'}}><span style={{fontSize:'0.85rem', opacity:0.6, marginRight: '2px'}}>₹</span>{item.price * item.qty}</div>
                    </div>
                  ))}
                  <div className={styles.cartTotal}>
                    <span>Total Offering</span>
                    <span>₹{cartTotal}</span>
                  </div>
                  <button className={styles.checkoutBtn} onClick={() => setActiveTab('checkout')}>Proceed to Details</button>
                </>
              )}
            </div>
          </div>
        )}

        {activeTab === 'checkout' && (
          <div className={styles.bookingContainer}>
            <div style={{textAlign: 'center', marginBottom: '48px'}}>
              <h2 style={{fontSize: '2rem', fontWeight: 700, marginBottom: '8px', color: 'var(--text-primary)'}}>Recipient Details</h2>
              <p style={{color: 'var(--text-secondary)', fontSize: '1rem'}}>Where shall we send your harvest?</p>
            </div>
            
            <form className={styles.bookingForm} onSubmit={handleCheckoutSubmit}>
              <div className={styles.inputGroup}>
                <label>Full Name</label>
                <input required type="text" className={styles.inputField} placeholder="Your name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className={styles.inputGroup}>
                <label>Email Address</label>
                <input required type="email" className={styles.inputField} placeholder="For tracking updates" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
              </div>
              <div className={styles.inputGroup}>
                <label>Phone Number</label>
                <input required type="tel" className={styles.inputField} placeholder="For delivery coordination" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
              </div>
              <div className={styles.inputGroup}>
                <label>Delivery Address</label>
                <textarea required rows="3" className={styles.inputField} placeholder="Complete shipping address" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})}></textarea>
              </div>
              <div className={styles.inputGroup}>
                <label>Preferred Delivery Date & Time</label>
                <input required type="datetime-local" className={styles.inputField} value={formData.delivery_date} onChange={e => setFormData({...formData, delivery_date: e.target.value})} />
                <p style={{fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px'}}>Please select when you would like to receive your mangoes.</p>
              </div>
              
              <div style={{marginTop: '32px', padding: '24px', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)'}}>
                <div style={{display:'flex', justifyContent:'space-between', fontSize:'1.25rem', fontWeight: 700, color: 'var(--text-primary)'}}>
                  <span>Total Amount</span>
                  <span>₹{cartTotal}</span>
                </div>
                <p style={{fontSize:'0.85rem', color: 'var(--text-secondary)', marginTop:'12px'}}>* Payment will be collected securely on the next step.</p>
              </div>
              
              <button type="submit" className={styles.checkoutBtn}>Confirm Booking</button>
            </form>
          </div>
        )}

        {activeTab === 'tracking' && (
          <div className={styles.trackContainer}>
            <div style={{textAlign: 'center'}}>
              <h2 style={{fontSize: '2rem', fontWeight: 700, marginBottom: '8px', color: 'var(--text-primary)'}}>Trace Your Harvest</h2>
              <p style={{color: 'var(--text-secondary)', fontSize: '1rem'}}>Follow your mangoes from our orchards to your table.</p>
            </div>

            <div className={styles.trackInputGroup}>
              <input 
                type="text" 
                className={styles.inputField} 
                placeholder="Enter your Order ID (e.g. RYTHU-123456)" 
                value={trackIdInput}
                onChange={e => setTrackIdInput(e.target.value)}
              />
              <button className={styles.addBtn} onClick={handleTrackOrder} style={{ background: 'var(--mango)', color: 'var(--text-primary)' }}>Track Status</button>
            </div>

            {trackedOrder && (
              <div className={styles.statusCard}>
                <h3>Order: {trackedOrder.id}</h3>
                
                <div className={`${styles.statusStep} ${trackedOrder.status >= 1 ? styles.completed : ''} ${trackedOrder.status === 1 ? styles.active : ''}`}>
                  <div className={styles.statusDot}></div>
                  <div className={styles.statusContent}>
                    <h4>Harvest Reserved</h4>
                    <p>Your order has been confirmed. Farmers have allocated your harvest.</p>
                  </div>
                </div>

                <div className={`${styles.statusStep} ${trackedOrder.status >= 2 ? styles.completed : ''} ${trackedOrder.status === 2 ? styles.active : ''}`}>
                  <div className={styles.statusDot}></div>
                  <div className={styles.statusContent}>
                    <h4>Natural Ripening</h4>
                    <p>Your mangoes are resting in traditional hay chambers developing their sweet aroma.</p>
                  </div>
                </div>

                <div className={`${styles.statusStep} ${trackedOrder.status >= 3 ? styles.completed : ''} ${trackedOrder.status === 3 ? styles.active : ''}`}>
                  <div className={styles.statusDot}></div>
                  <div className={styles.statusContent}>
                    <h4>Quality Assured & Packed</h4>
                    <p>Each mango has been hand-inspected and placed in protective packaging.</p>
                  </div>
                </div>

                <div className={`${styles.statusStep} ${trackedOrder.status >= 4 ? styles.completed : ''} ${trackedOrder.status === 4 ? styles.active : ''}`}>
                  <div className={styles.statusDot}></div>
                  <div className={styles.statusContent}>
                    <h4>En Route</h4>
                    <p>Your harvest is traveling to you. Expect delivery soon.</p>
                  </div>
                </div>
              </div>
            )}

            {trackedOrder && (
              <div className={styles.whatsappPrompt} style={{
                marginTop: '48px', 
                textAlign: 'center', 
                padding: '40px', 
                background: 'var(--bg-secondary)', 
                borderRadius: 'var(--radius-lg)', 
                border: '1px solid var(--border)',
                animation: 'reveal 0.8s ease-out forwards'
              }}>
                <div style={{
                  background: '#25D36620', 
                  width: '64px', 
                  height: '64px', 
                  borderRadius: '50%', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  margin: '0 auto 24px',
                  color: '#25D366'
                }}>
                  <svg viewBox="0 0 24 24" width="32" height="32" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.653a11.883 11.883 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                </div>
                <h3 style={{fontSize: '1.5rem', fontWeight: 700, marginBottom: '12px'}}>Join Our Harvest Community</h3>
                <p style={{color: 'var(--text-secondary)', maxWidth: '480px', margin: '0 auto 32px'}}>Get live updates from the orchards, ripening progress, and exclusive first-access to limited varieties.</p>
                <div style={{display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap'}}>
                  <a 
                    href="https://chat.whatsapp.com/JBuI8pfhOJTCg5p2QO0RCD" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className={styles.addBtn} 
                    style={{background: '#25D366', color: 'white', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px'}}
                  >
                    Join WhatsApp Community
                  </a>
                  <button 
                    onClick={sendWhatsAppConfirmation} 
                    className={styles.addBtn} 
                    style={{background: 'var(--text-primary)', color: 'var(--bg-primary)', display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px'}}
                  >
                    Confirm Order Details
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Mango Details Modal */}
      {selectedMango && (
        <div className={styles.modalOverlay} onClick={() => setSelectedMango(null)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <button className={styles.closeModal} onClick={() => setSelectedMango(null)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{width: '20px', height: '20px'}}>
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
            <div className={styles.modalGrid}>
              <div className={styles.modalImage} style={{ flexDirection: 'column' }}>
                <div style={{ flex: 1, width: '100%', position: 'relative', background: 'black', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '300px' }}>
                  {activeMedia?.type === 'video' ? (
                    <video key={activeMedia.url} src={activeMedia.url} style={{ width: '100%', height: '100%', objectFit: 'contain' }} controls autoPlay muted loop />
                  ) : (
                    <img src={activeMedia?.url || selectedMango.image_url} alt={selectedMango.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  )}
                </div>
                {selectedMango.media?.length > 1 && (
                  <div style={{ display: 'flex', gap: 8, padding: '12px 16px', overflowX: 'auto', background: 'rgba(0,0,0,0.03)', borderTop: '1px solid var(--border)' }}>
                    {selectedMango.media.map((m, i) => (
                      <div 
                        key={i} 
                        onClick={() => setActiveMedia(m)} 
                        style={{ 
                          width: 60, height: 60, borderRadius: 8, overflow: 'hidden', cursor: 'pointer', 
                          border: activeMedia?.url === m.url ? '2px solid var(--gold)' : '2px solid transparent', 
                          flexShrink: 0, transition: 'all 0.2s' 
                        }}
                      >
                        {m.type === 'video' ? (
                          <div style={{ position: 'relative', width: '100%', height: '100%' }}>
                            <video src={m.url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} muted />
                            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.3)', color: 'white', fontSize: 14 }}>▶</div>
                          </div>
                        ) : (
                          <img src={m.url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className={styles.modalInfo}>
                <h2>{selectedMango.name}</h2>
                <div className={styles.origin}>Grown in {selectedMango.origin}</div>
                
                <div className={styles.modalSection}>
                  <h4>Farmer Heritage</h4>
                  <p>Proudly cultivated by <strong>{selectedMango.farmer}</strong>, honoring traditional harvesting methods passed down through generations.</p>
                </div>
                
                <div className={styles.modalSection}>
                  <h4>Taste Profile</h4>
                  <p>{selectedMango.taste}</p>
                </div>

                <div className={styles.modalSection}>
                  <h4>Nutrition Facts (Per 100g)</h4>
                  <div className={styles.nutritionGrid}>
                    <div className={styles.nutritionItem}>
                      <div className={styles.value}>{selectedMango.nutrition.calories}</div>
                      <div className={styles.label}>Calories</div>
                    </div>
                    <div className={styles.nutritionItem}>
                      <div className={styles.value}>{selectedMango.nutrition.carbs}</div>
                      <div className={styles.label}>Carbs</div>
                    </div>
                    <div className={styles.nutritionItem}>
                      <div className={styles.value}>{selectedMango.nutrition.sugars}</div>
                      <div className={styles.label}>Sugars</div>
                    </div>
                    <div className={styles.nutritionItem}>
                      <div className={styles.value}>{selectedMango.nutrition.fiber}</div>
                      <div className={styles.label}>Fiber</div>
                    </div>
                  </div>
                </div>

                <div className={styles.mangoActions} style={{ marginTop: '48px' }}>
                  <select 
                    className={styles.quantitySelect} 
                    value={quantities[selectedMango.id] || 1}
                    onChange={(e) => handleQuantityChange(selectedMango.id, e.target.value)}
                    disabled={selectedMango.is_sold_out}
                  >
                    <option value="1">1 Box (3 KG) - ₹{selectedMango.pricePerKg * 3}</option>
                    <option value="2">2 Boxes (6 KG) - ₹{selectedMango.pricePerKg * 6}</option>
                    <option value="3">3 Boxes (9 KG) - ₹{selectedMango.pricePerKg * 9}</option>
                  </select>
                  <button className={styles.addBtn} onClick={() => {
                    addToCart(selectedMango);
                    setSelectedMango(null);
                  }} disabled={selectedMango.is_sold_out} style={{ opacity: selectedMango.is_sold_out ? 0.5 : 1, cursor: selectedMango.is_sold_out ? 'not-allowed' : 'pointer', background: selectedMango.is_sold_out ? 'var(--bg-tertiary)' : 'var(--mango)' }}>
                    {selectedMango.is_sold_out ? 'Sold Out' : 'Add to Order'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
