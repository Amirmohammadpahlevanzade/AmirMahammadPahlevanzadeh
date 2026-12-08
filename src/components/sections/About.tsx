import { SectionHeading } from '@/components/layout/SectionHeading';
import { FadeIn } from '@/components/ui/FadeIn';
import { aboutContent } from '@/content/about';

/**
 * About section combining the bio narrative with a compact
 * "At a Glance" summary panel and focus areas derived from verified skills.
 */
export function About() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="border-b border-border py-16 sm:py-24"
    >
      <FadeIn>
        <SectionHeading
          index={aboutContent.sectionIndex}
          label={aboutContent.sectionLabel}
          title={aboutContent.sectionTitle}
          headingId="about-heading"
        />

        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Narrative Column */}
          <div className="space-y-5 lg:col-span-7">
            {aboutContent.paragraphs.map((paragraph, index) => (
              <p
                key={index}
                className="max-w-2xl text-base leading-[1.75] text-muted-foreground sm:text-[1.0625rem]"
              >
                {paragraph}
              </p>
            ))}
          </div>

          {/* At a Glance Panel */}
          <aside
            aria-label={aboutContent.atAGlanceTitle}
            className="rounded-xl border border-border bg-surface/80 p-6 backdrop-blur-xs lg:col-span-5"
          >
            <h3 className="font-mono text-xs font-medium tracking-wider text-primary">
              {aboutContent.atAGlanceTitle}
            </h3>

            <dl className="mt-5 divide-y divide-border">
              {aboutContent.atAGlance.map((item) => (
                <div key={item.label} className="py-3.5 first:pt-0 last:pb-0">
                  <dt className="font-mono text-xs text-muted-foreground">
                    {item.label}
                  </dt>
                  <dd className="mt-1 text-sm font-medium leading-snug text-foreground">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-5 border-t border-border pt-5">
              <p className="font-mono text-xs text-muted-foreground">
                {aboutContent.focusAreasLabel}
              </p>
              <ul className="mt-2.5 grid grid-cols-1 gap-x-4 gap-y-1.5 sm:grid-cols-2">
                {aboutContent.focusAreas.map((area) => (
                  <li
                    key={area}
                    className="flex items-baseline gap-2 text-sm text-foreground"
                  >
                    <span
                      className="font-mono text-xs text-primary"
                      aria-hidden="true"
                    >
                      /
                    </span>
                    <span>{area}</span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </FadeIn>
    </section>
  );
}
