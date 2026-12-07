export const THEME_STORAGE_KEY = 'dropzone-admin-theme-config';

export const THEME_TEMPLATES = [
  { id: 'original', name: 'Original', description: 'Identidad original de Drop Zone CR.', palette: { primary: '#7167ed', background: '#f7f8fb', surface: '#ffffff', accent: '#7167ed', text: '#171724' } },
  { id: 'christmas', name: 'Navidad', description: 'Rojo, blanco nieve, dorado y detalles festivos.', palette: { primary: '#c80919', background: '#faf7f7', surface: '#ffffff', accent: '#ffba35', text: '#171717' } },
  { id: 'halloween', name: 'Halloween', description: 'Naranja y violeta con contraste accesible.', palette: { primary: '#c45b12', background: '#fcf8f3', surface: '#ffffff', accent: '#6f3c91', text: '#1e1722' } },
  { id: 'new-year', name: 'Año Nuevo', description: 'Azul noche y dorado elegante.', palette: { primary: '#1e4b8f', background: '#f5f8fc', surface: '#ffffff', accent: '#c89524', text: '#172033' } },
  { id: 'valentine', name: 'San Valentín', description: 'Rosa suave y rojo cordial.', palette: { primary: '#c13d62', background: '#fff8fa', surface: '#ffffff', accent: '#e9a1b5', text: '#291820' } },
  { id: 'costa-rica', name: 'Independencia CR', description: 'Azul, blanco y rojo inspirados en Costa Rica.', palette: { primary: '#174ea6', background: '#f5f8ff', surface: '#ffffff', accent: '#c62032', text: '#172033' } },
  { id: 'black-friday', name: 'Black Friday', description: 'Negro y acentos comerciales.', palette: { primary: '#222222', background: '#f5f5f5', surface: '#ffffff', accent: '#d69a25', text: '#111111' } },
  { id: 'summer', name: 'Verano', description: 'Turquesa luminoso y ambiente tropical.', palette: { primary: '#087f8c', background: '#f2fbfb', surface: '#ffffff', accent: '#f2a23a', text: '#102629' } },
  { id: 'futuristic', name: 'Futurista', description: 'Azul eléctrico con superficies limpias.', palette: { primary: '#3157d5', background: '#f4f7ff', surface: '#ffffff', accent: '#6c8cff', text: '#151a2e' } },
];

const defaults = { templateId: 'original', reducedMotion: false, highContrast: false, decorations: true, intensity: 60 };
export function loadThemeConfig() { try { return { ...defaults, ...JSON.parse(localStorage.getItem(THEME_STORAGE_KEY) || '{}') }; } catch { return defaults; } }
export function saveThemeConfig(config) { localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(config)); applyTheme(config); }
export function applyTheme(config) {
  const root = document.querySelector('[data-admin-root]');
  if (!root) return;
  const theme = THEME_TEMPLATES.find(item => item.id === config.templateId) || THEME_TEMPLATES[0];
  root.dataset.adminTheme = theme.id;
  root.style.setProperty('--theme-primary', theme.palette.primary);
  root.style.setProperty('--theme-background', theme.palette.background);
  root.style.setProperty('--theme-surface', theme.palette.surface);
  root.style.setProperty('--theme-accent', theme.palette.accent);
  root.style.setProperty('--theme-text', theme.palette.text);
  root.classList.toggle('dz-theme-reduced-motion', Boolean(config.reducedMotion));
  root.classList.toggle('dz-theme-high-contrast', Boolean(config.highContrast));
  root.classList.toggle('dz-theme-no-decorations', !config.decorations);
}
