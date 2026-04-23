import React from 'react';

interface TopBarProps {
  title: string;
  onMenuClick: () => void;
}

export default function TopBar({ title, onMenuClick }: TopBarProps) {
  return (
    <header className="sticky top-0 w-full z-40 bg-white/80 backdrop-blur-md flex justify-between items-center px-4 md:px-8 h-16 border-b border-surface-container-high/50">
      <div className="flex items-center gap-3 md:gap-6">
        <button 
          onClick={onMenuClick}
          className="lg:hidden p-2 text-outline hover:text-primary transition-colors"
        >
          <span className="material-symbols-outlined">menu</span>
        </button>
        <h2 className="text-lg md:text-2xl font-bold font-headline text-primary-container uppercase tracking-tight truncate max-w-[150px] md:max-w-none">{title}</h2>
      </div>
      <div className="flex items-center gap-2 md:gap-4 flex-1 justify-end">
        <div className="relative w-full max-w-[120px] md:max-w-xs hidden sm:block">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant/50 text-xl">search</span>
          <input 
            className="w-full pl-10 pr-4 py-2 bg-surface-container-low border-none rounded-full text-sm focus:ring-2 focus:ring-primary-container outline-none" 
            placeholder="Tìm kiếm..." 
            type="text" 
          />
        </div>
        <button className="p-2 text-slate-500 hover:text-primary transition-all duration-300 relative">
          <span className="material-symbols-outlined">notifications</span>
          <span className="absolute top-2 right-2 w-2 h-2 bg-tertiary rounded-full"></span>
        </button>
        <button className="p-2 text-slate-500 hover:text-primary transition-all duration-300 hidden sm:block">
          <span className="material-symbols-outlined">settings</span>
        </button>
        <div className="h-8 w-[1px] bg-outline-variant/30 mx-1 md:mx-2 hidden sm:block"></div>
        <div className="flex items-center gap-2 md:gap-3">
          <div className="text-right hidden md:block">
            <p className="text-sm font-bold text-on-surface">Admin User</p>
            <p className="text-[10px] text-on-surface-variant uppercase tracking-widest font-semibold">Quản lý trưởng</p>
          </div>
          <img 
            alt="User Avatar" 
            className="w-8 h-8 md:w-10 md:h-10 rounded-full border-2 border-primary-container/30 object-cover" 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuAx3g8SCgtNQFBM1ptOOVtF4Eq4AXhofgqrc6dZlZ6-lomjKeCvUg2OxfHLCg13DznhCRtqSjTqidASNlqmPODm03TKZjojKMFfVNSuLMDoxxiLaR_JroIVY4gIgheMZiS6caylXgV8QGJ04aELfm90ojNncFNZgvhQAVZKsJGFZLG9dxuhGFLUn3SW2tlQA9bwr4DFU4T3wnWbE1j7ya7dIKoLwt-Hv_5lmaEp7UB6D1StgskOfo8ptrlaEBmS1bik0HSRKkSoyN60" 
          />
        </div>
      </div>
    </header>
  );
}
