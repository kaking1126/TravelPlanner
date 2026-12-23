import React, { createContext, useContext, useEffect } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';

export type Language = 'en' | 'yue';

const categoryLabelsYue: Record<string, string> = {
  All: '全部',
  Landmark: '地標',
  Culture: '文化',
  Museum: '博物館',
  Nature: '自然',
  Food: '美食',
  Neighborhood: '街區',
  Shopping: '購物',
  Other: '其他',
};

const translations = {
  en: {
    appName: 'TravelPlanner',
    appTagline: 'Global Itinerary Studio',
    langSwitchLabel: '廣東話',
    langSwitchAria: 'Switch to Cantonese',
    header: {
      allTrips: 'All Trips',
      exportJson: 'Export JSON',
      exportJsonTitle: 'Export trip as JSON',
      print: 'Print',
      printTitle: 'Print itinerary summary',
      toggleThemeAria: 'Toggle color theme',
    },
    dashboard: {
      heroTitleStart: 'Plan smarter trips, ',
      heroTitleAccent: 'anywhere on Earth.',
      heroDesc:
        'Discover global destinations with live weather and tourist spots, arrange flights, build flexible drag-and-drop timeslots, and follow every stop on your interactive minimap.',
      importJson: 'Import JSON',
      importFailed: 'Failed to import JSON.',
      newTrip: 'New Trip',
      yourTrips: 'Your Trips',
      savedLocally: (n: number) => `${n} saved locally`,
      openDestination: 'Open Destination',
      deleteTrip: 'Delete trip',
      notSet: 'Not set',
      daysCount: (n: number) => `${n} days`,
      noFlights: 'No flights yet',
      stopsPlanned: (n: number) => `${n} stops planned`,
      openWorkspace: 'Open Workspace',
      quickStartTitle: 'Quick Start Destinations',
      quickStartDesc:
        'Jump straight into planning with curated spots, airport codes, and live local info.',
      getawaySuffix: (city: string) => `${city} Getaway`,
      modalTitle: 'Create a New Trip',
      tripTitleLabel: 'Trip Title',
      tripTitlePlaceholder: 'e.g., Autumn in Kyoto & Osaka',
      cancel: 'Cancel',
      createTrip: 'Create Trip',
    },
    workspace: {
      stageAria: 'Trip planning steps',
      destination: 'Destination',
      flights: 'Flights',
      schedule: 'Schedule & Map',
      costs: 'Costs',
      dayLabel: (n: number) => `Day ${n}`,
      nextStep: (label: string) => `Next: ${label}`,
    },
    explorer: {
      searchAria: 'Search any city worldwide',
      searchPlaceholder: 'Search any city worldwide (e.g., Kyoto, Lisbon, Dubai)...',
      noResults: 'No destinations found. Try another city name.',
      liveSearch: 'Live search',
      live: 'Live',
      estimate: 'Estimate',
      currency: 'Currency',
      language: 'Language',
      local: 'Local',
      timezone: 'Timezone',
      chooseDestTitle: 'Choose a destination',
      chooseDestDesc:
        'Search any city worldwide, tap a quick-pick chip, or click a pin on the map/globe.',
      poweredBy:
        'Powered by Open-Meteo, OpenStreetMap, REST Countries, Frankfurter & Wikipedia',
      continueToFlights: 'Continue to Flights',
      popularSpotsIn: (city: string) => `Popular Spots in ${city}`,
      enrichedWiki: 'Enriched via Wikipedia',
      shortlistHint:
        'Shortlist spots you want to visit — they appear right inside your itinerary planner and minimap.',
      shortlistedCount: (n: number) => `${n} spot${n === 1 ? '' : 's'} shortlisted`,
      noSpotsInCategory: 'No spots found in this category. Try selecting "All".',
      minUnit: 'min',
      added: 'Added',
      add: 'Add',
    },
    worldMap: {
      view2d: '2D Map',
      view3d: '3D Globe',
      selectedPrefix: 'Selected:',
    },
    flights: {
      title: 'Flight Planning',
      subtitle:
        'Browse smart distance-based flight estimates or enter your already-booked flights manually.',
      smartEstimates: 'Smart Estimates',
      manualEntry: 'Manual Entry',
      inboundFlight: 'Inbound Flight',
      outboundFlight: 'Outbound Flight',
      inboundSub: 'Arrival at destination',
      outboundSub: 'Return journey',
      saved: 'Saved',
      fromLabel: 'From (city or IATA)',
      toLabel: 'To (city or IATA)',
      travelDate: 'Travel Date',
      findSmart: 'Find Smart Flight Estimates',
      airline: 'Airline',
      airlinePlaceholder: 'e.g., Cathay Pacific',
      flightNumber: 'Flight Number',
      flightNumberPlaceholder: 'e.g., CX548',
      fromIata: 'From IATA',
      toIata: 'To IATA',
      priceUsd: 'Price (USD)',
      date: 'Date',
      depTime: 'Dep. Time',
      arrTime: 'Arr. Time',
      flightFallback: 'Flight',
      airlineFallback: 'Airline',
      clear: 'Clear',
      totalAirfare: 'Estimated Total Airfare:',
      syncDates: 'Sync itinerary days to flight dates',
      openSchedule: 'Open Schedule & Minimap',
      modalTitle: (isInbound: boolean): string =>
        isInbound ? 'Inbound Flight Estimates' : 'Outbound Flight Estimates',
      modalSub: 'Distance-based schedule & fare estimates — no API key required',
      nonstop: 'Nonstop',
      stops: (n: number) => `${n} stop`,
      select: 'Select',
    },
    itinerary: {
      title: 'Flexible Itinerary',
      subtitle:
        'Drag stops to reorder or move across days. Click any card to focus it on the minimap.',
      addDay: 'Add Day',
      addSpot: 'Add Spot',
      removeDay: 'Remove day',
      emptyDayBefore: 'Drag a stop here or click ',
      emptyDayAfter: (dayLabel: string) => ` to start planning ${dayLabel}.`,
      moveUp: 'Move up',
      moveDown: 'Move down',
      removeStop: 'Remove stop',
      moveToDay: 'Move to another day',
      notePlaceholder: 'Add quick note (tickets, food tip, meeting point)...',
      addToDay: (dayLabel: string) => `Add to ${dayLabel}`,
      quickAddShortlist: 'Quick Add from Shortlist',
      emptyShortlist:
        'Your shortlist is empty. Add spots on Step 1 (Destination) or create a custom activity below.',
      orCustom: 'Or Add Custom Timeslot',
      customTitlePlaceholder: 'Activity title (e.g., Dinner at Ramen Alley)',
      locationPlaceholder: 'Location / neighborhood (optional)',
      notesPlaceholder: 'Notes (optional)',
      cancel: 'Cancel',
      addTimeslot: 'Add Timeslot',
    },
    minimap: {
      title: 'Route Minimap',
      stopsCount: (n: number) => `${n} mapped stop${n === 1 ? '' : 's'}`,
      allDays: 'All Days',
      emptyHint: 'Add spots from your shortlist to see numbered pins and routes here.',
    },
    costs: {
      title: 'Cost Summary',
      subtitle: 'Simple estimated trip budget overview (USD, static reference summary).',
      estimatedTotal: 'Estimated Total',
      flights: 'Flights',
      accommodation: 'Accommodation',
      activities: 'Activities & Tickets',
      food: 'Food & Dining',
      transportation: 'Local Transportation',
    },
    print: {
      destTbd: 'Destination TBD',
      days: (n: number) => `${n} Days`,
      estimatedBudget: 'Estimated Budget',
      flights: 'Flights',
      inbound: 'Inbound',
      outbound: 'Outbound',
      schedule: 'Itinerary Schedule',
      noActivities: 'No activities scheduled.',
      footer: (date: string) => `Generated with TravelPlanner · Printed ${date}`,
    },
  },
  yue: {
    appName: 'TravelPlanner',
    appTagline: '全球行程規劃工作室',
    langSwitchLabel: 'EN',
    langSwitchAria: '切換至英文',
    header: {
      allTrips: '所有行程',
      exportJson: '匯出 JSON',
      exportJsonTitle: '將行程匯出做 JSON',
      print: '列印',
      printTitle: '列印行程摘要',
      toggleThemeAria: '切換深淺色主題',
    },
    dashboard: {
      heroTitleStart: '規劃行程更醒目，',
      heroTitleAccent: '想去邊都得。',
      heroDesc:
        '探索全球目的地、即時天氣同熱門景點，安排航班、自由拖曳時間表，再用互動小地圖睇晒每一站路線。',
      importJson: '匯入 JSON',
      importFailed: '匯入 JSON 失敗。',
      newTrip: '新行程',
      yourTrips: '你嘅行程',
      savedLocally: (n: number) => `本地已儲存 ${n} 個`,
      openDestination: '自訂目的地',
      deleteTrip: '刪除行程',
      notSet: '未設定',
      daysCount: (n: number) => `${n} 日`,
      noFlights: '未有航班',
      stopsPlanned: (n: number) => `已排 ${n} 個景點`,
      openWorkspace: '打開行程',
      quickStartTitle: '精選快速出發地',
      quickStartDesc:
        '即刻開始規劃精選景點、機場代碼同即時當地資訊。',
      getawaySuffix: (city: string) => `${city} 之旅`,
      modalTitle: '建立新行程',
      tripTitleLabel: '行程名稱',
      tripTitlePlaceholder: '例如：京都大阪賞楓之旅',
      cancel: '取消',
      createTrip: '建立行程',
    },
    workspace: {
      stageAria: '行程規劃步驟',
      destination: '目的地',
      flights: '航班',
      schedule: '行程表同地圖',
      costs: '預算開支',
      dayLabel: (n: number) => `第 ${n} 日`,
      nextStep: (label: string) => `下一步：${label}`,
    },
    explorer: {
      searchAria: '搜尋全球任何城市',
      searchPlaceholder: '搜尋全球城市（例如：Kyoto, Lisbon, Dubai）...',
      noResults: '搵唔到相關目的地，試下第二個城市名啦。',
      liveSearch: '即時搜尋',
      live: '即時',
      estimate: '預算',
      currency: '貨幣',
      language: '語言',
      local: '當地語言',
      timezone: '時區',
      chooseDestTitle: '揀返個目的地',
      chooseDestDesc:
        '搜尋全球任何城市、撳下面嘅熱門標籤，或者直接喺地圖/地球儀揀針。',
      poweredBy:
        '資料來源：Open-Meteo、OpenStreetMap、REST Countries、Frankfurter 同 Wikipedia',
      continueToFlights: '去下一步：航班',
      popularSpotsIn: (city: string) => `${city} 熱門景點`,
      enrichedWiki: 'Wikipedia 補充資料',
      shortlistHint:
        '將想去嘅景點加入收藏清單 — 之後會直接出現喺行程規劃同小地圖入面。',
      shortlistedCount: (n: number) => `已收藏 ${n} 個景點`,
      noSpotsInCategory: '呢個分類暫時未有景點，試下揀返「全部」。',
      minUnit: '分鐘',
      added: '已加入',
      add: '加入',
    },
    worldMap: {
      view2d: '2D 地圖',
      view3d: '3D 地球儀',
      selectedPrefix: '已揀選：',
    },
    flights: {
      title: '航班規劃',
      subtitle:
        '瀏覽按距離估算嘅智能航班參考，或者手動輸入你已經買咗嘅機票資料。',
      smartEstimates: '智能估算',
      manualEntry: '手動輸入',
      inboundFlight: '去程航班',
      outboundFlight: '回程航班',
      inboundSub: '到達目的地',
      outboundSub: '回程返屋企',
      saved: '已儲存',
      fromLabel: '出發地（城市或 IATA）',
      toLabel: '目的地（城市或 IATA）',
      travelDate: '出發日期',
      findSmart: '搵智能航班估算',
      airline: '航空公司',
      airlinePlaceholder: '例如：國泰航空',
      flightNumber: '航班編號',
      flightNumberPlaceholder: '例如：CX548',
      fromIata: '出發機場代碼',
      toIata: '到達機場代碼',
      priceUsd: '票價 (USD)',
      date: '日期',
      depTime: '出發時間',
      arrTime: '到達時間',
      flightFallback: '航班',
      airlineFallback: '航空公司',
      clear: '清除',
      totalAirfare: '預計總機票費用：',
      syncDates: '將行程日數同步到航班日期',
      openSchedule: '打開行程表同小地圖',
      modalTitle: (isInbound: boolean): string =>
        isInbound ? '去程航班估算' : '回程航班估算',
      modalSub: '按距離計算嘅時間表同票價參考 — 唔洗 API key',
      nonstop: '直航',
      stops: (n: number) => `轉機 ${n} 次`,
      select: '揀呢班',
    },
    itinerary: {
      title: '彈性行程表',
      subtitle:
        '拖曳景點重新排序或者跨日調動。撳任何一張卡都可以喺小地圖度對焦。',
      addDay: '加多一日',
      addSpot: '加景點',
      removeDay: '刪除呢日',
      emptyDayBefore: '拖一個景點過嚟或者撳 ',
      emptyDayAfter: (dayLabel: string) => ` 開始規劃 ${dayLabel}。`,
      moveUp: '移上去',
      moveDown: '移落去',
      removeStop: '移除景點',
      moveToDay: '搬去其他日',
      notePlaceholder: '加備註（門票、美食貼士、集合點）...',
      addToDay: (dayLabel: string) => `加入到 ${dayLabel}`,
      quickAddShortlist: '從收藏清單快加',
      emptyShortlist:
        '你嘅收藏清單係空嘅。喺第 1 步（目的地）加景點，或者喺下面自訂活動。',
      orCustom: '或者自訂時間段',
      customTitlePlaceholder: '活動名稱（例如：拉麵街食晚餐）',
      locationPlaceholder: '地點／區域（可選）',
      notesPlaceholder: '備註（可選）',
      cancel: '取消',
      addTimeslot: '新增時間段',
    },
    minimap: {
      title: '路線小地圖',
      stopsCount: (n: number) => `地圖已標示 ${n} 個點`,
      allDays: '全部日子',
      emptyHint: '從收藏清單加景點，呢度就會顯示編號標記同路線。',
    },
    costs: {
      title: '預算開支摘要',
      subtitle: '簡易行程預算總覽（美金 USD，靜態參考摘要）。',
      estimatedTotal: '預計總開支',
      flights: '機票',
      accommodation: '住宿',
      activities: '活動門票',
      food: '餐飲美食',
      transportation: '當地交通',
    },
    print: {
      destTbd: '目的地待定',
      days: (n: number) => `${n} 日`,
      estimatedBudget: '預計預算',
      flights: '航班',
      inbound: '去程',
      outbound: '回程',
      schedule: '行程時間表',
      noActivities: '暫時未有安排活動。',
      footer: (date: string) => `由 TravelPlanner 建立 · 列印日期 ${date}`,
    },
  },
};

export type Translations = typeof translations.en;

interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  t: Translations;
  dateLocale: string;
  getCategoryLabel: (cat: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useLocalStorage<Language>('travel-planner-lang', 'en');

  const toggleLanguage = () => {
    setLanguage((prev) => (prev === 'en' ? 'yue' : 'en'));
  };

  const t = translations[language] || translations.en;
  const dateLocale = language === 'yue' ? 'zh-HK' : 'en-US';

  useEffect(() => {
    document.documentElement.lang = language === 'yue' ? 'zh-HK' : 'en';
  }, [language]);

  const getCategoryLabel = (cat: string) =>
    language === 'yue' ? categoryLabelsYue[cat] || cat : cat;

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        toggleLanguage,
        t,
        dateLocale,
        getCategoryLabel,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
};
