
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Header, BottomNav } from './components/Layout';
import { ASSETS } from './constants';
import { Screen, LocationType, CompanionType, Recommendation, LanguageCode } from './types';
import { fetchRecommendation, getCityFromCoords } from './services/geminiService';

const MBTI_TYPES = [
  'ISTJ', 'ISFJ', 'INFJ', 'INTJ',
  'ISTP', 'ISFP', 'INFP', 'INTP',
  'ESTP', 'ESFP', 'ENFP', 'ENTP',
  'ESTJ', 'ESFJ', 'ENFJ', 'ENTJ'
];

const TRANSLATIONS: Record<LanguageCode, Record<string, string>> = {
  en: {
    greeting: "It's a beautiful day! Where are we?",
    where_title: "Where are you?",
    who_title: "Who are you with?",
    home: "Home", office: "Office", cafe: "Cafe", park: "Park",
    alone: "Alone", friends: "Friends", partner: "Partner", family: "Family",
    btn_get: "Get My Recommendation",
    btn_confirm: "I'll do it!",
    btn_refresh: "Show me something else",
    loading_title: "Asking Sparky...",
    loading_sub: "Finding the perfect match for your mood.",
    today_pick: "Today's Pick",
    sunny: "Sunny", nearby: "Nearby", cost: "Estimated Cost", duration: "Duration", distance: "Distance",
    why_fits: "Why it fits an",
    mbti_title: "Select your MBTI",
    mbti_dont_know: "I don't know my MBTI",
    quiz_next: "Next",
    quiz_finish: "See my result",
    quiz_q1: "After a long day, how do you recharge?",
    quiz_q1_a: "Hanging out with friends (E)",
    quiz_q1_b: "Quiet time alone (I)",
    quiz_q2: "How do you usually process information?",
    quiz_q2_a: "Focusing on facts and details (S)",
    quiz_q2_b: "Looking at possibilities and patterns (N)",
    quiz_q3: "How do you make decisions?",
    quiz_q3_a: "Logic and objective analysis (T)",
    quiz_q3_b: "Feelings and personal values (F)",
    quiz_q4: "How do you like to live your life?",
    quiz_q4_a: "Planned and organized (J)",
    quiz_q4_b: "Flexible and spontaneous (P)",
    your_mbti: "Your Personality:",
    mbti_hint: "Click Sparky to change your MBTI",
    loc_fetching: "Locating...",
    loc_default: "Nearby"
  },
  ko: {
    greeting: "정말 좋은 날씨예요! 어디에 계신가요?",
    where_title: "지금 어디 계세요?",
    who_title: "누구와 함께인가요?",
    home: "집", office: "사무실", cafe: "카페", park: "공원",
    alone: "혼자", friends: "친구들", partner: "연인", family: "가족",
    btn_get: "추천 받기",
    btn_confirm: "할게요!",
    btn_refresh: "다른 거 보여주세요",
    loading_title: "스파키에게 물어보는 중...",
    loading_sub: "당신의 기분에 딱 맞는 활동을 찾고 있어요.",
    today_pick: "오늘의 추천",
    sunny: "맑음", nearby: "근처", cost: "예상 비용", duration: "소요 시간", distance: "거리",
    why_fits: "맞춤형 이유:",
    mbti_title: "MBTI 선택",
    mbti_dont_know: "MBTI를 몰라요",
    quiz_next: "다음",
    quiz_finish: "결과 보기",
    quiz_q1: "에너지를 어떻게 충전하시나요?",
    quiz_q1_a: "친구들과 어울리기 (E)",
    quiz_q1_b: "혼자만의 조용한 시간 (I)",
    quiz_q2: "정보를 어떻게 받아들이나요?",
    quiz_q2_a: "사실과 구체적 디테일 (S)",
    quiz_q2_b: "가능성과 전체적 흐름 (N)",
    quiz_q3: "결정 내릴 때 어떤 스타일인가요?",
    quiz_q3_a: "논리와 객관적 분석 (T)",
    quiz_q3_b: "감정과 개인적 가치 (F)",
    quiz_q4: "어떤 삶의 방식을 선호하시나요?",
    quiz_q4_a: "계획적이고 체계적 (J)",
    quiz_q4_b: "유연하고 즉흥적 (P)",
    your_mbti: "당신의 MBTI:",
    mbti_hint: "스파키를 눌러 변경하세요",
    loc_fetching: "위치 확인 중...",
    loc_default: "내 주변"
  },
  cn: {
    greeting: "天气真好！我们在哪里？",
    where_title: "你在哪里？",
    who_title: "你和谁在一起？",
    home: "家里", office: "办公室", cafe: "咖啡馆", park: "公园",
    alone: "独自一人", friends: "朋友", partner: "伴侣", family: "家人",
    btn_get: "获取推荐",
    btn_confirm: "决定了！",
    btn_refresh: "看看别的",
    loading_title: "正在询问 Sparky...",
    loading_sub: "正在为您寻找最完美的匹配。",
    today_pick: "今日推荐",
    sunny: "晴朗", nearby: "附近", cost: "预计费用", duration: "时长", distance: "距离",
    why_fits: "为什么适合",
    mbti_title: "选择 MBTI",
    mbti_dont_know: "不知道 MBTI",
    quiz_next: "下一步",
    quiz_finish: "查看结果",
    quiz_q1: "你如何充电？",
    quiz_q1_a: "和朋友出去 (E)",
    quiz_q1_b: "独自静静 (I)",
    quiz_q2: "如何处理信息？",
    quiz_q2_a: "关注事实和细节 (S)",
    quiz_q2_b: "关注可能性和模式 (N)",
    quiz_q3: "如何做决定？",
    quiz_q3_a: "逻辑和客观 (T)",
    quiz_q3_b: "情感和价值观 (F)",
    quiz_q4: "生活方式？",
    quiz_q4_a: "有计划且有组织 (J)",
    quiz_q4_b: "灵活且随性 (P)",
    your_mbti: "你的个性：",
    mbti_hint: "点击 Sparky 更改 MBTI",
    loc_fetching: "定位中...",
    loc_default: "附近"
  },
  jp: {
    greeting: "いい天気ですね！",
    where_title: "今どこにいますか？",
    who_title: "誰と一緒ですか？",
    home: "自宅", office: "オフィス", cafe: "カフェ", park: "公園",
    alone: "一人", friends: "友達", partner: "恋人", family: "家族",
    btn_get: "おすすめを見る",
    btn_confirm: "これにする！",
    btn_refresh: "他のおすすめ",
    loading_title: "Sparkyに相談中...",
    loading_sub: "プランを探しています。",
    today_pick: "今日のおすすめ",
    sunny: "晴れ", nearby: "近く", cost: "費用", duration: "時間", distance: "距離",
    why_fits: "ぴったりの理由",
    mbti_title: "MBTIを選択",
    mbti_dont_know: "MBTIが不明",
    quiz_next: "次へ",
    quiz_finish: "結果",
    quiz_q1: "どうやって充電しますか？",
    quiz_q1_a: "友達と過ごす (E)",
    quiz_q1_b: "一人で静かに (I)",
    quiz_q2: "情報の処理方法は？",
    quiz_q2_a: "事実や詳細 (S)",
    quiz_q2_b: "可能性や流れ (N)",
    quiz_q3: "決断の仕方は？",
    quiz_q3_a: "論理・客観 (T)",
    quiz_q3_b: "感情・価値観 (F)",
    quiz_q4: "好みのスタイルは？",
    quiz_q4_a: "計画的 (J)",
    quiz_q4_b: "柔軟 (P)",
    your_mbti: "あなたのタイプ:",
    mbti_hint: "クリックして変更",
    loc_fetching: "取得中...",
    loc_default: "周辺"
  },
  vi: {
    greeting: "Một ngày tuyệt đẹp!",
    where_title: "Bạn ở đâu?",
    who_title: "Đi cùng ai?",
    home: "Nhà", office: "Văn phòng", cafe: "Quán cà phê", park: "Công viên",
    alone: "Một mình", friends: "Bạn bè", partner: "Người yêu", family: "Gia đình",
    btn_get: "Gợi ý",
    btn_confirm: "Đồng ý!",
    btn_refresh: "Xem cái khác",
    loading_title: "Đang hỏi Sparky...",
    loading_sub: "Đang tìm kiếm.",
    today_pick: "Gợi ý hôm nay",
    sunny: "Nắng", nearby: "Gần đây", cost: "Chi phí", duration: "Thời gian", distance: "Khoảng cách",
    why_fits: "Phù hợp với",
    mbti_title: "Chọn MBTI",
    mbti_dont_know: "Chưa biết MBTI",
    quiz_next: "Tiếp",
    quiz_finish: "Kết quả",
    quiz_q1: "Bạn nạp năng lượng thế nào?",
    quiz_q1_a: "Với bạn bè (E)",
    quiz_q1_b: "Một mình (I)",
    quiz_q2: "Xử lý thông tin?",
    quiz_q2_a: "Sự thật (S)",
    quiz_q2_b: "Khả năng (N)",
    quiz_q3: "Ra quyết định?",
    quiz_q3_a: "Logic (T)",
    quiz_q3_b: "Cảm xúc (F)",
    quiz_q4: "Lối sống?",
    quiz_q4_a: "Kế hoạch (J)",
    quiz_q4_b: "Linh hoạt (P)",
    your_mbti: "Tính cách:",
    mbti_hint: "Chạm để đổi MBTI",
    loc_fetching: "Đang định vị...",
    loc_default: "Gần đây"
  },
  id: {
    greeting: "Hari yang indah!",
    where_title: "Di mana Anda?",
    who_title: "Dengan siapa?",
    home: "Rumah", office: "Kantor", cafe: "Kafe", park: "Taman",
    alone: "Sendiri", friends: "Teman", partner: "Pasangan", family: "Keluarga",
    btn_get: "Dapatkan Tips",
    btn_confirm: "Ayo!",
    btn_refresh: "Lainnya",
    loading_title: "Tanya Sparky...",
    loading_sub: "Mencari ide.",
    today_pick: "Pilihan Hari Ini",
    sunny: "Cerah", nearby: "Dekat", cost: "Biaya", duration: "Durasi", distance: "Jarak",
    why_fits: "Mengapa cocok",
    mbti_title: "Pilih MBTI",
    mbti_dont_know: "Tidak tahu MBTI",
    quiz_next: "Lanjut",
    quiz_finish: "Hasil",
    quiz_q1: "Cara isi energi?",
    quiz_q1_a: "Teman (E)",
    quiz_q1_b: "Sendiri (I)",
    quiz_q2: "Proses informasi?",
    quiz_q2_a: "Fakta (S)",
    quiz_q2_b: "Pola (N)",
    quiz_q3: "Cara pilih?",
    quiz_q3_a: "Logika (T)",
    quiz_q3_b: "Perasaan (F)",
    quiz_q4: "Gaya hidup?",
    quiz_q4_a: "Terencana (J)",
    quiz_q4_b: "Fleksibel (P)",
    your_mbti: "Kepribadian:",
    mbti_hint: "Klik untuk ubah MBTI",
    loc_fetching: "Mencari lokasi...",
    loc_default: "Sekitar"
  }
};

