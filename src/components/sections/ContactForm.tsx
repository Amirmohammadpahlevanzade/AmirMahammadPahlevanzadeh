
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
  contactFormSchema,
  type ContactFormValues,
} from '@/lib/contact-schema';
import { submitContactForm } from '@/lib/contact';
import type { SiteConfig } from '@/content/site';

interface ContactFormProps {
  labels: SiteConfig['contact']['form'];
}

/**
 * Interactive Contact Form powered by React Hook Form, Zod validation,
 * and client-side / configurable endpoint submission with explicit loading, error, and success states.
 */
export function ContactForm({ labels }: ContactFormProps) {
  const [submitState, setSubmitState] = React.useState<
    'idle' | 'success' | 'error'
  >('idle');
  const [serverError, setServerError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: '',
      email: '',
      message: '',
    },
    mode: 'onBlur',
  });

  const onSubmit = async (values: ContactFormValues) => {
    setServerError(null);
    setSubmitState('idle');

    try {
      const result = await submitContactForm(values);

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
        setServerError(
          result.message ??
            'Something went wrong while sending your message. Please try again.'
        );
        setSubmitState('error');
        return;
      }

      setSubmitState('success');
      reset();
    } catch {
      setServerError(
        'A network error occurred while submitting the form. Please try again.'
      );
      setSubmitState('error');
    }
  };

  if (submitState === 'success') {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex flex-col items-start gap-4 rounded-xl border border-primary/40 bg-surface/85 p-6 backdrop-blur-xs sm:p-8"
      >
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
      className="space-y-5 rounded-xl border border-border bg-surface/80 p-6 backdrop-blur-xs sm:p-8"
    >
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
            {...register('name')}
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
            autoComplete="email"
            placeholder={labels.emailPlaceholder}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'contact-email-error' : undefined}
            disabled={isSubmitting}
            {...register('email')}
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
          {...register('message')}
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
