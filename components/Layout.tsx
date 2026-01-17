
import React, { useState } from 'react';
import { LANGUAGES } from '../constants';
import { Screen, LanguageCode } from '../types';

interface HeaderProps {
  currentScreen: Screen;
  currentLanguage: LanguageCode;
  onNavigateBack?: () => void;
  onLanguageChange: (lang: LanguageCode) => void;
}

export const Header: React.FC<HeaderProps> = ({ currentScreen, currentLanguage, onNavigateBack, onLanguageChange }) => {
  const [langOpen, setLangOpen] = useState(false);
  
  const activeLang = LANGUAGES.find(l => l.code === currentLanguage) || LANGUAGES[0];

  return (
    <header className="flex items-center bg-white/80 dark:bg-background-dark/80 backdrop-blur-md p-4 pb-2 justify-between sticky top-0 z-50">
      <div className="flex items-center gap-2">
        {currentScreen === 'result' ? (
          <button 
            onClick={onNavigateBack}
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white dark:bg-background-dark shadow-sm cursor-pointer active:scale-90 transition-transform"
          >
            <span className="material-symbols-outlined text-[#121714] dark:text-white">arrow_back</span>
          </button>
        ) : (
          <div className="bg-pastel-yellow p-2 rounded-full flex items-center justify-center">
            <span className="material-symbols-outlined text-orange-500 text-[24px]">wb_sunny</span>
          </div>
        )}
        <h2 className={`text-sm font-bold leading-tight tracking-tight ${currentScreen === 'result' ? 'flex-1 text-center pr-10 text-lg' : ''}`}>
          {currentScreen === 'result' ? "" : `Sunny in SF • 2:00 PM`}
        </h2>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative">
          <button 
            onClick={() => setLangOpen(!langOpen)}
            className="flex px-3 h-10 items-center justify-center gap-2 rounded-full bg-pastel-lavender/50 dark:bg-slate-800 cursor-pointer hover:bg-pastel-lavender transition-colors border border-transparent active:border-primary/30"
          >
            <span className="text-sm">{activeLang.flag}</span>
            <span className="material-symbols-outlined text-[18px] text-purple-600 dark:text-pastel-lavender">expand_more</span>
          </button>
          
          {langOpen && (
            <div className="absolute right-0 mt-2 w-40 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-gray-100 dark:border-slate-700 py-2 z-[60] animate-[fadeIn_0.2s_ease-out]">
              {LANGUAGES.map((lang) => (
                <button 
                  key={lang.code}
                  className={`w-full px-4 py-2 text-left text-sm font-medium hover:bg-pastel-yellow/30 flex items-center gap-2 transition-colors dark:text-gray-200 ${currentLanguage === lang.code ? 'text-primary bg-primary/5' : ''}`}
                  onClick={() => {
                    onLanguageChange(lang.code as LanguageCode);
                    setLangOpen(false);
                  }}
                >
                  <span className="text-xs">{lang.flag}</span> {lang.name}
                </button>
              ))}
            </div>
          )}
        </div>
        
        {currentScreen !== 'result' && (
          <button className="flex size-10 items-center justify-center rounded-full bg-[#f0f4f2] dark:bg-slate-800">
            <span className="material-symbols-outlined text-[24px] text-gray-600 dark:text-gray-400">notifications</span>
          </button>
        )}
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
            className={`flex flex-col items-center justify-center transition-colors ${currentScreen === 'home' || currentScreen === 'result' ? 'text-primary' : 'text-gray-400'}`}
          >
            <span className="material-symbols-outlined text-[28px]">home</span>
          </button>
          <button 
            onClick={() => onNavigate('explore')}
            className={`flex flex-col items-center justify-center transition-colors ${currentScreen === 'explore' ? 'text-primary' : 'text-gray-400'}`}
          >
            <span className="material-symbols-outlined text-[28px]">explore</span>
          </button>
          <button 
            onClick={() => onNavigate('profile')}
            className={`flex flex-col items-center justify-center transition-colors ${currentScreen === 'profile' ? 'text-primary' : 'text-gray-400'}`}
          >
            <div className="size-8 bg-pastel-peach rounded-full flex items-center justify-center overflow-hidden">
              <span className="material-symbols-outlined text-white text-[20px]">face</span>
            </div>
          </button>
          <button 
            onClick={() => onNavigate('history')}
            className={`flex flex-col items-center justify-center transition-colors ${currentScreen === 'history' ? 'text-primary' : 'text-gray-400'}`}
          >
            <span className="material-symbols-outlined text-[28px]">history</span>
          </button>
          <button 
            onClick={() => onNavigate('settings')}
            className={`flex flex-col items-center justify-center transition-colors ${currentScreen === 'settings' ? 'text-primary' : 'text-gray-400'}`}
          >
            <span className="material-symbols-outlined text-[28px]">settings</span>
          </button>
        </nav>
      </div>
    </div>
  );
};
