import * as React from 'react';
import {
  Briefcase,
  ExternalLink,
  Github,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Radio,
  Send,
  type LucideIcon,
} from 'lucide-react';
import { SectionHeading } from '@/components/layout/SectionHeading';
import { FadeIn } from '@/components/ui/FadeIn';
import { TiltCard3D } from '@/components/ui/TiltCard3D';
import { Button } from '@/components/ui/button';
import { ContactForm } from '@/components/sections/ContactForm';
import { useLanguage } from '@/components/providers/LanguageProvider';
import { getSiteConfig } from '@/content/site';
import type { SignalActivityState } from '@/components/three/ContactSignal3D';

const LazyContactSignal3D = React.lazy(
  () => import('@/components/three/ContactSignal3D')
);

interface DirectChannel {
  key: string;
  label: string;
  href: string;
  icon: LucideIcon;
  valueText?: string;
  external?: boolean;
  tier: 'primary' | 'secondary';
}

interface DirectChannelLinkProps {
  channel: DirectChannel;
  compact?: boolean;
}

/**
 * Renders a direct contact channel button as a full-width primary row or
 * compact two-column grid tile without duplicating link styling.
 */
function DirectChannelLink({ channel, compact = false }: DirectChannelLinkProps) {
  const Icon = channel.icon;
  return (
    <Button
      asChild
      variant="secondary"
      className={
        compact
          ? 'w-full justify-between gap-2 overflow-hidden px-3 transition-transform duration-200 hover:-translate-y-0.5 hover:border-primary/40'
          : 'w-full justify-between gap-3 overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 hover:border-primary/40'
      }
    >
      <a
        href={channel.href}
        {...(channel.external
          ? {
              target: '_blank',
              rel: 'noopener noreferrer',
            }
          : {})}
      >
        <span className="inline-flex min-w-0 items-center gap-2">
          <Icon className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <span className="truncate">{channel.label}</span>
        </span>
        {!compact && channel.valueText ? (
          <span
            dir="ltr"
            className="min-w-0 truncate font-mono text-xs text-muted-foreground"
          >
            {channel.valueText}
          </span>
        ) : (
          <ExternalLink
            className="h-3.5 w-3.5 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
        )}
      </a>
    </Button>
  );
}

function buildTelegramHref(raw: string): string {
  const value = raw.trim();
  if (/^https?:\/\//i.test(value)) {
    return value;
  }
  const normalizedPhone = value.replace(/[^\d+]/g, '');
  if (normalizedPhone.startsWith('+') || /^\d+$/.test(normalizedPhone)) {
    return `https://t.me/${normalizedPhone}`;
  }
  return `https://t.me/${value.replace(/^@/, '')}`;
}

function buildWhatsAppHref(raw: string): string {
  const value = raw.trim();
  if (/^https?:\/\//i.test(value)) {
    return value;
  }
  return `https://wa.me/${value.replace(/\D/g, '')}`;
}

/**
 * Contact section pairing a NOC transmission terminal form with a reactive
 * Three.js 3D Signal Beacon, factual context card, and direct channel links.
 */
