import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import api from '../services/api';
import { Staff as StaffType } from '../types';
import { useFetch } from '../hooks/useFetch';
import Skeleton from '../components/Skeleton';
import { formatCurrency } from '../lib/utils';
import { toast } from 'sonner';
import Modal from '../components/Modal';

const DEPARTMENTS = [
  { id: 'all', name: 'Tất cả', icon: 'groups' },
  { id: 'front-desk', name: 'Lễ tân', roles: ['Lễ tân', 'Hành lý', 'Quản lý'], icon: 'concierge' },
  { id: 'housekeeping', name: 'Buồng phòng', roles: ['Buồng phòng', 'Giặt ủi'], icon: 'cleaning_services' },
  { id: 'fnb', name: 'Ẩm thực', roles: ['Bếp', 'Nhà hàng', 'Bar'], icon: 'restaurant' },
  { id: 'technical', name: 'Kỹ thuật', roles: ['Kỹ thuật', 'Bảo trì'], icon: 'engineering' },
  { id: 'security', name: 'An ninh', roles: ['Bảo vệ', 'An ninh'], icon: 'security' }
];

export default function Staff() {
  const { data: staffList, loading, refetch } = useFetch<StaffType[]>('/api/staff');
  const [activeTab, setActiveTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStaff, setSelectedStaff] = useState<StaffType | null>(null);
  const [isCheckInModalOpen, setIsCheckInModalOpen] = useState(false);

  // Helper to get department from role
  const getDept = (role: string) => {
    return DEPARTMENTS.find(d => d.roles?.some(r => role.includes(r)))?.name || 'Phát triển';
  };

  const filteredStaff = staffList?.filter(staff => {
    const matchesSearch = staff.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          staff.role.toLowerCase().includes(searchTerm.toLowerCase());
    const dept = DEPARTMENTS.find(d => d.id === activeTab);
    const matchesTab = activeTab === 'all' || dept?.roles?.some(r => staff.role.includes(r));
    return matchesSearch && matchesTab;
  });

  const handleCheckIn = async (id: string, type: 'in' | 'out') => {
    const promise = api.post(`/api/staff/check${type}`, { staffId: id });
    
    toast.promise(promise, {
      loading: `Đang ghi nhận giờ ${type === 'in' ? 'vào' : 'ra'}...`,
      success: () => {
        refetch();
        return `Đã ${type === 'in' ? 'vào ca' : 'tan ca'} thành công!`;
      },
      error: 'Có lỗi xảy ra, vui lòng thử lại.',
    });
  };

  if (loading) {
    return (
      <div className="space-y-12">
        <div className="flex justify-between items-end">
          <Skeleton className="h-12 w-64" />
          <Skeleton className="h-10 w-48" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-40 rounded-[32px]" />)}
        </div>
        <div className="space-y-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-20 w-full rounded-2xl" />)}
        </div>
      </div>
    );
  }

  if (!staffList) return null;

  const stats = {
    total: staffList.length,
    onDuty: staffList.filter(s => s.status === 'Đang trực').length,
    completed: staffList.filter(s => s.status === 'Hoàn thành').length,
    late: staffList.filter(s => s.status === 'Muộn').length,
  };

  return (
    <div className="space-y-12 pb-20">
      {/* Premium Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
        <div className="space-y-2">
          <h1 className="text-4xl md:text-6xl font-serif font-black text-on-surface tracking-tighter leading-none">
            Đội ngũ & <br /> <span className="text-primary italic">Sự Chuyên nghiệp</span>
          </h1>
          <p className="text-outline font-medium text-sm md:text-base">Kiến tạo trải nghiệm nghỉ dưỡng từ những con người tâm huyết</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative group min-w-[280px]">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline text-xl group-focus-within:text-primary transition-colors">search</span>
            <input 
              type="text" 
              placeholder="Tìm nhân viên, chức vụ..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-6 py-4 bg-white border-2 border-slate-100 focus:border-primary/20 rounded-[20px] text-sm outline-none transition-all shadow-sm"
            />
          </div>
          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setIsCheckInModalOpen(true)}
            className="px-8 py-3 bg-slate-900 text-white text-sm font-black rounded-2xl shadow-xl shadow-slate-200 flex items-center gap-3 transition-all"
          >
            <span className="material-symbols-outlined text-xl">timer</span>
            Điểm Danh
          </motion.button>
        </div>
      </div>

      {/* Bento HR Stats */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6 h-auto lg:h-[300px]">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-12 xl:col-span-5 bg-primary p-10 rounded-[40px] text-white flex flex-col justify-between relative overflow-hidden group shadow-2xl shadow-primary/20"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-20 -mt-20 blur-3xl group-hover:scale-125 transition-transform duration-1000" />
          <div className="relative z-10">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/60 mb-2">Nhân viên xuất sắc tháng</p>
            <h3 className="text-3xl font-serif font-black leading-tight">Trần Hoàng <br /><span className="text-white/70 italic text-xl">Lễ tân trưởng</span></h3>
          </div>
          <div className="flex items-end justify-between relative z-10">
            <div className="space-y-1">
              <p className="text-[42px] font-black leading-none">9.8</p>
              <p className="text-[10px] uppercase font-bold text-white/60">Rating từ khách hàng</p>
            </div>
            <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center">
              <span className="material-symbols-outlined text-4xl text-white">workspace_premium</span>
            </div>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-6 xl:col-span-4 bg-white p-10 rounded-[40px] shadow-xl shadow-slate-200/50 border border-slate-50 flex flex-col justify-between"
        >
          <div className="flex justify-between items-start">
            <h4 className="text-lg font-black text-on-surface">Tình trạng Nhân sự</h4>
            <span className="material-symbols-outlined text-primary text-3xl">analytics</span>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1">
              <p className="text-3xl font-serif font-black">{stats.onDuty}</p>
              <p className="text-[9px] uppercase font-black text-outline">Đang trực</p>
            </div>
            <div className="space-y-1 border-x border-slate-100 px-4">
              <p className="text-3xl font-serif font-black text-emerald-600">{stats.completed}</p>
              <p className="text-[9px] uppercase font-black text-outline text-emerald-600/70">Hoàn thành</p>
            </div>
            <div className="space-y-1 flex flex-col items-end">
              <p className="text-3xl font-serif font-black text-rose-500">{stats.late}</p>
              <p className="text-[9px] uppercase font-black text-outline text-rose-500/70 text-right">Đi muộn</p>
            </div>
          </div>
          <div className="h-2 bg-slate-50 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${(stats.onDuty / stats.total) * 100}%` }}
              className="h-full bg-primary"
            />
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-6 xl:col-span-3 bg-slate-900 p-10 rounded-[40px] text-white flex flex-col justify-between"
        >
          <div>
            <h4 className="text-lg font-bold">Lịch trình</h4>
            <p className="text-white/50 text-[10px] font-bold uppercase mt-1">Hôm nay - 17/04</p>
          </div>
          <div className="space-y-4">
            <div className="flex gap-4 items-center">
              <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full glow-emerald-400"></div>
              <div>
                <p className="text-xs font-bold">Giao ca Sáng/Chiều</p>
                <p className="text-[10px] text-white/40">Thực hiện lúc 14:00 PM</p>
              </div>
            </div>
            <div className="flex gap-4 items-center opacity-40">
              <div className="w-1.5 h-1.5 bg-slate-400 rounded-full"></div>
              <div>
                <p className="text-xs font-bold">Kiểm kê kho F&B</p>
                <p className="text-[10px] text-white/40">Thực hiện lúc 18:00 PM</p>
              </div>
            </div>
          </div>
          <button className="text-[11px] font-black uppercase text-primary tracking-widest hover:text-white transition-colors">Xem lịch chi tiết</button>
        </motion.div>
      </section>

      {/* Main HR Management Area */}
      <div className="space-y-8">
        {/* Department Tabs */}
        <div className="flex flex-wrap gap-2 p-1 bg-white border border-slate-100 rounded-3xl w-fit">
          {DEPARTMENTS.map(dept => (
            <button 
              key={dept.id}
              onClick={() => setActiveTab(dept.id)}
              className={`px-6 py-3 rounded-2xl flex items-center gap-3 transition-all ${
                activeTab === dept.id 
                ? 'bg-primary text-white shadow-xl shadow-primary/20' 
                : 'text-slate-500 hover:bg-slate-50'
              }`}
            >
              <span className="material-symbols-outlined text-xl">{dept.icon}</span>
              <span className="text-xs font-black">{dept.name}</span>
            </button>
          ))}
        </div>

        {/* Staff List - Premium Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredStaff?.map((staff, idx) => (
              <motion.div
                key={staff.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: idx * 0.05 }}
                onClick={() => setSelectedStaff(staff)}
                className="group bg-white p-8 rounded-[36px] border border-slate-100 hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 cursor-pointer relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 p-6">
                  <div className={`w-3 h-3 rounded-full ${
                    staff.status === 'Hoàn thành' ? 'bg-emerald-400' :
                    staff.status === 'Đang trực' ? 'bg-primary' :
                    'bg-rose-500'
                  }`} />
                </div>
                
                <div className="space-y-6">
                  <div className="w-20 h-20 bg-slate-50 rounded-[28px] flex items-center justify-center text-primary font-serif text-3xl font-black group-hover:bg-primary group-hover:text-white transition-colors duration-500">
                    {staff.name.split(' ').filter(Boolean).map(n => n[0]).join('')}
                  </div>
                  
                  <div>
                    <h5 className="text-xl font-black text-on-surface group-hover:text-primary transition-colors">{staff.name}</h5>
                    <p className="text-[10px] font-black uppercase tracking-widest text-outline mt-1">{staff.role}</p>
                    <p className="text-[10px] font-bold text-primary italic">{getDept(staff.role)} Department</p>
                  </div>

                  <div className="pt-6 border-t border-slate-50 flex items-center justify-between">
                    <div>
                      <p className="text-[9px] uppercase font-black text-outline">Lịch trực</p>
                      <p className="text-xs font-bold text-on-surface">{staff.shift}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[9px] uppercase font-black text-outline">Giờ vào</p>
                      <p className="text-xs font-bold text-on-surface">{staff.checkIn}</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Staff Detail Modal */}
      <AnimatePresence>
        {selectedStaff && (
          <Modal
            isOpen={!!selectedStaff}
            onClose={() => setSelectedStaff(null)}
            title="Hồ sơ Nhân sự"
            footer={
              <div className="flex gap-4 w-full">
                <button onClick={() => setSelectedStaff(null)} className="flex-1 py-4 text-xs font-bold text-slate-500">Đóng</button>
                <button className="flex-1 py-4 bg-slate-100 text-slate-900 text-xs font-black rounded-2xl">Lịch sử Chấm công</button>
                <button className="flex-1 py-4 bg-primary text-white text-xs font-black rounded-2xl shadow-lg shadow-primary/20">Chỉnh sửa</button>
              </div>
            }
          >
            <div className="py-6 space-y-8">
              <div className="flex items-center gap-6">
                <div className="w-24 h-24 bg-slate-50 rounded-[32px] flex items-center justify-center text-primary font-serif text-4xl font-black">
                  {selectedStaff.name.split(' ').filter(Boolean).map(n => n[0]).join('')}
                </div>
                <div className="space-y-1">
                  <h4 className="text-3xl font-serif font-black">{selectedStaff.name}</h4>
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 bg-primary/10 text-primary text-[10px] font-black uppercase rounded-lg">{selectedStaff.role}</span>
                    <span className="text-[10px] font-bold text-outline">Mã NV: #AIS_{selectedStaff.id.padStart(4, '0')}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: 'Bộ phận', value: getDept(selectedStaff.role), icon: 'domain' },
                  { label: 'Loại hình', value: 'Full-time', icon: 'badge' },
                  { label: 'Ngày gia nhập', value: '12/03/2024', icon: 'calendar_today' },
                  { label: 'Hiệu suất', value: 'Tốt (A)', icon: 'trending_up' },
                ].map(item => (
                  <div key={item.label} className="p-4 bg-slate-50 rounded-2xl flex items-center gap-4">
                    <span className="material-symbols-outlined text-outline">{item.icon}</span>
                    <div>
                      <p className="text-[9px] font-black uppercase text-outline">{item.label}</p>
                      <p className="text-sm font-black">{item.value}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-4">
                <h5 className="text-xs font-black uppercase tracking-widest text-on-surface">Thao tác Nhanh</h5>
                <div className="flex gap-3">
                  <button 
                    onClick={() => handleCheckIn(selectedStaff.id, 'in')}
                    className="flex-1 py-4 rounded-2xl border-2 border-emerald-100 text-emerald-600 font-black text-xs hover:bg-emerald-50 transition-all flex items-center justify-center gap-2"
                  >
                    <span className="material-symbols-outlined">login</span> VÀO CA
                  </button>
                  <button 
                    onClick={() => handleCheckIn(selectedStaff.id, 'out')}
                    className="flex-1 py-4 rounded-2xl border-2 border-rose-100 text-rose-500 font-black text-xs hover:bg-rose-50 transition-all flex items-center justify-center gap-2"
                  >
                    <span className="material-symbols-outlined">logout</span> TAN CA
                  </button>
                </div>
              </div>
            </div>
          </Modal>
        )}
      </AnimatePresence>

      {/* Global Check-in Modal */}
      <Modal
        isOpen={isCheckInModalOpen}
        onClose={() => setIsCheckInModalOpen(false)}
        title="Bảng Chấm Công Hệ Thống"
      >
        <div className="py-6 space-y-6">
          <div className="p-6 bg-slate-900 rounded-[32px] text-white text-center space-y-2">
            <h4 className="text-4xl font-serif font-black">14:20:45</h4>
            <p className="text-[10px] font-black uppercase tracking-widest text-white/50">Thứ Sáu, 17 Tháng 04, 2026</p>
          </div>
          
          <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
            <p className="text-[10px] font-black uppercase text-outline ml-2">Chọn nhân viên trực ca chiều</p>
            {staffList.filter(s => s.shift === 'Ca Chiều').map(s => (
              <div key={s.id} className="p-4 bg-slate-50 rounded-2xl flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center font-bold text-xs text-primary shadow-sm">
                    {s.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-xs font-black">{s.name}</p>
                    <p className="text-[9px] text-outline">{s.role}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                   <button onClick={() => handleCheckIn(s.id, 'in')} className="px-4 py-2 bg-white text-emerald-600 text-[10px] font-black rounded-xl border border-emerald-100 hover:bg-emerald-50 transition-all">VÀO</button>
                   <button onClick={() => handleCheckIn(s.id, 'out')} className="px-4 py-2 bg-white text-rose-500 text-[10px] font-black rounded-xl border border-rose-100 hover:bg-rose-50 transition-all">RA</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Modal>
    </div>
  );
}
