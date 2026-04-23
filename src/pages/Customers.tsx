import React, { useEffect, useState } from 'react';
import { formatCurrency } from '../lib/utils';
import api from '../services/api';
import { Guest } from '../types';

export default function Customers() {
  const [guests, setGuests] = useState<Guest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadGuests = async () => {
      try {
        const response = await api.get('/api/guests');
        setGuests(response.data);
      } catch (error) {
        console.error('Error fetching guests:', error);
      } finally {
        setLoading(false);
      }
    };
    loadGuests();
  }, []);

  const [newGuest, setNewGuest] = useState({ name: '', phone: '' });
  const [adding, setAdding] = useState(false);

  const handleAddGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGuest.name || !newGuest.phone) return;
    setAdding(true);
    try {
      const response = await api.post('/api/guests', {
        ...newGuest,
        idCard: 'N/A',
        email: 'N/A',
        type: 'Regular',
        lastVisit: new Date().toLocaleDateString('vi-VN'),
        lastRoom: 'N/A',
        totalSpent: 0
      });
      setGuests([response.data, ...guests]);
      setNewGuest({ name: '', phone: '' });
      alert('Đăng ký khách hàng thành công!');
    } catch (error) {
      console.error('Error adding guest:', error);
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="w-10 h-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 md:gap-6">
        <div className="md:col-span-2 bg-emerald-700 p-6 md:p-8 rounded-2xl shadow-xl shadow-emerald-200/50 text-white flex flex-col justify-between relative overflow-hidden group">
          <div className="relative z-10">
            <p className="text-emerald-100/80 text-sm font-medium mb-1">Tổng khách hàng hệ thống</p>
            <div className="flex items-baseline gap-2">
              <h3 className="text-4xl md:text-6xl font-serif font-black tracking-tighter">1,284</h3>
              <span className="text-emerald-200 text-lg font-bold">Khách</span>
            </div>
            <div className="flex items-center gap-2 bg-white/10 w-fit mt-6 px-3 py-1.5 rounded-full text-xs font-semibold backdrop-blur-sm border border-white/10">
              <span className="material-symbols-outlined text-sm">trending_up</span>
              <span>+12% so với tháng trước</span>
            </div>
          </div>
          <span className="material-symbols-outlined absolute -right-6 -bottom-6 text-[120px] md:text-[160px] opacity-10 rotate-12 group-hover:rotate-0 transition-transform duration-700">group</span>
        </div>
        <div className="bg-white p-6 rounded-2xl border-l-4 border-amber-400 shadow-sm flex flex-col justify-between">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1 font-sans">Thành viên VIP</p>
            <h3 className="text-4xl font-serif font-black text-slate-800 tracking-tighter">342</h3>
          </div>
          <div className="mt-4">
            <div className="flex justify-between text-[10px] mb-1.5">
              <span className="text-slate-500 font-medium italic">Hạng vàng và kim cương</span>
              <span className="text-amber-600 font-bold">26%</span>
            </div>
            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
              <div className="bg-amber-400 h-full w-[26%]"></div>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border-l-4 border-emerald-500 shadow-sm flex flex-col justify-between">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1 font-sans">Khách đang lưu trú</p>
            <h3 className="text-4xl font-serif font-black text-slate-800 tracking-tighter">87</h3>
          </div>
          <div className="mt-4 flex -space-x-2 overflow-hidden">
            {[1, 2, 3].map(i => (
              <div key={i} className="inline-block h-6 w-6 rounded-full ring-2 ring-white bg-slate-200"></div>
            ))}
            <div className="flex items-center justify-center h-6 w-6 rounded-full ring-2 ring-white bg-emerald-100 text-[10px] font-bold text-emerald-700">+85</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        <div className="xl:col-span-4 space-y-6">
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden">
            <div className="flex items-center gap-3 mb-8 relative z-10">
              <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
                <span className="material-symbols-outlined text-2xl">person_add</span>
              </div>
              <div>
                <h3 className="text-xl font-serif font-black text-slate-800 tracking-tight">Thêm khách hàng</h3>
                <p className="text-xs text-slate-400 font-medium">Đăng ký thành viên mới</p>
              </div>
            </div>
            <form className="space-y-5 relative z-10" onSubmit={handleAddGuest}>
              <div className="space-y-2">
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-[0.1em] ml-1">Họ và tên</label>
                <input 
                  className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/5 rounded-xl transition-all py-3.5 px-4 text-sm outline-none" 
                  placeholder="Nguyễn Văn A" 
                  type="text" 
                  value={newGuest.name}
                  onChange={(e) => setNewGuest({ ...newGuest, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-[0.1em] ml-1">Số điện thoại</label>
                <input 
                  className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/5 rounded-xl transition-all py-3.5 px-4 text-sm outline-none" 
                  placeholder="0901234567" 
                  type="tel" 
                  value={newGuest.phone}
                  onChange={(e) => setNewGuest({ ...newGuest, phone: e.target.value })}
                />
              </div>
              <button 
                className="w-full bg-primary-container text-white py-4 rounded-xl font-black text-sm shadow-lg shadow-emerald-200/60 hover:bg-emerald-600 transition-all mt-6 disabled:opacity-70" 
                type="submit"
                disabled={adding}
              >
                {adding ? 'ĐANG XỬ LÝ...' : 'ĐĂNG KÝ KHÁCH HÀNG'}
              </button>
            </form>
          </div>
        </div>

        <div className="xl:col-span-8 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-50 flex justify-between items-center bg-slate-50/20">
            <h3 className="text-xl font-serif font-black text-slate-800 tracking-tight">Danh sách khách hàng</h3>
            <div className="flex gap-2">
              <button className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-600">Bộ lọc</button>
              <button className="px-4 py-2 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-xl text-xs font-bold">Xuất Excel</button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/50">
                  <th className="px-6 py-4 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Khách hàng</th>
                  <th className="px-6 py-4 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Hạng thẻ</th>
                  <th className="px-6 py-4 text-[11px] font-bold text-slate-400 uppercase tracking-widest text-right">Tổng chi tiêu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {guests.map(guest => (
                  <tr key={guest.id} className="hover:bg-slate-50/70 transition-colors cursor-pointer">
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-4">
                        <div className={`w-1.5 h-10 rounded-full ${guest.type === 'VVIP' ? 'bg-indigo-500' : guest.type === 'VIP' ? 'bg-amber-400' : 'bg-slate-300'}`}></div>
                        <div>
                          <p className="font-bold text-sm text-slate-800">{guest.name}</p>
                          <p className="text-[10px] text-slate-400 uppercase font-black tracking-tighter">ID: {guest.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <span className={`px-3 py-1 text-[10px] font-black rounded-full uppercase tracking-widest border ${
                        guest.type === 'VVIP' ? 'bg-indigo-50 text-indigo-700 border-indigo-100' :
                        guest.type === 'VIP' ? 'bg-amber-50 text-amber-700 border-amber-100' :
                        'bg-slate-100 text-slate-600 border-slate-200'
                      }`}>{guest.type}</span>
                    </td>
                    <td className="px-6 py-5 text-right font-serif font-normal text-sm text-emerald-700 tracking-tight">{formatCurrency(guest.totalSpent)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
