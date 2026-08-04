import React from 'react';

export type ThemeMode = 'system' | 'dark' | 'light';

export const TeamContext = React.createContext<{
  selectedTeam: any;
  setSelectedTeam: (team: any) => void;
  showToast: (message: string) => void;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  isDarkMode: boolean;
} | null>(null);
