
import * as React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { Menu, X } from 'lucide-react';
import { motion } from 'motion/react';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { cn } from '@/lib/utils';
import type { NavItem } from '@/content/site';

const DEFAULT_NAV_ITEMS: NavItem[] = [
  { id: 'about', label: 'About', href: '#about' },
  { id: 'experience', label: 'Experience', href: '#experience' },
  { id: 'skills', label: 'Skills', href: '#skills' },
  { id: 'certifications', label: 'Certifications', href: '#certifications' },
  { id: 'education', label: 'Education', href: '#education' },
  { id: 'contact', label: 'Contact', href: '#contact' },
];

interface NavbarProps {
  brandInitials?: string;
  brandAriaLabel?: string;
  navItems?: NavItem[];
  ctaLabel?: string;
  ctaHref?: string;
}

/**
 * Sticky single-row navigation bar with blur backdrop,
 * IntersectionObserver active-section highlighting, theme toggle,
 * and an accessible Radix-powered mobile drawer menu.
 */
export function Navbar({
  brandInitials = 'AP',
  brandAriaLabel = 'Amir Pahlevanzadeh — Home',
  navItems = DEFAULT_NAV_ITEMS,
  ctaLabel = 'Contact',
  ctaHref = '#contact',
}: NavbarProps) {
  const [activeSection, setActiveSection] = React.useState<string>('');
  const [isScrolled, setIsScrolled] = React.useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  // Track header elevation and active anchored section deterministically on scroll/resize
  React.useEffect(() => {
    let rafId: number | null = null;

    const updateActiveState = () => {
      rafId = null;
      const scrollY = window.scrollY;
      setIsScrolled(scrollY > 12);

      if (navItems.length === 0) {
        setActiveSection('');
        return;
      }

      // Clear active highlight while viewing the top Hero section
      const firstSection = document.getElementById(navItems[0].id);
      if (
        firstSection &&
        firstSection.getBoundingClientRect().top > window.innerHeight * 0.45
      ) {
        setActiveSection('');
        return;
      }

      // Activate the last section (Contact) once scrolled to or near the bottom of the page
      const docHeight = document.documentElement.scrollHeight;
      if (window.innerHeight + scrollY >= docHeight - 24) {
        setActiveSection(navItems[navItems.length - 1].id);
        return;
      }

      // Pick the deepest section whose top edge has crossed the upper reading threshold
      const activationLine = Math.max(120, window.innerHeight * 0.28);
      let currentId = '';

      for (const item of navItems) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= activationLine) {
          currentId = item.id;
        }
      }

      setActiveSection(currentId);
    };

    const scheduleUpdate = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateActiveState);
    };

    updateActiveState();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    window.addEventListener('hashchange', scheduleUpdate);

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      window.removeEventListener('hashchange', scheduleUpdate);
    };
  }, [navItems]);

  return (
    <header
      className={cn(
        'sticky top-0 z-40 w-full transition-colors duration-200',
        isScrolled
          ? 'border-b border-border bg-[var(--surface-glass)] backdrop-blur-md'
          : 'border-b border-transparent bg-background/70 backdrop-blur-sm'
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Monogram Brand Mark */}
        <a
          href="#top"
          aria-label={brandAriaLabel}
          onClick={() => setActiveSection('')}
          className="group inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border-strong bg-surface font-display text-sm font-semibold tracking-tight text-foreground transition-colors duration-150 hover:border-primary hover:text-primary whitespace-nowrap"
        >
          {brandInitials}
        </a>

        {/* Zone 2: Primary Desktop Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-1 lg:gap-2"
        >
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                aria-current={isActive ? 'location' : undefined}
                className={cn(
                  'relative px-3 py-2 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0',
                  isActive
                    ? 'text-primary'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="navbar-active-underline"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-x-3 bottom-0.5 h-0.5 rounded-full bg-primary"
                    aria-hidden="true"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Theme Toggle + Contact CTA (Desktop) & Mobile Drawer Trigger */}
        <div className="flex items-center gap-2 shrink-0">
          <ThemeToggle />

          <Button
            asChild
            size="sm"
            className="hidden md:inline-flex"
          >
            <a href={ctaHref}>{ctaLabel}</a>
          </Button>

          {/* Mobile Drawer Menu */}
          <DialogPrimitive.Root
            open={mobileMenuOpen}
            onOpenChange={setMobileMenuOpen}
          >
            <DialogPrimitive.Trigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="md:hidden h-10 w-10"
                aria-label="Open navigation menu"
                aria-expanded={mobileMenuOpen}
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </Button>
            </DialogPrimitive.Trigger>

            <DialogPrimitive.Portal>
              <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 md:hidden" />
              <DialogPrimitive.Content
                aria-describedby={undefined}
                className="fixed inset-y-0 right-0 z-50 flex w-full max-w-xs flex-col border-l border-border bg-surface p-6 shadow-2xl duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right md:hidden"
              >
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <DialogPrimitive.Title className="font-display text-sm font-semibold tracking-tight text-foreground">
                    Navigation
                  </DialogPrimitive.Title>
                  <DialogPrimitive.Close asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Close navigation menu"
                      className="h-9 w-9"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </DialogPrimitive.Close>
                </div>

                <nav
                  aria-label="Mobile navigation"
                  className="mt-6 flex flex-1 flex-col gap-1"
                >
                  {navItems.map((item, idx) => {
                    const isActive = activeSection === item.id;
                    return (
                      <a
                        key={item.id}
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        aria-current={isActive ? 'location' : undefined}
                        className={cn(
                          'flex items-center justify-between rounded-lg px-3 py-3 text-sm font-medium transition-colors',
                          isActive
                            ? 'bg-primary-soft text-primary'
                            : 'text-muted-foreground hover:bg-surface-elevated hover:text-foreground'
                        )}
                      >
                        <span>{item.label}</span>
                        <span className="font-mono text-xs text-muted-foreground/70 tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      </a>
                    );
                  })}
                </nav>

                <div className="border-t border-border pt-4">
                  <Button
                    asChild
                    className="w-full"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <a href={ctaHref}>{ctaLabel}</a>
                  </Button>
                </div>
              </DialogPrimitive.Content>
            </DialogPrimitive.Portal>
          </DialogPrimitive.Root>
        </div>
      </div>
    </header>
  );
}
