import { useShop } from './store';
export const light = { background: '#fcf4ef', surface: '#ffffff', inset: '#fffaf6', primary: '#2f6e6a', accent: '#a35a15', text: '#253c3a', muted: '#687774', border: '#e8d7cb', danger: '#be123c', panel: '#f8fafc', panelSurface: '#ffffff', success: '#15803d' };
export type Colors = typeof light;
export const dark: Colors = { background: '#111827', surface: '#1f2937', inset: '#17202e', primary: '#5ebfba', accent: '#ffbf8b', text: '#f3f4f6', muted: '#bac4ce', border: '#3e4855', danger: '#fda4af', panel: '#0f172a', panelSurface: '#1e293b', success: '#86efac' };
export const useColors = () => useShop(s => s.dark) ? dark : light;
export const fonts = { regular: 'ReadexPro_400Regular', medium: 'ReadexPro_500Medium', bold: 'ReadexPro_700Bold' };
