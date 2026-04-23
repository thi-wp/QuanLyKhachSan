import React from 'react';

export default function Footer() {
  return (
    <footer className="w-full border-t border-slate-200 py-12 bg-white mt-auto">
      <div className="max-w-7xl mx-auto px-12 grid grid-cols-1 md:grid-cols-3 gap-12">
        <div className="flex flex-col gap-3">
          <h3 className="text-lg font-bold text-slate-800 font-headline">GoldenStay</h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            Giải pháp quản lý khách sạn thông minh hàng đầu, tối ưu hóa quy trình vận hành và trải nghiệm khách hàng.
          </p>
        </div>
        <div className="flex flex-col gap-3">
          <h3 className="text-lg font-bold text-slate-800 font-headline">Liên hệ & Hỗ trợ</h3>
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <span className="material-symbols-outlined text-base">call</span>
              <span>024 1234 5678</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <span className="material-symbols-outlined text-base">mail</span>
              <span>support@hotelmanager.vn</span>
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <h3 className="text-lg font-bold text-slate-800 font-headline">Hợp tác</h3>
          <div className="flex flex-col gap-2 text-sm text-slate-600">
            <p>Đối tác phát triển: SimplePage.vn</p>
            <p className="text-xs text-slate-400 mt-2">© 2025 HotelManager - All rights reserved</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
