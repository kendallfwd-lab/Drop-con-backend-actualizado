const STORAGE_KEY = 'dropzone-christmas-theme';
const MODES = ['auto', 'on', 'off'];

export function isDecember(date = new Date()) {
  const month = new Intl.DateTimeFormat('en-US', { month: 'numeric', timeZone: 'America/Costa_Rica' }).format(date);
  return Number(month) === 12;
}

export function getChristmasPreference() {
  try {
    const mode = localStorage.getItem(STORAGE_KEY);
    return MODES.includes(mode) ? mode : 'auto';
  } catch {
    return 'auto';
  }
}

export function setChristmasPreference(mode) {
  if (!MODES.includes(mode)) throw new Error('Modo de tema inválido');
  try { localStorage.setItem(STORAGE_KEY, mode); } catch { /* sesión actual */ }
  return mode;
}

export function applyChristmasTheme(root, mode = getChristmasPreference()) {
  if (!root) return false;
  const enabled = mode === 'on' || (mode === 'auto' && isDecember());
  if (enabled) root.dataset.seasonalTheme = 'christmas';
  else delete root.dataset.seasonalTheme;
  root.dispatchEvent(new CustomEvent('seasonal-theme-change', { bubbles: true, detail: { enabled, mode } }));
  return enabled;
}

export { MODES, STORAGE_KEY };
