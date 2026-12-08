import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTheme } from '@/components/providers/ThemeProvider';

/**
 * Accessible dark/light theme toggle backed by ThemeProvider context.
 */
export function ThemeToggle() {
  const { resolvedTheme, toggleTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      className="group h-9 w-9 rounded-lg border border-transparent hover:border-border"
    >
      {isDark ? (
        <Sun
          className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-foreground"
          aria-hidden="true"
        />
      ) : (
        <Moon
          className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-foreground"
          aria-hidden="true"
        />
      )}
    </Button>
  );
}
