'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';

const STATUS_MAP = {
  1: 'new',
  2: 'processing',
  3: 'packed',
  4: 'shipped',
  5: 'delivered',
  6: 'cancelled'
};

const REV_STATUS_MAP = {
  new: 1,
  processing: 2,
  packed: 3,
  shipped: 4,
  delivered: 5,
  cancelled: 6
};

const MOCK_ORDERS = [
  { id: 'ORD-0048', customer: 'Ananya Mehta', email: 'ananya@email.com', phone: '+91 98765 43210', product: 'Alphonso 3kg', status: 'new', amount: 2397, city: 'Mumbai', date: '28 Apr 2026, 4:45 PM', payment: 'Online', tracking: null },
  { id: 'ORD-0047', customer: 'Rajesh Kumar', email: 'rajesh@corp.in', phone: '+91 99876 54321', product: 'Kesar 6kg', status: 'processing', amount: 4194, city: 'Bangalore', date: '28 Apr 2026, 3:30 PM', payment: 'Online', tracking: null },
  { id: 'ORD-0046', customer: 'Priya Deshpande', email: 'priya@home.in', phone: '+91 88765 43219', product: 'Langra 3kg', status: 'shipped', amount: 1797, city: 'Pune', date: '28 Apr 2026, 12:00 PM', payment: 'COD', tracking: 'BD38474838IN' },
  { id: 'ORD-0045', customer: 'Vikram Singh', email: 'vikram@biz.com', phone: '+91 77654 32198', product: 'Dasheri 9kg', status: 'delivered', amount: 5841, city: 'Delhi', date: '27 Apr 2026, 9:00 AM', payment: 'Online', tracking: 'BD38474837IN' },
  { id: 'ORD-0044', customer: 'Meera Nair', email: 'meera@gm.com', phone: '+91 66543 21987', product: 'Alphonso 6kg', status: 'packed', amount: 4794, city: 'Kochi', date: '27 Apr 2026, 8:15 AM', payment: 'Online', tracking: null },
  { id: 'ORD-0043', customer: 'Sundar Rajan', email: 'sundar@rajan.co', phone: '+91 55432 19876', product: 'Kesar 3kg', status: 'cancelled', amount: 2097, city: 'Chennai', date: '26 Apr 2026, 6:00 PM', payment: 'Online', tracking: null },
];

const STATUSES = ['all', 'new', 'processing', 'packed', 'shipped', 'delivered', 'cancelled'];
const STATUS_BADGE = { new: 'badge-blue', processing: 'badge-gold', packed: 'badge-gold', shipped: 'badge-green', delivered: 'badge-green', cancelled: 'badge-red' };
const STATUS_PIPELINE = ['new', 'processing', 'packed', 'shipped', 'delivered'];

