
import React, { useState, useEffect, useCallback } from 'react';
import { Header, BottomNav } from './components/Layout';
import { ASSETS } from './constants';
import { Screen, LocationType, CompanionType, Recommendation, LanguageCode } from './types';
import { fetchRecommendation } from './services/geminiService';

const TRANSLATIONS: Record<LanguageCode, Record<string, string>> = {
  en: {
    greeting: "It's a beautiful day! Where are we?",
    where_title: "Where are you?",
    who_title: "Who are you with?",
    home: "Home",
    office: "Office",
    cafe: "Cafe",
    park: "Park",
    alone: "Alone",
    friends: "Friends",
    partner: "Partner",
    family: "Family",
    btn_get: "Get My Recommendation",
    result_title: "Today's Pick",
    sunny: "Sunny",
    nearby: "Nearby",
    why_fits: "Why it fits an",
    cost: "Estimated Cost",
    duration: "Duration",
    distance: "Distance",
    btn_confirm: "I'll do it!",
    btn_refresh: "Show me something else",
    loading_title: "Asking Sparky...",
    loading_sub: "Finding the perfect match for your mood.",
    today_pick: "Today's Pick"
  },
  ko: {
    greeting: "정말 좋은 날씨예요! 어디에 계신가요?",
    where_title: "지금 어디 계세요?",
    who_title: "누구와 함께인가요?",
    home: "집",
    office: "사무실",
    cafe: "카페",
    park: "공원",
    alone: "혼자",
    friends: "친구들",
    partner: "연인",
    family: "가족",
    btn_get: "나를 위한 추천 받기",
    result_title: "오늘의 픽",
    sunny: "맑음",
    nearby: "근처",
    why_fits: "맞춤형 이유:",
    cost: "예상 비용",
    duration: "소요 시간",
    distance: "거리",
    btn_confirm: "할게요!",
    btn_refresh: "다른 거 보여주세요",
    loading_title: "스파키에게 물어보는 중...",
    loading_sub: "당신의 기분에 딱 맞는 활동을 찾고 있어요.",
    today_pick: "오늘의 추천"
  },
  cn: {
    greeting: "天气真好！我们在哪里？",
    where_title: "你在哪里？",
    who_title: "你和谁在一起？",
    home: "家里",
    office: "办公室",
    cafe: "咖啡馆",
    park: "公园",
    alone: "独自一人",
    friends: "朋友",
    partner: "伴侣",
    family: "家人",
    btn_get: "获取我的推荐",
    result_title: "今日精选",
    sunny: "晴朗",
    nearby: "附近",
    why_fits: "为什么适合",
    cost: "预计费用",
    duration: "时长",
    distance: "距离",
    btn_confirm: "就这么定了！",
    btn_refresh: "看看别的",
    loading_title: "正在询问 Sparky...",
    loading_sub: "正在为您寻找最完美的匹配。",
    today_pick: "今日推荐"
  },
  jp: {
    greeting: "いい天気ですね！どこにいますか？",
    where_title: "今どこにいますか？",
    who_title: "誰と一緒ですか？",
    home: "自宅",
    office: "オフィス",
    cafe: "カフェ",
    park: "公園",
    alone: "一人で",
    friends: "友達と",
    partner: "パートナーと",
    family: "家族と",
    btn_get: "おすすめを見る",
    result_title: "今日のおすすめ",
    sunny: "晴れ",
    nearby: "近く",
    why_fits: "のあなたにぴったりの理由",
    cost: "予想費用",
    duration: "所要時間",
    distance: "距離",
    btn_confirm: "これにします！",
    btn_refresh: "他のおすすめを見る",
    loading_title: "Sparkyに相談中...",
    loading_sub: "気分にぴったりのプランを探しています。",
    today_pick: "今日のおすすめ"
  },
  vi: {
    greeting: "Một ngày tuyệt đẹp! Chúng ta đang ở đâu?",
    where_title: "Bạn đang ở đâu?",
    who_title: "Bạn đang đi cùng ai?",
    home: "Nhà",
    office: "Văn phòng",
    cafe: "Quán cà phê",
    park: "Công viên",
    alone: "Một mình",
    friends: "Bạn bè",
    partner: "Người yêu",
    family: "Gia đình",
    btn_get: "Nhận gợi ý",
    result_title: "Gợi ý hôm nay",
    sunny: "Nắng",
    nearby: "Gần đây",
    why_fits: "Tại sao nó phù hợp với",
    cost: "Chi phí dự kiến",
    duration: "Thời lượng",
    distance: "Khoảng cách",
    btn_confirm: "Tôi sẽ làm!",
    btn_refresh: "Xem cái khác",
    loading_title: "Đang hỏi Sparky...",
    loading_sub: "Tìm kiếm sự kết hợp hoàn hảo cho tâm trạng của bạn.",
    today_pick: "Lựa chọn hôm nay"
  },
  id: {
    greeting: "Hari yang indah! Di mana kita?",
    where_title: "Di mana Anda sekarang?",
    who_title: "Dengan siapa Anda?",
    home: "Rumah",
    office: "Kantor",
    cafe: "Kafe",
    park: "Taman",
    alone: "Sendirian",
    friends: "Teman",
    partner: "Pasangan",
    family: "Keluarga",
    btn_get: "Dapatkan Rekomendasi",
    result_title: "Pilihan Hari Ini",
    sunny: "Cerah",
    nearby: "Dekat Sini",
    why_fits: "Mengapa cocok untuk",
    cost: "Perkiraan Biaya",
    duration: "Durasi",
    distance: "Jarak",
    btn_confirm: "Saya akan melakukannya!",
    btn_refresh: "Tunjukkan yang lain",
    loading_title: "Bertanya pada Sparky...",
    loading_sub: "Mencari aktivitas yang cocok dengan suasana hati Anda.",
    today_pick: "Pilihan Hari Ini"
  }
};

