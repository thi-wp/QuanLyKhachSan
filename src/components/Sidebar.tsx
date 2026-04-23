import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { cn } from '../lib/utils';
import { useAuth } from '../context/AuthContext';
import { useHotel } from '../context/HotelContext';

const NAV_ITEMS = [
  { to: '/', icon: 'dashboard', label: 'Tổng quan' },
  { to: '/rooms', icon: 'bed', label: 'Quản lý phòng' },
  { to: '/bookings', icon: 'calendar_month', label: 'Quản lý đặt phòng' },
  { to: '/customers', icon: 'group', label: 'Quản lý khách hàng' },
  { to: '/staff', icon: 'badge', label: 'Quản lý nhân viên' },
  { to: '/services', icon: 'room_service', label: 'Quản lý dịch vụ' },
  { to: '/invoices', icon: 'receipt_long', label: 'Hóa đơn' },
  { to: '/stats', icon: 'leaderboard', label: 'Thống kê' },
  { to: '/settings', icon: 'settings', label: 'Cài đặt' },
];

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { logout } = useAuth();
  const { profile } = useHotel();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className={cn(
      "fixed inset-y-0 left-0 w-[280px] bg-surface-container-low flex flex-col py-6 px-4 z-50 transition-transform duration-300 lg:translate-x-0 lg:static lg:h-screen lg:sticky lg:top-0",
      isOpen ? "translate-x-0" : "-translate-x-full"
    )}>
      <div className="mb-10 px-4 flex items-center justify-between">
        <h1 className="text-xl font-bold text-primary font-headline truncate pr-2">{profile.name}</h1>
        <button 
          onClick={onClose}
          className="lg:hidden p-2 text-outline hover:text-primary transition-colors"
        >
          <span className="material-symbols-outlined">close</span>
        </button>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto custom-scrollbar">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={() => onClose()}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 px-4 py-3 rounded-full transition-all duration-300",
                isActive 
                  ? "bg-primary-container/20 text-primary font-bold shadow-sm" 
                  : "text-outline hover:text-primary hover:bg-primary-container/5"
              )
            }
          >
            <span className="material-symbols-outlined">{item.icon}</span>
            <span className="text-sm">{item.label}</span>
          </NavLink>
        ))}
        <button 
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 text-outline hover:text-tertiary hover:bg-tertiary/5 rounded-full transition-all duration-300 mt-4"
        >
          <span className="material-symbols-outlined">logout</span>
          <span className="text-sm">Đăng xuất</span>
        </button>
      </nav>
    </aside>
  );
}