export function Contact() {
  const { language } = useLanguage();
  const siteConfig = getSiteConfig(language);
  const { contact, identity, links } = siteConfig;
  const [signalState, setSignalState] =
    React.useState<SignalActivityState>('idle');

  const emailAddress = links.email.trim();
  const phoneNumber = links.phone.trim();
  const telegramValue = links.telegram.trim();
  const whatsappValue = links.whatsapp.trim();
  const linkedinUrl = links.linkedinUrl.trim();
  const githubUrl = links.githubUrl.trim();

  const candidateChannels: (DirectChannel | null)[] = [
    emailAddress
      ? {
          key: 'email',
          label: contact.emailButtonLabel,
          href: `mailto:${emailAddress}`,
          icon: Mail,
          valueText: emailAddress,
          tier: 'primary',
        }
      : null,
    phoneNumber
      ? {
          key: 'phone',
          label: contact.phoneButtonLabel,
          href: `tel:${phoneNumber.replace(/[^\d+]/g, '')}`,
          icon: Phone,
          valueText: phoneNumber,
          tier: 'primary',
        }
      : null,
    telegramValue
      ? {
          key: 'telegram',
          label: contact.telegramButtonLabel,
          href: buildTelegramHref(telegramValue),
          icon: Send,
          external: true,
          tier: 'secondary',
        }
      : null,
    whatsappValue
      ? {
          key: 'whatsapp',
          label: contact.whatsappButtonLabel,
          href: buildWhatsAppHref(whatsappValue),
          icon: MessageCircle,
          external: true,
          tier: 'secondary',
        }
      : null,
    linkedinUrl
      ? {
          key: 'linkedin',
          label: contact.linkedInButtonLabel,
          href: linkedinUrl,
          icon: Linkedin,
          external: true,
          tier: 'secondary',
        }
      : null,
    githubUrl
      ? {
          key: 'github',
          label: contact.githubButtonLabel,
          href: githubUrl,
          icon: Github,
          external: true,
          tier: 'secondary',
        }
      : null,
  ];
  const directChannels = candidateChannels.filter(
    (channel): channel is DirectChannel => channel !== null
  );
  const primaryChannels = directChannels.filter(
    (channel) => channel.tier === 'primary'
  );
  const secondaryChannels = directChannels.filter(
    (channel) => channel.tier === 'secondary'
  );

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="py-16 sm:py-24"
    >
      <FadeIn>
        <SectionHeading
          index={contact.sectionIndex}
          label={contact.sectionLabel}
          title={contact.sectionTitle}
          description={contact.sectionDescription}
          headingId="contact-heading"
        />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-8">
          {/* Reactive 3D Signal Beacon + Direct Channels */}
          <aside className="flex flex-col gap-5 lg:col-span-5">
            <div className="glass-panel holo-border overflow-hidden rounded-2xl border border-border p-4">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span
                  dir="ltr"
                  className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-wider text-muted-foreground"
                >
                  <Radio className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  <span>SYS.BEACON // SIGNAL</span>
                </span>
                <span
                  dir="ltr"
                  className="rounded-full border border-primary/25 bg-primary-soft px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-primary"
                >
                  {signalState}
                </span>
              </div>

              <div className="relative h-[135px] w-full">
                <React.Suspense
                  fallback={
                    <div className="flex h-full w-full items-center justify-center font-mono text-xs text-muted-foreground">
                      3D // SIGNAL
                    </div>
                  }
                >
                  <LazyContactSignal3D
                    activityState={signalState}
                    ariaLabel={
                      language === 'fa'
                        ? 'نمایشگر سه‌بعدی سیگنال ارتباطی'
                        : 'Interactive 3D signal beacon'
                    }
                  />
                </React.Suspense>
              </div>
            </div>

            <TiltCard3D
              maxTiltDeg={4}
              className="glass-panel holo-border flex-1 rounded-2xl border border-border p-6"
            >
              <div className="flex h-full flex-col justify-between gap-6">
                <div className="space-y-4">
                  <h3 className="font-mono text-xs font-medium tracking-wider text-primary">
                    {identity.name}
                  </h3>

                  <dl className="divide-y divide-border/80">
                    <div className="flex items-start gap-3 py-3 first:pt-0">
                      <Briefcase
                        className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                      <div>
                        <dt className="font-mono text-xs text-muted-foreground">
                          {siteConfig.hero.currentRoleLabel}
                        </dt>
                        <dd className="mt-1 text-sm font-medium text-foreground">
                          {identity.currentRoleBadge}
                        </dd>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 py-3 last:pb-0">
                      <MapPin
                        className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                      <div>
                        <dt className="font-mono text-xs text-muted-foreground">
                          {siteConfig.hero.locationLabel}
                        </dt>
                        <dd className="mt-1 text-sm font-medium text-foreground">
                          {identity.location}
                        </dd>
                      </div>
                    </div>
                  </dl>
                </div>

                {directChannels.length > 0 ? (
                  <div className="space-y-3 border-t border-border/80 pt-5">
                    <p className="font-mono text-xs text-muted-foreground">
                      {contact.directChannelsHeading}
                    </p>
                    <div className="space-y-2">
                      {primaryChannels.length > 0 ? (
                        <div className="flex flex-col gap-2">
                          {primaryChannels.map((channel) => (
                            <DirectChannelLink
                              key={channel.key}
                              channel={channel}
                            />
                          ))}
                        </div>
                      ) : null}
                      {secondaryChannels.length > 0 ? (
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {secondaryChannels.map((channel) => (
                            <DirectChannelLink
                              key={channel.key}
                              channel={channel}
                              compact
                            />
                          ))}
                        </div>
                      ) : null}
                    </div>
                  </div>
                ) : null}
              </div>
            </TiltCard3D>
          </aside>

          {/* Primary NOC Comms Terminal Form */}
          <div className="lg:col-span-7">
            <ContactForm
              labels={contact.form}
              onActivityChange={setSignalState}
            />
          </div>
        </div>
      </FadeIn>
    </section>
  );
}
