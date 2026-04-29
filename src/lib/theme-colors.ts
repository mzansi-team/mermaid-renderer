export type ThemeMode = 'light' | 'dark';

export interface ThemeColors {
	bg: string;
	fg: string;
}

export const THEME_COLORS: Record<ThemeMode, ThemeColors> = {
	light: { bg: '#ffffff', fg: '#09090b' },
	dark: { bg: '#0a0a0a', fg: '#fafafa' }
};

export function themeColorsFor(mode: ThemeMode | undefined): ThemeColors {
	return mode === 'dark' ? THEME_COLORS.dark : THEME_COLORS.light;
}
