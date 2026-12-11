import { Languages } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/components/providers/LanguageProvider';

/**
 * Compact bilingual language switcher (EN <-> فارسی) backed by LanguageProvider.
 */
export function LanguageToggle() {
  const { language, toggleLanguage } = useLanguage();
  const isPersian = language === 'fa';

  const ariaLabel = isPersian
    ? 'تغییر زبان به انگلیسی'
    : 'Switch language to Persian';

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={toggleLanguage}
      aria-label={ariaLabel}
      title={ariaLabel}
      className="group h-9 gap-1.5 rounded-lg border border-transparent px-2.5 text-xs font-medium text-muted-foreground hover:border-border hover:text-foreground"
    >
      <Languages
        className="h-3.5 w-3.5 text-muted-foreground transition-colors group-hover:text-primary"
        aria-hidden="true"
      />
      <span className={isPersian ? 'font-mono text-[11px]' : 'text-xs'}>
        {isPersian ? 'EN' : 'فارسی'}
      </span>
    </Button>
  );
}
