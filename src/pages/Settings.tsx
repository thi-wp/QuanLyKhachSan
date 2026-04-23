import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useTheme } from '../context/ThemeContext';
import { useHotel } from '../context/HotelContext';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Building2, 
  User, 
  ShieldCheck, 
  Bell, 
  Palette, 
  History, 
  Cpu, 
  Save, 
  ChevronRight, 
  Camera, 
  Globe, 
  Tag,
  Fingerprint,
  CreditCard,
  Mail,
  Phone,
  MapPin,
  Lock,
  LogOut,
  AppWindow,
  Zap,
  CheckCircle2
} from 'lucide-react';

type SettingsTab = 'hotel' | 'profile' | 'security' | 'system' | 'logs';

export default function Settings() {
  const { isDarkMode, toggleTheme } = useTheme();
  const { profile: hotelProfile, updateProfile: updateHotelProfile } = useHotel();
  const [activeTab, setActiveTab] = useState<SettingsTab>('hotel');
  const [userProfile, setUserProfile] = useState<any>(null);
  const [hotelForm, setHotelForm] = useState(hotelProfile);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profileRes, logsRes] = await Promise.all([
          api.get('/api/settings/profile'),
          api.get('/api/settings/logs')
        ]);
        setUserProfile(profileRes.data);
        setAuditLogs(logsRes.data);
      } catch (error) {
        console.error('Error fetching settings data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await Promise.all([
        api.post('/api/settings/profile', userProfile),
        updateHotelProfile(hotelForm)
      ]);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      console.error('Error saving profile:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleConfigure2FA = async () => {
    setSaving(true);
    try {
      await api.post('/api/settings/2fa', { enabled: true });
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
       console.error('Error configuring 2FA:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleNotification = async (key: string, enabled: boolean) => {
    try {
      await api.post('/api/settings/notifications', { key, enabled });
      toast.success('Đã cập nhật tùy chọn thông báo');
    } catch (error) {
      console.error('Error updating notifications:', error);
    }
  };

  if (loading || !userProfile) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
      </div>
    );
  }

  const menuItems = [
    { id: 'hotel', label: 'Thông tin Khách sạn', icon: Building2 },
    { id: 'profile', label: 'Hồ sơ Cá nhân', icon: User },
    { id: 'security', label: 'Bảo mật & Quyền hạn', icon: ShieldCheck },
    { id: 'system', label: 'Hệ thống & Giao diện', icon: Palette },
    { id: 'logs', label: 'Nhật ký Hoạt động', icon: History },
  ];

  return (
    <div className="max-w-7xl mx-auto pb-12">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-10 gap-4">
        <div>
          <h2 className="text-3xl md:text-5xl font-serif font-black text-slate-900 tracking-tight">Cấu hình Hệ thống</h2>
          <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.3em] mt-2">Trung tâm điều hành Westlake Premium</p>
        </div>
        <AnimatePresence>
          {showSuccess && (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="px-6 py-3 bg-emerald-500 text-white rounded-2xl flex items-center gap-2 shadow-xl shadow-emerald-500/20 font-black text-xs uppercase"
            >
              <CheckCircle2 size={16} /> Đã lưu thành công
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3 space-y-2">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as SettingsTab)}
              className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all duration-300 group ${
                activeTab === item.id 
                ? 'bg-slate-900 text-white shadow-xl translate-x-1' 
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-xl transition-colors ${activeTab === item.id ? 'bg-primary text-white' : 'bg-slate-100 group-hover:bg-slate-200 text-slate-400'}`}>
                  <item.icon size={20} />
                </div>
                <span className="text-[13px] font-black uppercase tracking-tight">{item.label}</span>
              </div>
              <ChevronRight size={16} className={`${activeTab === item.id ? 'opacity-100' : 'opacity-0'} transition-opacity`} />
            </button>
          ))}

          <div className="mt-10 p-6 rounded-[32px] bg-primary-gradient text-white relative overflow-hidden shadow-xl mb-6">
            <Zap className="absolute -right-4 -bottom-4 opacity-10" size={100} />
            <p className="text-[10px] font-black uppercase tracking-widest opacity-70 mb-2">Hỗ trợ kỹ thuật</p>
            <p className="text-xs font-medium leading-relaxed mb-4">Bạn gặp khó khăn trong quá trình cấu hình? Liên hệ đội ngũ kỹ thuật 24/7.</p>
            <button className="text-[10px] font-black bg-white text-primary px-4 py-2 rounded-full uppercase tracking-widest">Yêu cầu hỗ trợ</button>
          </div>

          <button className="w-full flex items-center gap-3 p-4 rounded-2xl text-rose-500 hover:bg-rose-50 transition-all font-black text-[13px] uppercase">
            <LogOut size={20} /> Đăng xuất phiên
          </button>
        </aside>

        {/* Main Content Area */}
        <main className="lg:col-span-9">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="space-y-8"
            >
              {activeTab === 'hotel' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <section className="md:col-span-2 bg-white p-10 rounded-[40px] border border-slate-100 shadow-sm relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:scale-110 transition-transform">
                      <Building2 size={120} />
                    </div>
                    <h3 className="text-2xl font-serif font-black text-slate-900 mb-8 flex items-center gap-3">
                      <div className="w-1.5 h-6 bg-primary rounded-full"></div> Thông tin Cơ sở
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Tên Thương hiệu</label>
                        <input 
                          className="w-full bg-slate-50 border border-slate-100 rounded-3xl py-4 px-6 text-sm font-bold text-slate-900 focus:ring-4 focus:ring-primary/10 transition-all outline-none" 
                          type="text" 
                          value={hotelForm.name}
                          onChange={(e) => setHotelForm({ ...hotelForm, name: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Logo URL (Premium CDN)</label>
                        <div className="relative">
                          <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                          <input 
                            className="w-full bg-slate-50 border border-slate-100 rounded-3xl py-4 pl-12 pr-6 text-sm font-bold text-slate-900 focus:ring-4 focus:ring-primary/10 transition-all outline-none" 
                            type="text" 
                            value={hotelForm.logo}
                            onChange={(e) => setHotelForm({ ...hotelForm, logo: e.target.value })}
                          />
                        </div>
                      </div>
                      <div className="md:col-span-2 space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Địa chỉ Trụ sở</label>
                        <div className="relative">
                          <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                          <input 
                            className="w-full bg-slate-50 border border-slate-100 rounded-3xl py-4 pl-12 pr-6 text-sm font-bold text-slate-900 focus:ring-4 focus:ring-primary/10 transition-all outline-none" 
                            type="text" 
                            value={hotelForm.address}
                            onChange={(e) => setHotelForm({ ...hotelForm, address: e.target.value })}
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Hotline Liên hệ</label>
                        <div className="relative">
                          <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                          <input 
                            className="w-full bg-slate-50 border border-slate-100 rounded-3xl py-4 pl-12 pr-6 text-sm font-bold text-slate-900 focus:ring-4 focus:ring-primary/10 transition-all outline-none" 
                            type="text" 
                            value={hotelForm.phone}
                            onChange={(e) => setHotelForm({ ...hotelForm, phone: e.target.value })}
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Doanh nghiệp</label>
                        <div className="relative">
                          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                          <input 
                            className="w-full bg-slate-50 border border-slate-100 rounded-3xl py-4 pl-12 pr-6 text-sm font-bold text-slate-900 focus:ring-4 focus:ring-primary/10 transition-all outline-none" 
                            type="email" 
                            value={hotelForm.email}
                            onChange={(e) => setHotelForm({ ...hotelForm, email: e.target.value })}
                          />
                        </div>
                      </div>
                    </div>
                  </section>
                </div>
              )}

              {activeTab === 'profile' && (
                <div className="space-y-8">
                  <section className="bg-white p-10 rounded-[40px] border border-slate-100 shadow-sm relative overflow-hidden group">
                    <div className="flex flex-col md:flex-row items-center gap-10">
                      <div className="relative">
                        <div className="w-40 h-40 rounded-[48px] overflow-hidden border-8 border-slate-50 shadow-2xl rotate-3 hover:rotate-0 transition-transform duration-500">
                          <img alt="Profile" className="w-full h-full object-cover" src={userProfile.avatar} />
                        </div>
                        <button className="absolute -bottom-2 -right-2 bg-slate-900 text-white p-4 rounded-2xl shadow-xl hover:bg-primary transition-all active:scale-95">
                          <Camera size={20} />
                        </button>
                      </div>
                      <div className="flex-1 text-center md:text-left">
                        <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mb-2">
                          <h3 className="text-4xl font-serif font-black text-slate-900">{userProfile.name}</h3>
                          <span className="px-5 py-1.5 bg-primary/10 text-primary text-[10px] font-black rounded-full uppercase tracking-widest flex items-center gap-2">
                            <ShieldCheck size={12} /> Root Admin
                          </span>
                        </div>
                        <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">{userProfile.role}</p>
                        <div className="mt-6 flex flex-wrap justify-center md:justify-start gap-3">
                          <div className="px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-[10px] font-black text-slate-400 uppercase tracking-tighter">ID: #SYS_001</div>
                          <div className="px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-[10px] font-black text-slate-400 uppercase tracking-tighter">Tham gia: 12/2024</div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12 border-t border-slate-100 pt-10">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Họ và tên hiển thị</label>
                        <input 
                          className="w-full bg-slate-50 border border-slate-100 rounded-3xl py-4 px-6 text-sm font-bold text-slate-900 focus:ring-4 focus:ring-primary/10 transition-all outline-none" 
                          type="text" 
                          value={userProfile.name}
                          onChange={(e) => setUserProfile({ ...userProfile, name: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Công việc</label>
                        <input 
                          className="w-full bg-slate-50 border border-slate-100 rounded-3xl py-4 px-6 text-sm font-bold text-slate-900 focus:ring-4 focus:ring-primary/10 transition-all outline-none" 
                          type="email" 
                          value={userProfile.email}
                          onChange={(e) => setUserProfile({ ...userProfile, email: e.target.value })}
                        />
                      </div>
                      <div className="md:col-span-2 flex justify-end mt-4">
                        <button className="px-8 py-3 bg-slate-900 text-white font-black rounded-2xl text-xs uppercase tracking-widest hover:bg-primary transition-all shadow-xl">Đổi mật khẩu bảo mật</button>
                      </div>
                    </div>
                  </section>
                </div>
              )}

              {activeTab === 'security' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <section className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm">
                    <h3 className="text-xl font-serif font-black text-slate-900 mb-8 flex items-center gap-3">
                      <div className="w-1.5 h-6 bg-violet-500 rounded-full"></div> Phân quyền Hệ thống
                    </h3>
                    <div className="space-y-4">
                      {[
                        { role: 'Giám đốc (CEO)', users: 1, access: 'Toàn quyền', color: 'bg-slate-900' },
                        { role: 'Quản lý Trưởng', users: 3, access: 'Vận hành & Kế toán', color: 'bg-primary' },
                        { role: 'Lễ tân', users: 8, access: 'Đặt phòng & Check-in', color: 'bg-blue-500' },
                        { role: 'Kỹ thuật', users: 5, access: 'Phòng & Dịch vụ', color: 'bg-amber-500' },
                      ].map(r => (
                        <div key={r.role} className="flex items-center justify-between p-4 bg-slate-50 rounded-3xl border border-slate-100 group hover:border-violet-200 transition-colors">
                          <div className="flex items-center gap-3">
                            <div className={`w-2 h-2 rounded-full ${r.color}`}></div>
                            <div>
                              <p className="text-sm font-black text-slate-900">{r.role}</p>
                              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{r.access}</p>
                            </div>
                          </div>
                          <span className="text-[10px] font-black text-slate-400 bg-white px-3 py-1 rounded-full border border-slate-100 group-hover:text-violet-500">{r.users} User</span>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="bg-slate-900 p-8 rounded-[40px] shadow-2xl relative overflow-hidden group">
                    <Lock className="absolute -right-4 -bottom-4 opacity-5 text-white" size={150} />
                    <h3 className="text-xl font-serif font-black text-white mb-8 flex items-center gap-3">
                      <div className="w-1.5 h-6 bg-primary-fixed rounded-full"></div> Bảo mật 2 lớp (2FA)
                    </h3>
                    <div className="space-y-6">
                      <div className="p-5 rounded-3xl bg-white/5 border border-white/10">
                        <p className="text-xs font-bold text-white mb-2">Google Authenticator / Authy</p>
                        <p className="text-[11px] text-white/50 leading-relaxed font-medium">Sử dụng ứng dụng xác thực để quét mã QR và lấy mã OTP mỗi khi đăng nhập từ thiết bị lạ.</p>
                      </div>
                      <div className="flex items-center justify-between p-5 bg-primary/10 rounded-3xl border border-primary/20">
                        <div className="flex items-center gap-3">
                          <Fingerprint size={24} className="text-primary-fixed" />
                          <span className="text-xs font-black text-white uppercase tracking-widest">Trạng thái xác thực</span>
                        </div>
                        <span className="px-3 py-1 bg-primary text-white text-[9px] font-black rounded-full uppercase tracking-tighter">Đang hoạt động</span>
                      </div>
                      <button 
                        onClick={handleConfigure2FA}
                        disabled={saving}
                        className="w-full py-4 bg-white text-slate-900 font-black rounded-2xl text-[11px] uppercase tracking-widest hover:bg-primary-fixed transition-all active:scale-95 shadow-lg disabled:opacity-50"
                      >
                        {saving ? 'Đang xử lý...' : 'Cấu hình lại bảo mật'}
                      </button>
                    </div>
                  </section>
                </div>
              )}

              {activeTab === 'system' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <section className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm md:col-span-2">
                    <h3 className="text-xl font-serif font-black text-slate-900 mb-8 flex items-center gap-3">
                      <div className="w-1.5 h-6 bg-amber-500 rounded-full"></div> Phong cách Hiển thị
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <button 
                        onClick={() => isDarkMode && toggleTheme()}
                        className={`group relative h-48 rounded-[36px] overflow-hidden border-2 transition-all p-6 text-left flex flex-col justify-between ${!isDarkMode ? 'border-primary bg-slate-50' : 'border-slate-100 hover:border-slate-300'}`}
                      >
                        <div>
                          <p className={`text-sm font-black uppercase tracking-widest ${!isDarkMode ? 'text-primary' : 'text-slate-400'}`}>Sáng tinh khôi</p>
                          <p className="text-[10px] font-medium text-slate-500">Pure White Experience</p>
                        </div>
                        <div className="w-full h-12 bg-white rounded-2xl border border-slate-200 mt-auto flex items-center px-4 gap-2">
                          <div className="w-4 h-4 rounded-full bg-primary/20"></div>
                          <div className="w-16 h-2 bg-slate-100 rounded-full"></div>
                        </div>
                        {!isDarkMode && <div className="absolute top-4 right-4 text-primary"><CheckCircle2 size={24} /></div>}
                      </button>

                      <button 
                        onClick={() => !isDarkMode && toggleTheme()}
                        className={`group relative h-48 rounded-[36px] overflow-hidden border-2 transition-all p-6 text-left flex flex-col justify-between ${isDarkMode ? 'border-primary bg-slate-900 shadow-2xl shadow-primary/20' : 'border-slate-100 hover:border-slate-300'}`}
                      >
                        <div>
                          <p className={`text-sm font-black uppercase tracking-widest ${isDarkMode ? 'text-primary' : 'text-slate-400'}`}>Tối huyền bí</p>
                          <p className="text-[10px] font-medium text-slate-500">Midnight Luxury Edition</p>
                        </div>
                        <div className="w-full h-12 bg-slate-800 rounded-2xl border border-slate-700 mt-auto flex items-center px-4 gap-2">
                          <div className="w-4 h-4 rounded-full bg-primary/40"></div>
                          <div className="w-16 h-2 bg-slate-700 rounded-full"></div>
                        </div>
                        {isDarkMode && <div className="absolute top-4 right-4 text-primary"><CheckCircle2 size={24} /></div>}
                      </button>
                    </div>
                  </section>

                  <section className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm">
                    <h3 className="text-xl font-serif font-black text-slate-900 mb-8 flex items-center gap-3">
                      <div className="w-1.5 h-6 bg-blue-500 rounded-full"></div> Thông báo & AI
                    </h3>
                    <div className="space-y-4">
                      {[
                        { icon: Mail, label: 'Email Recap', desc: 'Báo cáo doanh thu mỗi 00:00' },
                        { icon: Bell, label: 'App Push', desc: 'Thông báo trên điện thoại' },
                        { icon: Cpu, label: 'AI Suggestion', desc: 'Gợi ý upsell thông minh' },
                      ].map(item => (
                        <div key={item.label} className="flex items-center justify-between p-4 bg-slate-50 rounded-3xl group">
                          <div className="flex items-center gap-4">
                            <div className="p-2.5 bg-white rounded-xl text-slate-400 group-hover:text-primary transition-colors">
                              <item.icon size={18} />
                            </div>
                            <div>
                              <p className="text-sm font-black text-slate-900">{item.label}</p>
                              <p className="text-[10px] font-medium text-slate-400">{item.desc}</p>
                            </div>
                          </div>
                          <div className="relative inline-flex items-center cursor-pointer">
                            <input 
                              className="sr-only peer" 
                              type="checkbox" 
                              defaultChecked 
                              onChange={(e) => handleToggleNotification(item.label, e.target.checked)}
                            />
                            <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary shadow-inner"></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              )}

              {activeTab === 'logs' && (
                <section className="bg-white p-10 rounded-[40px] border border-slate-100 shadow-sm relative overflow-hidden">
                  <h3 className="text-2xl font-serif font-black text-slate-900 mb-8 flex items-center gap-3">
                    <div className="w-1.5 h-6 bg-slate-900 rounded-full"></div> Lịch sử Truy vết
                  </h3>
                  <div className="space-y-2">
                    {auditLogs.map((log, i) => {
                      const Icon = log.icon === 'Tag' ? Tag : 
                                   log.icon === 'Lock' ? Lock : 
                                   log.icon === 'Cpu' ? Cpu : 
                                   log.icon === 'AppWindow' ? AppWindow : History;
                      return (
                        <div key={i} className="flex items-center gap-4 p-5 hover:bg-slate-50 rounded-3xl transition-colors cursor-pointer group">
                          <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-primary-container/20 group-hover:text-primary transition-colors">
                            <Icon size={22} />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-0.5">
                              <p className="text-sm font-black text-slate-900">{log.user}</p>
                              <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                              <span className="text-[10px] font-black text-primary uppercase tracking-tighter">{log.status}</span>
                            </div>
                            <p className="text-xs text-slate-500 font-medium">{log.action}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-xs font-black text-slate-900">{log.time}</p>
                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{log.date}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <button className="w-full mt-10 py-4 bg-slate-50 text-slate-500 font-black rounded-2xl text-[10px] uppercase tracking-widest border border-dashed border-slate-200 hover:bg-slate-100 hover:text-slate-900 transition-all focus:ring-4 focus:ring-slate-100 outline-none">Xem toàn bộ lịch sử</button>
                </section>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Global Floating Save Button (Dynamic) */}
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="fixed bottom-10 right-10 z-[100]"
          >
            <button 
              onClick={handleSave}
              disabled={saving}
              className="px-10 py-5 bg-primary-gradient text-white font-black rounded-[30px] shadow-2xl hover:shadow-primary/40 active:scale-95 transition-all flex items-center justify-center gap-3 group disabled:opacity-70 group"
            >
              {saving ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  <Save size={20} className="group-hover:-translate-y-0.5 transition-transform" />
                  <span className="text-sm uppercase tracking-[0.2em]">Lưu Toàn bộ Cấu hình</span>
                </>
              )}
            </button>
          </motion.div>
        </main>
      </div>
    </div>
  );
}
