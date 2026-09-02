import React from 'react';
import { Activity, Clock, Compass, Flame, LayoutDashboard, Search, Target, Users } from 'lucide-react';
import { SupportStopwatchWidget } from './SupportStopwatchWidget';
import { Publisher, Language } from '../types';

import { eventBus } from '../services/eventBus';

interface ContentSupporterPortalViewProps {
  lang: Language;
  publishers: Publisher[];
}

export const ContentSupporterPortalView: React.FC<ContentSupporterPortalViewProps> = ({ lang, publishers }) => {
  const isAr = lang === 'ar';
  
  // Real State: User's actively supported channels
  const [activeSupportedIds, setActiveSupportedIds] = React.useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('noor_supported_channels');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error("Error in ContentSupporterPortalView localStorage:", e);
    }
    return publishers.length > 0 ? [publishers[0].id] : [];
  });

  React.useEffect(() => {
    localStorage.setItem('noor_supported_channels', JSON.stringify(activeSupportedIds));
  }, [activeSupportedIds]);

  const supportedPublishers = publishers.filter(p => activeSupportedIds.includes(p.id));

  const handleEndSupport = (id: string) => {
    setActiveSupportedIds(activeSupportedIds.filter(suppId => suppId !== id));
  };

  return (
    <div className="w-full max-w-6xl mx-auto py-8 px-4" dir={isAr ? 'rtl' : 'ltr'}>
      {/* Header */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-black text-slate-900 mb-2 flex items-center gap-3">
            <LayoutDashboard className="w-8 h-8 text-emerald-600" />
            <span>{isAr ? 'بوابة داعم محتوى' : 'Content Supporter Portal'}</span>
          </h1>
          <p className="text-slate-600 text-sm md:text-base font-medium">
            {isAr 
              ? 'مرحباً بك في لوحة تحكم التأثير الخاص بك. تابع قنواتك واكتشف قنوات جديدة.' 
              : 'Welcome to your impact dashboard. Track your channels and discover new ones.'}
          </p>
        </div>
        
        </div>

      <div className="space-y-8 mt-8">
            {/* Main Stopwatch Widget */}
            <div className="mb-8">
              <SupportStopwatchWidget lang={lang} hideRegisterPrompt={true} />
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: isAr ? 'إجمالي الدقائق' : 'Total Minutes', value: '120', icon: Clock, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                { label: isAr ? 'جلسات مكتملة' : 'Completed Sessions', value: '12', icon: Target, color: 'text-blue-600', bg: 'bg-blue-50' },
                { label: isAr ? 'قنوات أدعمها' : 'Actively Supporting', value: activeSupportedIds.length.toString(), icon: Users, color: 'text-purple-600', bg: 'bg-purple-50' },
                { label: isAr ? 'سلسلة العطاء' : 'Donation Streak', value: '4', icon: Flame, color: 'text-orange-600', bg: 'bg-orange-50' },
              ].map((stat, idx) => (
                <div key={idx} className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col items-center justify-center text-center shadow-sm">
                  <div className={`w-10 h-10 ${stat.bg} ${stat.color} rounded-full flex items-center justify-center mb-2`}>
                    <stat.icon className="w-5 h-5" />
                  </div>
                  <div className="text-2xl font-black text-slate-900 mb-1">{stat.value}</div>
                  <div className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider">{stat.label}</div>
                </div>
              ))}
            </div>

            {/* Actively Supported Channels */}
            <div className="bg-slate-900 rounded-3xl p-6 md:p-8 shadow-xl border border-slate-800">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold text-white mb-1 flex items-center gap-2">
                    <Target className="w-5 h-5 text-emerald-400" />
                    {isAr ? 'القنوات التي أدعمها حالياً' : 'Actively Supported Channels'}
                  </h2>
                  <p className="text-slate-400 text-xs">
                    {isAr ? 'تابع مؤشرات وصولهم لأسقف الربح وساهم في تحقيق أهدافهم.' : 'Track their progress towards monetization ceilings.'}
                  </p>
                </div>
                {supportedPublishers.length === 0 && (
                  <button onClick={() => eventBus.publish('SECTOR_TAB_CHANGED', { to: 'home' })} className="text-sm font-bold bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl transition-colors">
                    {isAr ? 'إضافة قناة' : 'Add Channel'}
                  </button>
                )}
              </div>

              {supportedPublishers.length === 0 ? (
                <div className="text-center py-12 bg-slate-950/50 rounded-2xl border border-slate-800 border-dashed">
                  <Compass className="w-12 h-12 text-slate-600 mx-auto mb-4 opacity-50" />
                  <h3 className="text-lg font-bold text-slate-300 mb-2">{isAr ? 'لا توجد قنوات مدعومة حالياً' : 'No Supported Channels'}</h3>
                  <p className="text-slate-500 text-sm mb-6 max-w-sm mx-auto">{isAr ? 'انتقل إلى المنصة الأساسية لاكتشاف قنوات إنسانية وبدء رحلة الدعم.' : 'Go to the core platform to adopt humanitarian channels.'}</p>
                  <button onClick={() => eventBus.publish('SECTOR_TAB_CHANGED', { to: 'home' })} className="bg-emerald-500/20 text-emerald-400 font-bold px-6 py-2.5 rounded-xl hover:bg-emerald-500/30 transition-colors inline-flex items-center gap-2">
                    <Search className="w-4 h-4" />
                    {isAr ? 'استكشف القنوات' : 'Explore Channels'}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {supportedPublishers.map((pub) => {
                    const progress = pub.watchTimeProgressPercent ?? pub.monetizationProgressPercent ?? pub.subscribersProgressPercent ?? 50;
                    return (
                      <div key={pub.id} className="bg-slate-950 border border-emerald-500/30 rounded-2xl p-5 flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-start mb-4">
                            <div className="flex items-center gap-3">
                              <img src={pub.avatar} alt={pub.name} className="w-12 h-12 rounded-xl object-cover border border-slate-700" />
                              <div>
                                <h3 className="text-sm font-bold text-white">{pub.name}</h3>
                                <span className="text-[10px] text-slate-400">{pub.platform} • {pub.location}</span>
                              </div>
                            </div>
                            <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-1 rounded-md font-medium">
                              {pub.category}
                            </span>
                          </div>

                          {/* Monetization Ceiling Progress */}
                          <div className="space-y-2 mb-6">
                            <div className="flex justify-between items-center text-[11px] font-bold">
                              <span className="text-slate-400 flex items-center gap-1">
                                <Activity className="w-3.5 h-3.5 text-emerald-500" />
                                {isAr ? 'الاقتراب من سقف الربح' : 'Monetization Progress'}
                              </span>
                              <span className="text-emerald-400 font-mono">{progress}%</span>
                            </div>
                            <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                              <div className="h-full bg-emerald-500 rounded-full relative" style={{ width: `${progress}%` }}></div>
                            </div>
                            <p className="text-[10px] text-slate-500 mt-1">
                              {pub.monetizationNeedsNote || (isAr ? 'القناة تقترب من تفعيل الدخل المستقل.' : 'Channel is nearing independent revenue.')}
                            </p>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <a href={pub.externalUrl} target="_blank" rel="noopener noreferrer" className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 rounded-xl text-xs text-center transition-colors">
                            {isAr ? 'الذهاب للدعم (منصة خارجية)' : 'Support (External)'}
                          </a>
                          <button onClick={() => handleEndSupport(pub.id)} className="bg-slate-800 hover:bg-rose-500/20 text-slate-300 hover:text-rose-400 font-bold py-2.5 px-4 rounded-xl text-xs transition-colors border border-slate-700 hover:border-rose-500/30">
                            {isAr ? 'الانتهاء من الدعم' : 'End Support'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
    </div>
  );
};