const App: React.FC = () => {
  const [screen, setScreen] = useState<Screen>('home');
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [location, setLocation] = useState<LocationType>('Home');
  const [companion, setCompanion] = useState<CompanionType>('Alone');
  const [recommendation, setRecommendation] = useState<Recommendation | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const t = (key: string) => TRANSLATIONS[language][key] || key;

  const handleGetRecommendation = async () => {
    setIsLoading(true);
    setScreen('loading');
    try {
      const result = await fetchRecommendation(location, companion, language);
      setRecommendation(result);
      setScreen('result');
    } catch (error) {
      console.error("Recommendation fetch failed", error);
      setScreen('home');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setRecommendation(null);
    setScreen('home');
  };

  const renderHomeScreen = () => (
    <main className="flex-1 overflow-y-auto px-4 pb-32 animate-[fadeIn_0.3s_ease-out]">
      <div className="relative mt-4 mb-8 flex flex-col items-center">
        <div className="absolute -top-4 right-4 bg-white dark:bg-slate-800 p-3 rounded-2xl rounded-tr-none shadow-sm border border-primary/20 max-w-[180px] z-10">
          <p className="text-sm font-medium dark:text-gray-200">{t('greeting')}</p>
        </div>
        <div className="w-64 h-64 relative character-float">
          <div className="absolute inset-0 bg-primary/10 rounded-full blur-3xl opacity-50"></div>
          <div 
            className="w-full h-full bg-contain bg-no-repeat bg-center" 
            style={{ backgroundImage: `url('${ASSETS.MASCOT_URL}')` }}
          />
          <span className="material-symbols-outlined absolute top-4 left-0 text-pastel-peach text-[32px] opacity-60">star</span>
          <span className="material-symbols-outlined absolute bottom-8 right-0 text-pastel-lavender text-[24px] opacity-60">cloud</span>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-slate-800 space-y-6">
        <div className="space-y-4">
          <h3 className="text-lg font-bold tracking-tight dark:text-white">{t('where_title')}</h3>
          <div className="flex gap-3 flex-wrap">
            {[
              { id: 'Home', icon: 'home', key: 'home' },
              { id: 'Office', icon: 'business', key: 'office' },
              { id: 'Cafe', icon: 'local_cafe', key: 'cafe' },
              { id: 'Park', icon: 'park', key: 'park' }
            ].map((loc) => (
              <button 
                key={loc.id}
                onClick={() => setLocation(loc.id as LocationType)}
                className={`flex h-11 shrink-0 items-center justify-center gap-x-2 rounded-xl px-4 transition-all ${
                  location === loc.id 
                    ? 'bg-primary text-white border-2 border-primary shadow-sm' 
                    : 'bg-[#f0f4f2] dark:bg-slate-800 dark:text-gray-300 hover:bg-primary/10'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">{loc.icon}</span>
                <span className={`text-sm ${location === loc.id ? 'font-bold' : 'font-medium'}`}>{t(loc.key)}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-lg font-bold tracking-tight dark:text-white">{t('who_title')}</h3>
          <div className="flex gap-3 flex-wrap">
            {[
              { id: 'Alone', icon: 'person', key: 'alone' },
              { id: 'Friends', icon: 'group', key: 'friends' },
              { id: 'Partner', icon: 'favorite', key: 'partner' },
              { id: 'Family', icon: 'family_restroom', key: 'family' }
            ].map((com) => (
              <button 
                key={com.id}
                onClick={() => setCompanion(com.id as CompanionType)}
                className={`flex h-11 shrink-0 items-center justify-center gap-x-2 rounded-xl px-4 transition-all ${
                  companion === com.id 
                    ? 'bg-primary/20 dark:bg-primary/30 border-2 border-primary text-primary-dark font-bold' 
                    : 'bg-[#f0f4f2] dark:bg-slate-800 dark:text-gray-300 hover:bg-primary/10'
                }`}
              >
                <span className={`material-symbols-outlined text-[20px] ${companion === com.id ? 'fill-1' : ''}`}>{com.icon}</span>
                <span className="text-sm font-medium">{t(com.key)}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-8">
        <button 
          onClick={handleGetRecommendation}
          disabled={isLoading}
          className="w-full h-16 bg-primary text-white rounded-xl shadow-[0_8px_0_0_#3db57a] hover:translate-y-[2px] hover:shadow-[0_6px_0_0_#3db57a] active:translate-y-[8px] active:shadow-none transition-all duration-75 flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <span className="text-lg font-bold tracking-wide">{t('btn_get')}</span>
          <span className="material-symbols-outlined">auto_awesome</span>
        </button>
      </div>
    </main>
  );

  const renderResultScreen = () => (
    <main className="flex-1 overflow-y-auto px-6 pb-32 pt-4 pattern-bg animate-[fadeIn_0.5s_ease-out]">
      <div className="flex flex-col items-center relative">
        <span className="material-symbols-outlined absolute top-0 left-4 text-primary opacity-40 animate-pulse">auto_awesome</span>
        <span className="material-symbols-outlined absolute bottom-10 right-4 text-soft-peach opacity-60">colors_spark</span>
        
        <div className="relative mb-6">
          <div className="w-48 h-48 rounded-full bg-primary/10 dark:bg-primary/5 flex items-center justify-center border-4 border-white dark:border-background-dark shadow-xl overflow-hidden">
            <div 
              className="bg-center bg-no-repeat bg-contain w-40 h-40" 
              style={{ backgroundImage: `url('${ASSETS.RABBIT_URL}')` }}
            />
          </div>
        </div>

        <div className="relative bg-white dark:bg-[#2a3a42] p-5 rounded-2xl shadow-lg border border-primary/10 max-w-[90%] mb-8">
          <p className="text-xl font-extrabold leading-tight text-center text-[#121714] dark:text-white">
            "{recommendation?.title}"
          </p>
          <p className="text-sm font-medium text-center text-[#658675] dark:text-primary/70 mt-1">
            {recommendation?.subtitle}
          </p>
          <div className="speech-bubble-tail"></div>
        </div>
      </div>

      <div className="flex gap-2 flex-wrap justify-center mb-6">
        {[
          { icon: 'wb_sunny', label: t('sunny'), color: 'text-amber-400' },
          { icon: 'schedule', label: '2:00 PM', color: 'text-blue-400' },
          { icon: 'location_on', label: t('nearby'), color: 'text-red-400' },
          { icon: 'person', label: t(companion.toLowerCase()), color: 'text-primary' }
        ].map((tag, idx) => (
          <div key={idx} className="flex h-9 shrink-0 items-center justify-center gap-x-2 rounded-full bg-white dark:bg-background-dark border border-gray-100 dark:border-white/5 pl-2 pr-4 shadow-sm">
            <span className={`material-symbols-outlined ${tag.color} text-[20px]`}>{tag.icon}</span>
            <p className="text-sm font-semibold dark:text-gray-200">{tag.label}</p>
          </div>
        ))}
      </div>

      <div className="mb-8">
        <div className="flex flex-col bg-white dark:bg-[#2a3a42] rounded-xl shadow-lg overflow-hidden border border-white dark:border-white/5">
          <div className="h-2 bg-primary"></div>
          <div className="p-5">
            <div className="flex items-center gap-2 mb-3">
              <span className="material-symbols-outlined text-primary">psychology</span>
              <p className="text-lg font-bold tracking-tight dark:text-white">{t('why_fits')} {recommendation?.persona}</p>
            </div>
            <p className="text-[#658675] dark:text-gray-300 text-base font-normal leading-relaxed mb-4">
              {recommendation?.reason}
            </p>
            <div className="border-t border-gray-50 dark:border-white/5 pt-4">
              {[
                { label: t('cost'), value: recommendation?.cost, icon: 'payments' },
                { label: t('duration'), value: recommendation?.duration, icon: 'timer' },
                { label: t('distance'), value: recommendation?.distance, icon: 'map' }
              ].map((stat, idx) => (
                <div key={idx} className="flex justify-between gap-x-6 py-2">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-sm opacity-60 dark:text-gray-400">{stat.icon}</span>
                    <p className="text-[#658675] dark:text-gray-400 text-sm font-medium">{stat.label}</p>
                  </div>
                  <p className="text-sm font-bold dark:text-white">{stat.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 pb-10">
        <button 
          onClick={handleReset}
          className="w-full bg-primary hover:bg-primary-dark text-white font-bold py-4 rounded-xl shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2"
        >
          <span className="material-symbols-outlined">check_circle</span>
          {t('btn_confirm')}
        </button>
        <button 
          onClick={handleGetRecommendation}
          className="w-full bg-transparent border-2 border-soft-peach text-[#121714] dark:text-white font-bold py-4 rounded-xl transition-all active:scale-95 flex items-center justify-center gap-2"
        >
          <span className="material-symbols-outlined">refresh</span>
          {t('btn_refresh')}
        </button>
      </div>
    </main>
  );

  const renderLoadingScreen = () => (
    <div className="flex-1 flex flex-col items-center justify-center px-6 animate-pulse">
      <div className="w-48 h-48 mb-8 relative">
        <div className="absolute inset-0 bg-primary/20 rounded-full blur-3xl"></div>
        <span className="material-symbols-outlined text-[120px] text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-spin">
          auto_awesome
        </span>
      </div>
      <h2 className="text-2xl font-bold text-center dark:text-white">{t('loading_title')}</h2>
      <p className="text-gray-500 text-center mt-2 dark:text-gray-400">{t('loading_sub')}</p>
    </div>
  );

  return (
    <div className="bg-background-light dark:bg-background-dark min-h-screen flex flex-col font-sans transition-colors duration-300 max-w-md mx-auto shadow-2xl relative">
      <Header 
        currentScreen={screen} 
        currentLanguage={language} 
        onNavigateBack={handleReset} 
        onLanguageChange={setLanguage}
      />
      
      {screen === 'home' && renderHomeScreen()}
      {screen === 'loading' && renderLoadingScreen()}
      {screen === 'result' && renderResultScreen()}
      
      {['explore', 'profile', 'history', 'settings'].includes(screen) && (
        <div className="flex-1 flex items-center justify-center">
          <p className="text-xl font-bold dark:text-white capitalize">{screen} Screen</p>
          <button onClick={handleReset} className="ml-4 text-primary underline">Go Home</button>
        </div>
      )}

      <BottomNav currentScreen={screen} onNavigate={setScreen} />
    </div>
  );
};

export default App;
