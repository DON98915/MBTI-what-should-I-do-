
import React, { useState } from 'react';
import { LANGUAGES } from '../constants';
import { Screen, LanguageCode } from '../types';

interface HeaderProps {
  currentScreen: Screen;
  currentLanguage: LanguageCode;
  currentTime: string;
  currentLocationName: string;
  onNavigateBack?: () => void;
  onLanguageChange: (lang: LanguageCode) => void;
  t: (key: string) => string;
}

export const Header: React.FC<HeaderProps> = ({
  currentScreen,
  currentLanguage,
  currentTime,
  currentLocationName,
  onNavigateBack,
  onLanguageChange,
  t
}) => {
  const [langOpen, setLangOpen] = useState(false);
  const activeLang = LANGUAGES.find(l => l.code === currentLanguage) || LANGUAGES[0];

  return (
    <header className="flex items-center bg-white/80 dark:bg-background-dark/80 backdrop-blur-md p-4 pb-2 justify-between sticky top-0 z-50 h-[72px]">
      <div className="flex items-center gap-2 overflow-hidden flex-1 mr-2">
        {currentScreen === 'result' ? (
          <button
            onClick={onNavigateBack}
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white dark:bg-background-dark shadow-sm cursor-pointer active:scale-90 transition-transform border border-gray-100 dark:border-slate-700"
          >
            <span className="material-symbols-outlined text-[#121714] dark:text-white">arrow_back</span>
          </button>
        ) : (
          <div className="bg-pastel-yellow p-2 rounded-full flex items-center justify-center shrink-0 shadow-sm">
            <span className="material-symbols-outlined text-orange-500 text-[20px]">location_on</span>
          </div>
        )}
        <div className={`flex flex-col min-w-0 ${currentScreen === 'result' ? 'flex-1 items-center pr-10' : 'max-w-[150px] sm:max-w-none'}`}>
          <h2 className="text-[10px] sm:text-[11px] font-black leading-tight tracking-tight text-gray-500 dark:text-gray-400 truncate w-full uppercase">
            {currentScreen === 'result' ? "" : currentLocationName}
          </h2>
          {currentScreen !== 'result' ? (
            <span className="text-[9px] sm:text-[10px] font-bold text-gray-400 tabular-nums">{currentTime}</span>
          ) : (
            <h2 className="text-base sm:text-lg font-black text-[#121714] dark:text-white leading-none whitespace-nowrap">
              {t('today_pick')}
            </h2>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <div className="relative">
          <button
            onClick={() => setLangOpen(!langOpen)}
            className="flex px-2 sm:px-3 h-10 items-center justify-center gap-1 sm:gap-2 rounded-full bg-pastel-lavender/50 dark:bg-slate-800 cursor-pointer hover:bg-pastel-lavender transition-all border border-transparent active:scale-95 shadow-sm"
          >
            <span className="text-sm">{activeLang.flag}</span>
            <span className="text-[10px] font-bold uppercase text-purple-600 dark:text-pastel-lavender hidden xs:block">{activeLang.code}</span>
            <span className="material-symbols-outlined text-[18px] text-purple-600 dark:text-pastel-lavender shrink-0">expand_more</span>
          </button>

          {langOpen && (
            <>
              <div className="fixed inset-0 z-[55]" onClick={() => setLangOpen(false)}></div>
              <div className="absolute right-0 mt-2 w-44 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-gray-100 dark:border-slate-700 py-2 z-[60] animate-[fadeIn_0.2s_ease-out]">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    className={`w-full px-4 py-3 text-left text-sm font-bold hover:bg-pastel-yellow/30 flex items-center gap-3 transition-colors dark:text-gray-200 ${currentLanguage === lang.code ? 'text-primary bg-primary/5' : ''}`}
                    onClick={() => {
                      onLanguageChange(lang.code as LanguageCode);
                      setLangOpen(false);
                    }}
                  >
                    <span className="text-lg leading-none">{lang.flag}</span>
                    <span className="flex-1">{lang.name}</span>
                    {currentLanguage === lang.code && <span className="material-symbols-outlined text-sm">check</span>}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

interface BottomNavProps {
  currentScreen: Screen;
  onNavigate: (screen: Screen) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ currentScreen, onNavigate }) => {
  return (
    <div className="fixed bottom-0 left-0 right-0 p-4 pb-8 bg-gradient-to-t from-background-light via-background-light to-transparent dark:from-background-dark dark:via-background-dark z-40">
      <div className="max-w-[480px] mx-auto">
        <nav className="flex justify-around items-center bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm rounded-full h-16 shadow-lg border border-gray-100 dark:border-slate-700 px-6">
          <button
            onClick={() => onNavigate('home')}
            className={`flex flex-col items-center justify-center transition-all ${currentScreen === 'home' || currentScreen === 'result' ? 'text-primary scale-110' : 'text-gray-400 hover:text-gray-500'}`}
          >
            <span className="material-symbols-outlined text-[28px]">home</span>
          </button>
          <button
            onClick={() => onNavigate('explore')}
            className={`flex flex-col items-center justify-center transition-all ${currentScreen === 'explore' ? 'text-primary scale-110' : 'text-gray-400 hover:text-gray-500'}`}
          >
            <span className="material-symbols-outlined text-[28px]">explore</span>
          </button>
          <button
            onClick={() => onNavigate('profile')}
            className={`flex flex-col items-center justify-center transition-all ${currentScreen === 'profile' ? 'text-primary scale-110' : 'text-gray-400 hover:text-gray-500'}`}
          >
            <div className="size-8 bg-pastel-peach rounded-full flex items-center justify-center overflow-hidden border-2 border-transparent hover:border-pastel-peach transition-all">
              <span className="material-symbols-outlined text-white text-[20px]">face</span>
            </div>
          </button>
          <button
            onClick={() => onNavigate('history')}
            className={`flex flex-col items-center justify-center transition-all ${currentScreen === 'history' ? 'text-primary scale-110' : 'text-gray-400 hover:text-gray-500'}`}
          >
            <span className="material-symbols-outlined text-[28px]">history</span>
          </button>
          <button
            onClick={() => onNavigate('settings')}
            className={`flex flex-col items-center justify-center transition-all ${currentScreen === 'settings' ? 'text-primary scale-110' : 'text-gray-400 hover:text-gray-500'}`}
          >
            <span className="material-symbols-outlined text-[28px]">settings</span>
          </button>
        </nav>
      </div>
    </div>
  );
};
