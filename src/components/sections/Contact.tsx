import { Briefcase, ExternalLink, Linkedin, Mail, MapPin } from 'lucide-react';
import { SectionHeading } from '@/components/layout/SectionHeading';
import { FadeIn } from '@/components/ui/FadeIn';
import { Button } from '@/components/ui/button';
import { ContactForm } from '@/components/sections/ContactForm';
import { siteConfig } from '@/content/site';

/**
 * Contact section combining the validated inquiry form with
 * factual context and conditional direct channels (LinkedIn / Email)
 * that render only when populated in /content/site.ts.
 */
export function Contact() {
  const { contact, identity, links } = siteConfig;
  const linkedinUrl = links.linkedinUrl.trim();
  const emailAddress = links.email.trim();
  const hasDirectChannels = Boolean(linkedinUrl || emailAddress);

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

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Primary Contact Form */}
          <div className="lg:col-span-7">
            <ContactForm labels={contact.form} />
          </div>

          {/* Context & Conditional Direct Channels */}
          <aside className="flex flex-col justify-between gap-6 rounded-xl border border-border bg-surface/80 p-6 backdrop-blur-xs lg:col-span-5">
            <div className="space-y-5">
              <h3 className="font-mono text-xs font-medium tracking-wider text-primary">
                {identity.name}
              </h3>

              <dl className="divide-y divide-border">
                <div className="flex items-start gap-3 py-3.5 first:pt-0">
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

                <div className="flex items-start gap-3 py-3.5 last:pb-0">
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

            {hasDirectChannels ? (
              <div className="space-y-3 border-t border-border pt-5">
                <p className="font-mono text-xs text-muted-foreground">
                  {contact.directChannelsHeading}
                </p>
                <div className="flex flex-col gap-2.5">
                  {linkedinUrl ? (
                    <Button
                      asChild
                      variant="secondary"
                      className="justify-between"
                    >
                      <a
                        href={linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <span className="inline-flex items-center gap-2">
                          <Linkedin className="h-4 w-4 text-primary" aria-hidden="true" />
                          <span>{contact.linkedInButtonLabel}</span>
                        </span>
                        <ExternalLink
                          className="h-3.5 w-3.5 text-muted-foreground"
                          aria-hidden="true"
                        />
                      </a>
                    </Button>
                  ) : null}

                  {emailAddress ? (
                    <Button
                      asChild
                      variant="secondary"
                      className="justify-between"
                    >
                      <a href={`mailto:${emailAddress}`}>
                        <span className="inline-flex items-center gap-2">
                          <Mail className="h-4 w-4 text-primary" aria-hidden="true" />
                          <span>{contact.emailButtonLabel}</span>
                        </span>
                        <span className="truncate font-mono text-xs text-muted-foreground">
                          {emailAddress}
                        </span>
                      </a>
                    </Button>
                  ) : null}
                </div>
              </div>
            ) : null}
          </aside>
        </div>
      </FadeIn>
    </section>
  );
}
