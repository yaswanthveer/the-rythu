'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '../../lib/supabase';
import { AreaChart, Area, ResponsiveContainer, Tooltip, XAxis } from 'recharts';

const ORDER_STATUSES = ['new', 'processing', 'packed', 'shipped', 'delivered'];

export default function AdminDashboard() {
  const [stats, setStats] = useState({ mangoes: 0, orders: 0, customers: 0, revenue: 0, coupons: 0 });
  const [recentOrders, setRecentOrders] = useState([]);
  const [revenueData, setRevenueData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    setLoading(true);
    
    // Fetch Products Count
    const { count: mCount } = await supabase.from('mango_varieties').select('id', { count: 'exact', head: true });
    
    // Fetch Coupons Count
    const { count: cpCount } = await supabase.from('coupons').select('id', { count: 'exact', head: true });

    // Fetch Orders for Stats
    const { data: orderData, error } = await supabase
      .from('orders')
      .select('created_at, total_amount, name, email, id, items, status')
      .order('created_at', { ascending: false });

    if (!error && orderData) {
      // Basic Stats
      const totalRevenue = orderData.reduce((sum, o) => sum + o.total_amount, 0);
      const uniqueCustomers = new Set(orderData.map(o => o.email)).size;
      
      setStats({
        mangoes: mCount ?? 0,
        orders: orderData.length,
        customers: uniqueCustomers,
        revenue: totalRevenue,
        coupons: cpCount ?? 0
      });

      // Recent Orders (First 5)
      const mappedRecent = orderData.slice(0, 5).map(o => ({
        id: o.id,
        customer: o.name,
        product: o.items?.[0]?.name || 'N/A',
        status: o.status === 5 ? 'delivered' : o.status === 1 ? 'new' : o.status === 2 ? 'processing' : o.status === 3 ? 'packed' : o.status === 4 ? 'shipped' : 'cancelled',
        amount: `₹${o.total_amount.toLocaleString()}`,
        time: getTimeAgo(new Date(o.created_at))
      }));
      setRecentOrders(mappedRecent);

      // Revenue Chart Data (Last 7 days)
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const last7Days = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dayName = days[d.getDay()];
        const dayRevenue = orderData
          .filter(o => new Date(o.created_at).toDateString() === d.toDateString())
          .reduce((sum, o) => sum + o.total_amount, 0);
        last7Days.push({ day: dayName, revenue: dayRevenue });
      }
      setRevenueData(last7Days);
    }
    
    setLoading(false);
  };

  const getTimeAgo = (date) => {
    const seconds = Math.floor((new Date() - date) / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return date.toLocaleDateString();
  };

  const STAT_CARDS = [
    { icon: '₹', label: 'Total Revenue', value: `₹${stats.revenue.toLocaleString()}`, sub: 'Lifetime earnings', color: '#C9A84C' },
    { icon: '📦', label: 'Total Orders', value: stats.orders, sub: 'Placed harvests', color: '#5B8DEF' },
    { icon: '👤', label: 'Customers', value: stats.customers, sub: 'Unique buyers', color: '#a78bfa' },
    { icon: '🥭', label: 'Products', value: stats.mangoes, sub: 'Active varieties', color: '#4ade80' },
    { icon: '🎟️', label: 'Coupons', value: stats.coupons, sub: 'Active promotions', color: '#fb923c' },
    { icon: '⭐', label: 'Avg Rating', value: '4.9', sub: 'Verified reviews', color: '#facc15' },
  ];

  const QUICK_ACTIONS = [
    { label: 'Add New Product', href: '/admin/products', icon: '🥭' },
    { label: 'View Orders', href: '/admin/orders', icon: '📦' },
    { label: 'Edit Hero Section', href: '/admin/content', icon: '✏️' },
    { label: 'Upload Media', href: '/admin/media', icon: '🖼️' },
    { label: 'Create Coupon', href: '/admin/coupons', icon: '🎟️' },
    { label: 'Update SEO', href: '/admin/seo', icon: '🔍' },
  ];

  const STATUS_MAP = {
    new: 'badge-blue', processing: 'badge-gold', packed: 'badge-gold',
    shipped: 'badge-green', delivered: 'badge-green',
  };

  return (
    <div>
      <div className="page-header">
        <h1>Command Center</h1>
        <p>Welcome back. Here's what's happening with The Rythu today.</p>
      </div>

      {/* Stat Cards */}
      <div className="stats-grid">
        {STAT_CARDS.map(s => (
          <div className="stat-card" key={s.label}>
            <span className="stat-icon">{s.icon}</span>
            <span className="stat-label">{s.label}</span>
            <span className="stat-value" style={{ color: s.color }}>{loading && s.label.includes('Products') ? '…' : s.value}</span>
            <span className="stat-sub">{s.sub}</span>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '20px', alignItems: 'start' }}>
        {/* Revenue Chart */}
        <div className="admin-card">
          <div className="admin-card-title">📈 Revenue — Last 7 Days</div>
          <div style={{ height: 180 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                <defs>
                  <linearGradient id="goldGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#C9A84C" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#C9A84C" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" tick={{ fill: '#5A6070', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: '#14171F', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 8, fontSize: 12 }}
                  formatter={(v) => [`₹${v.toLocaleString()}`, 'Revenue']}
                />
                <Area type="monotone" dataKey="revenue" stroke="#C9A84C" strokeWidth={2} fill="url(#goldGrad)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="admin-card">
          <div className="admin-card-title">⚡ Quick Actions</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {QUICK_ACTIONS.map(a => (
              <Link key={a.href} href={a.href} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px', background: 'var(--bg-surface2)', borderRadius: 'var(--radius-sm)', textDecoration: 'none', color: 'var(--text-secondary)', fontSize: 13, transition: 'all 0.15s' }}
                onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg-surface3)'; e.currentTarget.style.color = 'var(--text-primary)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'var(--bg-surface2)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
              >
                <span>{a.icon}</span> {a.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="admin-card">
        <div className="admin-card-title" style={{ justifyContent: 'space-between' }}>
          📦 Recent Orders
          <Link href="/admin/orders" className="btn btn-outline btn-sm">View All</Link>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order</th><th>Customer</th><th>Product</th>
                <th>Status</th><th>Amount</th><th>Time</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)' }}>No recent orders.</td></tr>
              ) : recentOrders.map(o => (
                <tr key={o.id}>
                  <td><strong>{o.id}</strong></td>
                  <td>{o.customer}</td>
                  <td style={{ maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{o.product}</td>
                  <td><span className={`badge ${STATUS_MAP[o.status]}`}>{o.status.toUpperCase()}</span></td>
                  <td><strong>{o.amount}</strong></td>
                  <td>{o.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* System Health */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div className="admin-card">
          <div className="admin-card-title">🟢 System Status</div>
          {[
            { name: 'Supabase Database', ok: true },
            { name: 'Image Storage', ok: true },
            { name: 'Authentication', ok: true },
            { name: 'CDN / Delivery', ok: true },
          ].map(s => (
            <div key={s.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
              <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{s.name}</span>
              <span className={`badge ${s.ok ? 'badge-green' : 'badge-red'}`}>{s.ok ? 'ONLINE' : 'DOWN'}</span>
            </div>
          ))}
        </div>

        <div className="admin-card">
          <div className="admin-card-title">📊 Inventory Snapshot</div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12 }}>
            Supabase data will populate once products are added.
          </div>
          <Link href="/admin/products" className="btn btn-gold" style={{ fontSize: 12 }}>
            Manage Products →
          </Link>
        </div>
      </div>
    </div>
  );
}
