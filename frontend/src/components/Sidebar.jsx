import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, UserPlus, Trophy, LogOut, Menu, X, BarChart2 } from 'lucide-react';

const Sidebar = () => {
  const navigate = useNavigate();
  const username = localStorage.getItem('codeclan_username');
  const isLoggedIn = !!localStorage.getItem('codeclan_token');
  const roomCode = localStorage.getItem('codeclan_room_code');
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('codeclan_token');
    localStorage.removeItem('codeclan_username');
    localStorage.removeItem('codeclan_leetcode_id');
    localStorage.removeItem('codeclan_room_code');
    navigate('/login');
  };

  const navLinks = [
    { to: '/', icon: <LayoutDashboard size={20} />, label: 'Dashboard', end: true },
    { to: '/leaderboard', icon: <Users size={20} />, label: 'Leaderboard' },
    { to: '/add-user', icon: <UserPlus size={20} />, label: 'Add User' },
    roomCode
      ? { to: `/rooms/${roomCode}`, icon: <BarChart2 size={20} />, label: '🏆 My League' }
      : { to: '/rooms/join', icon: <BarChart2 size={20} />, label: 'CodeClan Leagues' },
  ];

  const SidebarContent = () => (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '3rem', paddingLeft: '1rem' }}>
        <Trophy size={32} color="var(--gold)" />
        <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>LeetDash</h2>
      </div>

      {/* Nav Links */}
      <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
        {navLinks.map(link => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) => isActive ? 'sidebar-link active' : 'sidebar-link'}
            onClick={() => setMobileOpen(false)}
          >
            {link.icon}
            <span>{link.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* User info + logout */}
      <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem', marginTop: '1rem' }}>
        {isLoggedIn ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '0.5rem 1rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              <span>👤</span>
              <span style={{ fontWeight: 600, color: 'var(--text-color)' }}>{username}</span>
            </div>
            <button
              onClick={handleLogout}
              className="sidebar-link"
              style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--hard)', width: '100%', textAlign: 'left' }}
            >
              <LogOut size={18} />
              <span>Log out</span>
            </button>
          </div>
        ) : (
          <NavLink to="/login" className="sidebar-link">
            <LogOut size={18} />
            <span>Sign in</span>
          </NavLink>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile hamburger button */}
      <button
        className="hamburger-btn"
        onClick={() => setMobileOpen(!mobileOpen)}
        aria-label="Toggle menu"
      >
        {mobileOpen ? <X size={22} /> : <Menu size={22} />}
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`sidebar glass ${mobileOpen ? 'sidebar-mobile-open' : ''}`}>
        <SidebarContent />
      </div>

      <style>{`
        .sidebar-link {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 0.75rem 1rem;
          color: var(--text-muted);
          text-decoration: none;
          border-radius: 8px;
          transition: all 0.2s ease;
          font-size: 0.9rem;
        }
        .sidebar-link:hover {
          background: rgba(255,255,255,0.05);
          color: var(--text-color);
        }
        .sidebar-link.active {
          background: rgba(10, 132, 255, 0.15);
          color: var(--primary);
          border-left: 3px solid var(--primary);
        }
      `}</style>
    </>
  );
};

export default Sidebar;
