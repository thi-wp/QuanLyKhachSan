import React, { useEffect, useState } from 'react';
import { formatCurrency } from '../lib/utils';
import api from '../services/api';
import { Invoice, InvoiceItem, Payment } from '../types';
import Skeleton from '../components/Skeleton';
import Modal from '../components/Modal';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'motion/react';

export default function Invoices() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [filterStatus, setFilterStatus] = useState<'All' | Invoice['status']>('All');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showLogModal, setShowLogModal] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<Payment['method']>('Cash');

  useEffect(() => {
    const loadInvoices = async () => {
      try {
        const response = await api.get('/api/invoices');
        setInvoices(response.data);
      } catch (error) {
        console.error('Error fetching invoices:', error);
      } finally {
        setLoading(false);
      }
    };
    loadInvoices();
  }, []);

  const handleProcessPayment = async () => {
    if (!selectedInvoice || paymentAmount <= 0) return;

    try {
      const response = await api.post(`/api/invoices/${selectedInvoice.id}/payments`, {
        amount: paymentAmount,
        method: paymentMethod
      });

      const newPayment: Payment = {
        id: `PAY-${Date.now()}`,
        amount: paymentAmount,
        method: paymentMethod,
        timestamp: new Date().toISOString(),
      };

      const newRemaining = selectedInvoice.remainingAmount - paymentAmount;
      const newStatus = newRemaining <= 0 ? 'Paid' : 'Partially Paid';
      
      const updatedInvoice: Invoice = {
        ...selectedInvoice,
        payments: [...selectedInvoice.payments, newPayment],
        remainingAmount: Math.max(0, newRemaining),
        status: newStatus as any,
        paidAt: newRemaining <= 0 ? new Date().toISOString() : selectedInvoice.paidAt,
        auditLogs: [
          ...selectedInvoice.auditLogs,
          {
            id: `LOG-${Date.now()}`,
            action: `Thanh toán ${formatCurrency(paymentAmount)} bằng ${paymentMethod}`,
            user: 'Lễ tân Trần Hoàng',
            timestamp: new Date().toISOString()
          }
        ]
      };

      setInvoices(prev => prev.map(inv => inv.id === updatedInvoice.id ? updatedInvoice : inv));
      setSelectedInvoice(updatedInvoice);
      setShowPaymentModal(false);
      toast.success(response.data.message || `Đã ghi nhận thanh toán ${formatCurrency(paymentAmount)}`);
    } catch (error) {
      console.error('Error processing payment:', error);
      toast.error('Không thể xử lý thanh toán');
    }
  };

  const calculateTotals = () => {
    const totalRevenue = invoices.filter(inv => inv.status === 'Paid' || inv.status === 'Partially Paid')
      .reduce((sum, inv) => sum + inv.payments.reduce((pSum, p) => pSum + p.amount, 0), 0);
    const pendingRevenue = invoices.reduce((sum, inv) => sum + inv.remainingAmount, 0);
    return { totalRevenue, pendingRevenue };
  };

  const { totalRevenue, pendingRevenue } = calculateTotals();
  const filteredInvoices = invoices.filter(inv => filterStatus === 'All' || inv.status === filterStatus);

  if (loading) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-20 w-full" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-32 rounded-3xl" />
          <Skeleton className="h-32 rounded-3xl" />
          <Skeleton className="h-32 rounded-3xl" />
        </div>
        <Skeleton className="h-96 w-full rounded-3xl" />
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-4">
          <h3 className="text-2xl md:text-5xl font-serif font-black text-on-surface leading-none">Quản lý Tài chính</h3>
          <p className="text-outline text-sm md:text-base font-medium">Theo dõi hóa đơn, công nợ và doanh thu thực tế</p>
        </div>
        <div className="flex gap-2 p-1 bg-slate-100 dark:bg-surface-container-low rounded-xl w-full lg:w-fit overflow-x-auto no-scrollbar">
          {['All', 'Pending', 'Partially Paid', 'Paid'].map((st) => (
            <button 
              key={st}
              onClick={() => setFilterStatus(st as any)}
              className={`whitespace-nowrap px-6 py-2 rounded-lg font-bold text-xs transition-all ${
                filterStatus === st 
                ? 'bg-white text-primary shadow-sm' 
                : 'text-slate-500 hover:text-primary'
              }`}
            >
              {st === 'All' ? 'Tất cả' : st === 'Pending' ? 'Chưa thanh toán' : st === 'Paid' ? 'Đã tất toán' : 'Thanh toán một phần'}
            </button>
          ))}
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-emerald-600 p-6 rounded-3xl shadow-xl shadow-emerald-100 text-white relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
          <p className="text-[10px] font-black uppercase tracking-widest text-white/70 mb-1">Doanh thu thực nhận</p>
          <p className="text-4xl font-serif font-black">{formatCurrency(totalRevenue)}</p>
          <div className="mt-4 flex items-center gap-2 text-[10px] font-bold bg-white/10 w-fit px-2 py-1 rounded-lg">
            <span className="material-symbols-outlined text-xs">trending_up</span> +12.5% so với tháng trước
          </div>
        </div>
        <div className="bg-amber-500 p-6 rounded-3xl shadow-xl shadow-amber-100 text-white relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
          <p className="text-[10px] font-black uppercase tracking-widest text-white/70 mb-1">Công nợ hiện tại</p>
          <p className="text-4xl font-serif font-black">{formatCurrency(pendingRevenue)}</p>
          <div className="mt-4 flex items-center gap-2 text-[10px] font-bold bg-white/10 w-fit px-2 py-1 rounded-lg">
            <span className="material-symbols-outlined text-xs">schedule</span> Đợi khách check-out
          </div>
        </div>
        <div className="bg-slate-900 p-6 rounded-3xl shadow-xl shadow-slate-200 text-white relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
          <p className="text-[10px] font-black uppercase tracking-widest text-white/70 mb-1">Tổng cộng dự kiến</p>
          <p className="text-4xl font-serif font-black">{formatCurrency(totalRevenue + pendingRevenue)}</p>
          <button className="mt-4 flex items-center gap-2 text-[10px] font-bold text-primary-fixed hover:text-white transition-colors">
            Xem báo cáo chi tiết <span className="material-symbols-outlined text-xs">arrow_forward</span>
          </button>
        </div>
      </div>

      {/* Invoice List */}
      <div className="bg-white dark:bg-surface-container-low rounded-3xl p-6 shadow-sm border border-outline-variant/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-separate border-spacing-y-2">
            <thead>
              <tr className="text-outline text-[10px] font-black uppercase tracking-widest text-left">
                <th className="px-6 py-4">Hóa đơn & Khách hàng</th>
                <th className="px-6 py-4">Phòng</th>
                <th className="px-6 py-4">Trạng thái</th>
                <th className="px-6 py-4 text-right">Tổng cộng</th>
                <th className="px-6 py-4 text-right">Còn lại</th>
                <th className="px-6 py-4"></th>
              </tr>
            </thead>
            <tbody>
              {filteredInvoices.map(inv => (
                <tr key={inv.id} className="group hover:bg-slate-50 dark:hover:bg-surface-container transition-all">
                  <td className="px-6 py-5 bg-slate-50/50 dark:bg-surface-container rounded-l-2xl border-l border-t border-b border-transparent group-hover:border-primary/20">
                    <div className="flex flex-col">
                      <span className="text-xs font-black text-primary mb-1">#{inv.id}</span>
                      <span className="text-sm font-bold text-on-surface">{inv.guestName}</span>
                      <span className="text-[10px] text-outline">{new Date(inv.createdAt).toLocaleDateString('vi-VN')}</span>
                    </div>
                  </td>
                  <td className="px-6 py-5 bg-slate-50/50 dark:bg-surface-container border-t border-b border-transparent group-hover:border-primary/20">
                    <span className="px-3 py-1 bg-primary/10 text-primary text-xs font-black rounded-lg">{inv.roomNumber}</span>
                  </td>
                  <td className="px-6 py-5 bg-slate-50/50 dark:bg-surface-container border-t border-b border-transparent group-hover:border-primary/20">
                    <span className={`px-2 py-1 text-[9px] font-black uppercase rounded-lg ${
                      inv.status === 'Paid' ? 'bg-emerald-100 text-emerald-700' :
                      inv.status === 'Pending' ? 'bg-amber-100 text-amber-700' :
                      inv.status === 'Cancelled' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                    }`}>
                      {inv.status === 'Paid' ? 'Đã tất toán' : inv.status === 'Pending' ? 'Chờ thanh toán' : inv.status === 'Partially Paid' ? 'Thanh toán một phần' : 'Đã hủy'}
                    </span>
                  </td>
                  <td className="px-6 py-5 bg-slate-50/50 dark:bg-surface-container text-right border-t border-b border-transparent group-hover:border-primary/20">
                    <span className="text-sm font-serif font-normal text-on-surface tracking-tight">{formatCurrency(inv.total)}</span>
                  </td>
                  <td className="px-6 py-5 bg-slate-50/50 dark:bg-surface-container text-right border-t border-b border-transparent group-hover:border-primary/20">
                    <span className={`text-sm font-serif font-normal tracking-tight ${inv.remainingAmount > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
                      {formatCurrency(inv.remainingAmount)}
                    </span>
                  </td>
                  <td className="px-6 py-5 bg-slate-50/50 dark:bg-surface-container rounded-r-2xl border-r border-t border-b border-transparent group-hover:border-primary/20">
                    <button 
                      onClick={() => setSelectedInvoice(inv)}
                      className="p-2 text-primary hover:bg-primary hover:text-white rounded-xl transition-all active:scale-95"
                    >
                      <span className="material-symbols-outlined text-lg">visibility</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invoice Detail Modal (Full Screen-like) */}
      <AnimatePresence>
        {selectedInvoice && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed inset-0 z-50 bg-white dark:bg-surface-container-lowest overflow-y-auto no-scrollbar md:p-10"
          >
            <div className="max-w-5xl mx-auto bg-white rounded-none md:rounded-[40px] shadow-2xl overflow-hidden border border-slate-100">
              {/* Toolbar */}
              <div className="flex items-center justify-between p-6 border-bottom border-slate-50 sticky top-0 bg-white/80 backdrop-blur-md z-10">
                <button onClick={() => setSelectedInvoice(null)} className="p-3 hover:bg-slate-100 rounded-2xl transition-all">
                  <span className="material-symbols-outlined">close</span>
                </button>
                <div className="flex gap-2">
                  <button 
                    onClick={() => setShowLogModal(true)}
                    className="px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-50 rounded-xl"
                  >
                    Nhật ký thay đổi
                  </button>
                  <button 
                    onClick={() => window.print()}
                    className="flex items-center gap-2 px-6 py-2 bg-slate-100 text-slate-900 rounded-xl text-xs font-black hover:bg-slate-200 transition-all"
                  >
                    <span className="material-symbols-outlined text-sm">print</span> In Hóa Đơn
                  </button>
                  {selectedInvoice.remainingAmount > 0 && (
                    <button 
                      onClick={() => {
                        setPaymentAmount(selectedInvoice.remainingAmount);
                        setShowPaymentModal(true);
                      }}
                      className="flex items-center gap-2 px-6 py-2 bg-primary text-white rounded-xl text-xs font-black shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all"
                    >
                      <span className="material-symbols-outlined text-sm">payments</span> Thanh Toán
                    </button>
                  )}
                </div>
              </div>

              {/* Invoice Content Area */}
              <div className="p-8 md:p-12 print:p-0">
                <div id="invoice-bill" className="space-y-12">
                  <div className="flex flex-col md:flex-row justify-between items-start gap-8">
                    <div className="space-y-6">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center text-white">
                          <span className="material-symbols-outlined text-3xl font-black">apartment</span>
                        </div>
                        <h2 className="text-3xl font-black tracking-tighter">AI SUITE HOTEL</h2>
                      </div>
                      <div className="text-sm text-outline space-y-1">
                        <p className="font-bold text-on-surface">123 Đường Thành Phố, Quận 1</p>
                        <p>TP. Hồ Chí Minh, Việt Nam</p>
                        <p>Hotline: (028) 38XX-XXXX</p>
                      </div>
                    </div>
                    <div className="text-right space-y-2">
                      <h1 className="text-4xl font-serif font-black text-slate-900 tracking-tighter">HÓA ĐƠN</h1>
                      <p className="text-primary font-serif font-black text-2xl">#{selectedInvoice.id}</p>
                      <div className="bg-slate-50 p-4 rounded-2xl inline-block text-left border border-slate-100">
                        <p className="text-[10px] font-black uppercase text-slate-400">Thông tin khách hàng</p>
                        <p className="text-base font-bold text-on-surface">{selectedInvoice.guestName}</p>
                        <p className="text-sm text-outline">ID: {selectedInvoice.guestId}</p>
                        <p className="text-sm font-bold text-primary mt-2">Phòng: {selectedInvoice.roomNumber}</p>
                      </div>
                    </div>
                  </div>

                  {/* Summary grid */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { label: 'Ngày tạo', value: new Date(selectedInvoice.createdAt).toLocaleDateString('vi-VN') },
                      { label: 'Trạng thái', value: selectedInvoice.status },
                      { label: 'Đã thanh toán', value: formatCurrency(selectedInvoice.total - selectedInvoice.remainingAmount) },
                      { label: 'Còn lại', value: formatCurrency(selectedInvoice.remainingAmount), color: 'text-primary' },
                    ].map((item, i) => (
                      <div key={i} className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        <p className="text-[9px] font-black uppercase text-slate-400 mb-1">{item.label}</p>
                        <p className={`text-sm font-bold ${item.color || 'text-on-surface'}`}>{item.value}</p>
                      </div>
                    ))}
                  </div>

                  {/* Table */}
                  <div className="overflow-hidden">
                    <table className="w-full border-separate border-spacing-y-1">
                      <thead className="border-b-2 border-slate-100">
                        <tr className="text-left text-[10px] font-black uppercase tracking-widest text-slate-400">
                          <th className="py-4 px-4 w-1/2">Hạng mục</th>
                          <th className="py-4 px-4 text-center">Số lượng</th>
                          <th className="py-4 px-4 text-right">Đơn giá</th>
                          <th className="py-4 px-4 text-right">Thành tiền</th>
                        </tr>
                      </thead>
                      <tbody className="text-sm">
                        {selectedInvoice.items.map((item, idx) => (
                          <tr key={item.id} className={idx % 2 === 0 ? 'bg-slate-50/50' : 'bg-white'}>
                            <td className="py-4 px-4 rounded-l-xl">
                              <p className="font-bold text-on-surface">{item.name}</p>
                              <p className="text-[10px] text-slate-500">{item.description || item.category}</p>
                            </td>
                            <td className="py-4 px-4 text-center">x{item.quantity}</td>
                            <td className="py-4 px-4 text-right">{formatCurrency(item.price)}</td>
                            <td className="py-4 px-4 text-right font-bold text-on-surface rounded-r-xl">{formatCurrency(item.amount)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Totals Section */}
                  <div className="flex flex-col md:flex-row justify-between gap-12 pt-12 border-t-2 border-slate-50">
                    <div className="flex-1 space-y-6">
                      {selectedInvoice.payments.length > 0 && (
                        <div className="space-y-4">
                          <h6 className="text-xs font-black uppercase tracking-widest text-slate-400">Lịch sử thanh toán</h6>
                          <div className="space-y-2">
                            {selectedInvoice.payments.map(p => (
                              <div key={p.id} className="flex justify-between items-center p-3 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-100">
                                <span className="text-xs font-bold">{new Date(p.timestamp).toLocaleDateString('vi-VN')} - {p.method}</span>
                                <span className="text-sm font-black">{formatCurrency(p.amount)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      <div className="p-6 bg-amber-50 rounded-2xl border border-amber-100">
                        <p className="text-xs font-bold text-amber-700 mb-2">💡 Ghi chú đặc biệt:</p>
                        <p className="text-xs text-amber-800 leading-relaxed italic">Khách hàng được áp dụng giảm giá {formatCurrency(selectedInvoice.discount)} cho thẻ thành viên VIP.</p>
                      </div>
                    </div>
                    
                    <div className="w-full md:w-80 space-y-3">
                      <div className="flex justify-between items-center text-sm font-bold text-outline px-2">
                        <span>Tạm tính:</span>
                        <span>{formatCurrency(selectedInvoice.subtotal)}</span>
                      </div>
                      <div className="flex justify-between items-center text-sm font-bold text-outline px-2">
                        <span>Thuế VAT (10%):</span>
                        <span>{formatCurrency(selectedInvoice.tax)}</span>
                      </div>
                      <div className="flex justify-between items-center text-sm font-bold text-outline px-2">
                        <span>Phí phục vụ:</span>
                        <span>{formatCurrency(selectedInvoice.serviceCharge)}</span>
                      </div>
                      <div className="flex justify-between items-center text-sm font-bold text-rose-500 px-2">
                        <span>Giảm giá:</span>
                        <span>-{formatCurrency(selectedInvoice.discount)}</span>
                      </div>
                      <div className="h-px bg-slate-100 my-4" />
                      <div className="p-4 bg-slate-900 text-white rounded-2xl shadow-xl">
                        <p className="text-[10px] font-black uppercase tracking-widest mb-1 opacity-60">Tổng thanh toán</p>
                        <p className="text-3xl font-serif font-black text-primary-fixed">{formatCurrency(selectedInvoice.total)}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Payment Modal */}
      <Modal 
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        title="Xác nhận thanh toán"
        footer={
          <div className="flex gap-2 w-full">
            <button onClick={() => setShowPaymentModal(false)} className="flex-1 py-3 text-xs font-bold text-slate-500">Đóng</button>
            <button onClick={handleProcessPayment} className="flex-1 py-3 bg-primary text-white text-xs font-black rounded-xl shadow-lg">Xác nhận</button>
          </div>
        }
      >
        <div className="space-y-6 pt-4">
          <div className="p-4 bg-slate-50 rounded-2xl flex flex-col items-center">
            <p className="text-[10px] font-black uppercase text-slate-400 mb-1">Số tiền cần thu</p>
            <p className="text-3xl font-serif font-black text-primary">{formatCurrency(paymentAmount)}</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {['Cash', 'Card', 'Transfer', 'Deposit'].map((m) => (
              <button 
                key={m}
                onClick={() => setPaymentMethod(m as any)}
                className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${
                  paymentMethod === m ? 'border-primary bg-primary/5 text-primary' : 'border-slate-100 text-slate-400'
                }`}
              >
                <span className="material-symbols-outlined">{
                  m === 'Cash' ? 'payments' : m === 'Card' ? 'credit_card' : m === 'Transfer' ? 'qr_code_2' : 'account_balance_wallet'
                }</span>
                <span className="text-[10px] font-black uppercase">{m === 'Cash' ? 'Tiền mặt' : m === 'Card' ? 'Thẻ/POS' : m === 'Transfer' ? 'Chuyển khoản' : 'Trừ cọc'}</span>
              </button>
            ))}
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Số tiền khách đưa</label>
            <input 
              type="number" 
              value={paymentAmount}
              onChange={(e) => setPaymentAmount(Number(e.target.value))}
              className="w-full bg-slate-100 py-4 rounded-2xl text-center font-black text-xl outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </div>
      </Modal>

      {/* Audit Log Modal */}
      <Modal
        isOpen={showLogModal}
        onClose={() => setShowLogModal(false)}
        title="Nhật ký thay đổi"
      >
        <div className="space-y-4 pt-4">
          {selectedInvoice?.auditLogs.map(log => (
            <div key={log.id} className="flex gap-4 p-4 border-l-2 border-primary bg-slate-50/50 rounded-r-2xl">
              <div className="flex flex-col">
                <p className="text-xs font-bold text-on-surface">{log.action}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] font-medium text-slate-500">{log.user}</span>
                  <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                  <span className="text-[10px] font-medium text-slate-400">{new Date(log.timestamp).toLocaleString('vi-VN')}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
}
