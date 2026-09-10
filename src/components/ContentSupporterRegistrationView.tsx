import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Lock, LogIn, Mail, ShieldCheck, User, UserPlus } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

import { Language } from '../types';

interface ContentSupporterRegistrationViewProps {
  lang: Language;
  onRegisterSuccess: () => void;
}

export const ContentSupporterRegistrationView: React.FC<ContentSupporterRegistrationViewProps> = ({
  lang,
  onRegisterSuccess,
}) => {
  const isAr = lang === 'ar';
  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;
  
  const [isLoginMode, setIsLoginMode] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      localStorage.setItem('noor_supporter_profile', JSON.stringify({
        name: formData.name || (isLoginMode ? 'داعم إنساني' : 'داعم إنساني جديد'),
        email: formData.email,
        covenantAccepted: true,
        role: 'CONTENT_SUPPORTER',
        timestamp: new Date().toISOString()
      }));
    } catch (err) {
      console.error("Error saving supporter profile:", err);
    }
    setTimeout(() => {
      onRegisterSuccess();
    }, 600);
  };

  const handleGuestContinue = () => {
    try {
      localStorage.setItem('noor_supporter_profile', JSON.stringify({
        name: isAr ? 'داعم زائر فوري' : 'Guest Supporter',
        email: 'guest@noor-alamani.org',
        isGuest: true,
        covenantAccepted: true,
        role: 'CONTENT_SUPPORTER',
        timestamp: new Date().toISOString()
      }));
    } catch (err) {
      console.error("Error saving guest supporter profile:", err);
    }
    onRegisterSuccess();
  };

  return (
    <div className="w-full max-w-md mx-auto py-12 px-4" dir={isAr ? 'rtl' : 'ltr'}>
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
        
        <div className="flex flex-col items-center text-center mb-8 relative z-10">
          <div className="w-16 h-16 bg-emerald-500/20 rounded-2xl flex items-center justify-center mb-4 border border-emerald-500/30 text-emerald-400">
            {isLoginMode ? <LogIn className="w-8 h-8" /> : <UserPlus className="w-8 h-8" />}
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">
            {isLoginMode 
              ? (isAr ? 'تسجيل الدخول كداعم محتوى' : 'Login as Content Supporter')
              : (isAr ? 'إنشاء حساب داعم محتوى' : 'Create Content Supporter Account')}
          </h2>
          <p className="text-sm text-slate-400">
            {isLoginMode
              ? (isAr ? 'مرحباً بعودتك، تابع أثرك واستمر في دعم قنوات الأزمات.' : 'Welcome back, track your impact and continue supporting crisis channels.')
              : (isAr ? 'سجل حسابك لتتبع أثرك، وجمع أوسمة العطاء، واكتشاف قنوات الأزمات التي ترشحها خوارزمية نور الأماني.' : 'Register to track your impact, earn badges, and discover crisis channels recommended by Noor Al-Amani.')}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
          <AnimatePresence mode="popLayout">
            {!isLoginMode && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }} 
                animate={{ opacity: 1, height: 'auto' }} 
                exit={{ opacity: 0, height: 0 }}
                className="space-y-1"
              >
                <label className="text-xs font-bold text-slate-300 ml-1">{isAr ? 'الاسم واللقب' : 'Full Name'}</label>
                <div className="relative">
                  <User className="absolute top-1/2 -translate-y-1/2 right-3 w-5 h-5 text-slate-500" />
                  <input 
                    type="text"
                    required={!isLoginMode}
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-10 py-3 text-sm text-white focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all outline-none"
                    placeholder={isAr ? 'مثال: أحمد عبد الله' : 'e.g. John Doe'}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-300 ml-1">{isAr ? 'البريد الإلكتروني' : 'Email Address'}</label>
            <div className="relative">
              <Mail className="absolute top-1/2 -translate-y-1/2 right-3 w-5 h-5 text-slate-500" />
              <input 
                type="email"
                required
                value={formData.email}
                onChange={e => setFormData({...formData, email: e.target.value})}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-10 py-3 text-sm text-white focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all outline-none"
                placeholder="email@example.com"
                dir="ltr"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-300 ml-1">{isAr ? 'كلمة المرور' : 'Password'}</label>
            <div className="relative">
              <Lock className="absolute top-1/2 -translate-y-1/2 right-3 w-5 h-5 text-slate-500" />
              <input 
                type="password"
                required
                value={formData.password}
                onChange={e => setFormData({...formData, password: e.target.value})}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-10 py-3 text-sm text-white focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all outline-none"
                placeholder="********"
                dir="ltr"
              />
            </div>
          </div>

          {/* ميثاق نور الأماني للداعم الإنساني (Noor Al-Amani Covenant) */}
          <div className="bg-slate-950/70 border border-emerald-500/20 rounded-xl p-3 text-[11px] space-y-1 text-slate-300">
            <div className="font-bold text-emerald-400 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>{isAr ? 'ميثاق نور الأماني للداعم الإنساني' : 'Noor Al-Amani Humanitarian Covenant'}</span>
            </div>
            <p className="text-slate-400 leading-relaxed">
              {isAr
                ? 'أوافق على دعم القنوات بالوقت والمشاهدة والتفاعل النزيه في المنصات الأصلية (YouTube, TikTok, Facebook...)، علماً بأن المنصة وسيط معلوماتي لا تجمع تبرعات نقدية.'
                : 'I agree to support channels with time and ethical engagement on native platforms, acknowledging the platform is an information mediator that collects no monetary donations.'}
            </p>
          </div>

          <div className="pt-2">
            <button 
              type="submit"
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3.5 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 group cursor-pointer"
            >
              <span>{isLoginMode ? (isAr ? 'موافق ودخول' : 'Accept & Login') : (isAr ? 'موافقة وإنشاء الحساب' : 'Accept & Create Account')}</span>
              <ArrowIcon className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
          
          <div className="text-center pt-2 flex flex-col gap-2.5">
            <button 
              type="button"
              onClick={() => setIsLoginMode(!isLoginMode)}
              className="text-xs font-bold text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer"
            >
              {isLoginMode 
                ? (isAr ? 'لا تملك حساباً؟ أنشئ حساباً جديداً' : "Don't have an account? Create one")
                : (isAr ? 'لديك حساب بالفعل؟ سجل دخولك' : 'Already have an account? Login')}
            </button>
            <button 
              type="button"
              onClick={handleGuestContinue}
              className="text-[11px] font-semibold text-slate-400 hover:text-slate-200 transition-colors cursor-pointer underline underline-offset-4"
            >
              {isAr ? 'المتابعة كداعم زائر فوري (دون تسجيل)' : 'Continue as guest supporter (without registration)'}
            </button>
          </div>
          
          <p className="text-[11px] text-slate-500 text-center mt-4 flex items-center justify-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>{isAr ? 'حساب موحد لمنظومة الدعم والكفالة الإنسانية بتكلفة صفرية.' : 'Unified zero-cost account for support and humanitarian sponsorship.'}</span>
          </p>
        </form>
      </motion.div>
    </div>
  );
};
