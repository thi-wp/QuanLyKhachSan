import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  CheckCircle2, 
  Star,
  Hotel,
  Fingerprint
} from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('admin@hotel.vn');
  const [password, setPassword] = useState('123456');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      const response = await api.post('/api/auth/login', { email, password });
      if (response.status === 200) {
        login();
        navigate('/');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Thông tin đăng nhập không chính xác');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex font-sans selection:bg-primary selection:text-white">
      {/* Visual Side (Hidden on Mobile) */}
      <div className="hidden lg:block w-1/2 relative overflow-hidden">
        <div className="absolute inset-0 bg-slate-900/40 z-10 backdrop-blur-[1px]"></div>
        <img 
          src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&q=80&w=2070" 
          alt="Luxury Ambience" 
          className="w-full h-full object-cover scale-105 animate-slow-zoom"
          referrerPolicy="no-referrer"
        />
        
        <div className="absolute inset-0 z-20 p-20 flex flex-col justify-between">
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-4"
          >
            <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20 flex items-center justify-center text-primary-fixed shadow-2xl">
              <Hotel size={32} strokeWidth={1.5} />
            </div>
            <div>
              <h1 className="text-2xl font-serif font-black text-white tracking-widest uppercase">Westlake</h1>
              <p className="text-[10px] font-black text-primary-fixed uppercase tracking-[0.4em] opacity-80">Premium Management</p>
            </div>
          </motion.div>

          <div className="space-y-8">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <h2 className="text-6xl font-serif font-black text-white leading-[1.1] mb-6 tracking-tight">
                Nâng tầm đẳng cấp <br />
                <span className="text-primary-fixed italic font-normal">Quản trị Khách sạn</span>
              </h2>
              <p className="text-white/60 text-lg max-w-md font-medium leading-relaxed">
                Giải pháp vận hành 5 sao dành cho các resort và khách sạn cao cấp nhất khu vực.
              </p>
            </motion.div>

            <div className="grid grid-cols-2 gap-4 max-w-sm">
              <div className="p-4 rounded-3xl bg-white/5 backdrop-blur-md border border-white/10">
                <p className="text-2xl font-serif font-black text-white">99%</p>
                <p className="text-[9px] font-black text-white/40 uppercase tracking-widest">Sự hài lòng</p>
              </div>
              <div className="p-4 rounded-3xl bg-white/5 backdrop-blur-md border border-white/10">
                <p className="text-2xl font-serif font-black text-white">2k+</p>
                <p className="text-[9px] font-black text-white/40 uppercase tracking-widest">Phòng điều hành</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 text-white/40 text-xs font-bold uppercase tracking-widest">
            <span>Privacy Policy</span>
            <div className="w-1 h-1 rounded-full bg-white/20"></div>
            <span>Terms of Service</span>
            <div className="w-1 h-1 rounded-full bg-white/20"></div>
            <span>© 2026 Westlake</span>
          </div>
        </div>
      </div>

      {/* Form Side */}
      <div className="flex-1 flex flex-col justify-center items-center p-8 lg:p-24 relative overflow-hidden">
        {/* Animated Background Blobs */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] -mr-64 -mt-64"></div>
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-violet-500/10 rounded-full blur-[120px] -ml-64 -mb-64"></div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md relative z-30"
        >
          <div className="mb-12 text-center lg:text-left">
            <h2 className="text-4xl lg:text-5xl font-serif font-black text-white mb-4 leading-tight">
              Chào mừng <br />trở lại
            </h2>
            <p className="text-slate-500 font-medium">Bắt đầu phiên làm việc mới của bạn</p>
          </div>

          <AnimatePresence>
            {error && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mb-8 p-4 bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs font-black uppercase tracking-widest rounded-2xl flex items-center gap-3"
              >
                <ShieldCheck size={18} />
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Email quản trị</label>
              <div className="relative group">
                <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-primary transition-colors" size={20} />
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-900/50 border border-slate-800 focus:border-primary focus:ring-4 focus:ring-primary/10 rounded-2xl py-4.5 pl-14 pr-6 text-sm font-bold text-white outline-none transition-all placeholder:text-slate-700 shadow-xl"
                  placeholder="name@hotel.vn"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center px-1">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Mật khẩu</label>
                <button type="button" className="text-[10px] font-black text-primary hover:text-white transition-colors uppercase tracking-widest">Quên mật khẩu?</button>
              </div>
              <div className="relative group">
                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-primary transition-colors" size={20} />
                <input 
                  type={showPassword ? 'text' : 'password'} 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-900/50 border border-slate-800 focus:border-primary focus:ring-4 focus:ring-primary/10 rounded-2xl py-4.5 pl-14 pr-14 text-sm font-bold text-white outline-none transition-all placeholder:text-slate-700 shadow-xl"
                  placeholder="••••••••"
                  required
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-400 transition-colors"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-primary-gradient text-white font-black py-5 rounded-[22px] shadow-2xl hover:shadow-primary/40 active:scale-95 transition-all flex items-center justify-center gap-3 group disabled:opacity-50 disabled:cursor-not-allowed group"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  <span className="text-sm uppercase tracking-[0.2em] ml-2">Vào hệ thống</span>
                  <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          {/* Social Auth (UI Only) */}
          <div className="mt-12">
            <div className="relative mb-8">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-800"></div></div>
              <div className="relative flex justify-center text-[10px] font-black uppercase tracking-widest">
                <span className="bg-slate-950 px-4 text-slate-500">Hoặc tiếp tục với</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button className="flex items-center justify-center gap-3 py-4 bg-slate-900/50 border border-slate-800 rounded-2xl hover:bg-slate-900 transition-all group">
                <img src="https://www.svgrepo.com/show/475656/google-color.svg" className="w-5 h-5 group-hover:scale-110 transition-transform" alt="Google" />
                <span className="text-[11px] font-black text-white uppercase tracking-widest">Google</span>
              </button>
              <button className="flex items-center justify-center gap-3 py-4 bg-slate-900/50 border border-slate-800 rounded-2xl hover:bg-slate-900 transition-all group">
                <Fingerprint className="text-primary group-hover:scale-110 transition-transform" size={20} />
                <span className="text-[11px] font-black text-white uppercase tracking-widest">Face ID</span>
              </button>
            </div>
          </div>

          <div className="mt-12 p-6 rounded-[28px] bg-primary-container/10 border border-primary-container/20 flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white shrink-0">
              <Star size={20} fill="currentColor" />
            </div>
            <div>
              <p className="text-[10px] font-black text-primary uppercase tracking-widest mb-0.5">Dùng thử hệ thống</p>
              <p className="text-xs text-white/60 font-medium">Sử dụng tài khoản <span className="text-white font-bold">admin@hotel.vn</span> / <span className="text-white font-bold">123456</span></p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
