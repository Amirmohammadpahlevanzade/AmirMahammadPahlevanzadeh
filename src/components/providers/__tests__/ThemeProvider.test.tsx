import * as React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import {
  ThemeProvider,
  useOptionalTheme,
  useTheme,
} from '@/components/providers/ThemeProvider';
import { ThemeToggle } from '@/components/layout/ThemeToggle';

function ThemeProbe() {
  const { theme } = useTheme();
  return <span data-testid="theme-value">{theme}</span>;
}

function OptionalThemeProbe() {
  const { theme, resolvedTheme } = useOptionalTheme();
  return (
    <span data-testid="optional-theme-value">
      {theme}:{resolvedTheme}
    </span>
  );
}

describe('ThemeProvider & ThemeToggle', () => {
  afterEach(() => {
    window.localStorage.clear();
    document.documentElement.classList.remove('dark');
    document.documentElement.style.colorScheme = '';
    vi.restoreAllMocks();
  });

  it('defaults to dark theme and adds .dark class when localStorage is empty', () => {
    render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>
    );

    expect(screen.getByTestId('theme-value')).toHaveTextContent('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('reads saved light theme from localStorage and omits .dark class', () => {
    window.localStorage.setItem('theme', 'light');

    render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>
    );

    expect(screen.getByTestId('theme-value')).toHaveTextContent('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('falls back to dark theme when localStorage has invalid value or throws', () => {
    window.localStorage.setItem('theme', 'system');

    const { unmount } = render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>
    );

    expect(screen.getByTestId('theme-value')).toHaveTextContent('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    unmount();

    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Storage restricted');
    });

    render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>
    );

    expect(screen.getByTestId('theme-value')).toHaveTextContent('dark');
  });

  it('ThemeToggle switches between dark and light and updates localStorage and aria-label', () => {
    render(
      <ThemeProvider>
        <ThemeToggle />
        <ThemeProbe />
      </ThemeProvider>
    );

    const toggleButton = screen.getByRole('button', {
      name: 'Switch to light theme',
    });
    fireEvent.click(toggleButton);

    expect(screen.getByTestId('theme-value')).toHaveTextContent('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(window.localStorage.getItem('theme')).toBe('light');

    const toggleBackButton = screen.getByRole('button', {
      name: 'Switch to dark theme',
    });
    fireEvent.click(toggleBackButton);

    expect(screen.getByTestId('theme-value')).toHaveTextContent('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(window.localStorage.getItem('theme')).toBe('dark');
  });

  it('persists theme once per toggle under StrictMode and ignores setItem errors', () => {
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem');

    const { unmount } = render(
      <React.StrictMode>
        <ThemeProvider>
          <ThemeToggle />
          <ThemeProbe />
        </ThemeProvider>
      </React.StrictMode>
    );

    fireEvent.click(
      screen.getByRole('button', { name: 'Switch to light theme' })
    );

    expect(setItemSpy).toHaveBeenCalledTimes(1);
    expect(setItemSpy).toHaveBeenCalledWith('theme', 'light');
    unmount();
    window.localStorage.clear();

    setItemSpy.mockImplementation(() => {
      throw new Error('Quota exceeded');
    });

    render(
      <ThemeProvider>
        <ThemeToggle />
        <ThemeProbe />
      </ThemeProvider>
    );

    fireEvent.click(
      screen.getByRole('button', { name: 'Switch to light theme' })
    );
    expect(screen.getByTestId('theme-value')).toHaveTextContent('light');
  });

  it('useOptionalTheme falls back cleanly to dark outside ThemeProvider', () => {
    render(<OptionalThemeProbe />);

    expect(screen.getByTestId('optional-theme-value')).toHaveTextContent(
      'dark:dark'
    );
  });
});
