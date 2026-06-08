import React, { useState, useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, Link, useNavigate, useParams, useSearchParams, useLocation } from 'react-router-dom';
import { 
  MapPin, Calendar, Users, Search, Bell, LogOut, LogIn, User, Plus, Trash, Edit, 
  TrendingUp, DollarSign, CheckCircle, Clock, XCircle, Info, Shield, ArrowRight, ChevronRight, Compass,
  ChevronDown, ArrowLeft, ChevronLeft
} from 'lucide-react';
import {
  AdminDashboard, AdminBookings, AdminTours, AdminAddTour, AdminGuides, AdminAccounts, AdminStatistics
} from './Admin.jsx';

// API Fetch Helper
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

export function CompanyFooter() {
  return (
    <div className="footer-silhouette-container">
      {/* SVG Silhouette Travel Divider (Ảnh 4) */}
      <svg className="footer-silhouette-svg" viewBox="0 0 1440 90" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        {/* Base wavy terrain */}
        <path d="M0,90 L1440,90 L1440,55 C1380,45 1300,65 1200,50 C1100,35 1040,55 960,40 C880,25 800,60 720,45 C640,30 560,55 480,35 C400,15 320,50 240,40 C160,30 80,50 0,35 Z" />
        
        {/* Pine trees (Triangles) */}
        <polygon points="50,25 42,48 58,48" />
        <polygon points="58,20 48,48 68,48" />
        <polygon points="70,30 63,50 77,50" />
        <polygon points="450,22 442,43 458,43" />
        <polygon points="480,20 470,45 490,45" />
        <polygon points="850,28 843,48 857,48" />
        <polygon points="880,25 871,50 889,50" />
        <polygon points="1150,30 1142,55 1158,55" />
        <polygon points="1170,25 1160,55 1180,55" />

        {/* Pagoda landmark */}
        <path d="M140,50 L160,50 L158,42 L164,42 L164,38 L160,38 L157,32 L161,32 L161,28 L150,28 L150,32 L154,32 L151,38 L147,38 L147,42 L153,42 Z" />
        
        {/* Eiffel Tower landmark */}
        <path d="M640,65 L660,65 L654,42 L657,42 L657,38 L653,38 L651,10 L649,10 L647,38 L643,38 L643,42 L646,42 Z M646,42 L654,42 L652,55 L648,55 Z" />
        
        {/* Skyscrapers / City Buildings */}
        <rect x="1010" y="30" width="16" height="25" />
        <rect x="1030" y="20" width="12" height="35" />
        <rect x="1046" y="25" width="14" height="30" />
        <polygon points="1036,10 1030,20 1042,20" />

        {/* Hot Air Balloon floating */}
        <path d="M320,10 C326,10 330,14 330,20 C330,26 325,31 322,33 L322,35 L318,35 L318,33 C315,31 310,26 310,20 C310,14 314,10 320,10 Z M319,36 L321,36 L321,38 L319,38 Z" />
        
        {/* Airplane flying */}
        <path d="M1300,15 L1310,18 L1302,21 L1301,25 L1299,25 L1300,21 L1295,19 Z" />
      </svg>
      
      <footer className="footer" style={{ width: '100%' }}>
        <div className="container footer-grid">
          <div className="footer-col">
            <h4>DEVMASTER TRAVEL</h4>
            <p>Hệ thống đặt chỗ và quản lý du lịch trực tuyến hiện đại hàng đầu Việt Nam.</p>
            <p>Mô hình liên kết đào tạo doanh nghiệp và cung cấp nhân sự Công nghệ thông tin.</p>
          </div>
          <div className="footer-col">
            <h4>Liên kết nhanh</h4>
            <ul>
              <li><Link to="/">Trang chủ</Link></li>
              <li><Link to="/destinations">Điểm đến nổi bật</Link></li>
              <li><Link to="/landmarks">Địa danh tiêu biểu</Link></li>
              <li><Link to="/tours">Tours du lịch</Link></li>
              <li><Link to="/footer-preview">Xem chân trang</Link></li>
              <li><Link to="/login">Cổng nội bộ nhân viên</Link></li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>Văn phòng công ty</h4>
            <p>Tầng 6 - Tòa nhà Viện Công nghệ</p>
            <p>25 Vũ Ngọc Phan, Láng Hạ, Đống Đa, Hà Nội</p>
            <p>Email: contact@devmaster.edu.vn</p>
            <p>Điện thoại: 0978.611.889</p>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Devmaster. Đề tài thực tập tốt nghiệp Nhóm 03 - Sinh viên Nguyễn Minh Tuấn.</p>
        </div>
      </footer>
    </div>
  );
}

function FooterWrapper() {
  const location = useLocation();
  if (location.pathname === '/') return null;
  return <CompanyFooter />;
}

export default function App() {
  const [user, setUser] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [showNotif, setShowNotif] = useState(false);
  const [loading, setLoading] = useState(true);

  // Check auth status on load
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const profile = await apiFetch('/api/auth/me');
          setUser(profile);
          // Load initial notifications
          const notifs = await apiFetch('/api/notifications');
          setNotifications(notifs);
        } catch (err) {
          console.error('Session expired', err);
          localStorage.removeItem('token');
          setUser(null);
        }
      }
      setLoading(false);
    };
    checkAuth();
  }, []);

  // Poll notifications
  useEffect(() => {
    if (!user) return;
    const interval = setInterval(async () => {
      try {
        const notifs = await apiFetch('/api/notifications');
        setNotifications(notifs);
      } catch (err) {
        console.error('Notification error', err);
      }
    }, 15000);
    return () => clearInterval(interval);
  }, [user]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setNotifications([]);
    setShowNotif(false);
  };

  const markAllRead = async () => {
    try {
      await apiFetch('/api/notifications/read', { method: 'PUT' });
      setNotifications(prev => prev.map(n => ({ ...n, is_read: 1 })));
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#090d16', color: '#ffffff' }}>
        <h2>Đang tải hệ thống...</h2>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <AppContent
        user={user}
        setUser={setUser}
        notifications={notifications}
        setNotifications={setNotifications}
        showNotif={showNotif}
        setShowNotif={setShowNotif}
        handleLogout={handleLogout}
        markAllRead={markAllRead}
      />
    </BrowserRouter>
  );
}

