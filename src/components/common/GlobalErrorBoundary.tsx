import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertOctagon, RefreshCw, Home } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

/**
 * GlobalErrorBoundary - [NA-SOVEREIGN-EXEC-ANTI-SWALLOW-006]
 * High-altitude protective perimeter capturing unhandled render exceptions
 * across the entire application and preventing white-screen freezes.
 */
export class GlobalErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Error in Noor Al-Amani Module: Unhandled Application Error', error, errorInfo);
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleGoHome = () => {
    window.location.href = '/';
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div
          className="min-h-screen w-full bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6 text-center space-y-6"
          dir="rtl"
        >
          <div className="w-20 h-20 rounded-full bg-rose-500/10 border border-rose-500/30 flex items-center justify-center mx-auto shadow-xl">
            <AlertOctagon className="w-10 h-10 text-rose-500" />
          </div>

          <div className="space-y-3 max-w-lg">
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              منظومة الحماية السيادية: تعثر طارئ في العرض
            </h1>
            <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
              تم احتواء تعثر مفاجئ في واجهة المستخدم لمنع انهيار النظام العام. بياناتك ومساراتك المرجعية آمنة بالكامل.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 w-full max-w-sm pt-2">
            <button
              type="button"
              onClick={this.handleReload}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm transition-all shadow-lg shadow-emerald-900/30 cursor-pointer active:scale-95"
            >
              <RefreshCw className="w-4 h-4" />
              <span>إعادة تحميل المنصة</span>
            </button>
            <button
              type="button"
              onClick={this.handleGoHome}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold text-sm transition-all border border-slate-800 cursor-pointer active:scale-95"
            >
              <Home className="w-4 h-4" />
              <span>الرئيسية</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
