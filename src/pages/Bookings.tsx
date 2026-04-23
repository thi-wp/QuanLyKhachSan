import React, { useEffect, useState, useRef } from 'react';
import api from '../services/api';
import { Booking, Room } from '../types';
import { formatCurrency } from '../lib/utils';
import Skeleton from '../components/Skeleton';
import { useHotel } from '../context/HotelContext';
import { motion, AnimatePresence } from 'motion/react';
import { exportToCSV } from '../lib/exportUtils';
import { 
  BarChart3, 
  Calendar, 
  Clock, 
  Users, 
  CreditCard, 
  AlertCircle, 
  TrendingUp, 
  ChevronRight,
  Filter,
  Plus,
  Download,
  Search,
  CheckCircle2,
  X,
  QrCode,
  Tag,
  Hotel
} from 'lucide-react';

function BookingSidePanel({ booking, onClose, onPrint }: { booking: Booking, onClose: () => void, onPrint: () => void }) {
  return (
    <motion.div 
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className="fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl z-[150] border-l border-slate-100 flex flex-col"
    >
      <div className="p-6 border-b flex justify-between items-center bg-slate-50/50">
        <div>
          <h3 className="text-xl font-serif font-black text-slate-900">Chi tiết đặt phòng</h3>
          <p className="text-[10px] font-black text-primary uppercase tracking-widest mt-0.5">#{booking.id}</p>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-400">
          <X size={20} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-8">
        {/* Guest Profile Section */}
        <div className="flex flex-col items-center text-center">
          <div className="w-24 h-24 rounded-full border-4 border-slate-100 shadow-lg overflow-hidden mb-4">
            <img src={booking.guestPhoto || `https://ui-avatars.com/api/?name=${booking.guestName}&background=0D8ABC&color=fff`} alt={booking.guestName} className="w-full h-full object-cover" />
          </div>
          <h4 className="text-2xl font-serif font-black text-slate-900">{booking.guestName}</h4>
          <p className="text-xs font-bold text-slate-500 flex items-center gap-1 mt-1 uppercase tracking-tighter">
            <Users size={12} /> {booking.guests} khách • {booking.roomType}
          </p>
          <div className="mt-4 flex gap-2">
             <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${
               booking.source === 'Booking.com' ? 'bg-blue-100 text-blue-600' : 
               booking.source === 'Agoda' ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-600'
             }`}>
               {booking.source}
             </span>
             {booking.isGroup && (
               <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase bg-violet-100 text-violet-600 flex items-center gap-1">
                 <Tag size={8} /> Khách đoàn
               </span>
             )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 rounded-3xl bg-slate-50 border border-slate-100">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 flex items-center gap-1">
              <Calendar size={10} /> Check-in
            </p>
            <p className="text-sm font-bold text-slate-900">{booking.checkIn}</p>
          </div>
          <div className="p-4 rounded-3xl bg-slate-50 border border-slate-100">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 flex items-center gap-1">
              <Calendar size={10} /> Check-out
            </p>
            <p className="text-sm font-bold text-slate-900">{booking.checkOut}</p>
          </div>
        </div>

        <div className="space-y-4">
          <h5 className="text-[11px] font-black text-slate-900 uppercase tracking-[0.2em] border-b border-slate-100 pb-2">Tóm tắt dịch vụ</h5>
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                <Hotel size={20} />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">{booking.roomType}</p>
                <p className="text-[10px] font-medium text-slate-500">Phòng {booking.roomNumber} • {booking.nights} đêm</p>
              </div>
            </div>
            <p className="text-sm font-serif font-black text-slate-900">{formatCurrency(booking.total)}</p>
          </div>
        </div>

        {booking.specialRequests && (
          <div className="p-4 rounded-3xl bg-amber-50 border border-amber-100">
            <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest mb-1 flex items-center gap-1">
              <AlertCircle size={10} /> Yêu cầu đặc biệt
            </p>
            <p className="text-sm italic text-amber-800 font-medium">{booking.specialRequests}</p>
          </div>
        )}

        {/* QR Section */}
        <div className="p-6 rounded-[32px] bg-slate-900 text-white flex items-center gap-6">
          <div className="w-20 h-20 bg-white p-2 rounded-2xl">
            <img src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=booking-${booking.id}`} alt="QR" className="w-full h-full" />
          </div>
          <div>
            <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-1">Check-in Nhanh</p>
            <p className="text-[10px] text-white/60 leading-relaxed font-medium">Khách hàng có thể quét mã này tại quầy để làm thủ tục nhận phòng tức thì.</p>
          </div>
        </div>
      </div>

      <div className="p-6 border-t bg-slate-50/50 grid grid-cols-2 gap-4">
        <button 
          onClick={onPrint}
          className="flex items-center justify-center gap-2 py-3.5 bg-white border border-slate-200 text-slate-900 rounded-2xl text-[13px] font-black hover:bg-slate-100 transition-all shadow-sm"
        >
          <QrCode size={16} /> In Hóa Đơn
        </button>
        <button 
          className="flex items-center justify-center gap-2 py-3.5 bg-primary-gradient text-white rounded-2xl text-[13px] font-black shadow-lg hover:shadow-primary/40 transition-all active:scale-95"
        >
          <CheckCircle2 size={16} /> Check-in
        </button>
      </div>
    </motion.div>
  );
}

