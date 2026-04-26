// Inline-script string that runs in <head> BEFORE first paint. Reads the saved
// theme from localStorage and adds `html.light` if the user prefers light, so
// they don't see a dark flash on first load. Lives in /lib (no "use client")
// so the server-rendered RootLayout can import it without bundler complaints.

export const THEME_STORAGE_KEY = "gmh_theme";

export const themeBootScript = `(function(){try{var k='${THEME_STORAGE_KEY}';var v=localStorage.getItem(k);var sys=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';var r=(v==='light'||v==='dark')?v:(v==='system'?sys:'dark');if(r==='light'){document.documentElement.classList.add('light');}}catch(e){}})();`;
