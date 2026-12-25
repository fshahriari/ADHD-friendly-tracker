// ── Lightweight i18n helper (fa / en) ────────────────────────────────────

export const SUPPORTED_LANGUAGES = [
  { code: 'fa', label: 'فارسی', short: 'FA', dir: 'rtl' },
  { code: 'en', label: 'English', short: 'EN', dir: 'ltr' },
];

export const TRANSLATIONS = {
  fa: {
    appName: 'ردیاب ADHD',
    appSubtitle: 'Student Tracker',
    skipToContent: 'پرش به محتوای اصلی',
    mainNav: 'منوی اصلی برنامه',
    openMenu: 'باز کردن منو',
    closeMenu: 'بستن منو',
    lightMode: 'حالت روشن',
    darkMode: 'حالت تاریک',
    switchToLight: 'تغییر به حالت روشن',
    switchToDark: 'تغییر به حالت تاریک',
    languageLabel: 'زبان برنامه',
    languageDesc: 'انتخاب زبان و جهت نمایش رابط کاربری',
    logout: 'خروج از حساب',
    settingsTitle: 'تنظیمات',
    appearanceTitle: 'ظاهر و رنگ تم',
    themeToggleLabel: 'حالت تاریک / روشن',
    themeToggleDesc: 'تغییر تم دیداری برنامه',
    loading: 'صبر کنید...',
    or: 'یا',
    close: 'بستن',
    back: 'بازگشت',

    nav: {
      dashboard: 'داشبورد',
      brainDump: 'تخلیه ذهن',
      focus: 'تمرکز',
      calendar: 'تقویم',
      settings: 'تنظیمات',
    },

    auth: {
      loginTitle: 'ورود به دستیار',
      registerTitle: 'ساخت حساب کاربری',
      loginSubtitle: 'برای دسترسی به تسک‌ها و تنظیمات وارد شوید',
      registerSubtitle: 'برای ذخیره ابری اطلاعات خود یک حساب بسازید',
      email: 'ایمیل',
      password: 'رمز عبور',
      confirmPassword: 'تکرار رمز عبور',
      loginBtn: 'ورود',
      registerBtn: 'ثبت‌نام',
      waiting: 'صبر کنید...',
      guestBtn: 'ادامه بدون حساب (ذخیره محلی)',
      guestNote: 'بدون نیاز به ثبت‌نام یا اتصال به سرور؛ همه چیز روی همین مرورگر ذخیره می‌شود.',
      guestToast: 'وارد حالت محلی شدید — اطلاعات روی دستگاه شما ذخیره می‌شود 💾',
      noAccount: 'حساب کاربری ندارید؟ ثبت‌نام کنید',
      hasAccount: 'قبلاً ثبت‌نام کرده‌اید؟ وارد شوید',
      passwordMismatch: 'رمز عبور و تکرار آن یکسان نیستند!',
      welcome: 'خوش آمدید! 🎉',
      registerSuccess: 'ثبت‌نام با موفقیت انجام شد! 🎉',
      authError: 'خطا در ارتباط با سرور. ایمیل یا رمز عبور اشتباه است.',
    },

    focus: {
      ready: 'آماده شروع',
      focusing: 'در حال تمرکز',
      paused: 'مکث شده',
      break: 'استراحت',
      doneShort: 'آفرین!',
      doneBanner: 'زمان تمرکز تمام شد! (اعلان تصویری و لرزشی)',
      sessions: 'جلسه',
      noTask: 'هیچ وظیفه‌ای برای تمرکز وجود ندارد.',
      start: 'شروع تمرکز',
      pause: 'مکث',
      resume: 'ادامه',
      stopAria: 'توقف کامل تایمر',
      markDone: 'وظیفه تمام شد!',
      nextRound: 'دور بعدی',
      takeBreak: 'استراحت ۵ دقیقه',
      endBreak: 'پایان استراحت',
      durationGroup: 'انتخاب مدت زمان تمرکز',
      durationSuffix: 'د',
      durationAria: (m) => `شروع تمرکز به مدت ${m} دقیقه`,
      tipLabel: 'نکته:',
      tipText: 'فقط روی این یک وظیفه تمرکز کن. اگر ایده‌ای آمد، سریع در تخلیه ذهن بنویس و برگرد.',
      priorityPrefix: 'اولویت',
      priorityHigh: 'بالا',
      priorityMedium: 'متوسط',
      priorityLow: 'پایین',
      announceIdle: 'تایمر آماده شروع است.',
      announceRunning: 'جلسه تمرکز شروع شد.',
      announcePaused: 'تایمر موقتاً متوقف شد.',
      announceBreak: 'زمان استراحت شروع شد.',
      announceDone: 'زمان تمرکز تمام شد! آفرین.',
      timerAria: (time) => `تایمر: ${time}`,
    },
  },

  en: {
    appName: 'ADHD Tracker',
    appSubtitle: 'Student Tracker',
    skipToContent: 'Skip to main content',
    mainNav: 'Main navigation',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    lightMode: 'Light mode',
    darkMode: 'Dark mode',
    switchToLight: 'Switch to light mode',
    switchToDark: 'Switch to dark mode',
    languageLabel: 'App language',
    languageDesc: 'Choose interface language and text direction',
    logout: 'Sign out',
    settingsTitle: 'Settings',
    appearanceTitle: 'Appearance & theme',
    themeToggleLabel: 'Dark / Light mode',
    themeToggleDesc: 'Change the visual theme',
    loading: 'Loading...',
    or: 'or',
    close: 'Close',
    back: 'Back',

    nav: {
      dashboard: 'Dashboard',
      brainDump: 'Brain Dump',
      focus: 'Focus',
      calendar: 'Calendar',
      settings: 'Settings',
    },

    auth: {
      loginTitle: 'Sign in',
      registerTitle: 'Create account',
      loginSubtitle: 'Sign in to access your tasks and settings',
      registerSubtitle: 'Create an account to sync your data in the cloud',
      email: 'Email',
      password: 'Password',
      confirmPassword: 'Confirm password',
      loginBtn: 'Sign in',
      registerBtn: 'Sign up',
      waiting: 'Please wait...',
      guestBtn: 'Continue without account (Local)',
      guestNote: 'No signup or server needed — everything is saved in this browser.',
      guestToast: 'Entered local mode — data is saved on your device 💾',
      noAccount: "Don't have an account? Sign up",
      hasAccount: 'Already have an account? Sign in',
      passwordMismatch: 'Passwords do not match!',
      welcome: 'Welcome back! 🎉',
      registerSuccess: 'Account created successfully! 🎉',
      authError: 'Could not reach server. Please check email or password.',
    },

    focus: {
      ready: 'Ready to start',
      focusing: 'Focusing',
      paused: 'Paused',
      break: 'Break',
      doneShort: 'Well done!',
      doneBanner: 'Focus session complete! (Visual & haptic alert)',
      sessions: 'sessions',
      noTask: 'No task available for focus mode.',
      start: 'Start focus',
      pause: 'Pause',
      resume: 'Resume',
      stopAria: 'Stop timer',
      markDone: 'Mark task done!',
      nextRound: 'Next round',
      takeBreak: '5 min break',
      endBreak: 'End break',
      durationGroup: 'Select focus duration',
      durationSuffix: 'm',
      durationAria: (m) => `Start ${m}-minute focus session`,
      tipLabel: 'Tip:',
      tipText: 'Focus on just this one task. If a random idea pops up, drop it in Brain Dump and return.',
      priorityPrefix: 'Priority',
      priorityHigh: 'High',
      priorityMedium: 'Medium',
      priorityLow: 'Low',
      announceIdle: 'Timer is ready to start.',
      announceRunning: 'Focus session started.',
      announcePaused: 'Timer paused.',
      announceBreak: 'Break time started.',
      announceDone: 'Focus session complete! Well done.',
      timerAria: (time) => `Timer: ${time}`,
    },
  },
};

export function getLangMeta(code) {
  return SUPPORTED_LANGUAGES.find((l) => l.code === code) || SUPPORTED_LANGUAGES[0];
}

export function getDir(code) {
  return getLangMeta(code).dir;
}

export function getDict(code) {
  return TRANSLATIONS[code] || TRANSLATIONS.fa;
}

export function applyLanguage(code) {
  const meta = getLangMeta(code);
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('lang', meta.code);
    document.documentElement.setAttribute('dir', meta.dir);
  }
}
