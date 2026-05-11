'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import './admin-globals.css';

const NAV = [
  { href: '/admin', label: 'Dashboard', icon: '⚡' },
  { href: '/admin/products', label: 'Products', icon: '🥭' },
  { href: '/admin/orders', label: 'Orders', icon: '📦' },
  { href: '/admin/customers', label: 'Customers', icon: '👤' },
  { href: '/admin/content', label: 'Site Content', icon: '✏️' },
  { href: '/admin/media', label: 'Media Library', icon: '🖼️' },
  { href: '/admin/coupons', label: 'Coupons', icon: '🎟️' },
  { href: '/admin/seo', label: 'SEO & Meta', icon: '🔍' },
  { href: '/admin/settings', label: 'Brand & Theme', icon: '🎨' },
];

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const now = new Date();
  const timeStr = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  const dateStr = now.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });

  return (
    <div className="admin-shell">
      {/* Mobile Overlay */}
      {mobileOpen && <div className="admin-overlay" onClick={() => setMobileOpen(false)} />}

      {/* Sidebar */}
      <aside className={`admin-sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-brand">
            {!collapsed && (
              <div className="sidebar-brand-text">
                <span className="sidebar-brand-name">The Rythu.</span>
                <span className="sidebar-brand-sub">Admin Console</span>
              </div>
            )}
          </div>
          <button className="sidebar-collapse-btn" onClick={() => setCollapsed(c => !c)}>
            {collapsed ? '›' : '‹'}
          </button>
        </div>

        <nav className="sidebar-nav">
          {NAV.map(({ href, label, icon }) => {
            const isActive = href === '/admin' ? pathname === '/admin' : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`sidebar-link ${isActive ? 'active' : ''}`}
                onClick={() => setMobileOpen(false)}
                title={collapsed ? label : ''}
              >
                <span className="sidebar-icon">{icon}</span>
                {!collapsed && <span className="sidebar-label">{label}</span>}
                {!collapsed && isActive && <span className="sidebar-active-dot" />}
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          {!collapsed && (
            <div className="sidebar-time">
              <span className="sidebar-clock">{timeStr}</span>
              <span className="sidebar-date">{dateStr}</span>
            </div>
          )}
          <Link href="/" target="_blank" className="sidebar-viewsite" title="View Live Site">
            <span>↗</span>
            {!collapsed && <span>Live Site</span>}
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <div className="admin-main">
        {/* Top Bar */}
        <header className="admin-topbar">
          <button className="mobile-menu-btn" onClick={() => setMobileOpen(o => !o)}>☰</button>
          <div className="topbar-breadcrumb">
            {NAV.find(n => n.href === '/admin' ? pathname === '/admin' : pathname.startsWith(n.href))?.label || 'Dashboard'}
          </div>
          <div className="topbar-actions">
            <div className="topbar-status">
              <span className="status-dot" />
              <span>Connected</span>
            </div>
            <div className="topbar-avatar">A</div>
          </div>
        </header>

        {/* Page Content */}
        <div className="admin-content">
          {children}
        </div>
      </div>
    </div>
  );
}
