import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  MapPin, Calendar, Users, Search, Bell, LogOut, Plus, Trash2, Edit3,
  TrendingUp, DollarSign, CheckCircle, Clock, XCircle, Shield, ArrowRight,
  ChevronRight, Compass, ChevronDown, ArrowLeft, ChevronLeft, BarChart3,
  ClipboardList, UserCog, Globe, Eye, MoreVertical, Filter, X, Star,
  Activity, Briefcase, Phone, Mail, Hash, Home, Menu, Settings, FileText,
  AlertCircle, CreditCard
} from 'lucide-react';

// API Fetch Helper (shared)
const apiFetch = async (url, options = {}) => {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
    ...options.headers
  };
  const response = await fetch(url, { ...options, headers });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `API Error: ${response.status}`);
  }
  return response.json();
};

/* ========================================================
   ADMIN SIDEBAR NAVIGATION
======================================================== */
function AdminSidebar({ activePath, user, onLogout }) {
  const [collapsed, setCollapsed] = useState(false);

  const menuItems = [
    { path: '/admin', icon: BarChart3, label: 'Tổng quan', exact: true },
    { path: '/admin/statistics', icon: Activity, label: 'Thống kê' },
    { path: '/admin/bookings', icon: ClipboardList, label: 'Quản lý Booking' },
    { path: '/admin/tours', icon: Compass, label: 'Quản lý Tour' },
    { path: '/admin/guides', icon: Briefcase, label: 'Hướng dẫn viên' },
    { path: '/admin/accounts', icon: UserCog, label: 'Tài khoản' },
  ];

  const isActive = (item) => {
    if (item.exact) return activePath === item.path;
    return activePath.startsWith(item.path);
  };

  return (
    <aside className={`adm-sidebar ${collapsed ? 'adm-sidebar--collapsed' : ''}`}>
      {/* Logo */}
      <div className="adm-sidebar__logo">
        <div className="adm-sidebar__logo-icon">
          <Globe size={22} />
        </div>
        {!collapsed && <span className="adm-sidebar__logo-text">Devmaster</span>}
        <button className="adm-sidebar__toggle" onClick={() => setCollapsed(!collapsed)}>
          <Menu size={18} />
        </button>
      </div>

      {/* User profile mini */}
      {!collapsed && user && (
        <div className="adm-sidebar__profile">
          <div className="adm-sidebar__avatar">
            {user.full_name ? user.full_name.charAt(0).toUpperCase() : 'A'}
          </div>
          <div className="adm-sidebar__user-info">
            <span className="adm-sidebar__user-name">{user.full_name || 'Admin'}</span>
            <span className="adm-sidebar__user-role">
              {user.role === 'admin' ? 'Quản trị viên' : 'Nhân viên'}
            </span>
          </div>
        </div>
      )}

      {/* Navigation Items */}
      <nav className="adm-sidebar__nav">
        <span className="adm-sidebar__nav-label">{!collapsed && 'MENU CHÍNH'}</span>
        {menuItems.map(item => (
          <Link
            key={item.path}
            to={item.path}
            className={`adm-sidebar__link ${isActive(item) ? 'adm-sidebar__link--active' : ''}`}
            title={item.label}
          >
            <item.icon size={20} />
            {!collapsed && <span>{item.label}</span>}
            {!collapsed && isActive(item) && <ChevronRight size={16} className="adm-sidebar__arrow" />}
          </Link>
        ))}
      </nav>

      {/* Bottom Actions */}
      <div className="adm-sidebar__bottom">
        <Link to="/" className="adm-sidebar__link" title="Trang người dùng">
          <Home size={20} />
          {!collapsed && <span>Trang chủ</span>}
        </Link>
        <button className="adm-sidebar__link adm-sidebar__link--logout" onClick={onLogout} title="Đăng xuất">
          <LogOut size={20} />
          {!collapsed && <span>Đăng xuất</span>}
        </button>
      </div>
    </aside>
  );
}

/* ========================================================
   ADMIN HEADER
======================================================== */
function AdminHeader({ title, subtitle, user }) {
  const now = new Date();
  const dateStr = now.toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <header className="adm-header">
      <div className="adm-header__left">
        <h1 className="adm-header__title">
          {title}
          <span className="adm-header__title-decor" style={{ marginLeft: '8px' }}>★</span>
        </h1>
        {subtitle && <p className="adm-header__subtitle">{subtitle}</p>}
      </div>
      <div className="adm-header__right">
        <span className="adm-header__date">
          <Calendar size={16} />
          {dateStr}
        </span>
        <div className="adm-header__avatar-pill">
          <div className="adm-header__avatar-circle">
            {user?.full_name ? user.full_name.charAt(0).toUpperCase() : 'A'}
          </div>
          <span>Xin chào, <strong>{user?.full_name?.split(' ').pop() || 'Admin'}</strong></span>
        </div>
      </div>
    </header>
  );
}

/* ========================================================
   ADMIN LAYOUT WRAPPER
======================================================== */
function AdminLayout({ children, user, onLogout, title, subtitle }) {
  const location = useLocation();

  return (
    <div className="adm-layout-wrapper">
      <div className="adm-layout">
        {/* Floating top header pill */}
        <AdminHeader title={title} subtitle={subtitle} user={user} />
        
        {/* Body Container for floating Sidebar & Main content glass card */}
        <div className="adm-body-container">
          <AdminSidebar activePath={location.pathname} user={user} onLogout={onLogout} />
          <div className="adm-main">
            <div className="adm-content">
              {children}
            </div>
          </div>
        </div>

        {/* Floating horizontal bottom nav pill bar */}
        <div className="adm-bottom-bar">
          <div className="adm-bottom-links">
            <Link to="/admin" className={`adm-bottom-pill ${location.pathname === '/admin' ? 'adm-bottom-pill--active' : ''}`}>Tổng quan</Link>
            <Link to="/admin/statistics" className={`adm-bottom-pill ${location.pathname === '/admin/statistics' ? 'adm-bottom-pill--active' : ''}`}>Thống kê nâng cao</Link>
            <Link to="/admin/bookings" className={`adm-bottom-pill ${location.pathname === '/admin/bookings' ? 'adm-bottom-pill--active' : ''}`}>Quản lý Booking</Link>
            <Link to="/admin/tours" className={`adm-bottom-pill ${location.pathname === '/admin/tours' ? 'adm-bottom-pill--active' : ''}`}>Quản lý Tour</Link>
            <Link to="/admin/guides" className={`adm-bottom-pill ${location.pathname === '/admin/guides' ? 'adm-bottom-pill--active' : ''}`}>Hướng dẫn viên</Link>
            <Link to="/admin/accounts" className={`adm-bottom-pill ${location.pathname === '/admin/accounts' ? 'adm-bottom-pill--active' : ''}`}>Tài khoản</Link>
          </div>
          <Link to="/admin/tours" className="adm-bottom-add-btn">+</Link>
        </div>
      </div>
    </div>
  );
}

/* ========================================================
   REUSABLE: Modal
======================================================== */
function AdminModal({ show, onClose, title, children, width }) {
  if (!show) return null;
  return (
    <div className="adm-modal-overlay" onClick={onClose}>
      <div className="adm-modal" style={width ? { maxWidth: width } : {}} onClick={e => e.stopPropagation()}>
        <div className="adm-modal__header">
          <h3>{title}</h3>
          <button className="adm-modal__close" onClick={onClose}><X size={20} /></button>
        </div>
        <div className="adm-modal__body">
          {children}
        </div>
      </div>
    </div>
  );
}

/* ========================================================
   REUSABLE: KPI Stat Card (bento)
======================================================== */
function KpiCard({ icon: Icon, label, value, color, trend, suffix }) {
  return (
    <div className="adm-kpi-card">
      <div className="adm-kpi-card__icon" style={{ background: color + '18', color: color }}>
        <Icon size={24} />
      </div>
      <div className="adm-kpi-card__info">
        <span className="adm-kpi-card__label">{label}</span>
        <span className="adm-kpi-card__value">
          {value}{suffix && <small className="adm-kpi-card__suffix">{suffix}</small>}
        </span>
        {trend && (
          <span className={`adm-kpi-card__trend ${trend >= 0 ? 'up' : 'down'}`}>
            <TrendingUp size={14} /> {trend >= 0 ? '+' : ''}{trend}%
          </span>
        )}
      </div>
    </div>
  );
}

/* ========================================================
   REUSABLE: Empty State
======================================================== */
function EmptyState({ icon: Icon, message }) {
  return (
    <div className="adm-empty">
      <Icon size={48} />
      <p>{message}</p>
    </div>
  );
}