const App: React.FC = () => {
  const [screen, setScreen] = useState<Screen>('home');
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [location, setLocation] = useState<LocationType>('Home');
  const [companion, setCompanion] = useState<CompanionType>('Alone');
  const [mbti, setMbti] = useState<string>('INFP');
  const [recommendation, setRecommendation] = useState<Recommendation | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const [currentTime, setCurrentTime] = useState("");
  const [currentLocationName, setCurrentLocationName] = useState("");

  const [quizIdx, setQuizIdx] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const t = useCallback((key: string) => {
    return TRANSLATIONS[language]?.[key] || key;
  }, [language]);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString(language, { hour: '2-digit', minute: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, [language]);

  useEffect(() => {
    setCurrentLocationName(t('loc_fetching'));
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const cityName = await getCityFromCoords(position.coords.latitude, position.coords.longitude);
            setCurrentLocationName(cityName);
          } catch (e) {
            setCurrentLocationName(t('loc_default'));
          }
        },
        () => setCurrentLocationName(t('loc_default'))
      );
    } else {
      setCurrentLocationName(t('loc_default'));
    }
  }, [language, t]);

  const handleGetRecommendation = async () => {
    setIsLoading(true);
    setScreen('loading');
    setErrorMsg(null);
    try {
      const result = await fetchRecommendation(location, companion, language, mbti);
      setRecommendation(result);
      setScreen('result');
    } catch (error: any) {
      console.error(error);
      setErrorMsg(error.message || "Something went wrong. Please check your API key.");
      setScreen('home');
    } finally {
      setIsLoading(false);
    }
  };

  const handleMbtiSelect = (type: string) => {
    setMbti(type);
    setScreen('home');
  };

  const startQuiz = () => {
    setQuizIdx(0);
    setAnswers([]);
    setScreen('mbti-quiz');
  };

  const handleQuizAnswer = (val: string) => {
    const newAnswers = [...answers, val];
    if (quizIdx < 3) {
      setAnswers(newAnswers);
      setQuizIdx(quizIdx + 1);
    } else {
      setMbti(newAnswers.join(''));
      setScreen('home');
    }
  };

  const renderHomeScreen = () => (
    <main className="flex-1 overflow-y-auto px-4 pb-32 animate-[fadeIn_0.3s_ease-out]">
      <div className="relative mt-4 mb-8 flex flex-col items-center">
        <div className="absolute -top-4 right-4 bg-white dark:bg-slate-800 p-3 rounded-2xl rounded-tr-none shadow-sm border border-primary/20 max-w-[180px] z-10 cursor-pointer" onClick={() => setScreen('mbti-selector')}>
          <p className="text-xs font-bold text-primary mb-1">{t('your_mbti')} {mbti}</p>
          <p className="text-[10px] text-gray-400 leading-tight font-medium">{t('mbti_hint')}</p>
        </div>
        <div className="w-64 h-64 relative character-float cursor-pointer group" onClick={() => setScreen('mbti-selector')}>
          <div className="absolute inset-0 bg-primary/10 rounded-full blur-3xl opacity-50 group-hover:bg-primary/20 transition-all"></div>
          <div
            className="w-full h-full bg-contain bg-no-repeat bg-center"
            style={{ backgroundImage: `url('${ASSETS.MASCOT_URL}')` }}
          />
        </div>
      </div>

      {errorMsg && (
        <div className="mb-6 mx-2 p-4 bg-red-50 border border-red-200 rounded-2xl text-red-600 text-sm font-bold animate-bounce flex items-center gap-2">
          <span className="material-symbols-outlined text-lg">error</span>
          {errorMsg}
        </div>
      )}

      <div className="space-y-10 px-2">
        <div className="space-y-4">
          <h3 className="text-2xl font-black tracking-tight dark:text-white">{t('where_title')}</h3>
          <div className="flex gap-3 flex-wrap items-center">
            {[
              { id: 'Home', icon: 'home' },
              { id: 'Office', icon: 'business' },
              { id: 'Cafe', icon: 'local_cafe' },
              { id: 'Park', icon: 'park' }
            ].map((loc) => (
              <button
                key={loc.id}
                onClick={() => setLocation(loc.id as LocationType)}
                className={`flex h-12 min-w-[90px] items-center justify-center gap-x-2 rounded-2xl px-4 transition-all shadow-sm ${location === loc.id
                  ? 'bg-primary text-white scale-105'
                  : 'bg-[#f0f4f2] dark:bg-slate-800 dark:text-gray-300'
                  }`}
              >
                <span className="material-symbols-outlined text-[20px] shrink-0">{loc.icon}</span>
                <span className={`text-sm sm:text-base whitespace-nowrap ${location === loc.id ? 'font-bold' : 'font-semibold'}`}>
                  {t(loc.id.toLowerCase())}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-2xl font-black tracking-tight dark:text-white">{t('who_title')}</h3>
          <div className="flex gap-3 flex-wrap">
            {['Alone', 'Friends', 'Partner', 'Family'].map((id) => (
              <button
                key={id}
                onClick={() => setCompanion(id as CompanionType)}
                className={`flex h-12 min-w-[80px] items-center justify-center gap-x-2 rounded-2xl px-5 transition-all border-2 shadow-sm ${companion === id
                  ? 'border-primary bg-primary/10 text-primary-dark font-black'
                  : 'bg-[#f0f4f2] dark:bg-slate-800 dark:text-gray-300 border-transparent'
                  }`}
              >
                <span className="text-sm sm:text-base font-bold whitespace-nowrap">{t(id.toLowerCase())}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-12 px-2">
        <button
          onClick={handleGetRecommendation}
          disabled={isLoading}
          className="w-full h-16 bg-primary text-white rounded-2xl shadow-xl active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
        >
          <span className="text-lg font-black tracking-wide">{t('btn_get')}</span>
          <span className="material-symbols-outlined text-2xl shrink-0">auto_awesome</span>
        </button>
      </div>
    </main>
  );

  const renderMbtiSelector = () => (
    <main className="flex-1 overflow-y-auto px-6 pb-32 animate-[fadeIn_0.3s_ease-out]">
      <div className="mt-8 mb-6 text-center">
        <h2 className="text-3xl font-black dark:text-white">{t('mbti_title')}</h2>
      </div>
      <div className="grid grid-cols-4 gap-3 mb-8">
        {MBTI_TYPES.map(type => (
          <button
            key={type}
            onClick={() => handleMbtiSelect(type)}
            className={`h-14 flex items-center justify-center rounded-2xl border-2 transition-all font-bold text-base ${mbti === type
              ? 'bg-primary border-primary text-white scale-110 shadow-xl z-10'
              : 'bg-white dark:bg-slate-800 border-gray-100 dark:border-slate-700 dark:text-gray-300'
              }`}
          >
            {type}
          </button>
        ))}
      </div>
      <button
        onClick={startQuiz}
        className="w-full h-16 bg-soft-peach/20 border-2 border-soft-peach text-[#121714] dark:text-white rounded-2xl font-bold flex items-center justify-center gap-3 active:scale-95 transition-all shadow-sm"
      >
        <span className="material-symbols-outlined shrink-0">psychology_alt</span>
        {t('mbti_dont_know')}
      </button>
      <button onClick={() => setScreen('home')} className="w-full mt-6 text-gray-400 font-bold py-2 hover:text-gray-600 transition-colors">Cancel</button>
    </main>
  );

  const renderMbtiQuiz = () => {
    const questions = [
      { q: 'quiz_q1', a: 'E', b: 'I', textA: 'quiz_q1_a', textB: 'quiz_q1_b' },
      { q: 'quiz_q2', a: 'S', b: 'N', textA: 'quiz_q2_a', textB: 'quiz_q2_b' },
      { q: 'quiz_q3', a: 'T', b: 'F', textA: 'quiz_q3_a', textB: 'quiz_q3_b' },
      { q: 'quiz_q4', a: 'J', b: 'P', textA: 'quiz_q4_a', textB: 'quiz_q4_b' },
    ];
    const curr = questions[quizIdx];

    return (
      <main className="flex-1 flex flex-col px-6 pb-32 animate-[fadeIn_0.3s_ease-out]">
        <div className="mt-8 mb-4">
          <div className="w-full bg-gray-100 dark:bg-slate-800 h-3 rounded-full overflow-hidden">
            <div
              className="bg-primary h-full transition-all duration-500"
              style={{ width: `${((quizIdx + 1) / 4) * 100}%` }}
            ></div>
          </div>
          <p className="text-right text-sm font-black text-primary mt-2">{quizIdx + 1} / 4</p>
        </div>

        <div className="flex-1 flex flex-col justify-center gap-10">
          <h2 className="text-3xl font-black text-center leading-tight dark:text-white">
            {t(curr.q)}
          </h2>
          <div className="space-y-5">
            <button
              onClick={() => handleQuizAnswer(curr.a)}
              className="w-full p-6 text-left bg-white dark:bg-slate-800 border-2 border-transparent hover:border-primary rounded-3xl shadow-lg transition-all active:scale-[0.98] group"
            >
              <p className="font-bold text-xl dark:text-gray-200 group-hover:text-primary transition-colors">{t(curr.textA)}</p>
            </button>
            <button
              onClick={() => handleQuizAnswer(curr.b)}
              className="w-full p-6 text-left bg-white dark:bg-slate-800 border-2 border-transparent hover:border-primary rounded-3xl shadow-lg transition-all active:scale-[0.98] group"
            >
              <p className="font-bold text-xl dark:text-gray-200 group-hover:text-primary transition-colors">{t(curr.textB)}</p>
            </button>
          </div>
        </div>
      </main>
    );
  };

  const renderResultScreen = () => (
    <main className="flex-1 overflow-y-auto px-6 pb-32 pt-4 pattern-bg animate-[fadeIn_0.5s_ease-out]">
      <div className="flex flex-col items-center relative">
        <span className="material-symbols-outlined absolute top-0 left-4 text-primary opacity-40 animate-pulse shrink-0">auto_awesome</span>
        <div className="relative mb-6">
          <div className="w-48 h-48 rounded-full bg-primary/10 flex items-center justify-center border-4 border-white shadow-xl overflow-hidden">
            <div className="bg-center bg-no-repeat bg-contain w-40 h-40" style={{ backgroundImage: `url('${ASSETS.RABBIT_URL}')` }} />
          </div>
        </div>
        <div className="relative bg-white dark:bg-[#2a3a42] p-6 rounded-3xl shadow-xl border border-primary/10 max-w-[90%] mb-10">
          <p className="text-2xl font-black leading-tight text-center text-[#121714] dark:text-white">"{recommendation?.title}"</p>
          <p className="text-base font-bold text-center text-[#658675] dark:text-primary/70 mt-2">{recommendation?.subtitle}</p>
          <div className="speech-bubble-tail"></div>
        </div>
      </div>
      <div className="flex gap-2 flex-wrap justify-center mb-8">
        {[
          { icon: 'wb_sunny', label: t('sunny'), color: 'text-amber-400' },
          { icon: 'schedule', label: currentTime, color: 'text-blue-400' },
          { icon: 'location_on', label: t('nearby'), color: 'text-red-400' },
          { icon: 'person', label: mbti, color: 'text-primary' }
        ].map((tag, idx) => (
          <div key={idx} className="flex h-10 shrink-0 items-center justify-center gap-x-2 rounded-full bg-white dark:bg-background-dark border border-gray-100 pl-3 pr-5 shadow-md">
            <span className={`material-symbols-outlined ${tag.color} text-[22px] shrink-0`}>{tag.icon}</span>
            <p className="text-base font-bold dark:text-gray-200">{tag.label}</p>
          </div>
        ))}
      </div>
      <div className="mb-10 bg-white dark:bg-[#2a3a42] rounded-3xl shadow-xl border border-white p-6">
        <div className="flex items-center gap-3 mb-4">
          <span className="material-symbols-outlined text-primary text-3xl shrink-0">psychology</span>
          <p className="text-xl font-black tracking-tight dark:text-white">{t('why_fits')} {recommendation?.persona}</p>
        </div>
        <p className="text-[#658675] dark:text-gray-300 text-lg font-medium leading-relaxed mb-6">{recommendation?.reason}</p>
        <div className="border-t border-gray-100 dark:border-white/5 pt-6 space-y-4">
          {[
            { label: t('cost'), value: recommendation?.cost, icon: 'payments' },
            { label: t('duration'), value: recommendation?.duration, icon: 'timer' },
            { label: t('distance'), value: recommendation?.distance, icon: 'map' }
          ].map((stat, idx) => (
            <div key={idx} className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-xl opacity-60 dark:text-gray-400 shrink-0">{stat.icon}</span>
                <p className="text-[#658675] dark:text-gray-400 text-base font-bold">{stat.label}</p>
              </div>
              <p className="text-base font-black dark:text-white">{stat.value}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-4 pb-12">
        <button onClick={() => setScreen('home')} className="w-full bg-primary text-white font-black py-5 rounded-2xl shadow-xl active:scale-95 transition-all text-lg">{t('btn_confirm')}</button>
        <button onClick={handleGetRecommendation} className="w-full border-2 border-soft-peach font-black py-5 rounded-2xl dark:text-white active:scale-95 transition-all text-lg">{t('btn_refresh')}</button>
      </div>
    </main>
  );

  return (
    <div className="bg-background-light dark:bg-background-dark min-h-screen flex flex-col font-sans transition-colors duration-300 max-w-md mx-auto shadow-2xl relative">
      <Header
        currentScreen={screen}
        currentLanguage={language}
        currentTime={currentTime}
        currentLocationName={currentLocationName}
        onNavigateBack={() => setScreen('home')}
        onLanguageChange={setLanguage}
        t={t}
      />
      {screen === 'home' && renderHomeScreen()}
      {screen === 'loading' && <div className="flex-1 flex flex-col items-center justify-center animate-pulse"><span className="material-symbols-outlined text-[140px] text-primary animate-spin shrink-0">auto_awesome</span><h2 className="text-3xl font-black dark:text-white mt-4">{t('loading_title')}</h2></div>}
      {screen === 'result' && renderResultScreen()}
      {screen === 'mbti-selector' && renderMbtiSelector()}
      {screen === 'mbti-quiz' && renderMbtiQuiz()}
      <BottomNav currentScreen={screen} onNavigate={setScreen} />
    </div>
  );
};

export default App;
