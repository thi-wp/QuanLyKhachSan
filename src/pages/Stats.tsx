import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { formatCurrency } from '../lib/utils';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import Skeleton from '../components/Skeleton';
import { motion } from 'motion/react';
import { exportToCSV } from '../lib/exportUtils';

const COLORS = ['#2E66B6', '#4ADE80', '#FACC15', '#FB7185', '#A78BFA', '#F472B6'];

export default function Stats() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/api/stats/financial');
        setStats(response.data);
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const chartData = stats?.monthlyTrend.map((val: number, i: number) => ({
    name: `Tháng ${i + 1}`,
    revenue: val * 1500000,
    expenses: val * 600000,
  })) || [];

  const roomTypeData = [
    { name: 'Deluxe Suite', value: 35 },
    { name: 'Standard Room', value: 45 },
    { name: 'Deluxe King', value: 15 },
    { name: 'Presidential', value: 5 },
  ];

  const guestSegmentData = [
    { name: ' Regular', value: 60 },
    { name: 'VIP', value: 25 },
    { name: 'VVIP', value: 15 },
  ];

  if (loading) {
    return (
      <div className="space-y-8 w-full">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-32" />)}
        </div>
        <Skeleton className="h-[400px] w-full" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Skeleton className="h-[300px]" />
          <Skeleton className="h-[300px]" />
        </div>
      </div>
    );
  }

  if (!stats) return null;

  const handleExportStats = () => {
    const dataToExport = [
      { Tiêu_Chí: 'Tổng Doanh Thu', Gia_Tri: stats.totalRevenue, growth: stats.revenueGrowth + '%' },
      { Tiêu_Chí: 'Tổng Chi Phí', Gia_Tri: stats.totalExpenses, growth: stats.expenseGrowth + '%' },
      { Tiêu_Chí: 'Lợi Nhuận Ròng', Gia_Tri: stats.netProfit },
      ...chartData.map((d: any) => ({
        Tháng: d.name,
        Doanh_Thu: d.revenue,
        Chi_Phí: d.expenses
      }))
    ];
    exportToCSV(dataToExport, 'BaoCaoTaiChinh');
  };

  return (
    <div className="space-y-8 w-full">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl md:text-5xl font-serif font-black text-on-surface tracking-tight">Thống kê tài chính</h2>
        <button 
          onClick={handleExportStats}
          className="flex items-center gap-2 px-6 py-2.5 bg-white text-slate-800 font-bold rounded-xl shadow-sm border border-outline-variant/10 hover:bg-slate-50 transition-all active:scale-95"
        >
          <span className="material-symbols-outlined text-sm">download</span> Xuất báo cáo CSV
        </button>
      </div>
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-surface-container-low p-6 rounded-2xl shadow-sm relative overflow-hidden group border border-outline-variant/10"
        >
          <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-600">
              <span className="material-symbols-outlined" style={{ fontVariationSettings: '"FILL" 1' }}>payments</span>
            </div>
            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30 px-2.5 py-1 rounded-lg">+{stats.revenueGrowth}%</span>
          </div>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1 font-sans">Tổng Doanh Thu</p>
          <div className="flex items-baseline gap-1">
            <h3 className="text-4xl font-serif font-black text-on-surface tracking-tighter">{stats.totalRevenue.toLocaleString('vi-VN')}</h3>
            <span className="text-sm font-medium text-slate-400">VNĐ</span>
          </div>
        </motion.div>
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-surface-container-low p-6 rounded-2xl shadow-sm relative overflow-hidden group border border-outline-variant/10"
        >
          <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 bg-rose-500/10 rounded-xl flex items-center justify-center text-rose-600">
              <span className="material-symbols-outlined" style={{ fontVariationSettings: '"FILL" 1' }}>outbox</span>
            </div>
            <span className="text-xs font-bold text-rose-600 bg-rose-50 dark:bg-rose-900/30 px-2.5 py-1 rounded-lg">{stats.expenseGrowth}%</span>
          </div>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1 font-sans">Tổng Chi Phí</p>
          <div className="flex items-baseline gap-1">
            <h3 className="text-4xl font-serif font-black text-on-surface tracking-tighter">{stats.totalExpenses.toLocaleString('vi-VN')}</h3>
            <span className="text-sm font-medium text-slate-400">VNĐ</span>
          </div>
        </motion.div>
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-primary-gradient p-6 rounded-2xl shadow-lg shadow-emerald-100 dark:shadow-none text-white"
        >
          <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <span className="material-symbols-outlined" style={{ fontVariationSettings: '"FILL" 1' }}>savings</span>
            </div>
            <span className="text-xs font-bold bg-white/20 px-2.5 py-1 rounded-lg">Mục tiêu: 90%</span>
          </div>
          <p className="text-xs font-bold text-emerald-50 uppercase tracking-widest mb-1 font-sans">Lợi Nhuận Ròng</p>
          <div className="flex items-baseline gap-1">
            <h3 className="text-4xl font-serif font-black text-white tracking-tighter">{stats.netProfit.toLocaleString('vi-VN')}</h3>
            <span className="text-sm font-medium text-emerald-50/70">VNĐ</span>
          </div>
        </motion.div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <section className="lg:col-span-8 bg-white dark:bg-surface-container-low p-6 md:p-8 rounded-2xl shadow-sm border border-outline-variant/10">
          <div className="flex justify-between items-center mb-8">
            <h4 className="text-xl font-bold font-headline">Biểu đồ Doanh thu & Chi phí</h4>
          </div>
          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2E66B6" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#2E66B6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorExp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FB7185" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#FB7185" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" opacity={0.3} />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 11, fill: '#6B7281', fontWeight: 600 }}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 11, fill: '#6B7281', fontWeight: 600 }}
                  tickFormatter={(value) => `${(value / 1000000).toFixed(0)}M`}
                />
                <Tooltip 
                  contentStyle={{ 
                    borderRadius: '16px', 
                    border: 'none', 
                    boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)',
                    backgroundColor: 'rgba(255, 255, 255, 0.9)',
                    color: '#000'
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="revenue" 
                  name="Doanh thu"
                  stroke="#2E66B6" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorRev)" 
                />
                <Area 
                  type="monotone" 
                  dataKey="expenses" 
                  name="Chi phí"
                  stroke="#FB7185" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorExp)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="lg:col-span-4 bg-white dark:bg-surface-container-low p-6 rounded-2xl shadow-sm border border-outline-variant/10">
          <h4 className="text-xl font-bold font-headline mb-8">Tỷ lệ Loại Phòng</h4>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={roomTypeData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {roomTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend layout="horizontal" verticalAlign="bottom" align="center" wrapperStyle={{ fontSize: '11px', fontWeight: 600 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-6 space-y-3">
            <h5 className="text-sm font-bold text-on-surface-variant uppercase tracking-wider">Phân loại Khách hàng</h5>
            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={guestSegmentData}
                    cx="50%"
                    cy="50%"
                    outerRadius={70}
                    dataKey="value"
                    labelLine={false}
                    label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
                  >
                    {guestSegmentData.map((entry, index) => (
                      <Cell key={`cell-guest-${index}`} fill={COLORS[(index + 2) % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-4">
              {guestSegmentData.map((entry, index) => (
                <div key={entry.name} className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[(index + 2) % COLORS.length] }}></div>
                  <span className="text-[10px] font-bold text-slate-500">{entry.name}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