/* ========================================================
   1. ADMIN DASHBOARD (Tổng quan)
======================================================== */
export function AdminDashboard({ user }) {
  const [stats, setStats] = useState(null);
  const [userSummary, setUserSummary] = useState({ customer: 0, staffAdmin: 0, guide: 0 });
  const [guideSummary, setGuideSummary] = useState({ active: 0, inactive: 0 });
  const navigate = useNavigate();

  // Live ticking clock & weather status
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString('vi-VN'));
  const [toasts, setToasts] = useState([]);
  
  // Smart toggles states (fake but reactive)
  const [autoApprove, setAutoApprove] = useState(true);
  const [telegramNotif, setTelegramNotif] = useState(false);
  const [maintenanceMode, setMaintenanceMode] = useState(false);

  useEffect(() => {
    if (!user) { navigate('/login?redirect=admin'); return; }
    if (user.role !== 'admin' && user.role !== 'staff') { navigate('/'); return; }
    
    Promise.all([
      apiFetch('/api/dashboard/stats'),
      apiFetch('/api/auth/users'),
      apiFetch('/api/guides')
    ]).then(([s, u, g]) => {
      setStats(s);
      
      // Calculate user totals
      const cust = u.filter(usr => usr.role === 'customer').length;
      const staffAdm = u.filter(usr => usr.role === 'staff' || usr.role === 'admin').length;
      const gd = u.filter(usr => usr.role === 'guide').length;
      setUserSummary({ customer: cust, staffAdmin: staffAdm, guide: gd });

      // Calculate guide status
      const act = g.filter(guide => guide.guide_status === 'active').length;
      const inact = g.filter(guide => guide.guide_status !== 'active').length;
      setGuideSummary({ active: act, inactive: inact });
    }).catch(console.error);
  }, [user, navigate]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString('vi-VN'));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const addToast = (message) => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };

  const handleToggle = (type, name) => {
    let newVal;
    if (type === 'autoApprove') {
      setAutoApprove(prev => { newVal = !prev; return newVal; });
    } else if (type === 'telegramNotif') {
      setTelegramNotif(prev => { newVal = !prev; return newVal; });
    } else if (type === 'maintenanceMode') {
      setMaintenanceMode(prev => { newVal = !prev; return newVal; });
    }
    setTimeout(() => {
      addToast(`${newVal ? 'Kích hoạt' : 'Hủy kích hoạt'} thành công: ${name}`);
    }, 50);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    window.location.href = '/login';
  };

  if (!stats) return (
    <div className="adm-loading">
      <div className="adm-loading__spinner"></div>
      <p>Đang tải dữ liệu tổng quan hệ thống…</p>
    </div>
  );

  const pendingCount = stats.statusBreakdown?.find(b => b.status === 'pending')?.count || 0;

  return (
    <AdminLayout user={user} onLogout={handleLogout} title="Tổng quan hệ thống" subtitle="Theo dõi và điều phối hoạt động kinh doanh">
      {/* KPI Bento Grid */}
      <div className="adm-kpi-grid">
        <KpiCard icon={ClipboardList} label="Tổng đơn hàng" value={stats.stats.totalBookings} color="#52b69c" trend={12} />
        <KpiCard icon={DollarSign} label="Tổng doanh thu" value={parseFloat(stats.stats.totalRevenue).toLocaleString('vi-VN')} color="#bef264" suffix=" VND" />
        <KpiCard icon={Compass} label="Tours hoạt động" value={stats.stats.activeTours} color="#1989ae" trend={5} />
        <KpiCard icon={Users} label="Hướng dẫn viên" value={stats.stats.totalGuides} color="#75c995" />
      </div>

      {/* Quick Actions Bar */}
      <div className="adm-quick-actions">
        <Link to="/admin/tours" className="adm-quick-btn">
          <Compass size={18} /> Quản lý Tour
        </Link>
        <Link to="/admin/bookings" className="adm-quick-btn">
          <ClipboardList size={18} /> Xem Booking
        </Link>
        <Link to="/admin/guides" className="adm-quick-btn">
          <Briefcase size={18} /> Phân công HDV
        </Link>
        <Link to="/admin/accounts" className="adm-quick-btn">
          <UserCog size={18} /> Tài khoản
        </Link>
      </div>

      {/* Phông Bạt Showcase Section (Clock, Weather, Switches, Telemetry) */}
      <div className="adm-section-header">
        <h3><Activity size={20} /> Tiện ích điều hành thông minh</h3>
      </div>
      <div className="adm-stats-grid" style={{ marginBottom: '32px', gridTemplateColumns: 'repeat(3, 1fr)' }}>
        {/* Column 1: Time, Weather & Switches */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Weather & Clock Widget */}
          <div className="adm-widget-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '240px' }}>
            <div>
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#475569' }}>5 Tháng 6, 2026</span>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '8px' }}>
                <span style={{ fontSize: '1.8rem', fontWeight: 900, color: '#00314a', fontFamily: 'monospace' }}>{currentTime}</span>
                <span style={{ fontSize: '1.5rem', fontWeight: 900, color: '#00314a' }}>29°C</span>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <svg width="60" height="60" viewBox="0 0 64 64" style={{ filter: 'drop-shadow(0 4px 8px rgba(32,144,200,0.25))' }}>
                <path d="M46,30a10,10,0,0,0-19.22-3.86A7,7,0,0,0,16,33a7,7,0,0,0,7,7H45a8,8,0,0,0,1-16Z" fill="#e2e8f0" />
                <path d="M44,28a8,8,0,0,0-15.38-3.09A5.6,5.6,0,0,0,20,30.4a5.6,5.6,0,0,0,5.6,5.6H43.2A6.4,6.4,0,0,0,44,28Z" fill="#ffffff" />
                <line x1="24" y1="44" x2="20" y2="52" stroke="#1989ae" strokeWidth="3" strokeLinecap="round" />
                <line x1="32" y1="44" x2="28" y2="52" stroke="#1989ae" strokeWidth="3" strokeLinecap="round" />
                <line x1="40" y1="44" x2="36" y2="52" stroke="#1989ae" strokeWidth="3" strokeLinecap="round" />
              </svg>
            </div>
            <div style={{ fontSize: '0.82rem', color: '#475569', fontWeight: 650 }}>
              ☀️ Sầm Sơn, Thanh Hóa • Nắng nhẹ
            </div>
          </div>

          {/* Quick Ops Switches */}
          <div className="adm-widget-card" style={{ display: 'flex', flexDirection: 'column', gap: '14px', padding: '20px' }}>
            <h5 style={{ fontSize: '0.85rem', fontWeight: 800, color: '#00314a', margin: 0, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Vận hành thông minh</h5>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#475569' }}>Duyệt Booking tự động</span>
                <label className="adm-switch">
                  <input type="checkbox" checked={autoApprove} onChange={() => handleToggle('autoApprove', 'Tự động duyệt booking')} />
                  <span className="adm-switch-slider"></span>
                </label>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#475569' }}>Báo cáo Telegram</span>
                <label className="adm-switch">
                  <input type="checkbox" checked={telegramNotif} onChange={() => handleToggle('telegramNotif', 'Báo cáo Telegram Realtime')} />
                  <span className="adm-switch-slider"></span>
                </label>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#475569' }}>Chế độ Bảo trì</span>
                <label className="adm-switch">
                  <input type="checkbox" checked={maintenanceMode} onChange={() => handleToggle('maintenanceMode', 'Chế độ Bảo trì Hệ thống')} />
                  <span className="adm-switch-slider"></span>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Column 2: Temperature Dial & Intensity Gauge */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Temperature Thermostat Dial */}
          <div className="adm-widget-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '240px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h4 className="adm-sub-title" style={{ margin: 0, fontSize: '0.88rem' }}><Clock size={16} /> Nhiệt độ Server</h4>
              <span className="adm-badge adm-badge--confirmed" style={{ fontSize: '0.68rem', padding: '2px 8px' }}>ONLINE</span>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '8px 0', position: 'relative' }}>
              <svg width="100" height="100" viewBox="0 0 100 100" style={{ transform: 'rotate(-90deg)' }}>
                <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255, 255, 255, 0.3)" strokeWidth="6" />
                <circle 
                  cx="50" cy="50" r="40" fill="none" 
                  stroke="url(#tempGradient)" strokeWidth="8" 
                  strokeDasharray="251.2" strokeDashoffset="83.7" 
                  strokeLinecap="round"
                />
                <defs>
                  <linearGradient id="tempGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#52b69c" />
                    <stop offset="50%" stopColor="#bef264" />
                    <stop offset="100%" stopColor="#1989ae" />
                  </linearGradient>
                </defs>
              </svg>
              <div style={{ position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <span style={{ fontSize: '1.6rem', fontWeight: 900, color: '#00314a', lineHeight: 1 }}>24°C</span>
                <span style={{ fontSize: '0.62rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase', marginTop: '2px' }}>Lọc khí mát</span>
              </div>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: 700, color: '#64748b' }}>
              <span>Min: 16°C</span>
              <span>Max: 30°C</span>
            </div>
          </div>

          {/* Intensity / Workload Gauge */}
          <div className="adm-widget-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '240px' }}>
            <h4 className="adm-sub-title" style={{ margin: 0, fontSize: '0.88rem' }}><Activity size={16} /> Công suất Vận hành</h4>
            
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '8px 0', position: 'relative' }}>
              <svg width="100" height="100" viewBox="0 0 100 100" style={{ transform: 'rotate(-90deg)' }}>
                <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255, 255, 255, 0.3)" strokeWidth="6" />
                <circle 
                  cx="50" cy="50" r="40" fill="none" 
                  stroke="#52b69c" strokeWidth="8" 
                  strokeDasharray="251.2" strokeDashoffset="50.2" 
                  strokeLinecap="round"
                  style={{ filter: 'drop-shadow(0 0 4px rgba(78,200,168,0.5))' }}
                />
              </svg>
              <div style={{ position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <span style={{ fontSize: '1.6rem', fontWeight: 900, color: '#00314a', lineHeight: 1 }}>80%</span>
                <span style={{ fontSize: '0.62rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase', marginTop: '2px' }}>Đang tải</span>
              </div>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'center', gap: '8px' }}>
              <span className="adm-badge adm-badge--confirmed" style={{ fontSize: '0.68rem', padding: '3px 8px' }}>Chế độ Ngày</span>
              <span className="adm-badge adm-badge--pending" style={{ fontSize: '0.68rem', padding: '3px 8px', background: 'rgba(255,255,255,0.4)', color: '#475569' }}>Auto</span>
            </div>
          </div>
        </div>

        {/* Column 3: Server telemetry & Info */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Server System Health bento */}
          <div className="adm-widget-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%' }}>
            <h4 className="adm-sub-title" style={{ marginBottom: '12px' }}><Shield size={16} /> Chỉ số Sức khỏe Hệ thống</h4>
            
            <div className="adm-widget-list" style={{ marginTop: 0, gap: '14px', display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', fontWeight: 650, borderBottom: '1px solid rgba(255,255,255,0.3)', paddingBottom: '6px' }}>
                <span style={{ color: '#475569' }}>Trạng thái Server:</span>
                <span style={{ color: '#15803d', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#52b69c', display: 'inline-block', animation: 'server-pulse 2s infinite' }}></span> ONLINE
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', fontWeight: 650, borderBottom: '1px solid rgba(255,255,255,0.3)', paddingBottom: '6px' }}>
                <span style={{ color: '#475569' }}>Độ trễ API:</span>
                <span style={{ color: '#00314a' }}>0.7 ms</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', fontWeight: 650, borderBottom: '1px solid rgba(255,255,255,0.3)', paddingBottom: '6px' }}>
                <span style={{ color: '#475569' }}>Tải CPU / RAM:</span>
                <span style={{ color: '#00314a' }}>2.4% / 14%</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', fontWeight: 650, borderBottom: '1px solid rgba(255,255,255,0.3)', paddingBottom: '6px' }}>
                <span style={{ color: '#475569' }}>Cache hit rate:</span>
                <span style={{ color: '#15803d' }}>98.6%</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', fontWeight: 650, borderBottom: '1px solid rgba(255,255,255,0.3)', paddingBottom: '6px' }}>
                <span style={{ color: '#475569' }}>Băng thông:</span>
                <span style={{ color: '#00314a' }}>148 Mbps</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cross-section Summaries (Bento widget style) */}
      <div className="adm-section-header">
        <h3><Activity size={20} /> Trạng thái các mục quản lý</h3>
      </div>
      
      <div className="adm-stats-grid" style={{ marginBottom: '40px' }}>
        <div className="adm-widget-card">
          <h4 className="adm-sub-title"><ClipboardList size={16} /> Hoạt động Đơn hàng & Tours</h4>
          <div className="adm-widget-list">
            <div className="adm-widget-item">
              <div className="adm-widget-info">
                <span className="adm-widget-name">Đơn hàng chờ duyệt</span>
                <span className="adm-widget-sub">Cần xử lý phê duyệt sớm</span>
              </div>
              <span className="adm-badge adm-badge--pending" style={{ fontSize: '0.85rem' }}>
                {pendingCount} đơn hàng
              </span>
            </div>
            <div className="adm-widget-item">
              <div className="adm-widget-info">
                <span className="adm-widget-name">Tổng tour hoạt động</span>
                <span className="adm-widget-sub">Tour du lịch đang mở bán công khai</span>
              </div>
              <span className="adm-badge adm-badge--confirmed" style={{ fontSize: '0.85rem' }}>
                {stats.stats.activeTours} active
              </span>
            </div>
          </div>
        </div>

        <div className="adm-widget-card">
          <h4 className="adm-sub-title"><Users size={16} /> Nhân sự & Tài khoản</h4>
          <div className="adm-widget-list">
            <div className="adm-widget-item">
              <div className="adm-widget-info">
                <span className="adm-widget-name">Trạng thái Hướng dẫn viên</span>
                <span className="adm-widget-sub">Sẵn sàng dẫn đoàn công tác</span>
              </div>
              <div style={{ display: 'flex', gap: '6px' }}>
                <span className="adm-badge adm-badge--confirmed">{guideSummary.active} sẵn sàng</span>
                {guideSummary.inactive > 0 && <span className="adm-badge adm-badge--pending">{guideSummary.inactive} nghỉ</span>}
              </div>
            </div>
            <div className="adm-widget-item">
              <div className="adm-widget-info">
                <span className="adm-widget-name">Cơ cấu Tài khoản</span>
                <span className="adm-widget-sub">Khách hàng / HDV / Nhân viên</span>
              </div>
              <span className="adm-badge adm-badge--completed" style={{ fontSize: '0.8rem' }}>
                {userSummary.customer} khách | {userSummary.guide} HDV | {userSummary.staffAdmin} staff
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Bookings Card List */}
      <div className="adm-section-header">
        <h3><ClipboardList size={20} /> Đơn đặt tour gần đây</h3>
        <Link to="/admin/bookings" className="adm-view-all">Xem tất cả <ArrowRight size={16} /></Link>
      </div>

      <div className="adm-card-list">
        {stats.recentBookings.length === 0 ? (
          <EmptyState icon={ClipboardList} message="Chưa có đơn hàng nào" />
        ) : (
          stats.recentBookings.map(b => (
            <div key={b.id} className="adm-booking-card">
              <div className="adm-booking-card__id">#{b.id}</div>
              <div className="adm-booking-card__info">
                <span className="adm-booking-card__customer">{b.customer_name}</span>
                <span className="adm-booking-card__tour">{b.tour_name}</span>
              </div>
              <div className="adm-booking-card__meta">
                <span className="adm-booking-card__date"><Calendar size={14} /> {b.start_date}</span>
                <span className="adm-booking-card__price">{parseFloat(b.total_price).toLocaleString('vi-VN')} ₫</span>
              </div>
              <span className={`adm-badge adm-badge--${b.status}`}>
                {b.status === 'pending' ? 'Chờ duyệt' : b.status === 'confirmed' ? 'Đã duyệt' : b.status === 'completed' ? 'Hoàn thành' : 'Đã hủy'}
              </span>
            </div>
          ))
        )}
      </div>

      {/* Toast Notification Container */}
      <div className="adm-toast-container">
        {toasts.map(t => (
          <div key={t.id} className="adm-toast">
            <CheckCircle size={18} style={{ color: '#4EC8A8' }} />
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
}

/* ========================================================
   2. ADMIN BOOKINGS
======================================================== */
export function AdminBookings({ user }) {
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) { navigate('/login?redirect=admin/bookings'); return; }
    if (user.role !== 'admin' && user.role !== 'staff') { navigate('/'); return; }
    loadBookings();
  }, [user, navigate]);

  const loadBookings = () => {
    apiFetch('/api/bookings').then(setBookings).catch(console.error);
  };

  const updateBookingStatus = async (id, status, payment_status) => {
    try {
      await apiFetch(`/api/bookings/${id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status, payment_status })
      });
      loadBookings();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleLogout = () => { localStorage.removeItem('token'); window.location.href = '/login'; };

  const filteredBookings = bookings
    .filter(b => filter === 'all' || b.status === filter)
    .filter(b => !searchTerm || b.customer_name?.toLowerCase().includes(searchTerm.toLowerCase()) || b.tour_name?.toLowerCase().includes(searchTerm.toLowerCase()));

  const filterTabs = [
    { key: 'all', label: 'Tất cả', count: bookings.length },
    { key: 'pending', label: 'Chờ duyệt', count: bookings.filter(b => b.status === 'pending').length },
    { key: 'confirmed', label: 'Đã duyệt', count: bookings.filter(b => b.status === 'confirmed').length },
    { key: 'completed', label: 'Hoàn thành', count: bookings.filter(b => b.status === 'completed').length },
    { key: 'cancelled', label: 'Đã hủy', count: bookings.filter(b => b.status === 'cancelled').length },
  ];

  return (
    <AdminLayout user={user} onLogout={handleLogout} title="Quản lý Booking" subtitle="Theo dõi và xử lý đơn đặt tour">
      {/* Filter Tabs */}
      <div className="adm-filter-bar">
        <div className="adm-filter-pills">
          {filterTabs.map(t => (
            <button
              key={t.key}
              className={`adm-filter-pill ${filter === t.key ? 'adm-filter-pill--active' : ''}`}
              onClick={() => setFilter(t.key)}
            >
              {t.label} <span className="adm-filter-pill__count">{t.count}</span>
            </button>
          ))}
        </div>
        <div className="adm-search-box">
          <Search size={16} />
          <input
            type="text"
            placeholder="Tìm khách hàng, tour…"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Booking Card List */}
      <div className="adm-card-list">
        {filteredBookings.length === 0 ? (
          <EmptyState icon={ClipboardList} message="Không tìm thấy đơn hàng nào" />
        ) : (
          filteredBookings.map(b => (
            <div key={b.id} className="adm-booking-card adm-booking-card--full">
              <div className="adm-booking-card__id">#{b.id}</div>
              <div className="adm-booking-card__info">
                <span className="adm-booking-card__customer">{b.customer_name}</span>
                <span className="adm-booking-card__detail"><Phone size={13} /> {b.customer_phone || 'N/A'}</span>
                <span className="adm-booking-card__tour"><Compass size={13} /> {b.tour_name}</span>
              </div>
              <div className="adm-booking-card__meta">
                <span className="adm-booking-card__date"><Calendar size={14} /> {b.start_date}</span>
                <span className="adm-booking-card__price">{parseFloat(b.total_price).toLocaleString('vi-VN')} ₫</span>
              </div>
              <div className="adm-booking-card__badges">
                <span className={`adm-badge adm-badge--${b.status}`}>
                  {b.status === 'pending' ? 'Chờ duyệt' : b.status === 'confirmed' ? 'Đã duyệt' : b.status === 'completed' ? 'Hoàn thành' : 'Đã hủy'}
                </span>
                <span className={`adm-badge adm-badge--${b.payment_status}`}>
                  {b.payment_status === 'paid' ? 'Đã thanh toán' : 'Chưa thanh toán'}
                </span>
              </div>
              <div className="adm-booking-card__actions">
                {b.status === 'pending' && (
                  <button className="adm-action-btn adm-action-btn--approve" onClick={() => updateBookingStatus(b.id, 'confirmed', b.payment_status)} title="Duyệt đơn">
                    <CheckCircle size={16} /> Duyệt
                  </button>
                )}
                {b.payment_status === 'unpaid' && (
                  <button className="adm-action-btn adm-action-btn--pay" onClick={() => updateBookingStatus(b.id, b.status, 'paid')} title="Xác nhận thanh toán">
                    <CreditCard size={16} /> Thu tiền
                  </button>
                )}
                {b.status !== 'cancelled' && b.status !== 'completed' && (
                  <button className="adm-action-btn adm-action-btn--cancel" onClick={() => updateBookingStatus(b.id, 'cancelled', b.payment_status)} title="Hủy đơn">
                    <XCircle size={16} /> Hủy
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </AdminLayout>
  );
}

/* ========================================================
   3. ADMIN TOURS (Grid Card View)
======================================================== */
/* ========================================================
   3. ADMIN TOURS & CATEGORIES & DESTINATIONS & IMAGES
======================================================== */
export function AdminTours({ user }) {
  const [activeTab, setActiveTab] = useState('tours');
  const [tours, setTours] = useState([]);
  const [categories, setCategories] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [images, setImages] = useState([]);

  // Modals
  const [showTourModal, setShowTourModal] = useState(false);
  const [showCatModal, setShowCatModal] = useState(false);
  const [showDestModal, setShowDestModal] = useState(false);

  // Editing state
  const [editTour, setEditTour] = useState(null);
  const [editCat, setEditCat] = useState(null);
  const [editDest, setEditDest] = useState(null);

  // Form states
  const [tourName, setTourName] = useState('');
  const [tourDesc, setTourDesc] = useState('');
  const [tourPrice, setTourPrice] = useState('');
  const [tourImg, setTourImg] = useState('');
  const [tourDuration, setTourDuration] = useState('');
  const [tourDep, setTourDep] = useState('');
  const [tourCatId, setTourCatId] = useState('');
  const [tourDestId, setTourDestId] = useState('');
  const [tourMaxGuests, setTourMaxGuests] = useState('20');
  const [tourStatus, setTourStatus] = useState('active');

  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');

  const [destName, setDestName] = useState('');
  const [destDesc, setDestDesc] = useState('');
  const [destImg, setDestImg] = useState('');
  const [destLoc, setDestLoc] = useState('');

  const [newImgUrl, setNewImgUrl] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    if (!user) { navigate('/login?redirect=admin/tours'); return; }
    if (user.role !== 'admin' && user.role !== 'staff') { navigate('/'); return; }
    loadData();
    loadImages();
  }, [user, navigate]);

  const loadData = async () => {
    try {
      const [t, c, d] = await Promise.all([
        apiFetch('/api/tours?all=true'),
        apiFetch('/api/tours/categories'),
        apiFetch('/api/destinations')
      ]);
      setTours(t);
      setCategories(c);
      setDestinations(d);
    } catch (err) { console.error(err); }
  };

  const loadImages = () => {
    const stored = localStorage.getItem('adm_image_library');
    if (stored) {
      setImages(JSON.parse(stored));
    } else {
      const defaultImages = [
        'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop&q=60',
        'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800&auto=format&fit=crop&q=60',
        'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?w=800&auto=format&fit=crop&q=60',
        'https://images.unsplash.com/photo-1530789253388-582c481c54b0?w=800&auto=format&fit=crop&q=60',
        'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800&auto=format&fit=crop&q=60',
        'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800&auto=format&fit=crop&q=60',
        'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&auto=format&fit=crop&q=60',
        'https://images.unsplash.com/photo-1527631746610-bca00a040d60?w=800&auto=format&fit=crop&q=60',
      ];
      localStorage.setItem('adm_image_library', JSON.stringify(defaultImages));
      setImages(defaultImages);
    }
  };

  const handleLogout = () => { localStorage.removeItem('token'); window.location.href = '/login'; };

  // TOUR CRUD
  const openAddTour = () => {
    setEditTour(null);
    setTourName(''); setTourDesc(''); setTourPrice(''); setTourImg('');
    setTourDuration(''); setTourDep(''); setTourCatId(''); setTourDestId('');
    setTourMaxGuests('20'); setTourStatus('active');
    setShowTourModal(true);
  };

  const openEditTour = (t) => {
    setEditTour(t);
    setTourName(t.name); setTourDesc(t.description || ''); setTourPrice(t.price); setTourImg(t.image_url || '');
    setTourDuration(t.duration); setTourDep(t.departure_point); setTourCatId(t.category_id || ''); setTourDestId(t.destination_id || '');
    setTourMaxGuests(t.max_guests || '20'); setTourStatus(t.status || 'active');
    setShowTourModal(true);
  };

  const handleSaveTour = async (e) => {
    e.preventDefault();
    const payload = {
      name: tourName, description: tourDesc, price: parseFloat(tourPrice),
      imageUrl: tourImg, duration: tourDuration, departurePoint: tourDep,
      categoryId: tourCatId ? parseInt(tourCatId) : null,
      destinationId: tourDestId ? parseInt(tourDestId) : null,
      maxGuests: parseInt(tourMaxGuests), status: tourStatus
    };
    try {
      if (editTour) {
        await apiFetch(`/api/tours/${editTour.id}`, { method: 'PUT', body: JSON.stringify(payload) });
      } else {
        await apiFetch('/api/tours', { method: 'POST', body: JSON.stringify(payload) });
      }
      setShowTourModal(false);
      loadData();
    } catch (err) { alert(err.message); }
  };

  const handleDeleteTour = async (id) => {
    if (!window.confirm('Bạn có chắc muốn tạm dừng tour này?')) return;
    try {
      await apiFetch(`/api/tours/${id}`, { method: 'DELETE' });
      loadData();
    } catch (err) { alert(err.message); }
  };

  // CATEGORY CRUD
  const openAddCat = () => { setEditCat(null); setCatName(''); setCatDesc(''); setShowCatModal(true); };
  const openEditCat = (c) => { setEditCat(c); setCatName(c.name); setCatDesc(c.description || ''); setShowCatModal(true); };
  const handleSaveCat = async (e) => {
    e.preventDefault();
    try {
      if (editCat) {
        await apiFetch(`/api/tours/categories/${editCat.id}`, { method: 'PUT', body: JSON.stringify({ name: catName, description: catDesc }) });
      } else {
        await apiFetch('/api/tours/categories', { method: 'POST', body: JSON.stringify({ name: catName, description: catDesc }) });
      }
      setShowCatModal(false);
      loadData();
    } catch (err) { alert(err.message); }
  };
  const handleDeleteCat = async (id) => {
    if (!window.confirm('Bạn có chắc muốn xóa danh mục này? Các tour thuộc danh mục này sẽ hiển thị là không có danh mục.')) return;
    try {
      await apiFetch(`/api/tours/categories/${id}`, { method: 'DELETE' });
      loadData();
    } catch (err) { alert(err.message); }
  };

  // DESTINATION CRUD
  const openAddDest = () => { setEditDest(null); setDestName(''); setDestDesc(''); setDestImg(''); setDestLoc(''); setShowDestModal(true); };
  const openEditDest = (d) => { setEditDest(d); setDestName(d.name); setDestDesc(d.description || ''); setDestImg(d.image_url || ''); setDestLoc(d.location); setShowDestModal(true); };
  const handleSaveDest = async (e) => {
    e.preventDefault();
    try {
      if (editDest) {
        await apiFetch(`/api/destinations/${editDest.id}`, { method: 'PUT', body: JSON.stringify({ name: destName, description: destDesc, imageUrl: destImg, location: destLoc }) });
      } else {
        await apiFetch('/api/destinations', { method: 'POST', body: JSON.stringify({ name: destName, description: destDesc, imageUrl: destImg, location: destLoc }) });
      }
      setShowDestModal(false);
      loadData();
    } catch (err) { alert(err.message); }
  };
  const handleDeleteDest = async (id) => {
    if (!window.confirm('Bạn có chắc muốn xóa điểm đến này?')) return;
    try {
      await apiFetch(`/api/destinations/${id}`, { method: 'DELETE' });
      loadData();
    } catch (err) { alert(err.message); }
  };

  // IMAGE LIBRARY
  const handleAddImage = (e) => {
    e.preventDefault();
    if (!newImgUrl) return;
    const updated = [newImgUrl, ...images];
    localStorage.setItem('adm_image_library', JSON.stringify(updated));
    setImages(updated);
    setNewImgUrl('');
  };
  const handleDeleteImage = (url) => {
    const updated = images.filter(img => img !== url);
    localStorage.setItem('adm_image_library', JSON.stringify(updated));
    setImages(updated);
  };
  const handleCopyUrl = (url) => {
    navigator.clipboard.writeText(url);
    alert('Đã sao chép link ảnh vào bộ nhớ tạm!');
  };

  return (
    <AdminLayout user={user} onLogout={handleLogout} title="Quản lý Tour" subtitle="Tổ chức thông tin tours, điểm đến, danh mục & hình ảnh">
      {/* Bento Sub-Tabs */}
      <div className="adm-tabs">
        <button className={`adm-tab-btn ${activeTab === 'tours' ? 'adm-tab-btn--active' : ''}`} onClick={() => setActiveTab('tours')}>
          <Compass size={16} /> Danh sách Tour
        </button>
        <button className={`adm-tab-btn ${activeTab === 'categories' ? 'adm-tab-btn--active' : ''}`} onClick={() => setActiveTab('categories')}>
          <Settings size={16} /> Danh mục Tour
        </button>
        <button className={`adm-tab-btn ${activeTab === 'destinations' ? 'adm-tab-btn--active' : ''}`} onClick={() => setActiveTab('destinations')}>
          <MapPin size={16} /> Tuyến điểm / Địa danh
        </button>
        <button className={`adm-tab-btn ${activeTab === 'images' ? 'adm-tab-btn--active' : ''}`} onClick={() => setActiveTab('images')}>
          <Globe size={16} /> Thư viện Ảnh
        </button>
      </div>

      {/* TAB 1: TOURS LIST */}
      {activeTab === 'tours' && (
        <>
          <div className="adm-filter-bar" style={{ justifyContent: 'space-between' }}>
            <span className="adm-results-count">{tours.length} chuyến du lịch trên hệ thống</span>
            <button className="adm-btn-primary" onClick={openAddTour}>
              <Plus size={18} /> Thêm Tour mới
            </button>
          </div>

          <div className="adm-tour-grid">
            {tours.length === 0 ? (
              <EmptyState icon={Compass} message="Chưa có chuyến đi nào được tạo" />
            ) : (
              tours.map(t => (
                <div key={t.id} className="adm-tour-card">
                  <div className="adm-tour-card__img">
                    <img src={t.image_url || 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=400&h=250'} alt={t.name} />
                    <span className={`adm-tour-card__status ${t.status === 'active' ? 'active' : 'inactive'}`}>
                      {t.status === 'active' ? 'Hoạt động' : 'Tạm dừng'}
                    </span>
                  </div>
                  <div className="adm-tour-card__body">
                    <h4 className="adm-tour-card__name">{t.name}</h4>
                    <div className="adm-tour-card__details">
                      <span><DollarSign size={14} /> {parseFloat(t.price).toLocaleString('vi-VN')} ₫</span>
                      <span><Clock size={14} /> {t.duration}</span>
                    </div>
                    <div className="adm-tour-card__departure">
                      <MapPin size={14} /> Điểm đi: {t.departure_point || 'Hà Nội'}
                    </div>
                  </div>
                  <div className="adm-tour-card__footer">
                    <button className="adm-action-btn adm-action-btn--view" onClick={() => navigate(`/tour/${t.id}`)}>
                      <Eye size={15} /> Xem
                    </button>
                    <button className="adm-action-btn adm-action-btn--edit" onClick={() => openEditTour(t)}>
                      <Edit3 size={15} /> Sửa
                    </button>
                    {t.status === 'active' && (
                      <button className="adm-action-btn adm-action-btn--delete" onClick={() => handleDeleteTour(t.id)}>
                        <Trash2 size={15} /> Ẩn
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      )}

      {/* TAB 2: CATEGORIES */}
      {activeTab === 'categories' && (
        <>
          <div className="adm-filter-bar" style={{ justifyContent: 'space-between' }}>
            <span className="adm-results-count">{categories.length} danh mục hiện có</span>
            <button className="adm-btn-primary" onClick={openAddCat}>
              <Plus size={18} /> Thêm Danh mục
            </button>
          </div>

          <div className="adm-table-wrapper">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Tên danh mục</th>
                  <th>Mô tả chi tiết</th>
                  <th>Hành động</th>
                </tr>
              </thead>
              <tbody>
                {categories.length === 0 ? (
                  <tr><td colSpan="4" style={{ textAlign: 'center', padding: '30px' }}>Chưa có danh mục nào</td></tr>
                ) : (
                  categories.map(c => (
                    <tr key={c.id}>
                      <td className="adm-table__id">#{c.id}</td>
                      <td className="adm-table__bold">{c.name}</td>
                      <td>{c.description || 'Chưa có mô tả'}</td>
                      <td>
                        <div className="adm-table__actions">
                          <button className="adm-action-btn adm-action-btn--edit" onClick={() => openEditCat(c)}><Edit3 size={14} /></button>
                          <button className="adm-action-btn adm-action-btn--delete" onClick={() => handleDeleteCat(c.id)}><Trash2 size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* TAB 3: DESTINATIONS */}
      {activeTab === 'destinations' && (
        <>
          <div className="adm-filter-bar" style={{ justifyContent: 'space-between' }}>
            <span className="adm-results-count">{destinations.length} điểm tuyến trên website</span>
            <button className="adm-btn-primary" onClick={openAddDest}>
              <Plus size={18} /> Thêm Tuyến điểm
            </button>
          </div>

          <div className="adm-tour-grid">
            {destinations.length === 0 ? (
              <EmptyState icon={MapPin} message="Chưa có tuyến điểm nào được tạo" />
            ) : (
              destinations.map(d => (
                <div key={d.id} className="adm-tour-card">
                  <div className="adm-tour-card__img" style={{ height: '160px' }}>
                    <img src={d.image_url || 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400'} alt={d.name} />
                  </div>
                  <div className="adm-tour-card__body">
                    <h4 className="adm-tour-card__name">{d.name}</h4>
                    <div className="adm-tour-card__departure" style={{ marginBottom: '8px', color: '#00314a', fontWeight: 700 }}>
                      <Globe size={14} /> Vị trí: {d.location}
                    </div>
                    <p style={{ fontSize: '0.82rem', color: '#64748b', margin: 0, lineBreak: 'anywhere' }}>{d.description || 'Không có mô tả.'}</p>
                  </div>
                  <div className="adm-tour-card__footer">
                    <button className="adm-action-btn adm-action-btn--edit" onClick={() => openEditDest(d)}>
                      <Edit3 size={15} /> Sửa
                    </button>
                    <button className="adm-action-btn adm-action-btn--delete" onClick={() => handleDeleteDest(d.id)}>
                      <Trash2 size={15} /> Xóa
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      )}

      {/* TAB 4: IMAGE LIBRARY */}
      {activeTab === 'images' && (
        <>
          <div className="adm-form-container" style={{ marginBottom: '28px' }}>
            <form onSubmit={handleAddImage} className="adm-form">
              <div className="adm-form__group">
                <label className="adm-form__label">Thêm ảnh mới vào bộ sưu tập</label>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <input className="adm-form__input" style={{ flex: 1 }} type="url" placeholder="Nhập liên kết hình ảnh (URL)..." required value={newImgUrl} onChange={e => setNewImgUrl(e.target.value)} />
                  <button type="submit" className="adm-btn-primary"><Plus size={18} /> Thêm ảnh</button>
                </div>
              </div>
            </form>
          </div>

          <div className="adm-photo-grid">
            {images.map((img, idx) => (
              <div key={idx} className="adm-photo-card">
                <img src={img} alt="Collection item" />
                <div className="adm-photo-card__actions">
                  <button className="adm-photo-btn" onClick={() => handleCopyUrl(img)} title="Sao chép liên kết"><Globe size={16} /></button>
                  <button className="adm-photo-btn" onClick={() => handleDeleteImage(img)} title="Xóa ảnh" style={{ color: '#ef4444' }}><Trash2 size={16} /></button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* TOUR MODAL */}
      <AdminModal show={showTourModal} onClose={() => setShowTourModal(false)} title={editTour ? 'Chỉnh sửa Tour du lịch' : 'Thêm Tour du lịch mới'} width="640px">
        <form onSubmit={handleSaveTour} className="adm-form">
          <div className="adm-form__group">
            <label className="adm-form__label">Tên Tour</label>
            <input className="adm-form__input" type="text" required value={tourName} onChange={e => setTourName(e.target.value)} />
          </div>
          <div className="adm-form__row">
            <div className="adm-form__group">
              <label className="adm-form__label">Giá vé (VND)</label>
              <input className="adm-form__input" type="number" required value={tourPrice} onChange={e => setTourPrice(e.target.value)} />
            </div>
            <div className="adm-form__group">
              <label className="adm-form__label">Thời lượng</label>
              <input className="adm-form__input" type="text" required placeholder="VD: 3 ngày 2 đêm" value={tourDuration} onChange={e => setTourDuration(e.target.value)} />
            </div>
          </div>
          <div className="adm-form__row">
            <div className="adm-form__group">
              <label className="adm-form__label">Điểm khởi hành</label>
              <input className="adm-form__input" type="text" required value={tourDep} onChange={e => setTourDep(e.target.value)} />
            </div>
            <div className="adm-form__group">
              <label className="adm-form__label">Trạng thái</label>
              <select className="adm-form__select" value={tourStatus} onChange={e => setTourStatus(e.target.value)}>
                <option value="active">Hoạt động</option>
                <option value="inactive">Tạm dừng</option>
              </select>
            </div>
          </div>
          <div className="adm-form__row">
            <div className="adm-form__group">
              <label className="adm-form__label">Danh mục</label>
              <select className="adm-form__select" value={tourCatId} onChange={e => setTourCatId(e.target.value)}>
                <option value="">Chọn danh mục</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="adm-form__group">
              <label className="adm-form__label">Tuyến điểm</label>
              <select className="adm-form__select" value={tourDestId} onChange={e => setTourDestId(e.target.value)}>
                <option value="">Chọn tuyến điểm</option>
                {destinations.map(d => <option key={d.id} value={d.id}>{d.name} ({d.location})</option>)}
              </select>
            </div>
          </div>
          <div className="adm-form__row">
            <div className="adm-form__group">
              <label className="adm-form__label">Số khách tối đa</label>
              <input className="adm-form__input" type="number" required value={tourMaxGuests} onChange={e => setTourMaxGuests(e.target.value)} />
            </div>
            <div className="adm-form__group">
              <label className="adm-form__label">Liên kết ảnh đại diện (URL)</label>
              <input className="adm-form__input" type="url" value={tourImg} onChange={e => setTourImg(e.target.value)} placeholder="Chọn hoặc điền link ảnh..." />
            </div>
          </div>
          
          {/* Quick Image Picker */}
          <div style={{ marginTop: '8px' }}>
            <span className="adm-form__label" style={{ fontSize: '0.75rem', display: 'block', marginBottom: '8px' }}>Chọn ảnh nhanh từ thư viện</span>
            <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '8px' }}>
              {images.map((img, idx) => (
                <img key={idx} src={img} alt="Quick select" style={{ width: '60px', height: '45px', objectFit: 'cover', borderRadius: '6px', cursor: 'pointer', border: tourImg === img ? '2px solid #00314a' : '2px dashed transparent' }} onClick={() => setTourImg(img)} />
              ))}
            </div>
          </div>

          <div className="adm-form__group">
            <label className="adm-form__label">Mô tả hành trình</label>
            <textarea className="adm-form__textarea" rows="4" value={tourDesc} onChange={e => setTourDesc(e.target.value)} />
          </div>
          <div className="adm-form__actions">
            <button type="submit" className="adm-btn-primary"><CheckCircle size={18} /> Lưu lại</button>
            <button type="button" className="adm-btn-secondary" onClick={() => setShowTourModal(false)}>Hủy</button>
          </div>
        </form>
      </AdminModal>

      {/* CATEGORY MODAL */}
      <AdminModal show={showCatModal} onClose={() => setShowCatModal(false)} title={editCat ? 'Sửa Danh mục' : 'Thêm Danh mục mới'} width="480px">
        <form onSubmit={handleSaveCat} className="adm-form">
          <div className="adm-form__group">
            <label className="adm-form__label">Tên danh mục</label>
            <input className="adm-form__input" type="text" required value={catName} onChange={e => setCatName(e.target.value)} />
          </div>
          <div className="adm-form__group">
            <label className="adm-form__label">Mô tả</label>
            <textarea className="adm-form__textarea" rows="3" value={catDesc} onChange={e => setCatDesc(e.target.value)} />
          </div>
          <div className="adm-form__actions">
            <button type="submit" className="adm-btn-primary"><CheckCircle size={18} /> Lưu danh mục</button>
            <button type="button" className="adm-btn-secondary" onClick={() => setShowCatModal(false)}>Hủy</button>
          </div>
        </form>
      </AdminModal>

      {/* DESTINATION MODAL */}
      <AdminModal show={showDestModal} onClose={() => setShowDestModal(false)} title={editDest ? 'Sửa Tuyến điểm' : 'Thêm Tuyến điểm mới'} width="500px">
        <form onSubmit={handleSaveDest} className="adm-form">
          <div className="adm-form__group">
            <label className="adm-form__label">Tên tuyến điểm</label>
            <input className="adm-form__input" type="text" required value={destName} onChange={e => setDestName(e.target.value)} />
          </div>
          <div className="adm-form__row">
            <div className="adm-form__group">
              <label className="adm-form__label">Vị trí (Vùng/Tỉnh)</label>
              <input className="adm-form__input" type="text" required placeholder="VD: Quảng Ninh, Lào Cai" value={destLoc} onChange={e => setDestLoc(e.target.value)} />
            </div>
            <div className="adm-form__group">
              <label className="adm-form__label">Link ảnh (URL)</label>
              <input className="adm-form__input" type="url" value={destImg} onChange={e => setDestImg(e.target.value)} />
            </div>
          </div>
          
          {/* Quick Image Picker */}
          <div style={{ marginTop: '8px' }}>
            <span className="adm-form__label" style={{ fontSize: '0.75rem', display: 'block', marginBottom: '8px' }}>Chọn ảnh nhanh từ thư viện</span>
            <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '8px' }}>
              {images.map((img, idx) => (
                <img key={idx} src={img} alt="Quick select" style={{ width: '60px', height: '45px', objectFit: 'cover', borderRadius: '6px', cursor: 'pointer', border: destImg === img ? '2px solid #00314a' : '2px dashed transparent' }} onClick={() => setDestImg(img)} />
              ))}
            </div>
          </div>

          <div className="adm-form__group">
            <label className="adm-form__label">Mô tả điểm đến</label>
            <textarea className="adm-form__textarea" rows="3" value={destDesc} onChange={e => setDestDesc(e.target.value)} />
          </div>
          <div className="adm-form__actions">
            <button type="submit" className="adm-btn-primary"><CheckCircle size={18} /> Lưu tuyến điểm</button>
            <button type="button" className="adm-btn-secondary" onClick={() => setShowDestModal(false)}>Hủy</button>
          </div>
        </form>
      </AdminModal>
    </AdminLayout>
  );
}

/* ========================================================
   4. ADMIN ADD TOUR ROUTE FALLBACK
======================================================== */
export function AdminAddTour({ user }) {
  const navigate = useNavigate();
  useEffect(() => {
    navigate('/admin/tours');
  }, [navigate]);
  return null;
}

/* ========================================================
   5. ADMIN GUIDES & SCHEDULE
======================================================== */
export function AdminGuides({ user }) {
  const navigate = useNavigate();
  const [guides, setGuides] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [tours, setTours] = useState([]);
  const [candidateUsers, setCandidateUsers] = useState([]);

  // Modals
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showGuideModal, setShowGuideModal] = useState(false);

  // States
  const [assignGuideId, setAssignGuideId] = useState('');
  const [assignTourId, setAssignTourId] = useState('');
  const [assignStart, setAssignStart] = useState('');
  const [assignEnd, setAssignEnd] = useState('');

  // Guide profile states
  const [editGuide, setEditGuide] = useState(null);
  const [guideUserId, setGuideUserId] = useState('');
  const [guideLangs, setGuideLangs] = useState('');
  const [guideSpecialty, setGuideSpecialty] = useState('');
  const [guideStatus, setGuideStatus] = useState('active');

  // Account helper (if create account directly)
  const [createNewAcc, setCreateNewAcc] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  useEffect(() => {
    if (!user) { navigate('/login?redirect=admin/guides'); return; }
    if (user.role !== 'admin' && user.role !== 'staff') { navigate('/'); return; }
    loadData();
    loadCandidates();
  }, [user, navigate]);

  const loadData = async () => {
    try {
      const [g, s, t] = await Promise.all([
        apiFetch('/api/guides'),
        apiFetch('/api/guides/schedules'),
        apiFetch('/api/tours')
      ]);
      setGuides(g);
      setSchedules(s);
      setTours(t);
    } catch (err) { console.error(err); }
  };

  const loadCandidates = async () => {
    try {
      const users = await apiFetch('/api/auth/users');
      // Filter users who are guides but not in guide profiles list yet
      const registeredUserIds = guides.map(g => g.user_id);
      const candidates = users.filter(u => u.role === 'guide' && !registeredUserIds.includes(u.id));
      setCandidateUsers(candidates);
    } catch (err) { console.error(err); }
  };

  const handleLogout = () => { localStorage.removeItem('token'); window.location.href = '/login'; };

  const handleAssignGuide = async (e) => {
    e.preventDefault();
    try {
      const res = await apiFetch('/api/guides/assign', {
        method: 'POST',
        body: JSON.stringify({
          guideId: assignGuideId,
          tourId: assignTourId,
          startDate: assignStart,
          endDate: assignEnd
        })
      });
      alert(res.message);
      setShowAssignModal(false);
      setAssignGuideId(''); setAssignTourId(''); setAssignStart(''); setAssignEnd('');
      loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const openAddGuide = () => {
    setEditGuide(null);
    setGuideUserId('');
    setGuideLangs('');
    setGuideSpecialty('');
    setGuideStatus('active');
    setCreateNewAcc(false);
    setUsername(''); setPassword(''); setFullName(''); setEmail(''); setPhone('');
    loadCandidates();
    setShowGuideModal(true);
  };

  const openEditGuide = (g) => {
    setEditGuide(g);
    setGuideUserId(g.user_id);
    setGuideLangs(g.languages);
    setGuideSpecialty(g.specialty);
    setGuideStatus(g.guide_status || 'active');
    setCreateNewAcc(false);
    setShowGuideModal(true);
  };

  const handleSaveGuide = async (e) => {
    e.preventDefault();
    try {
      let targetUserId = guideUserId;

      // 1. If admin wants to create a new user account first
      if (!editGuide && createNewAcc) {
        if (!username || !password || !fullName || !email) {
          alert('Vui lòng nhập đầy đủ thông tin tài khoản HDV mới');
          return;
        }
        const accRes = await apiFetch('/api/auth/users', {
          method: 'POST',
          body: JSON.stringify({ username, password, fullName, email, phone, role: 'guide' })
        });
        targetUserId = accRes.userId;
      }

      if (!targetUserId && !editGuide) {
        alert('Vui lòng chọn tài khoản liên kết hoặc tạo tài khoản mới');
        return;
      }

      // 2. Save guide profile
      if (editGuide) {
        await apiFetch(`/api/guides/${editGuide.guide_id}`, {
          method: 'PUT',
          body: JSON.stringify({ languages: guideLangs, specialty: guideSpecialty, status: guideStatus })
        });
      } else {
        await apiFetch('/api/guides', {
          method: 'POST',
          body: JSON.stringify({ userId: targetUserId, languages: guideLangs, specialty: guideSpecialty })
        });
      }

      setShowGuideModal(false);
      loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteGuide = async (guideId) => {
    if (!window.confirm('Bạn có chắc muốn xóa hồ sơ hướng dẫn viên này? (Tài khoản người dùng vẫn sẽ được giữ lại)')) return;
    try {
      await apiFetch(`/api/guides/${guideId}`, { method: 'DELETE' });
      loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteSchedule = async (schedId) => {
    if (!window.confirm('Bạn có chắc muốn xóa/hủy phân công này?')) return;
    try {
      await apiFetch(`/api/guides/schedules/${schedId}`, { method: 'DELETE' });
      loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <AdminLayout user={user} onLogout={handleLogout} title="Quản lý Hướng dẫn viên" subtitle="Điều phối nhân sự và phân công lịch trình công tác">
      <div className="adm-filter-bar" style={{ justifyContent: 'space-between' }}>
        <span className="adm-results-count">{guides.length} hướng dẫn viên sẵn sàng dẫn đoàn</span>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="adm-btn-secondary" onClick={() => setShowAssignModal(true)}>
            <Calendar size={18} /> Phân công mới
          </button>
          <button className="adm-btn-primary" onClick={openAddGuide}>
            <Plus size={18} /> Thêm Hướng dẫn viên
          </button>
        </div>
      </div>

      <div className="adm-guides-layout">
        {/* Guides Profile list */}
        <div className="adm-guides-list">
          <h3 className="adm-sub-title"><Users size={18} /> Đội ngũ Hướng dẫn viên</h3>
          {guides.length === 0 ? (
            <EmptyState icon={Users} message="Chưa có hướng dẫn viên nào trong hệ thống" />
          ) : (
            <div className="adm-guide-cards">
              {guides.map(g => (
                <div key={g.guide_id} className="adm-guide-card">
                  <div className="adm-guide-card__avatar">
                    {g.full_name ? g.full_name.charAt(0).toUpperCase() : '?'}
                  </div>
                  <div className="adm-guide-card__info">
                    <span className="adm-guide-card__name">{g.full_name}</span>
                    <span className="adm-guide-card__detail"><Globe size={13} /> {g.languages}</span>
                    <span className="adm-guide-card__detail"><Star size={13} /> {g.specialty}</span>
                    <span className="adm-guide-card__detail"><Mail size={13} /> {g.email}</span>
                    <span className="adm-guide-card__detail"><Phone size={13} /> {g.phone || 'N/A'}</span>
                  </div>
                  <span className={`adm-guide-card__status ${g.guide_status || 'active'}`}>
                    {g.guide_status === 'active' ? 'Đang hoạt động' : 'Nghỉ phép'}
                  </span>
                  
                  <div style={{ position: 'absolute', bottom: '12px', right: '12px', display: 'flex', gap: '4px' }}>
                    <button className="adm-action-btn adm-action-btn--edit" style={{ padding: '4px 8px' }} onClick={() => openEditGuide(g)}><Edit3 size={13} /></button>
                    {user.role === 'admin' && (
                      <button className="adm-action-btn adm-action-btn--delete" style={{ padding: '4px 8px' }} onClick={() => handleDeleteGuide(g.guide_id)}><Trash2 size={13} /></button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Schedule Timeline */}
        <div className="adm-schedule-panel">
          <h3 className="adm-sub-title"><Calendar size={18} /> Lịch trình & Phân công</h3>
          {schedules.length === 0 ? (
            <EmptyState icon={Calendar} message="Không có tour nào đang được phân công" />
          ) : (
            <div className="adm-schedule-list">
              {schedules.map(s => (
                <div key={s.id} className="adm-schedule-item">
                  <div className="adm-schedule-item__timeline">
                    <div className="adm-schedule-item__dot"></div>
                    <div className="adm-schedule-item__line"></div>
                  </div>
                  <div className="adm-schedule-item__content">
                    <div className="adm-schedule-item__header">
                      <span className="adm-schedule-item__guide">{s.guide_name}</span>
                      <span className={`adm-badge adm-badge--${s.status}`}>
                        {s.status === 'assigned' ? 'Đã phân công' : s.status === 'completed' ? 'Hoàn thành' : s.status}
                      </span>
                    </div>
                    <span className="adm-schedule-item__tour"><Compass size={14} /> {s.tour_name}</span>
                    <span className="adm-schedule-item__dates">
                      <Calendar size={13} /> Lịch: {s.start_date} → {s.end_date}
                    </span>
                    <button className="adm-schedule-item__delete" onClick={() => handleDeleteSchedule(s.id)} title="Xóa lịch phân công">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ASSIGN GUIDE MODAL */}
      <AdminModal show={showAssignModal} onClose={() => setShowAssignModal(false)} title="Phân công Hướng dẫn viên" width="540px">
        <form onSubmit={handleAssignGuide} className="adm-form">
          <div className="adm-form__group">
            <label className="adm-form__label">Chọn Hướng dẫn viên</label>
            <select className="adm-form__select" required value={assignGuideId} onChange={e => setAssignGuideId(e.target.value)}>
              <option value="">-- Chọn HDV --</option>
              {guides.filter(g => g.guide_status === 'active').map(g => (
                <option key={g.guide_id} value={g.guide_id}>{g.full_name} ({g.languages})</option>
              ))}
            </select>
          </div>
          <div className="adm-form__group">
            <label className="adm-form__label">Chọn Tour du lịch</label>
            <select className="adm-form__select" required value={assignTourId} onChange={e => setAssignTourId(e.target.value)}>
              <option value="">-- Chọn Tour --</option>
              {tours.filter(t => t.status === 'active').map(t => (
                <option key={t.id} value={t.id}>{t.name} ({t.duration})</option>
              ))}
            </select>
          </div>
          <div className="adm-form__row">
            <div className="adm-form__group">
              <label className="adm-form__label">Ngày khởi hành</label>
              <input className="adm-form__input" type="date" required value={assignStart} onChange={e => setAssignStart(e.target.value)} />
            </div>
            <div className="adm-form__group">
              <label className="adm-form__label">Ngày kết thúc</label>
              <input className="adm-form__input" type="date" required value={assignEnd} onChange={e => setAssignEnd(e.target.value)} />
            </div>
          </div>
          <div className="adm-form__actions">
            <button type="submit" className="adm-btn-primary"><CheckCircle size={18} /> Phân công</button>
            <button type="button" className="adm-btn-secondary" onClick={() => setShowAssignModal(false)}>Hủy</button>
          </div>
        </form>
      </AdminModal>

      {/* GUIDE PROFILE MODAL */}
      <AdminModal show={showGuideModal} onClose={() => setShowGuideModal(false)} title={editGuide ? 'Sửa hồ sơ Hướng dẫn viên' : 'Thêm Hướng dẫn viên mới'} width="560px">
        <form onSubmit={handleSaveGuide} className="adm-form">
          
          {!editGuide && (
            <div className="adm-form__group">
              <div style={{ display: 'flex', gap: '16px', marginBottom: '8px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', fontWeight: 700, color: '#00314a', cursor: 'pointer' }}>
                  <input type="radio" checked={!createNewAcc} onChange={() => setCreateNewAcc(false)} /> Chọn tài khoản hiện có
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', fontWeight: 700, color: '#00314a', cursor: 'pointer' }}>
                  <input type="radio" checked={createNewAcc} onChange={() => setCreateNewAcc(true)} /> Tạo tài khoản mới
                </label>
              </div>

              {!createNewAcc ? (
                <>
                  <label className="adm-form__label">Liên kết tài khoản người dùng</label>
                  <select className="adm-form__select" value={guideUserId} onChange={e => setGuideUserId(e.target.value)}>
                    <option value="">-- Chọn tài khoản (Role: Guide) --</option>
                    {candidateUsers.map(u => (
                      <option key={u.id} value={u.id}>{u.full_name} ({u.username})</option>
                    ))}
                  </select>
                </>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', background: '#f8fafc', padding: '16px', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
                  <div className="adm-form__row">
                    <div className="adm-form__group">
                      <label className="adm-form__label">Tên đăng nhập</label>
                      <input className="adm-form__input" type="text" value={username} onChange={e => setUsername(e.target.value)} />
                    </div>
                    <div className="adm-form__group">
                      <label className="adm-form__label">Mật khẩu</label>
                      <input className="adm-form__input" type="password" value={password} onChange={e => setPassword(e.target.value)} />
                    </div>
                  </div>
                  <div className="adm-form__group">
                    <label className="adm-form__label">Họ và tên</label>
                    <input className="adm-form__input" type="text" value={fullName} onChange={e => setFullName(e.target.value)} />
                  </div>
                  <div className="adm-form__row">
                    <div className="adm-form__group">
                      <label className="adm-form__label">Email</label>
                      <input className="adm-form__input" type="email" value={email} onChange={e => setEmail(e.target.value)} />
                    </div>
                    <div className="adm-form__group">
                      <label className="adm-form__label">Số điện thoại</label>
                      <input className="adm-form__input" type="text" value={phone} onChange={e => setPhone(e.target.value)} />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="adm-form__row">
            <div className="adm-form__group">
              <label className="adm-form__label">Ngôn ngữ</label>
              <input className="adm-form__input" type="text" placeholder="VD: Tiếng Anh, Tiếng Nhật" required value={guideLangs} onChange={e => setGuideLangs(e.target.value)} />
            </div>
            <div className="adm-form__group">
              <label className="adm-form__label">Chuyên môn</label>
              <input className="adm-form__input" type="text" placeholder="VD: Leo núi, Văn hóa lịch sử" required value={guideSpecialty} onChange={e => setGuideSpecialty(e.target.value)} />
            </div>
          </div>

          {editGuide && (
            <div className="adm-form__group">
              <label className="adm-form__label">Trạng thái làm việc</label>
              <select className="adm-form__select" value={guideStatus} onChange={e => setGuideStatus(e.target.value)}>
                <option value="active">Đang hoạt động (Sẵn sàng)</option>
                <option value="inactive">Nghỉ phép / Bận</option>
              </select>
            </div>
          )}

          <div className="adm-form__actions">
            <button type="submit" className="adm-btn-primary"><CheckCircle size={18} /> Lưu hồ sơ</button>
            <button type="button" className="adm-btn-secondary" onClick={() => setShowGuideModal(false)}>Hủy</button>
          </div>
        </form>
      </AdminModal>
    </AdminLayout>
  );
}

/* ========================================================
   6. ADMIN ACCOUNTS
======================================================== */
export function AdminAccounts({ user }) {
  const [users, setUsers] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [filterRole, setFilterRole] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  // Add user states
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newFullName, setNewFullName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newRole, setNewRole] = useState('customer');

  // Edit user states
  const [editingUser, setEditingUser] = useState(null);
  const [editFullName, setEditFullName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editRole, setEditRole] = useState('customer');
  const [editPassword, setEditPassword] = useState('');

  useEffect(() => {
    if (!user) { navigate('/login?redirect=admin/accounts'); return; }
    if (user.role !== 'admin' && user.role !== 'staff') { navigate('/'); return; }
    loadUsers();
  }, [user, navigate]);

  const loadUsers = () => {
    apiFetch('/api/auth/users').then(setUsers).catch(console.error);
  };

  const handleLogout = () => { localStorage.removeItem('token'); window.location.href = '/login'; };

  const handleAddUser = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/api/auth/users', {
        method: 'POST',
        body: JSON.stringify({
          username: newUsername, password: newPassword, fullName: newFullName,
          email: newEmail, phone: newPhone, role: newRole
        })
      });
      setShowAddModal(false);
      setNewUsername(''); setNewPassword(''); setNewFullName(''); setNewEmail(''); setNewPhone(''); setNewRole('customer');
      loadUsers();
    } catch (err) {
      alert(err.message);
    }
  };

  const openEditUser = (u) => {
    setEditingUser(u);
    setEditFullName(u.full_name);
    setEditEmail(u.email);
    setEditPhone(u.phone || '');
    setEditRole(u.role);
    setEditPassword('');
    setShowEditModal(true);
  };

  const handleUpdateUser = async (e) => {
    e.preventDefault();
    const payload = {
      fullName: editFullName, email: editEmail, phone: editPhone, role: editRole,
      ...(editPassword && { password: editPassword })
    };
    try {
      await apiFetch(`/api/auth/users/${editingUser.id}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
      setShowEditModal(false);
      loadUsers();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa tài khoản này? Mọi thông tin liên kết có thể bị ảnh hưởng.')) return;
    try {
      await apiFetch(`/api/auth/users/${id}`, { method: 'DELETE' });
      loadUsers();
    } catch (err) {
      alert(err.message);
    }
  };

  const filteredUsers = users
    .filter(u => filterRole === 'all' || u.role === filterRole)
    .filter(u => !searchTerm || u.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) || u.username?.toLowerCase().includes(searchTerm.toLowerCase()) || u.email?.toLowerCase().includes(searchTerm.toLowerCase()));

  const roleTabs = [
    { key: 'all', label: 'Tất cả' },
    { key: 'admin', label: 'Admin' },
    { key: 'staff', label: 'Nhân viên' },
    { key: 'guide', label: 'HDV' },
    { key: 'customer', label: 'Khách hàng' },
  ];

  const getRoleInfo = (role) => {
    switch (role) {
      case 'admin': return { label: 'Quản trị viên', color: '#dc2626' };
      case 'staff': return { label: 'Nhân viên', color: '#4EC8A8' };
      case 'guide': return { label: 'Hướng dẫn viên', color: '#F59E0B' };
      default: return { label: 'Khách hàng', color: '#2090C8' };
    }
  };

  return (
    <AdminLayout user={user} onLogout={handleLogout} title="Quản lý Tài khoản" subtitle="Danh sách người dùng và phân quyền hệ thống">
      {/* Filter & Actions */}
      <div className="adm-filter-bar">
        <div className="adm-filter-pills">
          {roleTabs.map(t => (
            <button key={t.key} className={`adm-filter-pill ${filterRole === t.key ? 'adm-filter-pill--active' : ''}`} onClick={() => setFilterRole(t.key)}>
              {t.label}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginLeft: 'auto' }}>
          <div className="adm-search-box">
            <Search size={16} />
            <input type="text" placeholder="Tìm tài khoản..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
          </div>
          <button className="adm-btn-primary" onClick={() => setShowAddModal(true)}>
            <Plus size={18} /> Thêm mới
          </button>
        </div>
      </div>

      {/* Accounts Table */}
      <div className="adm-table-wrapper">
        <table className="adm-table">
          <thead>
            <tr>
              <th><Hash size={14} /> ID</th>
              <th>Tài khoản</th>
              <th>Họ và tên</th>
              <th><Mail size={14} /> Email</th>
              <th><Phone size={14} /> SĐT</th>
              <th>Vai trò</th>
              <th>Ngày tạo</th>
              <th>Hành động</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.length === 0 ? (
              <tr><td colSpan="8" style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>Không tìm thấy tài khoản tương ứng</td></tr>
            ) : (
              filteredUsers.map(u => {
                const roleInfo = getRoleInfo(u.role);
                return (
                  <tr key={u.id}>
                    <td className="adm-table__id">#{u.id}</td>
                    <td className="adm-table__bold">{u.username}</td>
                    <td>{u.full_name}</td>
                    <td>{u.email}</td>
                    <td>{u.phone || '—'}</td>
                    <td>
                      <span className="adm-role-badge" style={{ background: roleInfo.color + '18', color: roleInfo.color }}>
                        {roleInfo.label}
                      </span>
                    </td>
                    <td>{new Date(u.created_at).toLocaleDateString('vi-VN')}</td>
                    <td>
                      <div className="adm-table__actions">
                        <button className="adm-action-btn adm-action-btn--edit" title="Sửa" onClick={() => openEditUser(u)}><Edit3 size={15} /></button>
                        {u.id !== user.id && (
                          <button className="adm-action-btn adm-action-btn--delete" title="Xóa" onClick={() => handleDeleteUser(u.id)}>
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Add User Modal */}
      <AdminModal show={showAddModal} onClose={() => setShowAddModal(false)} title="Thêm tài khoản mới" width="560px">
        <form onSubmit={handleAddUser} className="adm-form">
          <div className="adm-form__row">
            <div className="adm-form__group">
              <label className="adm-form__label">Tên đăng nhập</label>
              <input className="adm-form__input" type="text" required value={newUsername} onChange={e => setNewUsername(e.target.value)} />
            </div>
            <div className="adm-form__group">
              <label className="adm-form__label">Mật khẩu</label>
              <input className="adm-form__input" type="password" required value={newPassword} onChange={e => setNewPassword(e.target.value)} />
            </div>
          </div>
          <div className="adm-form__group">
            <label className="adm-form__label">Họ và tên</label>
            <input className="adm-form__input" type="text" required value={newFullName} onChange={e => setNewFullName(e.target.value)} />
          </div>
          <div className="adm-form__row">
            <div className="adm-form__group">
              <label className="adm-form__label">Email</label>
              <input className="adm-form__input" type="email" required value={newEmail} onChange={e => setNewEmail(e.target.value)} />
            </div>
            <div className="adm-form__group">
              <label className="adm-form__label">Số điện thoại</label>
              <input className="adm-form__input" type="text" value={newPhone} onChange={e => setNewPhone(e.target.value)} />
            </div>
          </div>
          <div className="adm-form__group">
            <label className="adm-form__label">Vai trò</label>
            <select className="adm-form__select" value={newRole} onChange={e => setNewRole(e.target.value)}>
              <option value="customer">Khách hàng</option>
              <option value="staff">Nhân viên</option>
              <option value="guide">Hướng dẫn viên</option>
              <option value="admin">Quản trị viên</option>
            </select>
          </div>
          <div className="adm-form__actions">
            <button type="submit" className="adm-btn-primary"><Plus size={18} /> Tạo tài khoản</button>
            <button type="button" className="adm-btn-secondary" onClick={() => setShowAddModal(false)}>Hủy</button>
          </div>
        </form>
      </AdminModal>

      {/* Edit User Modal */}
      <AdminModal show={showEditModal} onClose={() => setShowEditModal(false)} title="Chỉnh sửa tài khoản" width="560px">
        <form onSubmit={handleUpdateUser} className="adm-form">
          <div className="adm-form__group">
            <label className="adm-form__label">Họ và tên</label>
            <input className="adm-form__input" type="text" required value={editFullName} onChange={e => setEditFullName(e.target.value)} />
          </div>
          <div className="adm-form__row">
            <div className="adm-form__group">
              <label className="adm-form__label">Email</label>
              <input className="adm-form__input" type="email" required value={editEmail} onChange={e => setEditEmail(e.target.value)} />
            </div>
            <div className="adm-form__group">
              <label className="adm-form__label">Số điện thoại</label>
              <input className="adm-form__input" type="text" value={editPhone} onChange={e => setEditPhone(e.target.value)} />
            </div>
          </div>
          <div className="adm-form__row">
            <div className="adm-form__group">
              <label className="adm-form__label">Vai trò</label>
              <select className="adm-form__select" value={editRole} onChange={e => setEditRole(e.target.value)}>
                <option value="customer">Khách hàng</option>
                <option value="staff">Nhân viên</option>
                <option value="guide">Hướng dẫn viên</option>
                <option value="admin">Quản trị viên</option>
              </select>
            </div>
            <div className="adm-form__group">
              <label className="adm-form__label">Đổi mật khẩu (Để trống nếu giữ nguyên)</label>
              <input className="adm-form__input" type="password" placeholder="Mật khẩu mới..." value={editPassword} onChange={e => setEditPassword(e.target.value)} />
            </div>
          </div>
          <div className="adm-form__actions">
            <button type="submit" className="adm-btn-primary"><CheckCircle size={18} /> Lưu thay đổi</button>
            <button type="button" className="adm-btn-secondary" onClick={() => setShowEditModal(false)}>Hủy</button>
          </div>
        </form>
      </AdminModal>
    </AdminLayout>
  );
}

/* ========================================================
   7. ADMIN STATISTICS (Thống kê nâng cao chuyên biệt)
======================================================== */
export function AdminStatistics({ user }) {
  const [data, setData] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) { navigate('/login?redirect=admin/statistics'); return; }
    if (user.role !== 'admin' && user.role !== 'staff') { navigate('/'); return; }
    apiFetch('/api/dashboard/stats/advanced').then(setData).catch(console.error);
  }, [user, navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    window.location.href = '/login';
  };

  if (!data) return (
    <div className="adm-loading">
      <div className="adm-loading__spinner"></div>
      <p>Đang xử lý phân tích dữ liệu nâng cao…</p>
    </div>
  );

  const { monthlyStats, categoryStats, topTours, popularDestinations, guideWorkloads } = data;

  // 1. Bar Chart Calculations
  const maxRevenue = Math.max(...monthlyStats.map(m => m.revenue), 1000000);

  // 2. Donut Chart Calculations
  const totalCatRevenue = categoryStats.reduce((sum, c) => sum + c.revenue, 0);
  const catColors = ['#bef264', '#95d78d', '#75c995', '#52b69c', '#31a2a6', '#1989ae'];
  
  let accumulatedPercent = 0;
  const donutGradientParts = categoryStats.map((c, idx) => {
    const percent = totalCatRevenue > 0 ? (c.revenue / totalCatRevenue) * 100 : 0;
    const start = accumulatedPercent;
    const end = accumulatedPercent + percent;
    accumulatedPercent = end;
    return `${catColors[idx % catColors.length]} ${start}% ${end}%`;
  });
  const conicGradientStyle = {
    background: donutGradientParts.length > 0 
      ? `conic-gradient(${donutGradientParts.join(', ')})` 
      : '#cbd5e1'
  };

  // 3. Progress Bar Max values
  const maxTourBookings = Math.max(...topTours.map(t => t.bookings_count), 1);
  const maxDestBookings = Math.max(...popularDestinations.map(d => d.bookings_count), 1);

  return (
    <AdminLayout user={user} onLogout={handleLogout} title="Báo cáo & Thống kê" subtitle="Phân tích chuyên sâu doanh số và hiệu suất vận hành">
      
      {/* Header Actions */}
      <div className="adm-filter-bar" style={{ justifyContent: 'space-between' }}>
        <span className="adm-results-count">Số liệu cập nhật thời gian thực</span>
        <button className="adm-btn-primary" onClick={() => window.print()}>
          <FileText size={18} /> In báo cáo (PDF)
        </button>
      </div>

      {/* Row 1: Bar Chart (Monthly Revenue) */}
      <div className="adm-widget-card" style={{ marginBottom: '28px' }}>
        <h4 className="adm-sub-title"><TrendingUp size={18} /> Doanh thu du lịch 12 tháng gần nhất</h4>
        <div className="adm-bar-chart">
          {monthlyStats.length === 0 ? (
            <div style={{ margin: 'auto', color: '#94a3b8', fontWeight: 600 }}>Chưa ghi nhận doanh thu</div>
          ) : (
            monthlyStats.map((m, idx) => {
              const heightPercent = `${(m.revenue / maxRevenue) * 75 + 10}%`; // Cap at 85%
              return (
                <div key={idx} className="adm-bar-col">
                  <span className="adm-bar-val">{parseFloat(m.revenue).toLocaleString('vi-VN')} đ</span>
                  <div className="adm-bar-fill" style={{ height: heightPercent }}></div>
                  <span className="adm-bar-label">{m.month}</span>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Row 2: Two Column (Donut Chart & Guides Performance) */}
      <div className="adm-stats-grid">
        {/* Left Column: Donut Chart Category Breakdown */}
        <div className="adm-widget-card">
          <h4 className="adm-sub-title"><DollarSign size={18} /> Doanh thu theo Danh mục Tour</h4>
          {categoryStats.length === 0 ? (
            <EmptyState icon={DollarSign} message="Chưa có dữ liệu phân loại" />
          ) : (
            <div className="adm-donut-chart">
              <div className="adm-donut-graphic" style={conicGradientStyle}>
                <div className="adm-donut-hole">
                  <span className="adm-donut-hole-val">{parseFloat(totalCatRevenue).toLocaleString('vi-VN')}</span>
                  <span className="adm-donut-hole-lbl">Doanh thu</span>
                </div>
              </div>
              
              <div className="adm-donut-legends">
                {categoryStats.map((c, idx) => {
                  const percent = totalCatRevenue > 0 ? (c.revenue / totalCatRevenue) * 100 : 0;
                  return (
                    <div key={idx} className="adm-donut-legend">
                      <div className="adm-donut-legend-info">
                        <div className="adm-donut-color" style={{ background: catColors[idx % catColors.length] }}></div>
                        <span>{c.category_name}</span>
                      </div>
                      <span className="adm-donut-percent">{percent.toFixed(1)}%</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Guide Performance */}
        <div className="adm-widget-card">
          <h4 className="adm-sub-title"><Users size={18} /> Hiệu suất dẫn đoàn của HDV</h4>
          {guideWorkloads.length === 0 ? (
            <EmptyState icon={Users} message="Chưa có thông tin phân công HDV" />
          ) : (
            <div className="adm-widget-list">
              {guideWorkloads.map((g, idx) => (
                <div key={idx} className="adm-widget-item">
                  <div className="adm-widget-info">
                    <span className="adm-widget-name">{g.guide_name}</span>
                    <span className="adm-widget-sub">Hướng dẫn viên lữ hành</span>
                  </div>
                  <span className="adm-badge adm-badge--completed" style={{ fontSize: '0.82rem' }}>
                    {g.assignments_count} lượt dẫn đoàn
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Row 3: Two Column lists (Popular Tours & Destinations) */}
      <div className="adm-stats-grid">
        {/* Top Tours */}
        <div className="adm-widget-card">
          <h4 className="adm-sub-title"><Compass size={18} /> Top 5 Tours bán chạy nhất</h4>
          {topTours.length === 0 ? (
            <EmptyState icon={Compass} message="Chưa có tour nào được đặt" />
          ) : (
            <div className="adm-widget-list" style={{ marginTop: '8px' }}>
              {topTours.map((t, idx) => {
                const percent = (t.bookings_count / maxTourBookings) * 100;
                return (
                  <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', fontWeight: 700 }}>
                      <span style={{ color: '#00314a' }}>{t.tour_name}</span>
                      <span style={{ color: '#15803d' }}>{t.bookings_count} lượt đặt</span>
                    </div>
                    <div className="adm-progress-bar">
                      <div className="adm-progress-fill" style={{ width: `${percent}%` }}></div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Top Destinations */}
        <div className="adm-widget-card">
          <h4 className="adm-sub-title"><MapPin size={18} /> Top 5 Điểm đến hấp dẫn nhất</h4>
          {popularDestinations.length === 0 ? (
            <EmptyState icon={MapPin} message="Chưa có dữ liệu địa danh du lịch" />
          ) : (
            <div className="adm-widget-list" style={{ marginTop: '8px' }}>
              {popularDestinations.map((d, idx) => {
                const percent = (d.bookings_count / maxDestBookings) * 100;
                return (
                  <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', fontWeight: 700 }}>
                      <span style={{ color: '#00314a' }}>{d.destination_name}</span>
                      <span style={{ color: '#15803d' }}>{d.bookings_count} lượt đặt</span>
                    </div>
                    <div className="adm-progress-bar">
                      <div className="adm-progress-fill" style={{ width: `${percent}%`, background: 'linear-gradient(90deg, #1989ae, #52b69c)' }}></div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
