import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowUpRight, Mail, MapPin } from 'lucide-react';
import { KineticHeading } from '@/components/animations/KineticHeading';
import { PrintCvButton } from '@/components/cv/PrintCvButton';
import { HardwareModule } from '@/components/ui/hardware-module';
import { CV_DATA } from '@/data/cv';
import { getDictionary, isValidLocale, localizeHref } from '@/lib/i18n';
import { getProjects } from '@/lib/repositories';
import { buildPageMetadata } from '@/lib/seo';
import { safeExternalUrl } from '@/lib/utils';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const dict = getDictionary(locale).cv;
  return buildPageMetadata({
    locale,
    path: '/cv',
    title: dict.eyebrow,
    description: dict.subtitle,
  });
}

export default async function CvPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const dict = getDictionary(locale).cv;
  const cv = CV_DATA[locale];
  const featuredProjects = await getProjects(locale, undefined, true, 4);
  const githubUrl = safeExternalUrl(cv.github);
  const linkedinUrl = safeExternalUrl(cv.linkedin);

  return (
    <article className="mx-auto max-w-5xl px-4 pb-28 pt-28 sm:px-6 sm:pt-32 lg:px-8">
      <header className="flex flex-col gap-6 border-b border-[#f0ede6]/16 pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs tracking-[0.18em] text-[#ff4d00] uppercase">
            {dict.eyebrow}
          </p>
          <KineticHeading
            as="h1"
            className="font-display mt-3 text-3xl font-semibold tracking-[-0.03em] text-[#f0ede6] sm:text-5xl"
          >
            {dict.title}
          </KineticHeading>
          <p className="mt-2 max-w-2xl text-sm text-[#8a8984] sm:text-base">
            {dict.subtitle}
          </p>

          <div className="mt-5 flex flex-wrap gap-4 font-mono text-[11px] text-[#f0ede6]/80">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#ff4d00]" />
              <span>{cv.location}</span>
            </span>
            <a
              href={`mailto:${cv.email}`}
              className="inline-flex items-center gap-1.5 transition-colors hover:text-[#ff4d00]"
            >
              <Mail className="h-3.5 w-3.5 text-[#ff4d00]" />
              <span>{cv.email}</span>
            </a>
            {githubUrl ? (
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 transition-colors hover:text-[#ff4d00]"
              >
                <span>GitHub</span>
                <ArrowUpRight className="h-3 w-3" />
              </a>
            ) : null}
            {linkedinUrl ? (
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 transition-colors hover:text-[#ff4d00]"
              >
                <span>LinkedIn</span>
                <ArrowUpRight className="h-3 w-3" />
              </a>
            ) : null}
          </div>
        </div>

        <PrintCvButton label={dict.printButton} />
      </header>

      <section className="cv-section mt-10 space-y-3">
        <h2 className="font-mono text-xs tracking-[0.18em] text-[#ff4d00] uppercase">
          {`01 // ${dict.summaryTitle}`}
        </h2>
        <p className="max-w-3xl text-sm leading-relaxed text-[#f0ede6]/88 sm:text-base">
          {cv.summary}
        </p>
      </section>

      <section className="cv-section mt-12 space-y-5">
        <h2 className="font-mono text-xs tracking-[0.18em] text-[#ff4d00] uppercase">
          {`02 // ${dict.experienceTitle}`}
        </h2>
        <div className="divide-y divide-[#f0ede6]/12 border-y border-[#f0ede6]/12">
          {cv.experience.map((item) => (
            <div
              key={`${item.org}-${item.period}`}
              className="cv-block grid gap-4 py-6 md:grid-cols-12"
            >
              <div className="md:col-span-3">
                <p className="font-mono text-[11px] font-medium text-[#ff4d00]">
                  {item.period}
                </p>
                <p className="mt-1 font-mono text-xs text-[#8a8984]">{item.org}</p>
              </div>
              <div className="space-y-2.5 md:col-span-9">
                <h3 className="font-display text-lg font-semibold text-[#f0ede6]">
                  {item.role}
                </h3>
                <p className="text-sm leading-relaxed text-[#8a8984]">
                  {item.summary}
                </p>
                <ul className="space-y-1.5 pt-1 text-sm leading-relaxed text-[#f0ede6]/85">
                  {item.highlights.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1 w-1 shrink-0 bg-[#ff4d00]" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
                {item.tags && item.tags.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-[1px] border border-[#f0ede6]/16 bg-[#121316] px-2 py-0.5 font-mono text-[10px] tracking-[0.06em] text-[#8a8984]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="cv-section mt-12 space-y-5">
        <h2 className="font-mono text-xs tracking-[0.18em] text-[#ff4d00] uppercase">
          {`03 // ${dict.skillsTitle}`}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {cv.skills.map((group) => (
            <HardwareModule key={group.label} tone="chassis" className="cv-block p-5">
              <p className="font-mono text-[10px] tracking-[0.16em] text-[#8a8984] uppercase">
                {group.label}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {group.items.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-[1px] border border-[#f0ede6]/14 bg-[#0a0b0c] px-2 py-0.5 font-mono text-[11px] text-[#f0ede6]"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </HardwareModule>
          ))}
        </div>
      </section>

      {featuredProjects.length > 0 ? (
        <section className="cv-section mt-12 space-y-5">
          <h2 className="font-mono text-xs tracking-[0.18em] text-[#ff4d00] uppercase">
            {`04 // ${getDictionary(locale).projects.title}`}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {featuredProjects.map((project) => (
              <Link
                key={project.id}
                href={localizeHref(
                  locale,
                  `/projeler/${encodeURIComponent(project.slug)}`
                )}
                className="cv-block group block rounded-[2px] border border-[#f0ede6]/14 bg-[#121316]/75 p-4 transition-colors hover:border-[#ff4d00]"
              >
                <div className="flex items-center justify-between font-mono text-[10px] text-[#8a8984] uppercase">
                  <span>{`${project.category} / ${project.year}`}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#ff4d00]" />
                </div>
                <p className="font-display mt-2 text-base font-semibold text-[#f0ede6]">
                  {project.title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#8a8984]">
                  {project.tagline}
                </p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <section className="cv-section mt-12 space-y-5">
        <h2 className="font-mono text-xs tracking-[0.18em] text-[#ff4d00] uppercase">
          {`05 // ${dict.educationTitle}`}
        </h2>
        <div className="divide-y divide-[#f0ede6]/10 border-y border-[#f0ede6]/10">
          {cv.education.map((edu) => (
            <div key={edu.title} className="cv-block grid gap-2 py-4 sm:grid-cols-12">
              <span className="font-mono text-[11px] text-[#ff4d00] sm:col-span-3">
                {edu.period}
              </span>
              <div className="sm:col-span-9">
                <p className="font-display text-sm font-semibold text-[#f0ede6]">
                  {edu.title}
                </p>
                <p className="font-mono text-[11px] text-[#8a8984]">
                  {edu.institution}
                </p>
                <p className="mt-1 text-xs text-[#8a8984]">{edu.note}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="cv-section mt-12 space-y-5">
        <h2 className="font-mono text-xs tracking-[0.18em] text-[#ff4d00] uppercase">
          {`06 // ${dict.languagesTitle}`}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {cv.languages.map((lang) => (
            <HardwareModule key={lang.name} tone="chassis" className="cv-block p-5">
              <p className="font-display text-base font-semibold text-[#f0ede6]">
                {lang.name}
              </p>
              <p className="mt-1 font-mono text-[11px] text-[#8a8984]">
                {lang.level}
              </p>
            </HardwareModule>
          ))}
        </div>
      </section>

      <footer className="mt-12 border-t border-[#f0ede6]/10 pt-4 font-mono text-[10px] text-[#8a8984]">
        {dict.publicNote}
      </footer>
    </article>
  );
}