function AppContent({ user, setUser, notifications, setNotifications, showNotif, setShowNotif, handleLogout, markAllRead }) {
  const location = useLocation();
  const isHome = location.pathname === '/';
  const isAdmin = location.pathname.startsWith('/admin');
  const unreadCount = notifications.filter(n => n.is_read === 0).length;

  // Admin routes use their own layout (sidebar + header), so skip navbar/footer
  if (isAdmin) {
    return (
      <Routes>
        <Route path="/admin" element={<AdminDashboard user={user} />} />
        <Route path="/admin/statistics" element={<AdminStatistics user={user} />} />
        <Route path="/admin/bookings" element={<AdminBookings user={user} />} />
        <Route path="/admin/tours" element={<AdminTours user={user} />} />
        <Route path="/admin/tours/new" element={<AdminAddTour user={user} />} />
        <Route path="/admin/guides" element={<AdminGuides user={user} />} />
        <Route path="/admin/accounts" element={<AdminAccounts user={user} />} />
      </Routes>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      
      {/* Navigation Bar */}
      <nav className={`navbar ${isHome ? 'transparent' : ''}`}>
        <div className="container nav-container">
          <Link to="/" className="logo">
            <MapPin size={24} />
            <span>Devmaster Travel</span>
          </Link>
          
          <ul className="nav-links">
            <li>
              <Link to="/" className="nav-item">Trang chủ</Link>
            </li>
            <li>
              <Link to="/destinations" className="nav-item">Điểm đến nổi bật</Link>
            </li>
            <li>
              <Link to="/landmarks" className="nav-item">Địa danh tiêu biểu</Link>
            </li>
            <li>
              <Link to="/tours" className="nav-item">Tours du lịch</Link>
            </li>
            
            {user ? (
              <>
                {user.role === 'admin' || user.role === 'staff' ? (
                  <li>
                    <Link to="/admin" className="nav-item">
                      <Shield size={16} />
                      <span>Quản trị viên</span>
                    </Link>
                  </li>
                ) : user.role === 'guide' ? (
                  <li>
                    <Link to="/guide" className="nav-item">
                      <Calendar size={16} />
                      <span>Lịch dẫn đoàn</span>
                    </Link>
                  </li>
                ) : (
                  <li>
                    <Link to="/dashboard" className="nav-item">
                      <User size={16} />
                      <span>Đơn hàng của tôi</span>
                    </Link>
                  </li>
                )}

                {/* Notification Bell */}
                <li style={{ position: 'relative' }}>
                  <button className="notification-bell" onClick={() => {
                    setShowNotif(!showNotif);
                    if (!showNotif && unreadCount > 0) markAllRead();
                  }}>
                    <Bell size={20} />
                    {unreadCount > 0 && <span className="bell-badge">{unreadCount}</span>}
                  </button>

                  {showNotif && (
                    <div className="notif-dropdown">
                      <div className="notif-header">
                        <h4>Thông báo</h4>
                        <button style={{ fontSize: '0.8rem', color: '#06b6d4' }} onClick={markAllRead}>Đọc tất cả</button>
                      </div>
                      <div style={{ maxHeight: '250px', overflowY: 'auto' }}>
                        {notifications.length === 0 ? (
                          <p style={{ color: '#9ca3af', fontSize: '0.85rem', textAlign: 'center', padding: '15px' }}>Không có thông báo mới</p>
                        ) : (
                          notifications.map(n => (
                            <div key={n.id} className={`notif-item ${n.is_read === 0 ? 'unread' : ''}`}>
                              <span className="notif-item-text">{n.message}</span>
                              <span className="notif-item-time">{new Date(n.created_at).toLocaleString('vi-VN')}</span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </li>

                <li>
                  <button onClick={handleLogout} className="btn btn-secondary" style={{ padding: '0.5rem 1rem' }}>
                    <LogOut size={16} />
                    <span>Đăng xuất</span>
                  </button>
                </li>
              </>
            ) : (
              <>
                <li>
                  <Link to="/login" className="btn btn-secondary" style={{ padding: '0.5rem 1rem' }}>
                    <LogIn size={16} />
                    <span>Đăng nhập</span>
                  </Link>
                </li>
                <li>
                  <Link to="/register" className="btn btn-primary" style={{ padding: '0.5rem 1rem' }}>Đăng ký</Link>
                </li>
              </>
            )}
          </ul>
        </div>
      </nav>

      {/* Routes */}
      <main style={{ flexGrow: 1 }}>
        <Routes>
          <Route path="/" element={<Home user={user} />} />
          <Route path="/destinations" element={<Destinations />} />
          <Route path="/landmarks" element={<Landmarks />} />
          <Route path="/tours" element={<Tours />} />
          <Route path="/tour/:id" element={<TourDetails user={user} />} />
          <Route path="/booking-success" element={<BookingSuccess />} />
          <Route path="/login" element={<Login setUser={setUser} />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<CustomerDashboard user={user} />} />
          {/* Admin routes handled separately above */}
          <Route path="/guide" element={<GuideDashboard user={user} />} />
          <Route path="/footer-preview" element={<FooterPreview />} />
        </Routes>
      </main>

      {/* Footer */}
      {!isHome && <CompanyFooter />}

      </div>
  );
}

/* ================= PAGE COMPONENTS ================= */

// HOME PAGE
function Home() {
  const [destinations, setDestinations] = useState([]);
  const [tours, setTours] = useState([]);
  const navigate = useNavigate();

  const sec1Ref = useRef(null);
  const sec2Ref = useRef(null);
  const sec3Ref = useRef(null);
  const sec4Ref = useRef(null);

  const [currentSlide, setCurrentSlide] = useState(0);
  const [tourSlideIndex, setTourSlideIndex] = useState(0);

  const slides = [
    {
      id: '01',
      subtitle: "Phiêu lưu",
      title: "ADVENTURE",
      desc: "Thiết kế hành trình dã ngoại, khám phá thế giới cùng chúng tôi.",
      image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1920&q=85",
      pins: [
        { label: "Là chính mình", detail: "với những cảm xúc mới" },
        { label: "Thiết kế hành trình dã ngoại", detail: "Khám phá cùng chúng tôi." },
        { label: "Là chính mình", detail: "với những cảm xúc mới" },
        { label: "Với cảm xúc mới", detail: "Hãy là chính mình" }
      ]
    },
    {
      id: '02',
      subtitle: "Kỳ vĩ",
      title: "SAPA VALLEY",
      desc: "Chinh phục đỉnh Fansipan và chiêm ngưỡng những thung lũng ruộng bậc thang xanh ngát.",
      image: "https://images.unsplash.com/photo-1508873699372-7aeab60b44ab?auto=format&fit=crop&w=1920&q=85",
      pins: [
        { label: "Đỉnh Fansipan", detail: "Chinh phục nóc nhà Đông Dương" },
        { label: "Bản Cát Cát", detail: "Văn hóa dân tộc H'Mông đặc sắc" },
        { label: "Cảnh sắc mộng mơ", detail: "Thung lũng Mường Hoa kì vĩ" },
        { label: "Thời tiết 4 mùa", detail: "Trải nghiệm độc đáo trong ngày" }
      ]
    },
    {
      id: '03',
      subtitle: "Thiên đường",
      title: "PHU QUOC ISLAND",
      desc: "Đắm mình trong làn nước biển trong vắt và bãi cát trắng mịn của đảo ngọc Phú Quốc.",
      image: "https://images.unsplash.com/photo-1583212292454-1fe6229603b7?auto=format&fit=crop&w=1920&q=85",
      pins: [
        { label: "Bãi Sao cát trắng", detail: "Bãi biển tự nhiên đẹp nhất" },
        { label: "Hoàng hôn biển ngọc", detail: "Ngắm hoàng hôn lộng lẫy" },
        { label: "Cáp treo vượt biển", detail: "Tuyến cáp treo dài kỷ lục" },
        { label: "Hải sản tươi ngon", detail: "Ẩm thực biển phong phú" }
      ]
    },
    {
      id: '04',
      subtitle: "Hiện đại",
      title: "TOKYO METROPOLIS",
      desc: "Khám phá thủ đô Tokyo - sự kết hợp hoàn hảo giữa nét cổ kính truyền thống và hiện đại.",
      image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1920&q=85",
      pins: [
        { label: "Tháp Tokyo lung linh", detail: "Biểu tượng rực rỡ sắc màu" },
        { label: "Giao lộ Shibuya", detail: "Nhịp sống sôi động nhộn nhịp" },
        { label: "Đền cổ Senso-ji", detail: "Nét lịch sử linh thiêng cổ kính" },
        { label: "Mùa hoa anh đào", detail: "Sắc hồng ngọt ngào khắp phố" }
      ]
    }
  ];

  // Auto-play effect
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [currentSlide]);

  // Navbar scroll active class effect
  useEffect(() => {
    const container = document.querySelector('.home-snap-container');
    if (!container) return;

    const handleScroll = () => {
      if (container.scrollTop > 50) {
        document.body.classList.add('nav-solid');
      } else {
        document.body.classList.remove('nav-solid');
      }
    };

    container.addEventListener('scroll', handleScroll);
    handleScroll();

    return () => {
      container.removeEventListener('scroll', handleScroll);
      document.body.classList.remove('nav-solid');
    };
  }, []);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const dests = await apiFetch('/api/destinations');
        setDestinations(dests);
        
        const activeTours = await apiFetch('/api/tours');
        setTours(activeTours.slice(0, 8)); // show top 8 latest for slider
      } catch (err) {
        console.error(err);
      }
    };
    loadHomeData();
  }, []);

  const scrollTo = (ref) => {
    if (ref.current) {
      ref.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="home-snap-container">
      
      {/* PHẦN 1: Hero Banner (Hình 1 / Hình 5.1) */}
      <div ref={sec1Ref} className="home-snap-section">
        <section className="hero" style={{ minHeight: '100vh', height: '100vh', width: '100%', padding: '0', paddingTop: '80px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          
          {/* Background Crossfade Layers */}
          {slides.map((slide, idx) => (
            <div
              key={slide.id}
              className="hero-background-layer"
              style={{
                backgroundImage: `linear-gradient(rgba(10, 25, 20, 0.35), rgba(5, 16, 18, 0.95)), url(${slide.image})`,
                opacity: currentSlide === idx ? 1 : 0,
              }}
            />
          ))}

          {/* Left vertical slider indicator */}
          <div className="hero-slider-indicator" style={{ top: '50%', transform: 'translateY(-50%)' }}>
            {slides.map((slide, idx) => (
              <React.Fragment key={slide.id}>
                <span 
                  className={currentSlide === idx ? 'active' : ''}
                  onClick={() => setCurrentSlide(idx)}
                >
                  {slide.id}
                </span>
                {idx === 0 && (
                  <div className="hero-slider-line">
                    <div 
                      className="hero-slider-line-progress"
                      style={{
                        top: `${currentSlide * 25}%`,
                        height: '25%',
                        transition: 'top 0.4s cubic-bezier(0.25, 1, 0.5, 1)'
                      }}
                    />
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>

          <div className="container hero-content" style={{ margin: 'auto' }}>
            <span key={`subtitle-${currentSlide}`} className="hero-subtitle animated-fade-in-up">
              {slides[currentSlide].subtitle}
            </span>
            <h1 key={`title-${currentSlide}`} className="hero-title animated-fade-in-up" style={{ fontSize: '7rem', fontWeight: 900, letterSpacing: '0.05em' }}>
              {slides[currentSlide].title}
            </h1>
            <p key={`desc-${currentSlide}`} className="hero-desc animated-fade-in-up" style={{ marginTop: '-15px', marginBottom: '30px', fontSize: '1.25rem', color: '#ffffff' }}>
              {slides[currentSlide].desc}
            </p>
          </div>

          {/* Hero bottom pins bar */}
          <div key={`pins-${currentSlide}`} className="hero-pins-bar animated-fade-in-up" style={{ animationDelay: '0.1s' }}>
            {slides[currentSlide].pins.map((pin, idx) => (
              <div key={idx} className="hero-pin-item">
                <div className="hero-pin-icon">
                  {idx % 2 === 0 ? <Compass size={18} /> : <MapPin size={18} />}
                </div>
                <div className="hero-pin-text">
                  <h5>{pin.label}</h5>
                  <p>{pin.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Hover Arrow Down */}
        <div className="scroll-arrow-trigger">
          <button className="scroll-down-arrow" onClick={() => scrollTo(sec2Ref)}>
            <ChevronDown size={28} />
          </button>
        </div>
      </div>

      {/* PHẦN 2: Wonders & Reasons (Hình 2 / Hình 5.2 & 5.11) */}
      <div ref={sec2Ref} className="home-snap-section home-sec-padding">
        <div className="container">
          <div className="section-title-wrap" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h2 className="section-title">Kỳ quan thiên nhiên</h2>
              <p className="section-subtitle-small">Chúng tôi mang lại những trải nghiệm chân thực nhất cho du khách khắp năm châu</p>
            </div>
            <div className="wonders-header-controls" style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <Link to="/tours" className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.9rem' }}>
                <span>Xem tất cả</span>
                <ChevronRight size={16} />
              </Link>
            </div>
          </div>
          
          <div className="destinations-capsules-grid" style={{ marginTop: '30px' }}>
            {destinations.slice(0, 6).map((d, index) => {
              const mockupTitles = [
                "Camel Hill", 
                "Havana Forest", 
                "Ghana Safari", 
                "Red Mountain", 
                "Tokyo City", 
                "Paris Dream"
              ];
              const title = mockupTitles[index] || d.name;
              const mockupSub = [
                "5 Tours - Từ 2.5Tr", 
                "5 Tours - Từ 4.5Tr", 
                "10 Tours - Từ 8.0Tr", 
                "4 Tours - Từ 3.5Tr", 
                "6 Tours - Từ 12.5Tr", 
                "8 Tours - Từ 18.0Tr"
              ];
              const sub = mockupSub[index] || "5 Tours - Từ 2.5Tr";
              return (
                <div key={d.id} className="destination-capsule-card" onClick={() => navigate(`/tours?destination=${d.id}`)}>
                  <div className="destination-capsule">
                    <div className="destination-capsule-img-wrap">
                      <img src={d.image_url} alt={d.name} />
                    </div>
                    <div className="destination-capsule-badge">
                      <Compass size={20} />
                    </div>
                  </div>
                  <div className="destination-capsule-info">
                    <h3 className="destination-capsule-title">{title}</h3>
                    <p className="destination-capsule-sub">{sub}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="reasons-grid" style={{ marginTop: '75px' }}>
            <div className="reason-item">
              <div className="reason-icon-wrap">
                <CheckCircle size={32} />
              </div>
              <h4>Đã được kiểm chứng</h4>
              <p>Được tin tưởng bởi hơn 20 triệu du khách trên toàn cầu.</p>
            </div>
            
            <div className="reason-item">
              <div className="reason-icon-wrap">
                <Users size={32} />
              </div>
              <h4>Hỗ trợ tận tâm</h4>
              <p>Hỗ trợ 24/7 qua điện thoại, email hoặc box chat bất kể khi nào.</p>
            </div>
            
            <div className="reason-item">
              <div className="reason-icon-wrap">
                <TrendingUp size={32} />
              </div>
              <h4>Đối tác du lịch trọn gói</h4>
              <p>Mọi dịch vụ từ A-Z đều được lo chu toàn cho chuyến đi của bạn!</p>
            </div>
          </div>
        </div>

        {/* Hover Arrow Down */}
        <div className="scroll-arrow-trigger">
          <button className="scroll-down-arrow" onClick={() => scrollTo(sec3Ref)}>
            <ChevronDown size={28} />
          </button>
        </div>
      </div>

      {/* PHẦN 3: Vacation Perfect & Explore (Hình 3 / Hình 5.3 & 5.12) */}
      <div ref={sec3Ref} className="home-snap-section home-sec-padding">
        <div className="container">
          <div className="vacation-perfect-section" style={{ padding: '0', marginBottom: '40px' }}>
            <div className="vacation-gallery" style={{ height: '360px' }}>
              <div className="gallery-col gallery-col-1">
                <div className="gallery-img-wrap img-tall" style={{ height: '230px' }}>
                  <img src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=80" alt="Mountain peak" />
                </div>
                <div className="gallery-img-wrap img-short" style={{ height: '115px' }}>
                  <img src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80" alt="Winding road" />
                </div>
              </div>
              <div className="gallery-col gallery-col-2">
                <div className="gallery-img-wrap img-short" style={{ height: '115px' }}>
                  <img src="https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?auto=format&fit=crop&w=600&q=80" alt="Forest river" />
                </div>
                <div className="gallery-img-wrap img-tall" style={{ height: '230px' }}>
                  <img src="https://images.unsplash.com/photo-1502082553048-f009c37129b9?auto=format&fit=crop&w=600&q=80" alt="Cave waterfall" />
                </div>
              </div>
            </div>
            
            <div className="vacation-info">
              <h2>Những điều làm nên kỳ nghỉ hoàn hảo cho bạn!</h2>
              <p>
                Dù bạn đang lên kế hoạch cho một kỳ nghỉ gia đình ấm cúng, một chuyến đi trốn cuối tuần thư thái hay một cuộc phiêu lưu đầy mạo hiểm, chúng tôi đều mang đến những lựa chọn tuyệt vời nhất.
              </p>
              <button className="btn btn-pill-gold" onClick={() => navigate('/tours')}>
                Đặt ngay
              </button>
            </div>
          </div>

          <div className="explore-section" style={{ padding: '0' }}>
            <div className="explore-interactive-container" style={{ height: '360px' }}>
              <div className="explore-gold-frame" style={{ bottom: '30px', right: '30px', width: '300px', height: '180px' }}></div>
              
              <div className="explore-pin" style={{ left: '55%', top: '40%' }}></div>
              <div className="explore-pin" style={{ left: '50%', top: '75%' }}></div>
              <div className="explore-pin" style={{ left: '70%', top: '55%' }}></div>
              
              <svg className="explore-svg-overlay" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 2, pointerEvents: 'none' }}>
                <line x1="300" y1="120" x2="55%" y2="40%" stroke="rgba(255,255,255,0.4)" strokeWidth="1" />
                <line x1="380" y1="220" x2="50%" y2="75%" stroke="rgba(255,255,255,0.4)" strokeWidth="1" />
                <line x1="350" y1="310" x2="70%" y2="55%" stroke="rgba(255,255,255,0.4)" strokeWidth="1" />
              </svg>

              <div className="explore-callout" style={{ left: '50px', top: '50px', width: '220px', padding: '10px' }}>
                Dù bạn đang lên kế hoạch cho kỳ nghỉ gia đình, trốn cuối tuần yên bình với hơn 2 triệu cây xanh.
              </div>
              
              <div className="explore-callout" style={{ left: '150px', top: '160px', width: '220px', padding: '10px' }}>
                Thiết kế kỳ nghỉ thoải mái cho cả gia đình và thú cưng.
              </div>
              
              <div className="explore-callout" style={{ left: '100px', top: '260px', width: '220px', padding: '10px' }}>
                Kỳ nghỉ cùng thú cưng, trốn cuối tuần thư giãn tuyệt đối.
              </div>
            </div>
          </div>
        </div>

        {/* Hover Arrow Down */}
        <div className="scroll-arrow-trigger">
          <button className="scroll-down-arrow" onClick={() => scrollTo(sec4Ref)}>
            <ChevronDown size={28} />
          </button>
        </div>
      </div>

      {/* PHẦN 4: Latest Tours & Footer (Hình 4 / Hình 5.5 & 5.6) */}
      <div ref={sec4Ref} className="home-snap-section home-sec-padding home-sec-footer">
        <div className="container" style={{ marginBottom: '40px', overflow: 'hidden' }}>
          
          <div className="section-title-wrap" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h2 className="section-title">Tour hot nổi bật</h2>
              <p className="section-subtitle-small">Danh sách các tour du lịch thịnh hành được sắp xếp theo độ hot giảm dần</p>
            </div>
            <div className="tours-slider-controls">
              <button className="tours-slider-btn" onClick={() => setTourSlideIndex(prev => Math.max(prev - 1, 0))}>
                <ArrowLeft size={16} />
              </button>
              <button className="tours-slider-btn" onClick={() => setTourSlideIndex(prev => Math.min(prev + 1, Math.max(tours.length - 3, 0)))}>
                <ArrowRight size={16} />
              </button>
              <Link to="/tours" className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.9rem', marginLeft: '10px' }}>
                <span>Xem tất cả</span>
                <ChevronRight size={16} />
              </Link>
            </div>
          </div>

          <div className="tours-slider-container">
            <div 
              className="tours-slider-track" 
              style={{ 
                transform: `translateX(calc(-${tourSlideIndex} * (33.333% + 8px)))` 
              }}
            >
              {tours.map((t, idx) => {
                const rating = (4.6 + (t.id * 7 % 5) * 0.1).toFixed(1);
                const temp = (20 + (t.id % 3) * 4) + "°C";
                const distance = (300 + t.id * 120) + " km";
                return (
                  <div key={t.id} className="tour-card-slider" onClick={() => navigate(`/tour/${t.id}`)}>
                    <div className="tour-slider-img-wrap">
                      <img src={t.image_url} alt={t.name} className="tour-slider-img" />
                      <span className="tour-hot-rank">0{idx + 1}</span>
                    </div>
                    <div className="tour-slider-info">
                      <div className="tour-slider-title-wrap">
                        <h3 className="tour-slider-title">{t.name}</h3>
                        <span className="tour-slider-location"><MapPin size={12} style={{ color: 'var(--color-primary)' }} /> {t.departure_point}</span>
                      </div>
                      <p className="tour-slider-desc">{t.description}</p>
                      
                      <div className="tour-slider-meta-row">
                        <div className="tour-slider-meta-col">
                          <span className="tour-slider-meta-label">Khoảng cách</span>
                          <span className="tour-slider-meta-val">{distance}</span>
                        </div>
                        <div className="tour-slider-meta-col">
                          <span className="tour-slider-meta-label">Nhiệt độ</span>
                          <span className="tour-slider-meta-val">{temp}</span>
                        </div>
                        <div className="tour-slider-meta-col">
                          <span className="tour-slider-meta-label">Đánh giá</span>
                          <span className="tour-slider-meta-val">★ {rating}</span>
                        </div>
                      </div>
                      
                      <div className="tour-slider-footer">
                        <div className="tour-slider-price-wrap">
                          <span className="tour-slider-price-label">Giá trọn gói từ</span>
                          <span className="tour-slider-price">{parseFloat(t.price).toLocaleString('vi-VN')} VND</span>
                        </div>
                        <button className="tour-action-btn-round">
                          <ArrowRight size={18} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* Integrated Footer */}
        <CompanyFooter />
      </div>

    </div>
  );
}

// TOURS LIST PAGE
function Tours() {
  const [tours, setTours] = useState([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const [destinations, setDestinations] = useState([]);
  const [categories, setCategories] = useState([]);

  // Filter states
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [destination, setDestination] = useState(searchParams.get('destination') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');

  useEffect(() => {
    const loadFilters = async () => {
      try {
        const dests = await apiFetch('/api/destinations');
        setDestinations(dests);
        const cats = await apiFetch('/api/tours/categories');
        setCategories(cats);
      } catch (err) {
        console.error('Failed to load filter dropdown lists:', err);
      }
    };
    loadFilters();
  }, []);

  useEffect(() => {
    const fetchFilteredTours = async () => {
      let query = `?`;
      if (search) query += `search=${search}&`;
      if (destination) query += `destination=${destination}&`;
      if (category) query += `category=${category}&`;
      if (maxPrice) query += `maxPrice=${maxPrice}&`;
      try {
        const data = await apiFetch(`/api/tours${query}`);
        setTours(data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchFilteredTours();
  }, [search, destination, category, maxPrice, searchParams]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSearchParams({
      search,
      destination,
      category,
      maxPrice
    });
  };

  return (
    <div className="container" style={{ marginTop: 'var(--spacing-md)', marginBottom: 'var(--spacing-xl)' }}>
      <div className="section-title-wrap">
        <h2 className="section-title">Tìm kiếm chuyến hành trình</h2>
      </div>

      {/* Premium Horizontal Search Bar */}
      <form 
        className="search-container" 
        onSubmit={handleSearchSubmit} 
        style={{ 
          width: '100%', 
          maxWidth: '100%', 
          marginBottom: 'var(--spacing-lg)', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr)) 150px',
          background: 'rgba(15, 13, 26, 0.8)'
        }}
      >
        <div className="search-field">
          <label>Từ khóa</label>
          <input 
            type="text" 
            placeholder="Tên tour, địa điểm..." 
            value={search} 
            onChange={e => setSearch(e.target.value)} 
            style={{ height: '44px' }}
          />
        </div>

        <div className="search-field">
          <label>Điểm đến</label>
          <select value={destination} onChange={e => setDestination(e.target.value)} style={{ height: '44px' }}>
            <option value="">Tất cả điểm đến</option>
            {destinations.map(d => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        </div>
        
        <div className="search-field">
          <label>Loại tour</label>
          <select value={category} onChange={e => setCategory(e.target.value)} style={{ height: '44px' }}>
            <option value="">Tất cả thể loại</option>
            {categories.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        <div className="search-field">
          <label>Ngân sách tối đa</label>
          <select value={maxPrice} onChange={e => setMaxPrice(e.target.value)} style={{ height: '44px' }}>
            <option value="">Bất kỳ giá nào</option>
            <option value="2500000">Dưới 2.5 Triệu</option>
            <option value="5000000">Dưới 5 Triệu</option>
            <option value="10000000">Dưới 10 Triệu</option>
          </select>
        </div>
        
        <button type="submit" className="btn btn-primary" style={{ height: '44px', alignSelf: 'end' }}>
          <Search size={18} />
          <span>Tìm kiếm</span>
        </button>
      </form>

      {/* Tours Listing */}
      <div>
        {tours.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 'var(--spacing-xl) 0' }}>
            <Info size={48} style={{ color: 'var(--text-secondary)', marginBottom: '15px' }} />
            <h3>Không tìm thấy chuyến đi nào khớp với bộ lọc.</h3>
            <p style={{ color: 'var(--text-secondary)' }}>Vui lòng thay đổi từ khóa hoặc bộ lọc của bạn.</p>
          </div>
        ) : (
          <div className="tours-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
            {tours.map(t => (
              <TourCard key={t.id} tour={t} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// TOUR DETAILS PAGE
function TourDetails({ user }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tour, setTour] = useState(null);
  
  // Booking form states
  const [startDate, setStartDate] = useState('');
  const [adultsCount, setAdultsCount] = useState(1);
  const [childrenCount, setChildrenCount] = useState(0);
  const [bookingErr, setBookingErr] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState('');

  useEffect(() => {
    const fetchTour = async () => {
      try {
        const data = await apiFetch(`/api/tours/${id}`);
        setTour(data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchTour();
  }, [id]);

  if (!tour) return <div className="container" style={{ padding: '40px', textAlign: 'center' }}><h3>Đang tải thông tin tour...</h3></div>;

  // Calculate live price
  const adultsPrice = parseInt(adultsCount || 0) * parseFloat(tour.price);
  const childrenPrice = parseInt(childrenCount || 0) * parseFloat(tour.price) * 0.5;
  const totalPrice = adultsPrice + childrenPrice;

  const handleBooking = async (e) => {
    e.preventDefault();
    setBookingErr('');
    setBookingSuccess('');

    if (!user) {
      navigate('/login?redirect=tour/' + id);
      return;
    }

    try {
      const response = await apiFetch('/api/bookings', {
        method: 'POST',
        body: JSON.stringify({
          tourId: tour.id,
          startDate,
          adultsCount: parseInt(adultsCount),
          childrenCount: parseInt(childrenCount)
        })
      });

      setBookingSuccess(response.message);
      // Redirect to success page
      navigate('/booking-success', { state: { booking: response, tourName: tour.name, totalPrice, startDate } });
    } catch (err) {
      setBookingErr(err.message);
    }
  };

  return (
    <div>
      {/* Tour Detail Hero */}
      <div className="tour-detail-hero" style={{ backgroundImage: `url(${tour.image_url})` }}>
        <div className="container tour-detail-hero-content">
          <span className="tour-category-badge" style={{ position: 'static', display: 'inline-block', marginBottom: '10px' }}>
            {tour.category_name}
          </span>
          <h1 style={{ fontSize: '2.8rem', marginBottom: '8px' }}>{tour.name}</h1>
          <div className="tour-meta" style={{ color: '#e5e7eb' }}>
            <span className="tour-meta-item"><Clock size={16} /> {tour.duration}</span>
            <span className="tour-meta-item"><MapPin size={16} /> Điểm đi: {tour.departure_point}</span>
            <span className="tour-meta-item"><Users size={16} /> Tối đa: {tour.max_guests} khách</span>
          </div>
        </div>
      </div>

      <div className="container tour-detail-layout">
        
        {/* Main Details */}
        <div className="tour-detail-body">
          <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-light)', borderRadius: 'var(--border-radius-md)', padding: 'var(--spacing-md)' }}>
            <h3 style={{ borderBottom: '1px solid var(--border-light)', paddingBottom: '10px', marginBottom: '15px' }}>Mô tả hành trình</h3>
            <p style={{ whiteSpace: 'pre-line', color: 'var(--text-secondary)' }}>{tour.description}</p>
          </div>

          {/* Sample itinerary mapping based on report details */}
          <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-light)', borderRadius: 'var(--border-radius-md)', padding: 'var(--spacing-md)' }}>
            <h3 style={{ borderBottom: '1px solid var(--border-light)', paddingBottom: '10px', marginBottom: '15px' }}>Lịch trình chi tiết</h3>
            
            <div className="itinerary-step">
              <div className="itinerary-day">Ngày 1: Khởi hành & Tham quan chào mừng</div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Tập trung tại điểm hẹn ({tour.departure_point}). Xe đưa đón đoàn khởi hành đi {tour.destination_name}. Làm thủ tục nhận phòng khách sạn, nghỉ ngơi ăn trưa. Chiều đoàn khởi hành tham quan địa danh nổi bật và thưởng thức bữa tối hải sản địa phương.</p>
            </div>
            
            <div className="itinerary-step">
              <div className="itinerary-day">Ngày 2: Trải nghiệm chuyên sâu & Trải nghiệm thực tế</div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Dùng bữa sáng buffet tại khách sạn. Hướng dẫn viên đưa đoàn đi khám phá các thắng cảnh đẹp, tham gia hoạt động chèo thuyền Kayak/lặn biển ngắm san hô. Thưởng thức bữa trưa ẩm thực vùng miền đặc sắc.</p>
            </div>

            <div className="itinerary-step" style={{ paddingBottom: '0' }}>
              <div className="itinerary-day">Ngày 3/4: Trải nghiệm tự do - Mua sắm lưu niệm - Hoàn tất chuyến đi</div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Khách tự do tham quan, mua sắm các đặc sản làm quà cho người thân. Trưa làm thủ tục trả phòng khách sạn. Xe đưa khách trở về điểm xuất phát ban đầu. Chia tay hướng dẫn viên, kết thúc chuyến đi tốt đẹp.</p>
            </div>
          </div>

          {/* Assigned Guide profiles */}
          <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-light)', borderRadius: 'var(--border-radius-md)', padding: 'var(--spacing-md)' }}>
            <h3 style={{ borderBottom: '1px solid var(--border-light)', paddingBottom: '10px', marginBottom: '15px' }}>Hướng dẫn viên phụ trách</h3>
            
            {tour.assigned_schedules && tour.assigned_schedules.length > 0 ? (
              <div className="guides-list">
                {tour.assigned_schedules.map(s => (
                  <div key={s.id} className="guide-item-card">
                    <h4 style={{ color: 'var(--color-primary)' }}>{s.guide_name}</h4>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: '4px 0' }}><strong>Ngôn ngữ:</strong> {s.guide_languages}</p>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}><strong>Liên hệ:</strong> {s.guide_phone}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Hiện chưa có lịch phân công hướng dẫn viên cụ thể cho tour này. Nhân viên điều hành sẽ phân công trước ngày khởi hành.</p>
            )}
          </div>
        </div>

        {/* Sidebar Booking Form */}
        <div>
          <div className="booking-card">
            <h3>Đặt chỗ trực tuyến</h3>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Giá vé trọn gói từ</span>
            <div className="tour-price" style={{ fontSize: '1.8rem', marginBottom: '10px' }}>
              {parseFloat(tour.price).toLocaleString('vi-VN')} <span style={{ fontSize: '1rem', color: 'var(--text-secondary)', fontWeight: 'normal' }}>VND / khách</span>
            </div>

            <form className="booking-form" onSubmit={handleBooking}>
              <div className="search-field">
                <label>Ngày khởi hành</label>
                <input 
                  type="date" 
                  required
                  min={new Date().toISOString().split('T')[0]} 
                  value={startDate}
                  onChange={e => setStartDate(e.target.value)}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div className="search-field">
                  <label>Người lớn</label>
                  <input 
                    type="number" 
                    min="1" 
                    max="10" 
                    required 
                    value={adultsCount} 
                    onChange={e => setAdultsCount(e.target.value)} 
                  />
                </div>
                <div className="search-field">
                  <label>Trẻ em (50% giá)</label>
                  <input 
                    type="number" 
                    min="0" 
                    max="10" 
                    value={childrenCount} 
                    onChange={e => setChildrenCount(e.target.value)} 
                  />
                </div>
              </div>

              {/* Price Calculation Info */}
              {startDate && (
                <div className="booking-price-calc">
                  <div className="calc-row">
                    <span>Người lớn ({adultsCount}x):</span>
                    <span>{adultsPrice.toLocaleString('vi-VN')} VND</span>
                  </div>
                  {parseInt(childrenCount) > 0 && (
                    <div className="calc-row">
                      <span>Trẻ em ({childrenCount}x):</span>
                      <span>{childrenPrice.toLocaleString('vi-VN')} VND</span>
                    </div>
                  )}
                  <div className="calc-row total">
                    <span>Tổng tiền:</span>
                    <span>{totalPrice.toLocaleString('vi-VN')} VND</span>
                  </div>
                </div>
              )}

              {bookingErr && <p style={{ color: '#ef4444', fontSize: '0.85rem', marginTop: '5px' }}>{bookingErr}</p>}
              {bookingSuccess && <p style={{ color: '#10b981', fontSize: '0.85rem', marginTop: '5px' }}>{bookingSuccess}</p>}

              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }}>
                Đặt tour ngay
              </button>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
}

// TOUR CARD COMPONENT
function TourCard({ tour }) {
  const navigate = useNavigate();
  return (
    <div className="tour-card" onClick={() => navigate(`/tour/${tour.id}`)}>
      <div className="tour-img-wrap">
        <img src={tour.image_url} alt={tour.name} className="tour-img" />
        <span className="tour-category-badge">{tour.category_name}</span>
      </div>
      <div className="tour-info">
        <div className="tour-meta">
          <span className="tour-meta-item"><Clock size={14} /> {tour.duration}</span>
          <span className="tour-meta-item"><MapPin size={14} /> {tour.departure_point}</span>
        </div>
        <h3 className="tour-title">{tour.name}</h3>
        <p className="tour-desc-short">{tour.description}</p>
        
        <div className="tour-footer">
          <div className="tour-price-wrap">
            <span className="tour-price-label">Giá trọn gói từ</span>
            <span className="tour-price">{parseFloat(tour.price).toLocaleString('vi-VN')} VND</span>
          </div>
          <button className="btn btn-secondary" style={{ padding: '8px 12px', fontSize: '0.85rem' }}>
            Chi tiết
          </button>
        </div>
      </div>
    </div>
  );
}

// BOOKING SUCCESS PAGE
function BookingSuccess() {
  const navigate = useNavigate();
  // Get route state
  const { state } = useLocation();
  // Let's fallback gracefully if no state exists
  const booking = state?.booking || {};
  const tourName = state?.tourName || "Đơn hàng du lịch";
  const totalPrice = state?.totalPrice || 0;
  const startDate = state?.startDate || "";

  return (
    <div className="container" style={{ maxWidth: '600px', marginTop: 'var(--spacing-xl)', marginBottom: 'var(--spacing-xl)', textAlign: 'center' }}>
      <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-light)', borderRadius: 'var(--border-radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-lg)' }}>
        <CheckCircle size={64} style={{ color: '#10b981', marginBottom: '15px' }} />
        <h2 style={{ fontSize: '2rem', marginBottom: '10px' }}>Đặt Tour Thành Công!</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--spacing-md)' }}>Yêu cầu đặt tour của bạn đã được ghi nhận vào hệ thống và đang chờ phê duyệt từ nhân viên điều phối.</p>

        {/* Invoice details */}
        <div style={{ background: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--border-light)', borderRadius: 'var(--border-radius-md)', padding: 'var(--spacing-sm)', textAlign: 'left', marginBottom: 'var(--spacing-md)', fontSize: '0.95rem' }}>
          <div style={{ borderBottom: '1px solid var(--border-light)', paddingBottom: '8px', marginBottom: '10px', fontWeight: 'bold' }}>Thông tin đơn hàng</div>
          <div style={{ display: 'flex', justifyContent: 'between', marginBottom: '6px' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Tour:</span>
            <span style={{ marginLeft: 'auto', fontWeight: '500' }}>{tourName}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'between', marginBottom: '6px' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Khởi hành:</span>
            <span style={{ marginLeft: 'auto' }}>{startDate}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'between', marginBottom: '6px' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Tổng tiền thanh toán:</span>
            <span style={{ marginLeft: 'auto', color: 'var(--color-primary)', fontWeight: 'bold' }}>{totalPrice.toLocaleString('vi-VN')} VND</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'between' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Trạng thái thanh toán:</span>
            <span style={{ marginLeft: 'auto', color: '#ef4444', fontWeight: 'bold' }}>CHƯA THANH TOÁN</span>
          </div>
        </div>

        {/* Mock Payment Instructions */}
        <div style={{ background: 'rgba(6, 182, 212, 0.06)', border: '1px border-light', borderRadius: 'var(--border-radius-md)', padding: 'var(--spacing-sm)', textAlign: 'left', marginBottom: 'var(--spacing-md)', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          <h4 style={{ color: 'var(--text-primary)', marginBottom: '5px' }}>Hướng dẫn chuyển khoản giả lập</h4>
          <p>Để hoàn tất thanh toán, vui lòng chuyển khoản với nội dung chuyển khoản: <strong>PAY {booking.bookingId || 'TOUR'}</strong> tới số tài khoản bên dưới:</p>
          <p style={{ marginTop: '8px', color: 'white' }}>Ngân hàng: <strong>MB BANK</strong></p>
          <p style={{ color: 'white' }}>Số tài khoản: <strong>9999-8888-6666</strong></p>
          <p style={{ color: 'white' }}>Chủ tài khoản: <strong>CONG TY DU LICH DEVMASTER</strong></p>
        </div>

        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
          <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>
            Xem đơn của tôi
          </button>
          <button className="btn btn-secondary" onClick={() => navigate('/')}>
            Trở về trang chủ
          </button>
        </div>
      </div>
    </div>
  );
}

// LOGIN PAGE
function Login({ setUser }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const response = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password })
      });
      localStorage.setItem('token', response.token);
      setUser(response.user);
      
      const redirectUrl = searchParams.get('redirect');
      if (redirectUrl) {
        navigate('/' + redirectUrl);
      } else {
        // Redirect based on role
        if (response.user.role === 'admin' || response.user.role === 'staff') {
          navigate('/admin');
        } else if (response.user.role === 'guide') {
          navigate('/guide');
        } else {
          navigate('/dashboard');
        }
      }
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h2>Đăng nhập</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Đăng nhập cổng thông tin Devmaster Travel</p>
        </div>
        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="search-field">
            <label>Tài khoản</label>
            <input type="text" required value={username} onChange={e => setUsername(e.target.value)} />
          </div>
          <div className="search-field">
            <label>Mật khẩu</label>
            <input type="password" required value={password} onChange={e => setPassword(e.target.value)} />
          </div>
          {error && <p style={{ color: '#ef4444', fontSize: '0.85rem' }}>{error}</p>}
          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }}>
            Xác nhận đăng nhập
          </button>
        </form>
        <p className="auth-link">
          Chưa có tài khoản? <Link to="/register">Đăng ký ngay</Link>
        </p>
      </div>
    </div>
  );
}

// REGISTER PAGE
function Register() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const response = await apiFetch('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ username, password, fullName, email, phone })
      });
      setSuccess(response.message);
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h2>Đăng ký tài khoản</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Đăng ký tài khoản đặt tour du lịch Cát Tường</p>
        </div>
        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="search-field">
            <label>Tài khoản *</label>
            <input type="text" required value={username} onChange={e => setUsername(e.target.value)} />
          </div>
          <div className="search-field">
            <label>Mật khẩu *</label>
            <input type="password" required value={password} onChange={e => setPassword(e.target.value)} />
          </div>
          <div className="search-field">
            <label>Họ và tên *</label>
            <input type="text" required value={fullName} onChange={e => setFullName(e.target.value)} />
          </div>
          <div className="search-field">
            <label>Email *</label>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <div className="search-field">
            <label>Số điện thoại</label>
            <input type="text" value={phone} onChange={e => setPhone(e.target.value)} />
          </div>
          {error && <p style={{ color: '#ef4444', fontSize: '0.85rem' }}>{error}</p>}
          {success && <p style={{ color: '#10b981', fontSize: '0.85rem' }}>{success}</p>}
          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }}>
            Đăng ký tài khoản
          </button>
        </form>
        <p className="auth-link">
          Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
        </p>
      </div>
    </div>
  );
}

// CUSTOMER DASHBOARD
function CustomerDashboard({ user }) {
  const [bookings, setBookings] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login?redirect=dashboard');
      return;
    }
    const fetchMyBookings = async () => {
      try {
        const data = await apiFetch('/api/bookings/my');
        setBookings(data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchMyBookings();
  }, [user, navigate]);

  return (
    <div className="container" style={{ marginTop: 'var(--spacing-md)', marginBottom: 'var(--spacing-xl)' }}>
      <div className="section-title-wrap">
        <h2 className="section-title">Lịch sử đặt tour của tôi</h2>
      </div>

      {bookings.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', background: 'var(--bg-secondary)', borderRadius: '12px' }}>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '15px' }}>Bạn chưa thực hiện đơn đặt chỗ nào trên hệ thống.</p>
          <Link to="/tours" className="btn btn-primary">Tìm kiếm tour ngay</Link>
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Mã đơn</th>
                <th>Tên Tour</th>
                <th>Ngày đi</th>
                <th>Số khách</th>
                <th>Tổng tiền</th>
                <th>Trạng thái</th>
                <th>Thanh toán</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map(b => (
                <tr key={b.id}>
                  <td>#{b.id}</td>
                  <td style={{ fontWeight: 'bold' }}>{b.tour_name}</td>
                  <td>{b.start_date}</td>
                  <td>{b.adults_count} NL, {b.children_count} TE</td>
                  <td style={{ color: 'var(--color-primary)', fontWeight: 'bold' }}>{parseFloat(b.total_price).toLocaleString('vi-VN')} VND</td>
                  <td>
                    <span className={`badge badge-${b.status}`}>{b.status}</span>
                  </td>
                  <td>
                    <span className={`badge badge-${b.payment_status}`}>{b.payment_status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// GUIDE DASHBOARD
function GuideDashboard({ user }) {
  const [schedules, setSchedules] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login?redirect=guide');
      return;
    }
    if (user.role !== 'guide') {
      navigate('/');
      return;
    }
    const fetchSchedules = async () => {
      try {
        const data = await apiFetch('/api/guides/schedules');
        setSchedules(data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchSchedules();
  }, [user, navigate]);

  const updateScheduleStatus = async (id, status) => {
    try {
      await apiFetch(`/api/guides/schedules/${id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status })
      });
      // reload
      const data = await apiFetch('/api/guides/schedules');
      setSchedules(data);
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="container" style={{ marginTop: 'var(--spacing-md)', marginBottom: 'var(--spacing-xl)' }}>
      <div className="section-title-wrap">
        <h2 className="section-title">Lịch dẫn đoàn của tôi</h2>
      </div>

      {schedules.length === 0 ? (
        <p style={{ textAlign: 'center', padding: '30px', color: 'var(--text-secondary)' }}>Bạn hiện tại chưa được phân công dẫn đoàn nào.</p>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Mã</th>
                <th>Tour phụ trách</th>
                <th>Bắt đầu</th>
                <th>Kết thúc</th>
                <th>Trạng thái</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {schedules.map(s => (
                <tr key={s.id}>
                  <td>#{s.id}</td>
                  <td style={{ fontWeight: 'bold' }}>{s.tour_name}</td>
                  <td>{s.start_date}</td>
                  <td>{s.end_date}</td>
                  <td>
                    <span className={`badge badge-${s.status}`}>{s.status}</span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      {s.status === 'assigned' && (
                        <button className="btn btn-primary" style={{ padding: '4px 8px', fontSize: '0.75rem' }} onClick={() => updateScheduleStatus(s.id, 'ongoing')}>
                          Khởi hành
                        </button>
                      )}
                      {s.status === 'ongoing' && (
                        <button className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: '0.75rem', borderColor: '#10b981', color: '#10b981' }} onClick={() => updateScheduleStatus(s.id, 'completed')}>
                          Hoàn thành
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
function Destinations() {
  const [destinations, setDestinations] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const loadDestinations = async () => {
      try {
        const dests = await apiFetch('/api/destinations');
        setDestinations(dests);
      } catch (err) {
        console.error(err);
      }
    };
    loadDestinations();
  }, []);

  return (
    <div className="container" style={{ marginTop: 'var(--spacing-md)', marginBottom: 'var(--spacing-xl)' }}>
      <div className="section-title-wrap">
        <div>
          <h2 className="section-title">Kỳ quan thiên nhiên</h2>
          <p className="section-subtitle-small">Chúng tôi mang lại những trải nghiệm chân thực nhất cho du khách khắp năm châu</p>
        </div>
      </div>
      
      <div className="destinations-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
        {destinations.map((d, index) => {
          const mockupTitles = ["Camel Hill", "Havana Forest", "Ghana Safari", "Red Mountain"];
          const title = mockupTitles[index] || d.name;
          return (
            <div key={d.id} className="destination-card" onClick={() => navigate(`/tours?destination=${d.id}`)}>
              <img src={d.image_url} alt={d.name} className="destination-img" />
              <div className="destination-overlay-premium">
                <div className="destination-info-bar">
                  <h3 className="destination-title-premium">
                    <Compass size={16} style={{ color: 'var(--color-accent)' }} />
                    <span>{title}</span>
                  </h3>
                  <p className="destination-desc-premium">Hành trình khám phá thế giới chân thực và trọn vẹn nhất.</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
// LANDMARKS PAGE (Danh sách địa danh tiêu biểu - Hình 5.3)
function Landmarks() {
  const [destinations, setDestinations] = useState([]);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const loadDestinations = async () => {
      try {
        const dests = await apiFetch('/api/destinations');
        setDestinations(dests);
      } catch (err) {
        console.error(err);
      }
    };
    loadDestinations();
  }, []);

  const filteredDestinations = destinations.filter(d => 
    d.name.toLowerCase().includes(search.toLowerCase()) || 
    d.location.toLowerCase().includes(search.toLowerCase())
  );

  const domestic = filteredDestinations.filter(d => d.location.toLowerCase().includes('việt nam'));
  const international = filteredDestinations.filter(d => !d.location.toLowerCase().includes('việt nam'));

  return (
    <div className="container" style={{ marginTop: 'var(--spacing-md)', marginBottom: 'var(--spacing-xl)' }}>
      <div className="section-title-wrap" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
        <div>
          <h2 className="section-title">Danh sách địa danh tiêu biểu</h2>
          <p className="section-subtitle-small">Khám phá các địa danh du lịch nổi tiếng trong nước và quốc tế</p>
        </div>
        <div className="search-field" style={{ width: '300px' }}>
          <input 
            type="text" 
            placeholder="Tìm kiếm địa danh, quốc gia..." 
            value={search} 
            onChange={e => setSearch(e.target.value)} 
            style={{ height: '44px', width: '100%', borderRadius: '8px' }}
          />
        </div>
      </div>

      {domestic.length > 0 && (
        <div style={{ marginTop: '30px' }}>
          <h3 style={{ borderLeft: '4px solid var(--color-primary)', paddingLeft: '10px', marginBottom: '20px' }}>Địa danh Trong nước</h3>
          <div className="destinations-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
            {domestic.map(d => (
              <div key={d.id} className="destination-card" onClick={() => navigate(`/tours?destination=${d.id}`)}>
                <img src={d.image_url} alt={d.name} className="destination-img" />
                <div className="destination-overlay">
                  <h3 className="destination-title">{d.name}</h3>
                  <span className="destination-location">{d.location}</span>
                  <p className="destination-desc">{d.description || 'Khám phá cảnh quan thiên nhiên kỳ vĩ cùng lịch trình hấp dẫn.'}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {international.length > 0 && (
        <div style={{ marginTop: '40px' }}>
          <h3 style={{ borderLeft: '4px solid var(--color-secondary)', paddingLeft: '10px', marginBottom: '20px' }}>Địa danh Quốc tế</h3>
          <div className="destinations-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
            {international.map(d => (
              <div key={d.id} className="destination-card" onClick={() => navigate(`/tours?destination=${d.id}`)}>
                <img src={d.image_url} alt={d.name} className="destination-img" />
                <div className="destination-overlay">
                  <h3 className="destination-title">{d.name}</h3>
                  <span className="destination-location">{d.location}</span>
                  <p className="destination-desc">{d.description || 'Khám phá văn hóa, lịch sử và ẩm thực đặc sắc.'}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {filteredDestinations.length === 0 && (
        <div style={{ textAlign: 'center', padding: '40px', background: 'var(--bg-secondary)', borderRadius: '12px', marginTop: '20px' }}>
          <p style={{ color: 'var(--text-secondary)' }}>Không tìm thấy địa danh nào phù hợp với tìm kiếm của bạn.</p>
        </div>
      )}
    </div>
  );
}

// FOOTER PREVIEW PAGE (Hình 5.6)
function FooterPreview() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', justifyContent: 'space-between' }}>
      <div className="container" style={{ padding: '60px 20px', textAlign: 'center' }}>
        <h2 style={{ fontSize: '2.5rem', marginBottom: '15px' }}>Xem trước Chân trang (Footer)</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Giao diện chân trang chính thức của công ty Devmaster Travel áp dụng đồng bộ trên toàn hệ thống.</p>
      </div>
      
      <div style={{ borderTop: '2px dashed var(--color-primary)', padding: '20px', textAlign: 'center', background: 'rgba(255,42,95,0.05)', color: 'var(--color-primary)', fontWeight: 'bold' }}>
        === BẮT ĐẦU GIAO DIỆN FOOTER CÔNG TY ===
      </div>
    </div>
  );
}
