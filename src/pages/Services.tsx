import React, { useEffect, useState } from 'react';
import { formatCurrency } from '../lib/utils';
import api from '../services/api';
import { Service, Room } from '../types';
import Skeleton from '../components/Skeleton';
import Modal from '../components/Modal';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'motion/react';

export default function Services() {
  const [services, setServices] = useState<Service[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'Tất cả' | Service['category']>('Tất cả');
  
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [serviceUsageModal, setServiceUsageModal] = useState<Service | null>(null);
  const [editServiceModal, setEditServiceModal] = useState<Service | null>(null);
  const [showAddServiceModal, setShowAddServiceModal] = useState(false);
  const [showStockInModal, setShowStockInModal] = useState(false);
  const [selectedRoomId, setSelectedRoomId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [isBillLoading, setIsBillLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [servicesRes, roomsRes] = await Promise.all([
          api.get('/api/services'),
          api.get('/api/rooms')
        ]);
        
        // Enrichment of mock data is no longer needed for images
        const enrichedServices = (servicesRes.data as any[]).map((s, i) => ({
          ...s,
          status: s.status || (i % 5 === 0 ? 'Tạm ngưng' : 'Đang hoạt động'),
          inventory: s.inventory !== undefined ? s.inventory : (s.category === 'Tiêu hao' ? Math.floor(Math.random() * 50) : undefined),
          salesCount: s.salesCount !== undefined ? s.salesCount : Math.floor(Math.random() * 100),
        }));

        setServices(enrichedServices);
        setRooms(roomsRes.data);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleToggleStatus = async (id: string) => {
    const service = services.find(s => s.id === id);
    if (!service) return;

    const newStatus = service.status === 'Đang hoạt động' ? 'Tạm ngưng' : 'Đang hoạt động';
    
    try {
      await api.put(`/api/services/${id}`, { ...service, status: newStatus });
      const updatedServices = services.map(s => s.id === id ? { ...s, status: newStatus } : s);
      setServices(updatedServices as Service[]);
      toast.success(`Đã chuyển trạng thái dịch vụ "${service.name}" sang: ${newStatus}`);
    } catch (error) {
      console.error('Error toggling status:', error);
      toast.error('Không thể cập nhật trạng thái');
    }
  };

  const handleDeleteService = async (id: string) => {
    const service = services.find(s => s.id === id);
    if (!service) return;
    
    if (window.confirm(`Bạn có chắc chắn muốn xóa dịch vụ "${service.name}"?`)) {
      try {
        await api.delete(`/api/services/${id}`);
        setServices(services.filter(s => s.id !== id));
        toast.success('Đã xóa dịch vụ thành công');
      } catch (error) {
        console.error('Error deleting service:', error);
        toast.error('Không thể xóa dịch vụ');
      }
    }
  };

  const handleUpdateService = async (updatedService: Service) => {
    try {
      await api.put(`/api/services/${updatedService.id}`, updatedService);
      setServices(services.map(s => s.id === updatedService.id ? updatedService : s));
      setEditServiceModal(null);
      toast.success('Cập nhật thông tin dịch vụ thành công');
    } catch (error) {
      console.error('Error updating service:', error);
      toast.error('Không thể cập nhật dịch vụ');
    }
  };

  const handleCreateService = async (newService: Partial<Service>) => {
    try {
      const response = await api.post('/api/services', newService);
      setServices([...services, response.data]);
      setShowAddServiceModal(false);
      toast.success('Thêm dịch vụ mới thành công');
    } catch (error) {
      console.error('Error creating service:', error);
      toast.error('Không thể thêm dịch vụ');
    }
  };

  const handleStockIn = async (data: any) => {
    try {
      const response = await api.post('/api/inventory/stock-in', data);
      toast.success(response.data.message);
      setShowStockInModal(false);
      // Optional: Refresh services to see updated inventory
    } catch (error) {
       console.error('Error recording stock-in:', error);
       toast.error('Không thể lập phiếu nhập kho');
    }
  };

  const handleAddToRoom = async () => {
    if (!selectedRoomId || !serviceUsageModal) {
      toast.error('Vui lòng chọn phòng');
      return;
    }

    setIsBillLoading(true);
    try {
      const response = await api.post(`/api/services/${serviceUsageModal.id}/assign`, {
        roomId: selectedRoomId,
        quantity: quantity
      });
      
      toast.success(response.data.message || `Đã thêm ${quantity} x ${serviceUsageModal.name} vào phòng ${rooms.find(r => r.id === selectedRoomId)?.number}`);
      setServiceUsageModal(null);
      setSelectedRoomId('');
      setQuantity(1);
    } catch (error) {
      console.error('Error assigning service:', error);
      toast.error('Không thể gán dịch vụ vào phòng');
    } finally {
      setIsBillLoading(false);
    }
  };

  const filteredServices = services.filter(s => filter === 'Tất cả' || s.category === filter);
  const bestSellers = [...services].sort((a, b) => (b.salesCount || 0) - (a.salesCount || 0)).slice(0, 3);
  const lowInventory = services.filter(s => s.category === 'Tiêu hao' && (s.inventory || 0) < 10);

  if (loading) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-20 w-full" />
        <div className="grid grid-cols-12 gap-6">
          <Skeleton className="col-span-12 lg:col-span-8 h-[500px]" />
          <div className="col-span-12 lg:col-span-4 space-y-6">
            <Skeleton className="h-[200px]" />
            <Skeleton className="h-[200px]" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-4">
          <h3 className="text-2xl md:text-5xl font-serif font-black text-on-surface leading-none">Quản lý Dịch vụ & Kho</h3>
          <div className="flex flex-wrap gap-2 p-1.5 bg-slate-100 dark:bg-surface-container-low rounded-2xl w-full lg:w-fit overflow-x-auto no-scrollbar">
            {['Tất cả', 'Dịch vụ', 'Ẩm thực', 'Tiêu hao', 'Spa', 'Giặt ủi', 'Phụ thu'].map((cat) => (
              <button 
                key={cat}
                onClick={() => setFilter(cat as any)}
                className={`whitespace-nowrap px-6 py-2 rounded-xl font-bold text-xs md:text-sm transition-all duration-300 ${
                  filter === cat 
                  ? 'bg-primary text-white shadow-lg' 
                  : 'text-slate-500 hover:text-primary hover:bg-white/50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
          <button 
            onClick={() => setShowAddServiceModal(true)}
            className="w-full lg:w-auto bg-primary text-white px-8 py-4 rounded-2xl flex items-center justify-center gap-3 font-bold shadow-xl shadow-primary/20 hover:scale-105 active:scale-95 transition-all text-sm"
          >
            <span className="material-symbols-outlined font-black">add_circle</span> Thiết lập dịch vụ mới
          </button>
      </div>

      <div className="grid grid-cols-12 gap-8">
        <div className="col-span-12 lg:col-span-8 space-y-6">
          <div className="bg-white dark:bg-surface-container-low rounded-3xl p-6 md:p-8 shadow-sm border border-outline-variant/10">
            <div className="flex items-center justify-between mb-8">
              <h4 className="text-xl font-bold text-on-surface flex items-center gap-3">
                <span className="w-2 h-8 bg-primary rounded-full"></span>
                <span className="font-serif font-black tracking-tight">Danh sách chi tiết</span>
              </h4>
              <div className="flex gap-2">
                 <div className="relative">
                   <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-lg">search</span>
                   <input 
                    type="text" 
                    placeholder="Tìm tên dịch vụ..." 
                    className="pl-10 pr-4 py-2 bg-slate-50 dark:bg-surface-container-high rounded-xl text-xs font-bold outline-none border border-transparent focus:border-primary transition-all"
                   />
                 </div>
              </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <AnimatePresence>
                {filteredServices.map(service => (
                  <motion.div 
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    key={service.id} 
                    className={`group relative flex flex-col p-4 rounded-2xl transition-all duration-300 border ${
                      service.status === 'Tạm ngưng' 
                      ? 'bg-slate-50/50 grayscale border-slate-100' 
                      : 'bg-white border-slate-100 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5'
                    }`}
                  >
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex flex-col">
                          <div className="flex items-center gap-2 mb-1">
                            <h5 className="font-bold text-on-surface text-base leading-tight">{service.name}</h5>
                            {service.isPopular && (
                              <span className="px-1.5 py-0.5 bg-amber-100 text-amber-700 text-[9px] font-black rounded uppercase">Phổ biến</span>
                            )}
                          </div>
                          <span className={`w-fit px-1.5 py-0.5 text-[9px] font-black rounded uppercase ${
                            service.status === 'Đang hoạt động' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'
                          }`}>
                            {service.status}
                          </span>
                        </div>
                        <p className="font-serif font-black text-primary text-lg leading-none">{formatCurrency(service.price)}</p>
                      </div>
                      
                      <p className="text-[11px] text-outline line-clamp-2 min-h-[32px] mb-3">{service.description}</p>
                      
                      <div className="grid grid-cols-2 gap-2">
                        <div className="p-2 bg-slate-50 dark:bg-surface-container rounded-lg border border-slate-100 dark:border-outline-variant/10">
                          <p className="text-[9px] font-bold text-slate-400 uppercase mb-0.5">Đơn vị</p>
                          <p className="text-[11px] font-black text-on-surface">{service.unit}</p>
                        </div>
                        {service.category === 'Tiêu hao' && (
                          <div className={`p-2 rounded-lg border ${
                            (service.inventory || 0) < 10 ? 'bg-red-50 border-red-100' : 'bg-emerald-50 border-emerald-100'
                          }`}>
                            <p className="text-[9px] font-bold text-slate-400 uppercase mb-0.5">Tồn kho</p>
                            <p className={`text-base font-serif font-black ${(service.inventory || 0) < 10 ? 'text-red-600' : 'text-emerald-700'}`}>
                              {service.inventory}
                            </p>
                          </div>
                        )}
                        {service.category !== 'Tiêu hao' && (
                          <div className="p-2 bg-blue-50 border border-blue-100 rounded-lg">
                            <p className="text-[9px] font-bold text-slate-400 uppercase mb-0.5">Lượt bán</p>
                            <p className="text-base font-serif font-black text-blue-700">{service.salesCount}</p>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-slate-50 flex items-center justify-between">
                      <div className="flex gap-1">
                        <button 
                          onClick={() => setServiceUsageModal(service)}
                          className="px-4 py-2 bg-slate-900 text-white text-[10px] font-black rounded-xl hover:bg-black transition-all active:scale-95 flex items-center gap-1.5"
                        >
                          <span className="material-symbols-outlined text-sm">room_service</span> Gán Phòng
                        </button>
                        <button 
                          onClick={() => setEditServiceModal(service)}
                          className="p-2 text-slate-400 hover:text-primary transition-all rounded-lg hover:bg-slate-100"
                          title="Chỉnh sửa"
                        >
                          <span className="material-symbols-outlined text-sm">edit</span>
                        </button>
                        <button 
                          onClick={() => handleToggleStatus(service.id)}
                          className="p-2 text-slate-400 hover:text-primary transition-all rounded-lg hover:bg-slate-100"
                          title="Đổi trạng thái"
                        >
                          <span className="material-symbols-outlined text-sm">power_settings_new</span>
                        </button>
                      </div>
                      <button 
                        onClick={() => handleDeleteService(service.id)}
                        className="p-2 text-slate-400 hover:text-rose-500 transition-all rounded-lg hover:bg-rose-50"
                        title="Xóa dịch vụ"
                      >
                        <span className="material-symbols-outlined text-sm">delete</span>
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </div>

        <div className="col-span-12 lg:col-span-4 space-y-8">
          {/* Analytics Card */}
          <div className="bg-primary-gradient p-8 rounded-3xl shadow-2xl shadow-primary/20 text-white relative overflow-hidden">
            <div className="relative z-10">
              <div className="flex justify-between items-center mb-6">
                <span className="text-xs font-black uppercase tracking-[0.2em] text-white/70">Top Dịch vụ</span>
                <span className="material-symbols-outlined">auto_awesome</span>
              </div>
              <div className="space-y-4">
                {bestSellers.map((s, i) => (
                  <div key={s.id} className="flex items-center gap-4">
                    <div className="text-2xl font-serif font-black text-white/30 italic">0{i+1}</div>
                    <div className="flex-1">
                      <p className="text-sm font-bold">{s.name}</p>
                      <div className="w-full bg-white/20 h-1 rounded-full mt-1.5 overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${(s.salesCount || 0)}%` }}
                          className="h-full bg-white"
                        />
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-serif font-black">{s.salesCount}</p>
                      <p className="text-[9px] font-bold text-white/60">Sales</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Inventory Alerts */}
          {lowInventory.length > 0 && (
            <div className="bg-white dark:bg-surface-container-low rounded-3xl p-8 shadow-sm border border-red-100">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-red-50 flex items-center justify-center">
                  <span className="material-symbols-outlined text-red-600 animate-pulse">warning</span>
                </div>
                <div>
                  <h4 className="font-bold text-on-surface">Kho hàng sắp hết</h4>
                  <p className="text-[10px] text-red-500 font-bold uppercase">Cần nhập hàng ngay</p>
                </div>
              </div>
              <div className="space-y-5">
                {lowInventory.map(item => (
                  <div key={item.id}>
                    <div className="flex justify-between items-center text-xs mb-2">
                      <span className="text-slate-600 font-bold">{item.name}</span>
                      <span className="text-red-600 font-black">{item.inventory} / Min 10</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div 
                        className="bg-red-500 h-full rounded-full" 
                        style={{ width: `${(item.inventory || 0) * 10}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
              <button 
                onClick={() => setShowStockInModal(true)}
                className="w-full mt-8 py-3 bg-red-50 text-red-600 rounded-xl text-xs font-bold hover:bg-red-100 transition-all"
              >
                Lập phiếu nhập kho
              </button>
            </div>
          )}

          {/* Service Add Link */}
          <div className="bg-slate-900 text-white p-8 rounded-3xl shadow-lg relative h-40 flex flex-col justify-end group cursor-pointer overflow-hidden">
             <div className="absolute top-0 right-0 p-8 opacity-20 group-hover:scale-125 transition-transform duration-500">
               <span className="material-symbols-outlined text-6xl">insights</span>
             </div>
             <p className="relative z-10 text-[10px] font-black uppercase text-white/50 mb-1">Báo cáo chi tiết</p>
             <h4 className="relative z-10 text-xl font-bold flex items-center gap-2 group-hover:translate-x-2 transition-transform">
               Doanh thu theo nhóm <span className="material-symbols-outlined">arrow_forward</span>
             </h4>
          </div>
        </div>
      </div>

      {/* Add to Room Modal */}
      <Modal
        isOpen={!!serviceUsageModal}
        onClose={() => setServiceUsageModal(null)}
        title="Gán dịch vụ vào phòng"
        footer={
          <div className="flex gap-2 w-full">
            <button 
              onClick={() => setServiceUsageModal(null)}
              className="flex-1 px-4 py-2.5 text-xs font-bold text-slate-500 hover:text-slate-700 transition-colors"
            >
              Hủy bỏ
            </button>
            <button 
              onClick={handleAddToRoom}
              disabled={isBillLoading}
              className="flex-1 px-4 py-2.5 bg-primary text-white text-xs font-black rounded-xl shadow-lg hover:shadow-primary/20 active:scale-95 transition-all disabled:opacity-50"
            >
              {isBillLoading ? 'Đang xử lý...' : 'Xác nhận gán bill'}
            </button>
          </div>
        }
      >
        {serviceUsageModal && (
          <div className="space-y-6 pt-4">
            <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                <span className="material-symbols-outlined text-2xl">
                  {serviceUsageModal.category === 'Ẩm thực' ? 'restaurant' : 
                   serviceUsageModal.category === 'Spa' ? 'spa' : 
                   serviceUsageModal.category === 'Giặt ủi' ? 'local_laundry_service' : 'inventory_2'}
                </span>
              </div>
              <div>
                <p className="text-sm font-bold text-on-surface">{serviceUsageModal.name}</p>
                <p className="text-xs font-black text-primary">{formatCurrency(serviceUsageModal.price)} / {serviceUsageModal.unit}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Chọn phòng khách đang ở</label>
                <select 
                  value={selectedRoomId}
                  onChange={(e) => setSelectedRoomId(e.target.value)}
                  className="w-full bg-slate-100 border-none rounded-2xl px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-primary/20 transition-all outline-none"
                >
                  <option value="">-- Chọn số phòng --</option>
                  {rooms.filter(r => r.status === 'Đang ở' || r.status === 'VIP').map(room => (
                    <option key={room.id} value={room.id}>Phòng {room.number} - {room.type}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Số lượng ({serviceUsageModal.unit})</label>
                <div className="flex items-center gap-4">
                  <button 
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    className="w-12 h-12 flex items-center justify-center bg-slate-100 rounded-xl hover:bg-slate-200 transition-all font-bold text-xl"
                  >
                    -
                  </button>
                  <input 
                    type="number" 
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="flex-1 text-center bg-slate-100 py-3 rounded-2xl font-black text-lg outline-none"
                  />
                  <button 
                    onClick={() => setQuantity(q => q + 1)}
                    className="w-12 h-12 flex items-center justify-center bg-slate-100 rounded-xl hover:bg-slate-200 transition-all font-bold text-xl"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
            
            <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-slate-500">Phụ thu tạm tính:</span>
                <span className="text-lg font-black text-primary">{formatCurrency(serviceUsageModal.price * quantity)}</span>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Add Service Modal */}
      <Modal
        isOpen={showAddServiceModal}
        onClose={() => setShowAddServiceModal(false)}
        title="Thêm dịch vụ mới"
        footer={
          <div className="flex gap-2 w-full">
            <button onClick={() => setShowAddServiceModal(false)} className="flex-1 px-4 py-2.5 text-xs font-bold text-slate-500">Hủy</button>
            <button form="add-service-form" type="submit" className="flex-1 px-4 py-2.5 bg-primary text-white text-xs font-black rounded-xl shadow-lg">Tạo dịch vụ</button>
          </div>
        }
      >
        <form 
          id="add-service-form"
          onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            handleCreateService({
              name: formData.get('name') as string,
              price: Number(formData.get('price')),
              unit: formData.get('unit') as string,
              category: formData.get('category') as any,
              status: 'Đang hoạt động',
              description: formData.get('description') as string,
            });
          }}
          className="space-y-4 pt-4"
        >
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Tên dịch vụ</label>
            <input name="name" required className="w-full bg-slate-100 border-none rounded-2xl px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Giá bán</label>
              <input name="price" type="number" required className="w-full bg-slate-100 border-none rounded-2xl px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Đơn vị</label>
              <input name="unit" required placeholder="Cái, Lon, Chai..." className="w-full bg-slate-100 border-none rounded-2xl px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none" />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Danh mục</label>
            <select name="category" className="w-full bg-slate-100 border-none rounded-2xl px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none">
              {['Dịch vụ', 'Ẩm thực', 'Tiêu hao', 'Spa', 'Giặt ủi', 'Phụ thu'].map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Mô tả</label>
            <textarea name="description" rows={2} className="w-full bg-slate-100 border-none rounded-2xl px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none resize-none" />
          </div>
        </form>
      </Modal>

      {/* Stock-in Modal */}
      <Modal
        isOpen={showStockInModal}
        onClose={() => setShowStockInModal(false)}
        title="Lập phiếu nhập kho"
        footer={
          <div className="flex gap-2 w-full">
            <button onClick={() => setShowStockInModal(false)} className="flex-1 px-4 py-2.5 text-xs font-bold text-slate-500">Đóng</button>
            <button form="stock-in-form" type="submit" className="flex-1 px-4 py-2.5 bg-rose-500 text-white text-xs font-black rounded-xl shadow-lg">Xác nhận nhập kho</button>
          </div>
        }
      >
        <form 
          id="stock-in-form"
          onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            handleStockIn({
              items: [{ serviceId: formData.get('serviceId'), quantity: Number(formData.get('quantity')) }],
              notes: formData.get('notes')
            });
          }}
          className="space-y-4 pt-4"
        >
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Mặt hàng cần nhập</label>
            <select name="serviceId" required className="w-full bg-slate-100 border-none rounded-2xl px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none">
              {services.filter(s => s.category === 'Tiêu hao' || s.category === 'Ẩm thực').map(s => (
                <option key={s.id} value={s.id}>{s.name} (Hiện có: {s.inventory || 0})</option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Số lượng nhập thêm</label>
            <input name="quantity" type="number" required className="w-full bg-slate-100 border-none rounded-2xl px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none" />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Ghi chú nhập hàng</label>
            <textarea name="notes" rows={2} className="w-full bg-slate-100 border-none rounded-2xl px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none resize-none" />
          </div>
        </form>
      </Modal>

      {/* Edit Service Modal */}
      <Modal
        isOpen={!!editServiceModal}
        onClose={() => setEditServiceModal(null)}
        title="Chỉnh sửa thông tin dịch vụ"
        footer={
          <div className="flex gap-2 w-full">
            <button 
              onClick={() => setEditServiceModal(null)}
              className="flex-1 px-4 py-2.5 text-xs font-bold text-slate-500 hover:text-slate-700 transition-colors"
            >
              Hủy
            </button>
            <button 
              form="edit-service-form"
              type="submit"
              className="flex-1 px-4 py-2.5 bg-primary text-white text-xs font-black rounded-xl shadow-lg hover:shadow-primary/20 active:scale-95 transition-all"
            >
              Lưu thay đổi
            </button>
          </div>
        }
      >
        {editServiceModal && (
          <form 
            id="edit-service-form"
            onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              const updated = {
                ...editServiceModal,
                name: formData.get('name') as string,
                price: Number(formData.get('price')),
                unit: formData.get('unit') as string,
                category: formData.get('category') as any,
                status: formData.get('status') as any,
                inventory: editServiceModal.category === 'Tiêu hao' ? Number(formData.get('inventory')) : editServiceModal.inventory,
                description: formData.get('description') as string,
              };
              handleUpdateService(updated);
            }}
            className="space-y-4 pt-4"
          >
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Tên dịch vụ</label>
              <input 
                name="name"
                defaultValue={editServiceModal.name}
                required
                className="w-full bg-slate-100 border-none rounded-2xl px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Giá bán (VNĐ)</label>
                <input 
                  name="price"
                  type="number"
                  defaultValue={editServiceModal.price}
                  required
                  className="w-full bg-slate-100 border-none rounded-2xl px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Đơn vị tính</label>
                <input 
                  name="unit"
                  defaultValue={editServiceModal.unit}
                  required
                  className="w-full bg-slate-100 border-none rounded-2xl px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Danh mục</label>
                <select 
                  name="category"
                  defaultValue={editServiceModal.category}
                  className="w-full bg-slate-100 border-none rounded-2xl px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none"
                >
                  {['Dịch vụ', 'Ẩm thực', 'Tiêu hao', 'Spa', 'Giặt ủi', 'Phụ thu'].map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Trạng thái</label>
                <select 
                  name="status"
                  defaultValue={editServiceModal.status}
                  className="w-full bg-slate-100 border-none rounded-2xl px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none"
                >
                  <option value="Đang hoạt động">Đang hoạt động</option>
                  <option value="Tạm ngưng">Tạm ngưng</option>
                </select>
              </div>
            </div>

            {editServiceModal.category === 'Tiêu hao' && (
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Số lượng tồn kho</label>
                <input 
                  name="inventory"
                  type="number"
                  defaultValue={editServiceModal.inventory}
                  className="w-full bg-slate-100 border-none rounded-2xl px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none"
                />
              </div>
            )}

            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Mô tả ngắn</label>
              <textarea 
                name="description"
                defaultValue={editServiceModal.description}
                rows={3}
                className="w-full bg-slate-100 border-none rounded-2xl px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none resize-none"
              ></textarea>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