export default function AdminOrders() {
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
    
    // Subscribe to new orders
    const channel = supabase
      .channel('schema-db-changes')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' }, payload => {
        setOrders(prev => [payload.new, ...prev]);
        // Alert on new order
        if (typeof window !== 'undefined') {
          const audio = new Audio('/notification.mp3'); // Assuming there's a notification sound
          audio.play().catch(e => console.log('Audio play failed'));
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (!error && data) {
      // Map statuses from DB integers to text
      const mapped = data.map(o => ({
        ...o,
        status: STATUS_MAP[o.status] || 'new',
        customer: o.name, // compatibility with existing UI
        amount: o.total_amount,
        date: new Date(o.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
        product: o.items?.map(i => `${i.name} (${i.kg}kg)`).join(', ') || 'N/A'
      }));
      setOrders(mapped);
    }
    setLoading(false);
  };

  const filtered = orders.filter(o => {
    const matchStatus = filter === 'all' || o.status === filter;
    const matchSearch = o.customer.toLowerCase().includes(search.toLowerCase()) || o.id.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const advanceStatus = async (orderId) => {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;

    const idx = STATUS_PIPELINE.indexOf(order.status);
    if (idx === -1 || idx === STATUS_PIPELINE.length - 1) return;
    
    const nextStatusText = STATUS_PIPELINE[idx + 1];
    const nextStatusInt = REV_STATUS_MAP[nextStatusText];

    const { error } = await supabase
      .from('orders')
      .update({ status: nextStatusInt })
      .eq('id', orderId);

    if (!error) {
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: nextStatusText } : o));
      if (selected?.id === orderId) {
        setSelected({ ...selected, status: nextStatusText });
      }
    }
  };

  const deleteOrder = async (e, orderId) => {
    e.stopPropagation();
    if (!confirm(`Are you sure you want to permanently delete order ${orderId}?`)) return;
    
    const { error } = await supabase
      .from('orders')
      .delete()
      .eq('id', orderId);

    if (!error) {
      setOrders(prev => prev.filter(o => o.id !== orderId));
      if (selected?.id === orderId) setSelected(null);
    } else {
      alert('Failed to delete order: ' + error.message);
    }
  };

  const countByStatus = (s) => orders.filter(o => o.status === s).length;

  return (
    <div>
      <div className="page-header">
        <h1>Order Management</h1>
        <p>Full lifecycle control — from new order to delivered. {orders.length} total orders.</p>
      </div>

      {/* Pipeline Summary */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(5, 1fr)', marginBottom: 24 }}>
        {STATUS_PIPELINE.map(s => (
          <div key={s} className="stat-card" style={{ cursor: 'pointer', borderColor: filter === s ? 'var(--gold)' : undefined }}
            onClick={() => setFilter(s === filter ? 'all' : s)}>
            <span className="stat-label">{s.toUpperCase()}</span>
            <span className="stat-value">{countByStatus(s)}</span>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start' }}>
        {/* Order List */}
        <div style={{ flex: 1 }}>
          <div className="filter-bar">
            <div className="search-bar">
              <span className="search-icon">🔍</span>
              <input placeholder="Search by order ID or customer…" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              {STATUSES.map(s => (
                <button key={s} className={`btn btn-sm ${filter === s ? 'btn-gold' : 'btn-outline'}`}
                  onClick={() => setFilter(s)} style={{ textTransform: 'capitalize' }}>{s}</button>
              ))}
            </div>
          </div>

          <div className="admin-card" style={{ padding: 0, overflow: 'hidden' }}>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr><th>Order</th><th>Customer</th><th>Product</th><th>Status</th><th>Amount</th><th>Requested Delivery</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan={7} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>Loading live orders…</td></tr>
                  ) : filtered.length === 0 ? (
                    <tr><td colSpan={7} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>No orders found</td></tr>
                  ) : filtered.map(o => (
                    <tr key={o.id} style={{ cursor: 'pointer' }} onClick={() => setSelected(o)}>
                      <td><strong>{o.id}</strong></td>
                      <td>{o.customer}<div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{o.phone}</div></td>
                      <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{o.product}</td>
                      <td><span className={`badge ${STATUS_BADGE[o.status]}`}>{o.status.toUpperCase()}</span></td>
                      <td><strong style={{ color: 'var(--gold)' }}>₹{o.amount.toLocaleString()}</strong></td>
                      <td style={{ fontSize: 11, color: 'var(--gold)' }}>{o.delivery_date ? new Date(o.delivery_date).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : 'ASAP'}</td>
                      <td onClick={e => e.stopPropagation()}>
                        <div style={{ display: 'flex', gap: 6 }}>
                          {STATUS_PIPELINE.includes(o.status) && STATUS_PIPELINE.indexOf(o.status) < STATUS_PIPELINE.length - 1 && (
                            <button className="btn btn-outline btn-sm" onClick={() => advanceStatus(o.id)}>
                              →
                            </button>
                          )}
                          <button className="btn btn-icon btn-outline btn-sm" style={{ color: 'var(--red)', borderColor: 'rgba(255,59,48,0.2)' }} onClick={(e) => deleteOrder(e, o.id)}>
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Order Detail Panel */}
        {selected && (
          <div className="admin-card" style={{ width: 320, flexShrink: 0, position: 'sticky', top: 80 }}>
            <div className="admin-card-title" style={{ justifyContent: 'space-between' }}>
              {selected.id}
              <button className="btn btn-icon btn-outline" style={{ fontSize: 16 }} onClick={() => setSelected(null)}>✕</button>
            </div>

            {/* Status Pipeline */}
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8, letterSpacing: 1 }}>ORDER PIPELINE</div>
              <div style={{ display: 'flex', gap: 0, borderRadius: 8, overflow: 'hidden', border: '1px solid var(--border)' }}>
                {STATUS_PIPELINE.map((s, i) => {
                  const idx = STATUS_PIPELINE.indexOf(selected.status);
                  const isPast = i <= idx;
                  return (
                    <div key={s} style={{ flex: 1, padding: '6px 4px', textAlign: 'center', fontSize: 9, fontWeight: 700, letterSpacing: 0.5,
                      background: isPast ? 'var(--gold-dim)' : 'var(--bg-surface2)',
                      color: isPast ? 'var(--gold)' : 'var(--text-muted)',
                      borderRight: i < STATUS_PIPELINE.length - 1 ? '1px solid var(--border)' : 'none',
                      textTransform: 'uppercase' }}>
                      {s}
                    </div>
                  );
                })}
              </div>
            </div>

            {[
              ['Customer', selected.customer],
              ['Email', selected.email],
              ['Phone', selected.phone],
              ['Address', selected.address],
              ['Delivery Req', selected.delivery_date ? new Date(selected.delivery_date).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : 'As soon as possible'],
              ['Product', selected.product],
              ['Amount', `₹${selected.amount.toLocaleString()}`],
              ['Order Date', selected.date],
            ].map(([l, v]) => (
              <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
                <span style={{ color: 'var(--text-muted)' }}>{l}</span>
                <span style={{ color: 'var(--text-primary)', fontWeight: 500, textAlign: 'right', maxWidth: '60%', wordBreak: 'break-all' }}>{v}</span>
              </div>
            ))}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 16 }}>
              {STATUS_PIPELINE.indexOf(selected.status) < STATUS_PIPELINE.length - 1 && (
                <button className="btn btn-gold" style={{ width: '100%', justifyContent: 'center' }} onClick={() => advanceStatus(selected.id)}>
                  → Advance to {STATUS_PIPELINE[STATUS_PIPELINE.indexOf(selected.status) + 1].toUpperCase()}
                </button>
              )}
              <button className="btn btn-outline" style={{ width: '100%', justifyContent: 'center' }}>📄 Generate Invoice</button>
              <button className="btn btn-outline" style={{ width: '100%', justifyContent: 'center' }}>💬 WhatsApp Customer</button>
              <button className="btn btn-outline" style={{ width: '100%', justifyContent: 'center', color: 'var(--red)', borderColor: 'rgba(255,59,48,0.2)', marginTop: 8 }} onClick={(e) => deleteOrder(e, selected.id)}>
                🗑️ Delete Order Permanently
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
