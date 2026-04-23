import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export default class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(_: Error): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-surface text-center">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center text-red-600 mb-6">
            <span className="material-symbols-outlined text-4xl">error</span>
          </div>
          <h1 className="text-2xl font-bold text-on-surface mb-2">Đã có lỗi xảy ra</h1>
          <p className="text-slate-500 mb-8 max-w-md">Rất tiếc, ứng dụng đã gặp sự cố không mong muốn. Vui lòng tải lại trang hoặc thử lại sau.</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-8 py-3 bg-primary-gradient text-white font-bold rounded-xl shadow-lg shadow-primary/20 hover:scale-[1.02] transition-all"
          >
            Tải lại trang
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
