
import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  RotateCcw,
  Send,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  createContactFormSchema,
  type ContactFormValues,
} from '@/lib/contact-schema';
import { submitContactForm } from '@/lib/contact';
import type { SiteConfig } from '@/content/site';
import type { SignalActivityState } from '@/components/three/ContactSignal3D';

interface ContactFormProps {
  labels: SiteConfig['contact']['form'];
  onActivityChange?: (state: SignalActivityState) => void;
}

/**
 * Interactive Contact Form styled as a NOC Comms Terminal powered by
 * React Hook Form, Zod validation, and optional signal-beacon activity hooks.
 */
export function ContactForm({ labels, onActivityChange }: ContactFormProps) {
  const [submitState, setSubmitState] = React.useState<
    'idle' | 'success' | 'error'
  >('idle');
  const [serverError, setServerError] = React.useState<string | null>(null);

  const formSchema = React.useMemo(
    () => createContactFormSchema(labels.validation),
    [labels.validation]
  );

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      email: '',
      message: '',
    },
    mode: 'onBlur',
  });

  const typingTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (typingTimerRef.current !== null) {
        window.clearTimeout(typingTimerRef.current);
      }
    };
  }, []);

  const signalTyping = React.useCallback(() => {
    onActivityChange?.('typing');
    if (typingTimerRef.current !== null) {
      window.clearTimeout(typingTimerRef.current);
    }
    typingTimerRef.current = window.setTimeout(() => {
      onActivityChange?.('idle');
    }, 1800);
  }, [onActivityChange]);

  const onSubmit = async (values: ContactFormValues) => {
    setServerError(null);
    setSubmitState('idle');
    if (typingTimerRef.current !== null) {
      window.clearTimeout(typingTimerRef.current);
    }
    onActivityChange?.('submitting');

    try {
      const result = await submitContactForm(values, {
        validationMessages: labels.validation,
        genericError: labels.genericError,
        networkError: labels.networkError,
      });

      if (!result.ok) {
        if (result.fieldErrors) {
          for (const [field, message] of Object.entries(result.fieldErrors)) {
            if (
              (field === 'name' || field === 'email' || field === 'message') &&
              message
            ) {
              setError(field, { type: 'server', message });
            }
          }
        }
        setServerError(result.message ?? labels.genericError);
        setSubmitState('error');
        onActivityChange?.('idle');
        return;
      }

      setSubmitState('success');
      onActivityChange?.('success');
      reset();
    } catch {
      setServerError(labels.networkError);
      setSubmitState('error');
      onActivityChange?.('idle');
    }
  };

  if (submitState === 'success') {
    return (
      <div
        role="status"
        aria-live="polite"
        className="glass-panel holo-border flex flex-col items-start gap-4 rounded-2xl border border-primary/45 p-6 sm:p-8"
      >
        <div className="flex w-full items-center justify-between border-b border-border/80 pb-3 font-mono text-[11px] text-primary">
          <span dir="ltr">SYS.TRANSMIT // ACK 200</span>
          <span className="h-2 w-2 rounded-full bg-primary shadow-[0_0_8px_var(--primary)]" />
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-soft text-primary">
          <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="space-y-1.5">
          <h3 className="font-display text-lg font-semibold tracking-tight text-foreground">
            {labels.successTitle}
          </h3>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {labels.successMessage}
          </p>
        </div>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => {
            setSubmitState('idle');
            setServerError(null);
            onActivityChange?.('idle');
          }}
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{labels.resetButtonLabel}</span>
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="glass-panel holo-border space-y-5 rounded-2xl border border-border p-6 sm:p-8"
    >
      <div className="flex items-center justify-between gap-2 border-b border-border/80 pb-3.5">
        <span
          dir="ltr"
          className="font-mono text-[11px] font-medium tracking-wider text-primary"
        >
          SYS.TRANSMIT // DIRECT MESSAGE
        </span>
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-muted-foreground">
          <span
            className="h-1.5 w-1.5 rounded-full bg-primary"
            aria-hidden="true"
          />
          <span dir="ltr">{isSubmitting ? 'TX' : 'READY'}</span>
        </span>
      </div>
      {submitState === 'error' && serverError ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-foreground"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-destructive"
            aria-hidden="true"
          />
          <div>
            <p className="font-medium text-foreground">{labels.errorTitle}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {serverError}
            </p>
          </div>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="contact-name" className="font-mono text-xs">
            {labels.nameLabel}
          </Label>
          <Input
            id="contact-name"
            type="text"
            autoComplete="name"
            placeholder={labels.namePlaceholder}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'contact-name-error' : undefined}
            disabled={isSubmitting}
            onFocus={signalTyping}
            {...register('name', { onChange: signalTyping })}
          />
          {errors.name ? (
            <p
              id="contact-name-error"
              role="alert"
              className="flex items-center gap-1.5 text-xs text-destructive"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.name.message}</span>
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="contact-email" className="font-mono text-xs">
            {labels.emailLabel}
          </Label>
          <Input
            id="contact-email"
            type="email"
            dir="ltr"
            autoComplete="email"
            placeholder={labels.emailPlaceholder}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'contact-email-error' : undefined}
            disabled={isSubmitting}
            className="text-left"
            onFocus={signalTyping}
            {...register('email', { onChange: signalTyping })}
          />
          {errors.email ? (
            <p
              id="contact-email-error"
              role="alert"
              className="flex items-center gap-1.5 text-xs text-destructive"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.email.message}</span>
            </p>
          ) : null}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="contact-message" className="font-mono text-xs">
          {labels.messageLabel}
        </Label>
        <Textarea
          id="contact-message"
          rows={5}
          placeholder={labels.messagePlaceholder}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={
            errors.message ? 'contact-message-error' : undefined
          }
          disabled={isSubmitting}
          onFocus={signalTyping}
          {...register('message', { onChange: signalTyping })}
        />
        {errors.message ? (
          <p
            id="contact-message-error"
            role="alert"
            className="flex items-center gap-1.5 text-xs text-destructive"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{errors.message.message}</span>
          </p>
        ) : null}
      </div>

      <div className="pt-1">
        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting}
          className="w-full sm:w-auto"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>{labels.submittingLabel}</span>
            </>
          ) : (
            <>
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>{labels.submitLabel}</span>
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
