import React, { useEffect, useState } from 'react';
import { formatCurrency } from '../lib/utils';
import api from '../services/api';
import { Room, Booking } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import Skeleton from '../components/Skeleton';
import { motion, AnimatePresence } from 'motion/react';

export default function Dashboard() {
  const [stats, setStats] = useState<any>(null);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [handoverNotes, setHandoverNotes] = useState<{ id: string, content: string, time: string, author: string }[]>([]);
  const [newNote, setNewNote] = useState('');
  const [newNoteDept, setNewNoteDept] = useState('Lễ tân');

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const [statsRes, roomsRes, bookingsRes, notesRes] = await Promise.all([
          api.get('/api/stats/summary'),
          api.get<Room[]>('/api/rooms'),
          api.get<Booking[]>('/api/bookings'),
          api.get('/api/notes')
        ]);
        setStats(statsRes.data);
        setRooms(roomsRes.data);
        setBookings(bookingsRes.data);
        setHandoverNotes(notesRes.data);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    loadDashboardData();
  }, []);

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    
    const noteData = {
      content: newNote,
      time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
      author: newNoteDept
    };

    try {
      const response = await api.post('/api/notes', noteData);
      setHandoverNotes([response.data, ...handoverNotes]);
      setNewNote('');
    } catch (error) {
      console.error('Error adding note:', error);
    }
  };

  const deleteNote = async (id: string) => {
    try {
      await api.delete(`/api/notes/${id}`);
      setHandoverNotes(handoverNotes.filter(n => n.id !== id));
    } catch (error) {
      console.error('Error deleting note:', error);
    }
  };

  const chartData = stats?.revenueTrend.map((val: number, i: number) => ({
    name: ['Th2', 'Th3', 'Th4', 'Th5', 'Th6', 'Th7', 'CN'][i],
    revenue: val * 10, // Giả định doanh thu tỷ lệ thuận
  })) || [];

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <Skeleton className="lg:col-span-8 h-[500px]" />
          <div className="lg:col-span-4 space-y-8">
            <Skeleton className="h-[250px]" />
            <Skeleton className="h-[250px]" />
          </div>
        </div>
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="space-y-8">
      {/* Hero Stats Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Card 1 */}
        <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/10 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start mb-6">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
              <span className="material-symbols-outlined text-2xl">bed</span>
            </div>
            <div className="flex items-center gap-1 text-emerald-600 text-xs font-bold px-2.5 py-1 bg-emerald-50 rounded-full">
              <span className="material-symbols-outlined text-xs">trending_up</span>
              <span>+12%</span>
            </div>
          </div>
          <p className="text-sm text-on-surface-variant font-medium">Phòng trống</p>
          <div className="flex items-baseline gap-2 mt-1">
            <h3 className="text-4xl font-serif font-black text-on-surface leading-none">{stats.vacantRooms}</h3>
            <span className="text-xs text-on-surface-variant/60 font-medium">/ {stats.totalRooms} tổng</span>
          </div>
          <p className="text-[11px] text-emerald-600/80 mt-3 flex items-center gap-1 font-medium">
            <span className="material-symbols-outlined text-sm">check_circle</span>
            Sẵn sàng check-in
          </p>
        </div>

        {/* Card 2 */}
        <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/10 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start mb-6">
            <div className="p-3 bg-secondary/10 text-secondary rounded-xl">
              <span className="material-symbols-outlined text-2xl">group</span>
            </div>
            <div className="flex items-center gap-1 text-secondary text-xs font-bold px-2.5 py-1 bg-secondary/10 rounded-full">
              <span className="material-symbols-outlined text-xs">remove</span>
              <span>Ổn định</span>
            </div>
          </div>
          <p className="text-sm text-on-surface-variant font-medium">Đang ở</p>
          <div className="flex items-baseline gap-2 mt-1">
            <h3 className="text-4xl font-serif font-black text-on-surface leading-none">{stats.occupancy}</h3>
            <span className="text-xs text-on-surface-variant/60 font-medium">khách</span>
          </div>
          <p className="text-[11px] text-on-surface-variant/60 mt-3 flex items-center gap-1">
            <span className="material-symbols-outlined text-sm">event_repeat</span>
            8 dự kiến trả hôm nay
          </p>
        </div>

        {/* Card 3 */}
        <div className="bg-surface-container-lowest p-6 rounded-2xl border-l-4 border-primary shadow-sm hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start mb-6">
            <div className="p-3 bg-primary/10 text-primary rounded-xl">
              <span className="material-symbols-outlined text-2xl">payments</span>
            </div>
            <div className="flex items-center gap-1 text-primary text-xs font-bold px-2.5 py-1 bg-primary/10 rounded-full">
              <span className="material-symbols-outlined text-xs">trending_up</span>
              <span>+8.5%</span>
            </div>
          </div>
          <p className="text-sm text-on-surface-variant font-medium">Doanh thu tháng</p>
          <div className="flex items-baseline gap-1 mt-1">
            <h3 className="text-4xl font-serif font-black text-on-surface">{(stats.monthlyRevenue / 1000000).toFixed(1)}</h3>
            <span className="text-lg font-serif font-black text-on-surface">M</span>
          </div>
          <p className="text-[11px] text-primary/80 mt-3 font-medium">Vượt chỉ tiêu 13.5M</p>
        </div>

        {/* Card 4 */}
        <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/10 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start mb-6">
            <div className="p-3 bg-tertiary/10 text-tertiary rounded-xl">
              <span className="material-symbols-outlined text-2xl">bolt</span>
            </div>
            <div className="flex items-center gap-1 text-tertiary text-xs font-bold px-2.5 py-1 bg-tertiary/10 rounded-full">
              <span>Cao</span>
            </div>
          </div>
          <p className="text-sm text-on-surface-variant font-medium">Công suất</p>
          <h3 className="text-4xl font-serif font-black text-on-surface mt-1 leading-none">{stats.capacity}%</h3>
          <div className="w-full bg-surface-container-high h-2 rounded-full mt-4 overflow-hidden">
            <div className="bg-primary-container h-full rounded-full transition-all duration-1000" style={{ width: `${stats.capacity}%` }}></div>
          </div>
        </div>
      </div>

      {/* Room Grid & Side Column */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 bg-surface-container-lowest p-4 md:p-8 rounded-2xl shadow-sm border border-outline-variant/10">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10 gap-4">
            <div>
              <h2 className="text-2xl font-serif font-black">Sơ đồ phòng trực tuyến</h2>
              <p className="text-xs text-on-surface-variant mt-1 italic">Sơ đồ thời gian thực các tầng — Live Monitor</p>
            </div>
            <button className="w-full sm:w-auto bg-surface-container-low hover:bg-surface-container-high px-4 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-colors">
              <span>Tất cả các tầng</span>
              <span className="material-symbols-outlined text-sm">expand_more</span>
            </button>
          </div>

          <div className="space-y-12">
            {[3, 2].map(floor => (
              <div key={floor}>
                <div className="flex items-center gap-4 mb-6">
                  <span className="text-[11px] font-black text-on-surface-variant/40 uppercase tracking-[0.2em]">Tầng {floor}</span>
                  <div className="h-px flex-1 bg-outline-variant/20"></div>
                  <span className="text-[11px] font-bold text-on-surface-variant/60">{floor === 3 ? 'Phòng Deluxe Suite' : 'Phòng Tiêu chuẩn'}</span>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2 md:gap-3">
                  {rooms.filter(r => r.floor === floor).map(room => (
                    <div 
                      key={room.id}
                      className={`group aspect-square rounded-2xl flex flex-col items-center justify-center cursor-pointer transition-all hover:scale-105 ${
                        room.status === 'Trống' ? 'bg-primary-container/20 border-2 border-primary-container/40 text-primary hover:bg-primary-container hover:text-white' :
                        room.status === 'Đang ở' ? 'bg-tertiary text-white shadow-lg shadow-tertiary/20' :
                        room.status === 'VIP' ? 'bg-primary-container text-white border-b-4 border-secondary shadow-md relative overflow-hidden' :
                        room.status === 'Đã đặt' ? 'bg-secondary-container text-on-secondary-container shadow-sm' :
                        'bg-surface-container-highest text-on-surface-variant/60 hover:bg-surface-dim'
                      }`}
                    >
                      {room.status === 'VIP' && (
                        <div className="absolute top-0 right-0 p-1">
                          <span className="material-symbols-outlined text-[10px]" style={{ fontVariationSettings: '"FILL" 1' }}>star</span>
                        </div>
                      )}
                      <span className="text-sm font-black">{room.number}</span>
                      <span className="text-[9px] font-bold uppercase opacity-80">{room.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Legend */}
          <div className="mt-12 flex flex-wrap gap-8 py-5 border-t border-outline-variant/10">
            {[
              { color: 'bg-primary-container', label: 'Trống' },
              { color: 'bg-secondary-container', label: 'Đã đặt' },
              { color: 'bg-tertiary', label: 'Đang ở' },
              { color: 'bg-surface-container-highest', label: 'Bảo trì' },
            ].map(item => (
              <div key={item.label} className="flex items-center gap-2.5">
                <div className={`w-3.5 h-3.5 rounded-md ${item.color}`}></div>
                <span className="text-xs text-on-surface font-semibold">{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-8">
          {/* Revenue Chart with Recharts */}
          <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm border border-outline-variant/10 overflow-hidden">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-serif font-black">Doanh thu 7 ngày</h2>
              <span className="material-symbols-outlined text-primary text-xl">insights</span>
            </div>
            <p className="text-[11px] text-on-surface-variant/60 mb-6 font-sans">Tổng tuần: <span className="font-serif font-black text-primary text-sm tracking-tight">42.8M VNĐ</span></p>
            
            <div className="h-48 w-full mt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fill: '#6B7281', fontWeight: 600 }}
                    dy={10} 
                  />
                  <Tooltip 
                    cursor={{ fill: 'rgba(0,0,0,0.05)', radius: 8 }}
                    contentStyle={{ 
                      borderRadius: '12px', 
                      border: 'none', 
                      boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)',
                      fontSize: '12px',
                      fontWeight: 700
                    }}
                  />
                  <Bar 
                    dataKey="revenue" 
                    radius={[6, 6, 6, 6]}
                    barSize={18}
                  >
                    {chartData.map((_entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={index === 3 ? '#2E66B6' : 'rgba(46, 102, 182, 0.2)'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* VIP Guests Today */}
          <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm border border-outline-variant/10">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-serif font-black">Khách VIP hôm nay</h2>
              <span className="text-[10px] font-bold text-secondary uppercase tracking-wider px-2 py-1 bg-secondary-container/10 rounded">Kim Cương</span>
            </div>
            <div className="space-y-3">
              {[
                { name: 'Nguyễn Minh Tuấn', room: '303', time: 'Check-out: 14:00', img: 'https://picsum.photos/seed/p1/100/100' },
                { name: 'Trần Thị Lan Anh', room: '301', time: 'Check-in: 15:30', img: 'https://picsum.photos/seed/p2/100/100' }
              ].map(guest => (
                <div key={guest.name} className="flex items-center gap-4 p-3 bg-surface-container-low/50 hover:bg-surface-container-low rounded-xl transition-all group">
                  <div className="relative flex-shrink-0">
                    <img alt={guest.name} className="w-11 h-11 rounded-full border-2 border-secondary shadow-sm object-cover" src={guest.img} />
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-secondary flex items-center justify-center rounded-full border-2 border-white shadow-sm">
                      <span className="material-symbols-outlined text-[10px] text-white" style={{ fontVariationSettings: '"FILL" 1' }}>star</span>
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold truncate">{guest.name}</p>
                    <p className="text-[10px] text-on-surface-variant flex items-center gap-1 mt-0.5">
                      <span className="font-bold text-primary">Phòng {guest.room}</span>
                      <span>•</span>
                      <span>{guest.time}</span>
                    </p>
                  </div>
                  <button className="p-1.5 text-on-surface-variant/40 hover:text-primary transition-colors">
                    <span className="material-symbols-outlined text-lg">more_vert</span>
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Handover Notes */}
          <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm border border-outline-variant/10">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-serif font-black">Ghi chú giao ca</h2>
              <span className="material-symbols-outlined text-primary">campaign</span>
            </div>
            <form onSubmit={handleAddNote} className="mb-6 space-y-3">
              <div className="flex gap-2">
                <select 
                  value={newNoteDept}
                  onChange={(e) => setNewNoteDept(e.target.value)}
                  className="bg-surface-container-low px-3 py-2 rounded-xl text-[10px] font-bold outline-none border border-transparent focus:border-primary/30 transition-all text-primary uppercase tracking-wider"
                >
                  <option value="Lễ tân">Lễ tân</option>
                  <option value="Bảo vệ">Bảo vệ</option>
                  <option value="Buồng phòng">Buồng phòng</option>
                  <option value="Kỹ thuật">Kỹ thuật</option>
                  <option value="Quản lý">Quản lý</option>
                </select>
                <div className="flex-1 flex gap-2">
                  <input 
                    type="text" 
                    placeholder="Thêm lời nhắn cho ca sau..." 
                    className="flex-1 bg-surface-container-low px-4 py-2 rounded-xl text-xs outline-none border border-transparent focus:border-primary/30 transition-all"
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                  />
                  <button 
                    type="submit"
                    className="p-2 bg-primary text-white rounded-xl hover:shadow-lg hover:shadow-primary/20 transition-all active:scale-90"
                  >
                    <span className="material-symbols-outlined text-sm">send</span>
                  </button>
                </div>
              </div>
            </form>
            <div className="space-y-4 max-h-[300px] overflow-y-auto custom-scrollbar pr-2">
              <AnimatePresence>
                {handoverNotes.map(note => (
                  <motion.div 
                    key={note.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="p-3 bg-primary-container/5 border border-primary-container/10 rounded-xl group relative"
                  >
                    <p className="text-xs text-on-surface italic mb-2">"{note.content}"</p>
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] font-black uppercase text-primary/60">{note.author}</span>
                        <span className="text-[9px] text-outline">• {note.time}</span>
                      </div>
                      <button 
                        onClick={() => deleteNote(note.id)}
                        className="opacity-0 group-hover:opacity-100 p-1 text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
                      >
                        <span className="material-symbols-outlined text-xs">delete</span>
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              {handoverNotes.length === 0 && (
                <div className="text-center py-6">
                  <span className="material-symbols-outlined text-slate-200 text-4xl mb-2">sticky_note_2</span>
                  <p className="text-xs text-slate-400">Không có ghi chú nào</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Bookings */}
      <div className="bg-surface-container-lowest p-4 md:p-8 rounded-2xl shadow-sm border border-outline-variant/10">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 gap-4">
          <div>
            <h2 className="text-2xl font-serif font-black">Đặt phòng gần đây</h2>
            <p className="text-xs text-on-surface-variant mt-1">Cập nhật lần cuối: 10:45 AM hôm nay</p>
          </div>
          <button className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-white px-6 py-2.5 rounded-full text-xs font-bold transition-all flex items-center justify-center gap-2">
            <span>Xem tất cả</span>
            <span className="material-symbols-outlined text-sm">arrow_forward</span>
          </button>
        </div>
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-separate border-spacing-y-3">
            <thead>
              <tr className="text-[11px] text-on-surface-variant/50 uppercase tracking-[0.15em] font-bold">
                <th className="pb-2 pl-4">Khách hàng</th>
                <th className="pb-2">Loại phòng</th>
                <th className="pb-2">Thời gian</th>
                <th className="pb-2">Trạng thái</th>
                <th className="pb-2 text-right pr-4">Tổng thanh toán</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map(booking => (
                <tr key={booking.id} className="group hover:bg-surface-container-low/50 transition-all border border-transparent hover:border-outline-variant/20 rounded-xl">
                  <td className="py-4 pl-4 rounded-l-2xl">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary font-black text-xs">{booking.guestId}</div>
                      <div>
                        <p className="text-sm font-bold">{booking.guestName}</p>
                        <p className="text-[10px] font-medium text-on-surface-variant/60">ID: #{booking.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4">
                    <span className="text-[10px] font-bold px-3 py-1 bg-surface-container-high rounded-lg text-on-surface-variant/80">{booking.roomType}</span>
                  </td>
                  <td className="py-4">
                    <p className="text-xs font-bold">{booking.checkIn.split('/')[0]}/{booking.checkIn.split('/')[1]} - {booking.checkOut.split('/')[0]}/{booking.checkOut.split('/')[1]}</p>
                    <p className="text-[10px] text-on-surface-variant/60">{booking.nights} đêm • {booking.guests} người</p>
                  </td>
                  <td className="py-4">
                    <div className={`flex items-center gap-2 ${booking.status === 'Thành công' ? 'text-primary' : 'text-secondary'}`}>
                      <div className={`w-1.5 h-1.5 rounded-full ${booking.status === 'Thành công' ? 'bg-primary shadow-[0_0_8px_rgba(46,204,113,0.5)]' : 'bg-secondary animate-pulse'}`}></div>
                      <span className="text-[11px] font-black uppercase">{booking.status}</span>
                    </div>
                  </td>
                  <td className="py-4 text-right pr-4 rounded-r-2xl">
                    <p className="text-sm font-serif font-normal text-on-surface tracking-tight">{formatCurrency(booking.total)}</p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