export default function Bookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [viewMode, setViewMode] = useState<'calendar' | 'timeline'>('timeline');
  const [filterStatus, setFilterStatus] = useState<'All' | Booking['status']>('All');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [bookingsRes, roomsRes] = await Promise.all([
          api.get('/api/bookings'),
          api.get('/api/rooms')
        ]);
        setBookings(bookingsRes.data);
        setRooms(roomsRes.data);
      } catch (error) {
        console.error('Error fetching bookings:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Premium stats calculation (Mocked or derived)
  const stats = {
    revPar: 1250000, // Doanh thu trên mỗi phòng trống
    adr: 1850000,    // Giá phòng trung bình
    cancellationRate: 4.2,
    occupancyHeat: 85
  };

  const [newBooking, setNewBooking] = useState({ guestName: '', roomNumber: '', checkIn: '', checkOut: '' });
  const [adding, setAdding] = useState(false);

  const handleAddBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBooking.guestName || !newBooking.roomNumber || !newBooking.checkIn || !newBooking.checkOut) return;
    setAdding(false); // Fix logic if needed
    setAdding(true);
    try {
      const response = await api.post('/api/bookings', {
        ...newBooking,
        guestId: 'NEW',
        roomType: 'Phòng Deluxe Đơn',
        nights: 1,
        guests: 1,
        status: 'Chờ thanh toán',
        source: 'Direct',
        total: 1250000
      });
      setBookings([response.data, ...bookings]);
      setNewBooking({ guestName: '', roomNumber: '', checkIn: '', checkOut: '' });
      alert('Đặt phòng thành công!');
    } catch (error) {
      console.error('Error adding booking:', error);
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="grid grid-cols-4 gap-6">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-32 rounded-3xl" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Skeleton className="lg:col-span-2 h-[500px] rounded-3xl" />
          <Skeleton className="lg:col-span-1 h-[500px] rounded-3xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-10">
      {/* Premium Bento Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-slate-900 text-white p-6 rounded-[32px] shadow-xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-125 transition-transform duration-500">
            <TrendingUp size={80} />
          </div>
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">RevPAR (Hôm nay)</p>
          <h3 className="text-3xl font-serif font-black text-primary-fixed">{formatCurrency(stats.revPar)}</h3>
          <div className="mt-4 flex items-center gap-2 text-[10px] font-bold text-emerald-400">
            <TrendingUp size={12} /> +12% so với hôm qua
          </div>
        </div>

        <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm relative overflow-hidden group">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">ADR (Bình quân)</p>
          <h3 className="text-3xl font-serif font-black text-slate-900">{formatCurrency(stats.adr)}</h3>
          <p className="text-[10px] text-slate-400 mt-4 flex items-center gap-1">
            <Hotel size={12} /> Dựa trên 45 phòng đã lấp đầy
          </p>
        </div>

        <div className="bg-rose-50 p-6 rounded-[32px] border border-rose-100 relative overflow-hidden group">
          <p className="text-[10px] font-black uppercase tracking-widest text-rose-400 mb-1">Tỷ lệ hủy phòng</p>
          <h3 className="text-3xl font-serif font-black text-rose-600">{stats.cancellationRate}%</h3>
          <div className="mt-4 w-full bg-rose-200 h-1.5 rounded-full overflow-hidden">
            <div className="bg-rose-500 h-full rounded-full" style={{ width: `${stats.cancellationRate * 5}%` }}></div>
          </div>
        </div>

        <div className="bg-primary-gradient p-6 rounded-[32px] shadow-xl text-white relative overflow-hidden group">
          <div className="absolute -right-4 -bottom-4 opacity-10">
            <BarChart3 size={120} />
          </div>
          <p className="text-[10px] font-black uppercase tracking-widest text-white/70 mb-1">Heatmap Trống</p>
          <h3 className="text-3xl font-serif font-black">{stats.occupancyHeat}%</h3>
          <p className="text-[10px] text-white/60 mt-4 italic font-medium">Cao điểm: T3 - T6 tuần sau</p>
        </div>
      </div>
      <AnimatePresence>
        {selectedBooking && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedBooking(null)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-[140]"
            />
            <BookingSidePanel 
              booking={selectedBooking} 
              onClose={() => setSelectedBooking(null)} 
              onPrint={() => window.print()} 
            />
          </>
        )}
      </AnimatePresence>
      <div className="mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex bg-surface-container-low p-1.5 rounded-2xl border border-outline-variant/20 shadow-sm backdrop-blur-xl">
          <button 
            onClick={() => setViewMode('calendar')}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-[13px] font-black transition-all ${viewMode === 'calendar' ? 'bg-slate-900 text-white shadow-xl scale-105' : 'text-slate-500 hover:bg-slate-100'}`}
          >
            <Calendar size={16} /> Lịch tháng
          </button>
          <button 
            onClick={() => setViewMode('timeline')}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-[13px] font-black transition-all ${viewMode === 'timeline' ? 'bg-slate-900 text-white shadow-xl scale-105' : 'text-slate-500 hover:bg-slate-100'}`}
          >
            <Clock size={16} /> Timeline 4D
          </button>
          <button 
            onClick={() => exportToCSV(bookings, 'DanhSachDatPhong')}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-[13px] font-black text-slate-400 hover:text-slate-600 transition-all group"
          >
            <Download size={16} className="group-hover:translate-y-0.5 transition-transform" /> Xuất tập tin
          </button>
        </div>
        <div className="flex gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:flex-none">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={18} />
            <input 
              type="text" 
              placeholder="Tìm booking, mã phòng..." 
              className="w-full md:w-64 bg-white border border-slate-200 rounded-2xl py-3 pl-12 pr-4 text-xs font-bold outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all shadow-sm"
            />
          </div>
          <button className="flex items-center gap-2 px-8 py-3 bg-primary-gradient text-white font-black rounded-2xl shadow-xl hover:shadow-primary/40 transition-all scale-100 active:scale-95 group">
            <Plus size={20} className="group-hover:rotate-90 transition-transform" /> Tạo Booking
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        <div className="lg:col-span-2 bg-white rounded-[1.5rem] md:rounded-[2rem] p-4 md:p-8 shadow-sm border border-outline-variant/20 overflow-hidden">
          {viewMode === 'calendar' ? (
            <>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
                <div>
                  <h3 className="text-xl md:text-3xl font-serif font-black text-slate-900">Tháng 1, 2026</h3>
                  <p className="text-[10px] text-slate-400 font-black mt-1 uppercase tracking-[0.2em]">Lịch điều hành khách sạn</p>
                </div>
                <div className="flex items-center gap-2 md:gap-3 w-full sm:w-auto">
                  <button className="flex-1 sm:flex-none p-2.5 hover:bg-slate-100 rounded-2xl transition-all border border-slate-100 shadow-sm flex justify-center"><TrendingUp size={18} className="text-slate-400" /></button>
                  <button className="flex-[2] sm:flex-none px-6 py-2.5 text-[11px] font-black bg-slate-900 text-white rounded-2xl uppercase tracking-widest shadow-lg hover:shadow-slate-900/40 transition-all">Hiện tại</button>
                  <button className="flex-1 sm:flex-none p-2.5 hover:bg-slate-100 rounded-2xl transition-all border border-slate-100 shadow-sm flex justify-center text-slate-400"><ChevronRight size={18} /></button>
                </div>
              </div>
              <div className="overflow-x-auto">
                <div className="min-w-[600px] grid grid-cols-7 gap-px bg-slate-100 rounded-3xl overflow-hidden border border-slate-100">
                  {['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'CN'].map(day => (
                    <div key={day} className="bg-slate-50/50 py-4 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">{day}</div>
                  ))}
                  {Array.from({ length: 35 }).map((_, i) => {
                    const dayNum = i - 3; // Offset for Jan 2026 starting on Thu? (Actually Jan 1 2026 is Thu)
                    const isToday = dayNum === 17;
                    const bookingsOnDay = dayNum > 0 ? bookings.filter(b => {
                       const checkIn = parseInt(b.checkIn.split('/')[0]);
                       return checkIn === dayNum;
                    }) : [];
                    
                    return (
                      <div key={i} className={`bg-white min-h-[90px] md:min-h-[130px] p-3 md:p-4 transition-all cursor-pointer hover:bg-slate-50 relative group ${isToday ? 'bg-primary-container/5 ring-1 ring-inset ring-primary' : ''}`}>
                        <span className={`text-sm md:text-lg font-serif font-black ${dayNum > 0 ? (isToday ? 'text-primary' : 'text-slate-900') : 'text-slate-200'}`}>
                          {dayNum > 0 ? dayNum : ''}
                        </span>
                        
                        <div className="mt-2 space-y-1">
                          {bookingsOnDay.map(b => (
                            <motion.div 
                              key={b.id}
                              whileHover={{ scale: 1.05 }}
                              onClick={() => setSelectedBooking(b)}
                              className={`p-1.5 rounded-xl text-[9px] font-black text-white shadow-sm flex items-center justify-between ${
                                b.source === 'Booking.com' ? 'bg-blue-600' : 
                                b.source === 'Agoda' ? 'bg-indigo-600' : 'bg-primary'
                              }`}
                            >
                              <span className="truncate">{b.guestName}</span>
                              <ChevronRight size={8} />
                            </motion.div>
                          ))}
                        </div>
                        
                        {dayNum > 0 && (
                          <button className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity p-1 bg-slate-100 text-slate-400 rounded-full hover:bg-primary hover:text-white">
                            <Plus size={12} />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            <div className="h-full flex flex-col">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
                <div>
                  <h3 className="text-xl md:text-3xl font-serif font-black text-slate-900">Timeline Trực Tuyến</h3>
                  <p className="text-[10px] text-slate-400 font-black mt-1 uppercase tracking-[0.2em]">Phân bổ phòng theo thời gian thực</p>
                </div>
              </div>
              <div className="flex-1 overflow-x-auto custom-scrollbar">
                <div className="min-w-[1200px]">
                  {/* Timeline Header (Days) */}
                  <div className="flex ml-[160px] bg-slate-50/50 border-b border-slate-100 rounded-t-3xl overflow-hidden">
                    {Array.from({ length: 14 }).map((_, i) => (
                      <div key={i} className="flex-1 py-4 text-center border-r border-slate-100 last:border-0 relative">
                        <span className="text-[9px] font-black text-slate-400 block uppercase tracking-tighter mb-0.5">Tháng 1</span>
                        <span className="text-base font-serif font-black text-slate-900">{15 + i}</span>
                        {15 + i === 17 && <div className="absolute inset-x-0 bottom-0 h-1 bg-primary"></div>}
                      </div>
                    ))}
                  </div>

                  {/* Timeline Rows (Rooms) */}
                  {rooms.slice(0, 10).map(room => (
                    <div key={room.id} className="flex group border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                      <div className="w-[160px] py-4 pl-6 border-r border-slate-100 flex flex-col justify-center">
                        <span className="text-lg font-serif font-black text-slate-900">P.{room.number}</span>
                        <span className={`text-[9px] font-black uppercase tracking-widest ${
                          room.status === 'Trống' ? 'text-emerald-500' : 'text-slate-400'
                        }`}>{room.type.split(' ')[1]}</span>
                      </div>
                      <div className="flex-1 flex relative h-[72px] items-center bg-grid-slate-100">
                        {/* Example Booking Bars with Glassmorphism */}
                        {bookings.filter(b => b.roomNumber === room.number).map((b, idx) => {
                          const startDay = parseInt(b.checkIn.split('/')[0]);
                          const endDay = parseInt(b.checkOut.split('/')[0]);
                          const duration = endDay - startDay;
                          const offset = (startDay - 15) * (100 / 14);
                          const width = duration * (100 / 14);
                          
                          if (startDay < 15 || startDay >= 29) return null;

                          return (
                            <motion.div 
                              key={b.id}
                              initial={{ opacity: 0, scale: 0.95 }}
                              animate={{ opacity: 1, scale: 1 }}
                              whileHover={{ scale: 1.02, zIndex: 10 }}
                              onClick={() => setSelectedBooking(b)}
                              className={`absolute h-[70%] rounded-2xl shadow-xl border border-white/40 p-3 flex flex-col justify-center overflow-hidden cursor-pointer backdrop-blur-xl group/bar transition-shadow hover:shadow-2xl ${
                                b.source === 'Booking.com' ? 'bg-blue-600/85' : 
                                b.source === 'Agoda' ? 'bg-indigo-600/85' : 'bg-primary/85'
                              }`}
                              style={{ 
                                left: `${offset}%`, 
                                width: `${width}%`,
                              }}
                            >
                              <div className="flex items-center gap-2 mb-0.5">
                                <img src={b.guestPhoto} alt="" className="w-5 h-5 rounded-full border border-white/50" />
                                <span className="text-[10px] text-white font-black truncate">{b.guestName}</span>
                              </div>
                              <div className="flex items-center justify-between">
                                <span className="text-[8px] text-white/70 font-bold truncate tracking-tighter uppercase">{b.checkIn} → {b.checkOut}</span>
                                {b.isGroup && <Tag size={10} className="text-white/60" />}
                              </div>
                              
                              {/* Grabbers for re-size simulation */}
                              <div className="absolute left-1 top-1/2 -translate-y-1/2 w-1 h-4 bg-white/20 rounded-full opacity-0 group-hover/bar:opacity-100 transition-opacity"></div>
                              <div className="absolute right-1 top-1/2 -translate-y-1/2 w-1 h-4 bg-white/20 rounded-full opacity-0 group-hover/bar:opacity-100 transition-opacity"></div>
                            </motion.div>
                          );
                        })}
                        {/* Placeholder grid lines */}
                        {Array.from({ length: 14 }).map((_, i) => (
                          <div key={i} className="flex-1 h-full border-r border-slate-50 last:border-r-0"></div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-1 bg-white rounded-[32px] p-8 border border-slate-100 shadow-sm flex flex-col hover:shadow-xl transition-shadow duration-500">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-[18px] bg-primary-gradient flex items-center justify-center text-white shadow-lg rotate-3 group-hover:rotate-0 transition-transform">
              <Plus size={24} />
            </div>
            <div>
              <h3 className="text-2xl font-serif font-black text-slate-900">Đặt nhanh</h3>
              <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Tạo mới ngay lập tức</p>
            </div>
          </div>
          <form className="space-y-6 flex-1" onSubmit={handleAddBooking}>
            <div className="space-y-2">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Khách hàng</label>
              <div className="relative group">
                <Users className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary transition-colors" size={18} />
                <input 
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl focus:border-primary focus:ring-4 focus:ring-primary/10 text-xs font-bold py-4 pl-12 pr-4 transition-all shadow-inner outline-none" 
                  placeholder="Họ tên khách..." 
                  type="text" 
                  value={newBooking.guestName}
                  onChange={(e) => setNewBooking({ ...newBooking, guestName: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Phòng & Hạng</label>
              <div className="relative group">
                <Hotel className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary transition-colors" size={18} />
                <select 
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl focus:border-primary focus:ring-4 focus:ring-primary/10 text-xs font-bold py-4 pl-12 pr-4 transition-all appearance-none shadow-inner outline-none"
                  value={newBooking.roomNumber}
                  onChange={(e) => setNewBooking({ ...newBooking, roomNumber: e.target.value })}
                >
                  <option value="">Chọn phòng trống...</option>
                  {rooms.filter(r => r.status === 'Trống').map(r => (
                    <option key={r.id} value={r.number}>P.{r.number} - {r.type}</option>
                  ))}
                </select>
                <ChevronRight className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none rotate-90" size={16} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Ngày đến</label>
                <input 
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl focus:border-primary focus:ring-4 focus:ring-primary/10 text-xs font-bold py-4 px-4 transition-all shadow-inner outline-none" 
                  type="date" 
                  value={newBooking.checkIn}
                  onChange={(e) => setNewBooking({ ...newBooking, checkIn: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Ngày đi</label>
                <input 
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl focus:border-primary focus:ring-4 focus:ring-primary/10 text-xs font-bold py-4 px-4 transition-all shadow-inner outline-none" 
                  type="date" 
                  value={newBooking.checkOut}
                  onChange={(e) => setNewBooking({ ...newBooking, checkOut: e.target.value })}
                />
              </div>
            </div>
            <button 
              className="w-full bg-slate-900 text-white font-black py-5 rounded-[20px] shadow-xl hover:bg-primary transition-all flex items-center justify-center gap-2 text-sm active:scale-95 disabled:opacity-50 mt-4 group" 
              type="submit"
              disabled={adding}
            >
              {adding ? (
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
              ) : (
                <>
                  Ghi nhận đặt phòng <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-white rounded-[32px] p-8 shadow-sm border border-slate-100 overflow-hidden"
      >
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
          <h3 className="text-2xl font-serif font-black text-slate-900">Danh sách đơn đặt</h3>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Hiển thị:</span>
            <div className="flex bg-slate-50 p-1 rounded-xl border border-slate-100">
               {['All', 'Thành công', 'Chờ thanh toán'].map((s) => (
                 <button 
                   key={s}
                   onClick={() => setFilterStatus(s as any)}
                   className={`px-4 py-1.5 rounded-lg text-[10px] font-black transition-all ${filterStatus === s ? 'bg-white shadow-sm text-primary' : 'text-slate-500 hover:text-slate-800'}`}
                 >
                   {s === 'All' ? 'Tất cả' : s}
                 </button>
               ))}
            </div>
          </div>
        </div>
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left">
            <thead>
              <tr className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] border-b border-slate-100">
                <th className="pb-6 px-4">Mã Đơn</th>
                <th className="pb-6 px-4">Khách hàng</th>
                <th className="pb-6 px-4">Phòng</th>
                <th className="pb-6 px-4">Thời gian lưu trú</th>
                <th className="pb-6 px-4 text-right">Tổng thanh toán</th>
                <th className="pb-6 px-4">Nguồn</th>
                <th className="pb-6 px-4">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {bookings.filter(b => filterStatus === 'All' || b.status === filterStatus).map(booking => (
                <tr key={booking.id} className="hover:bg-slate-50/50 transition-all group">
                  <td className="py-6 px-4">
                    <span className="text-[11px] font-black text-primary bg-primary/5 px-3 py-1.5 rounded-lg">#{booking.id.split('-')[1] || booking.id}</span>
                  </td>
                  <td className="py-6 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl overflow-hidden border border-slate-100 group-hover:scale-110 transition-transform">
                        <img src={booking.guestPhoto || `https://ui-avatars.com/api/?name=${booking.guestName}`} className="w-full h-full object-cover" alt="" />
                      </div>
                      <div>
                        <p className="text-sm font-black text-slate-900 leading-tight">{booking.guestName}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{booking.guests} Khách</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-6 px-4">
                    <div className="flex flex-col">
                      <span className="text-sm font-black text-slate-900">P.{booking.roomNumber}</span>
                      <span className="text-[10px] font-medium text-slate-500 truncate max-w-[120px]">{booking.roomType}</span>
                    </div>
                  </td>
                  <td className="py-6 px-4">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
                      <div className="flex flex-col items-center">
                        <span className="text-[10px] font-black text-slate-300 uppercase tracking-tighter">Từ</span>
                        <span>{booking.checkIn}</span>
                      </div>
                      <ChevronRight size={14} className="text-slate-200" />
                      <div className="flex flex-col items-center">
                        <span className="text-[10px] font-black text-slate-300 uppercase tracking-tighter">Đến</span>
                        <span>{booking.checkOut}</span>
                      </div>
                    </div>
                  </td>
                  <td className="py-6 px-4 text-right">
                    <p className="text-base font-serif font-black text-slate-900 tracking-tight">{formatCurrency(booking.total)}</p>
                    <span className={`text-[9px] font-black uppercase tracking-widest ${
                      booking.status === 'Thành công' ? 'text-emerald-500' : 'text-amber-500'
                    }`}>
                      {booking.status}
                    </span>
                  </td>
                  <td className="py-6 px-4">
                    <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase border ${
                      booking.source === 'Booking.com' ? 'border-blue-100 text-blue-600 bg-blue-50/50' : 
                      booking.source === 'Agoda' ? 'border-indigo-100 text-indigo-600 bg-indigo-50/50' : 'border-slate-100 text-slate-400'
                    }`}>
                      {booking.source}
                    </span>
                  </td>
                  <td className="py-6 px-4">
                    <button 
                      onClick={() => setSelectedBooking(booking)}
                      className="w-10 h-10 flex items-center justify-center bg-slate-50 text-slate-400 hover:bg-primary hover:text-white rounded-2xl transition-all shadow-sm group-hover:shadow-md"
                    >
                      <Search size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
