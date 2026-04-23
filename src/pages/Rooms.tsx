import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { formatCurrency } from '../lib/utils';
import api from '../services/api';
import { Room } from '../types';
import { useFetch } from '../hooks/useFetch';
import { toast } from 'sonner';
import Modal from '../components/Modal';
import Skeleton from '../components/Skeleton';
import { exportToCSV } from '../lib/exportUtils';

export default function Rooms() {
  const { data: rooms, loading, refetch } = useFetch<Room[]>('/api/rooms');
  const [adding, setAdding] = useState(false);
  const [roomToDelete, setRoomToDelete] = useState<string | null>(null);
  const [roomToEdit, setRoomToEdit] = useState<Room | null>(null);
  const [editFormData, setEditFormData] = useState<Partial<Room>>({});
  const [updating, setUpdating] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('Tất cả');
  const [viewMode, setViewMode] = useState<'grid' | 'floor'>('floor');

  const filteredRooms = rooms?.filter(room => {
    const matchesSearch = room.number.includes(searchTerm) || room.type.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'Tất cả' || room.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleAddRoom = async () => {
    setAdding(true);
    const promise = api.post('/api/rooms', {
      number: (Math.floor(Math.random() * 900) + 100).toString(),
      type: 'Phòng Tiêu chuẩn',
      status: 'Trống',
      price: 750000,
      floor: 1
    });

    toast.promise(promise, {
      loading: 'Đang thiết lập phòng mới...',
      success: () => {
        refetch();
        return 'Phòng mới đã sẵn sàng phục vụ!';
      },
      error: 'Không thể thêm phòng mới',
    });

    try {
      await promise;
    } catch (error) {
      console.error('Error adding room:', error);
    } finally {
      setAdding(false);
    }
  };

  const handleDeleteRoom = async () => {
    if (!roomToDelete) return;
    
    const promise = api.delete(`/api/rooms/${roomToDelete}`);
    
    toast.promise(promise, {
      loading: 'Đang gỡ bỏ dữ liệu phòng...',
      success: () => {
        refetch();
        setRoomToDelete(null);
        return 'Đã xóa phòng khỏi hệ thống';
      },
      error: 'Không thể xóa phòng',
    });

    try {
      await promise;
    } catch (error) {
      console.error('Error deleting room:', error);
    }
  };

  const handleEditClick = (room: Room) => {
    setRoomToEdit(room);
    setEditFormData({ ...room });
  };

  const handleUpdateRoom = async () => {
    if (!roomToEdit || !editFormData) return;
    setUpdating(true);
    
    const promise = api.put(`/api/rooms/${roomToEdit.id}`, editFormData);
    
    toast.promise(promise, {
      loading: 'Đang cập nhật thay đổi...',
      success: () => {
        refetch();
        setRoomToEdit(null);
        return 'Thông tin phòng đã được cập nhật';
      },
      error: 'Không thể cập nhật phòng',
    });

    try {
      await promise;
    } catch (error) {
      console.error('Error updating room:', error);
    } finally {
      setUpdating(false);
    }
  };

  const floors = Array.from(new Set(rooms?.map(r => r.floor))).sort((a, b) => b - a);

  if (loading) {
    return (
      <div className="space-y-12">
        <div className="flex justify-between items-end">
          <Skeleton className="h-12 w-64" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 rounded-3xl" />)}
        </div>
        <Skeleton className="h-[600px] w-full rounded-[40px]" />
      </div>
    );
  }

  if (!rooms) return null;

  const stats = {
    total: rooms.length,
    vacant: rooms.filter(r => r.status === 'Trống').length,
    occupied: rooms.filter(r => r.status === 'Đang ở').length,
    maintenance: rooms.filter(r => r.status === 'Bảo trì').length,
  };

  return (
    <div className="space-y-12 pb-20">
      {/* Header section with high-end typography */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
        <div className="space-y-2">
          <h1 className="text-4xl md:text-6xl font-serif font-black text-on-surface tracking-tighter leading-none">
            Không gian & <br /> <span className="text-primary italic">Trải nghiệm</span>
          </h1>
          <p className="text-outline font-medium text-sm md:text-base">Quản lý toàn diện hệ thống phòng nghỉ cao cấp</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex p-1 bg-slate-100 dark:bg-surface-container-low rounded-2xl">
            <button 
              onClick={() => setViewMode('floor')}
              className={`px-6 py-2 rounded-xl text-xs font-black transition-all ${viewMode === 'floor' ? 'bg-white text-primary shadow-sm' : 'text-slate-500 hover:text-primary'}`}
            >
              Sơ đồ tầng
            </button>
            <button 
              onClick={() => setViewMode('grid')}
              className={`px-6 py-2 rounded-xl text-xs font-black transition-all ${viewMode === 'grid' ? 'bg-white text-primary shadow-sm' : 'text-slate-500 hover:text-primary'}`}
            >
              Danh sách
            </button>
          </div>
          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleAddRoom}
            disabled={adding}
            className="px-8 py-3 bg-primary text-white text-sm font-black rounded-2xl shadow-xl shadow-primary/20 flex items-center gap-3 transition-all"
          >
            <span className="material-symbols-outlined text-xl">add_circle</span>
            Thêm Phòng
          </motion.button>
        </div>
      </div>

      {/* Modern Bento Stats Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Tổng số phòng', value: stats.total, color: 'bg-slate-900', icon: 'room_preferences' },
          { label: 'Sẵn sàng phục vụ', value: stats.vacant, color: 'bg-emerald-600', icon: 'check_circle', glow: 'shadow-emerald-200' },
          { label: 'Khách đang ở', value: stats.occupied, color: 'bg-amber-500', icon: 'group', glow: 'shadow-amber-100' },
          { label: 'Cần bảo trì', value: stats.maintenance, color: 'bg-rose-500', icon: 'build', glow: 'shadow-rose-100' }
        ].map((stat, i) => (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            key={stat.label} 
            className={`${stat.color} p-8 rounded-[32px] text-white relative overflow-hidden group shadow-2xl ${stat.glow || ''}`}
          >
            <div className="absolute -right-4 -top-4 w-32 h-32 bg-white/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-1000" />
            <div className="flex justify-between items-start relative z-10">
              <span className="material-symbols-outlined text-3xl opacity-50">{stat.icon}</span>
              <span className="text-[10px] font-black uppercase tracking-widest text-white/60">{stat.label}</span>
            </div>
            <h3 className="text-5xl font-serif font-black mt-4 relative z-10 leading-none">{stat.value.toString().padStart(2, '0')}</h3>
            <div className="mt-6 flex items-center gap-2 relative z-10">
              <div className="h-1 flex-1 bg-white/20 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${(stat.value / stats.total) * 100}%` }}
                  className="h-full bg-white transition-all duration-1000"
                />
              </div>
              <span className="text-[10px] font-bold text-white/60 whitespace-nowrap">{Math.round((stat.value / stats.total) * 100)}%</span>
            </div>
          </motion.div>
        ))}
      </section>

      {/* Main Content Area */}
      <div className="bg-white dark:bg-surface-container-low rounded-[40px] shadow-sm border border-slate-100 overflow-hidden">
        {/* Filter Bar */}
        <div className="p-8 border-b border-slate-50 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
            <div className="relative group min-w-[300px]">
              <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline text-xl group-focus-within:text-primary transition-colors">search</span>
              <input 
                type="text" 
                placeholder="Tìm kiếm số phòng hoặc hạng phòng..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-6 py-4 bg-slate-50 border-2 border-transparent focus:border-primary/20 focus:bg-white rounded-[20px] text-sm outline-none transition-all"
              />
            </div>
            <div className="flex gap-2">
              {['Tất cả', 'Trống', 'Đang ở', 'Bảo trì'].map(status => (
                <button 
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    statusFilter === status 
                    ? 'bg-slate-900 text-white shadow-lg' 
                    : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
          <button 
            onClick={() => exportToCSV(filteredRooms || [], 'AI_Suite_Rooms')}
            className="flex items-center gap-3 px-8 py-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl text-xs font-black transition-all"
          >
            <span className="material-symbols-outlined text-lg">description</span>
            XUẤT DỮ LIỆU
          </button>
        </div>

        {viewMode === 'floor' ? (
          /* Premium Floor View */
          <div className="p-10 space-y-16">
            {floors.map((floor, idx) => (
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.15 }}
                key={floor} 
                className="space-y-8"
              >
                <div className="flex items-center gap-6">
                  <div className="relative">
                    <span className="text-8xl font-serif font-black text-slate-900/5 leading-none absolute -left-4 -top-8">
                      {floor}
                    </span>
                    <h4 className="text-xl font-serif font-black text-on-surface relative z-10 pl-2 tracking-tight">Tầng {floor} <span className="text-outline font-medium text-sm ml-2 font-sans">— Premium Services</span></h4>
                  </div>
                  <div className="h-px flex-1 bg-gradient-to-r from-slate-100 to-transparent"></div>
                </div>
                
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-6">
                  {filteredRooms?.filter(r => r.floor === floor).map((room, i) => (
                    <motion.div 
                      whileHover={{ scale: 1.05, y: -5 }}
                      whileTap={{ scale: 0.95 }}
                      key={room.id}
                      onClick={() => handleEditClick(room)}
                      className={`aspect-square p-5 rounded-3xl flex flex-col justify-between cursor-pointer relative group transition-all duration-500 ${
                        room.status === 'Trống' ? 'bg-emerald-50 text-emerald-700 shadow-emerald-100/20' :
                        room.status === 'Đang ở' ? 'bg-slate-900 text-white shadow-slate-900/20' :
                        room.status === 'VIP' ? 'bg-primary-container text-white shadow-emerald-200/50' :
                        room.status === 'Bảo trì' ? 'bg-rose-50 text-rose-700 shadow-rose-100/20' :
                        'bg-slate-50 text-slate-400'
                      } ${room.status !== 'Trống' ? 'shadow-xl' : 'border border-slate-100'}`}
                    >
                      {room.status === 'Trống' && (
                        <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-100 transition-opacity rounded-3xl -z-1" />
                      )}
                      <div className="flex justify-between items-start">
                        <span className="text-xl font-serif font-black">{room.number}</span>
                        <div className={`w-2 h-2 rounded-full ${
                          room.status === 'Trống' ? 'bg-emerald-400' :
                          room.status === 'Đang ở' ? 'bg-amber-400' :
                          'bg-rose-400'
                        }`} />
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <span className="text-[8px] font-black uppercase opacity-60 truncate">{room.type}</span>
                        <span className="text-[10px] font-bold">{formatCurrency(room.price)}</span>
                      </div>
                      
                      {/* Tooltip on hover */}
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 p-2 bg-slate-900 text-white text-[9px] rounded-lg opacity-0 group-hover:opacity-100 transition-all pointer-events-none whitespace-nowrap z-20">
                        Chạm để điều chỉnh
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          /* List View */
          <div className="overflow-x-auto">
            <table className="w-full border-separate border-spacing-y-2 px-8">
              <thead>
                <tr className="text-outline text-[10px] font-black uppercase tracking-widest text-left">
                  <th className="px-6 py-6">Phòng & Hạng</th>
                  <th className="px-6 py-6 font-medium">Tầng</th>
                  <th className="px-6 py-6 text-right font-medium">Đơn giá/Đêm</th>
                  <th className="px-6 py-6 text-center font-medium">Trạng thái</th>
                  <th className="px-6 py-6"></th>
                </tr>
              </thead>
              <tbody>
                {filteredRooms?.map(room => (
                  <tr key={room.id} className="group hover:bg-slate-50 transition-all">
                    <td className="px-6 py-5 bg-slate-50/50 rounded-l-2xl border-l border-t border-b border-transparent group-hover:border-primary/20">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-white rounded-xl shadow-sm border border-slate-100 flex items-center justify-center text-primary font-serif font-black">
                          {room.number}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-on-surface">{room.type}</p>
                          <p className="text-[10px] text-outline">ID: #{room.id.substring(0, 8)}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5 bg-slate-50/50 border-t border-b border-transparent group-hover:border-primary/20">
                      <span className="text-sm font-bold text-outline">Tầng {room.floor}</span>
                    </td>
                    <td className="px-6 py-5 bg-slate-50/50 text-right border-t border-b border-transparent group-hover:border-primary/20">
                      <span className="text-sm font-serif font-normal text-on-surface tracking-tight">{formatCurrency(room.price)}</span>
                    </td>
                    <td className="px-6 py-5 bg-slate-50/50 text-center border-t border-b border-transparent group-hover:border-primary/20">
                      <span className={`inline-flex px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-tight ${
                        room.status === 'Trống' ? 'bg-emerald-100 text-emerald-800' :
                        room.status === 'Đang ở' ? 'bg-amber-100 text-amber-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {room.status}
                      </span>
                    </td>
                    <td className="px-6 py-5 bg-slate-50/50 rounded-r-2xl border-r border-t border-b border-transparent group-hover:border-primary/20">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => handleEditClick(room)} className="p-2 text-primary hover:bg-primary hover:text-white rounded-xl transition-all">
                          <span className="material-symbols-outlined text-lg">edit</span>
                        </button>
                        <button onClick={() => setRoomToDelete(room.id)} className="p-2 text-rose-500 hover:bg-rose-500 hover:text-white rounded-xl transition-all">
                          <span className="material-symbols-outlined text-lg">delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modern High-End Modals */}
      <AnimatePresence>
        {roomToEdit && (
          <Modal
            isOpen={!!roomToEdit}
            onClose={() => setRoomToEdit(null)}
            title="Điều chỉnh Không gian"
            footer={
              <div className="flex gap-4 w-full">
                <button onClick={() => setRoomToEdit(null)} className="flex-1 py-4 text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors">Đóng</button>
                <button 
                  onClick={handleUpdateRoom} 
                  disabled={updating}
                  className="flex-1 py-4 bg-primary text-white text-xs font-black rounded-2xl shadow-xl shadow-primary/20 disabled:opacity-50"
                >
                  {updating ? 'Đang cập nhật...' : 'Lưu thay đổi'}
                </button>
              </div>
            }
          >
            <div className="space-y-6 pt-6">
              <div className="p-6 bg-slate-50 rounded-3xl flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-black uppercase text-slate-400 mb-1">Đang cấu hình phòng</p>
                  <h4 className="text-3xl font-serif font-black">{roomToEdit.number}</h4>
                </div>
                <div className="p-3 bg-white rounded-2xl shadow-sm border border-slate-100 text-primary">
                  <span className="material-symbols-outlined text-3xl">meeting_room</span>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Số phòng</label>
                  <input 
                    type="text" 
                    value={editFormData.number || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, number: e.target.value })}
                    className="w-full bg-slate-100 py-4 px-6 rounded-2xl font-bold text-sm outline-none border-2 border-transparent focus:border-primary/20 transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Đơn giá / Đêm</label>
                  <input 
                    type="number" 
                    value={editFormData.price || 0}
                    onChange={(e) => setEditFormData({ ...editFormData, price: Number(e.target.value) })}
                    className="w-full bg-slate-100 py-4 px-6 rounded-2xl font-bold text-sm outline-none border-2 border-transparent focus:border-primary/20 transition-all"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Phân hạng không gian</label>
                <div className="grid grid-cols-2 gap-2">
                  {['Phòng Tiêu chuẩn', 'Phòng Deluxe Đơn', 'Phòng Deluxe Đôi', 'Phòng Gia đình', 'Phòng Tổng thống'].map(type => (
                    <button 
                      key={type}
                      onClick={() => setEditFormData({ ...editFormData, type: type as any })}
                      className={`p-3 text-[10px] font-bold rounded-xl border-2 transition-all ${
                        editFormData.type === type ? 'border-primary bg-primary/5 text-primary' : 'border-slate-50 text-slate-500 hover:bg-slate-50'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Trạng thái hiện tại</label>
                <div className="flex gap-2 p-1 bg-slate-100 rounded-2xl">
                  {['Trống', 'Đang ở', 'Bảo trì'].map(status => (
                    <button 
                      key={status}
                      onClick={() => setEditFormData({ ...editFormData, status: status as any })}
                      className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase transition-all ${
                        editFormData.status === status ? 'bg-white text-primary shadow-sm' : 'text-slate-500 hover:text-primary'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </Modal>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!roomToDelete}
        onClose={() => setRoomToDelete(null)}
        title="Yêu cầu Gỡ bỏ"
        footer={
          <div className="flex gap-4 w-full">
            <button onClick={() => setRoomToDelete(null)} className="flex-1 py-3 text-xs font-bold text-slate-500">Quay lại</button>
            <button onClick={handleDeleteRoom} className="flex-1 py-3 bg-rose-500 text-white text-xs font-black rounded-xl shadow-lg shadow-rose-100">Xác nhận Gỡ bỏ</button>
          </div>
        }
      >
        <div className="py-8 space-y-4 text-center">
          <div className="w-20 h-20 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="material-symbols-outlined text-4xl">warning</span>
          </div>
          <h4 className="text-xl font-black text-on-surface">Cảnh báo Quan trọng</h4>
          <p className="text-sm text-outline px-6">Hành động gỡ bỏ phòng khỏi hệ thống sẽ xóa toàn bộ dữ liệu lịch sử liên quan. Bạn có chắc chắn muốn tiếp tục?</p>
        </div>
      </Modal>
    </div>
  );
}
