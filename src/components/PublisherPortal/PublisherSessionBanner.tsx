import React from 'react';
import { Publisher } from '../../types';

interface PublisherSessionBannerProps {
  isAr: boolean;
  publisher: Publisher;
  onLogout: () => void;
}

export const PublisherSessionBanner: React.FC<PublisherSessionBannerProps> = ({
  isAr,
  publisher,
  onLogout,
}) => {
  return (
    <div className="bg-emerald-950/80 border border-emerald-500/40 rounded-2xl p-4 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg animate-fade-in">
      <div className="flex items-center gap-3">
        <img
          src={publisher.avatar}
          alt={publisher.name}
          className="w-10 h-10 rounded-xl object-cover border border-emerald-500/30"
        />
        <div>
          <span className="text-[10px] text-emerald-400 font-bold uppercase block">
            {isAr ? 'جلسة ناشر نشطة' : 'Active Publisher Session'}
          </span>
          <h4 className="font-bold text-white text-sm flex items-center gap-2">
            <span>{publisher.name}</span>
            <span className="text-[10px] bg-emerald-500 text-slate-950 px-2 py-0.5 rounded-full font-bold">
              {publisher.status}
            </span>
          </h4>
          <p className="text-[11px] text-slate-300">
            {publisher.platform} • {publisher.location}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onLogout}
        className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-900 border border-slate-700 text-slate-300 hover:text-white transition cursor-pointer min-h-[40px]"
      >
        {isAr ? 'تسجيل الخروج من جلسة الناشر' : 'Logout Session'}
      </button>
    </div>
  );
};
