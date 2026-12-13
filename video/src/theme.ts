import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

// Schriften liegen lokal in public/fonts, damit das Rendern ohne Netz klappt
loadFont({family: 'Inter Tight', url: staticFile('fonts/InterTight-var.woff2'), weight: '100 900'});
loadFont({family: 'Caveat', url: staticFile('fonts/Caveat-700.woff2'), weight: '700'});
loadFont({family: 'Playfair Display', url: staticFile('fonts/PlayfairDisplay-italic-700.woff2'), weight: '700', style: 'italic'});

// CI aus der Neufassung vom 01.12.2026
export const C = {
  bg: '#0E0E11',
  gold: '#D9A84E',
  red: '#D0453A',
  white: '#F5F2EA',
  dim: 'rgba(245,242,234,0.45)',
};

export const F = {
  sans: "'Inter Tight', sans-serif",
  serif: "'Playfair Display', serif",
  // Handschrift für Randnotizen (seit Paket 28)
  hand: "'Caveat', cursive",
};

export const W = 1080;
export const H = 1920;
export const FPS = 30;

// Wort mit Zeitstempel (Sekunden), wie ElevenLabs sie liefert
export type Word = {text: string; start: number; end: number; accent?: boolean};
