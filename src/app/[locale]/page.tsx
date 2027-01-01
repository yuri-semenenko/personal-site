import { getContent } from "@/content";
import type { Locale } from "@/content/types";
import { STATUS_VARIANTS } from "@/content/statuses";
import { isExpired } from "@/lib/expiry";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { ViewModeMain, ViewModeProvider, ViewModeShell } from "@/components/view-mode";
import { Hero } from "@/components/hero";
import { AboutSection } from "@/components/sections/about";
import { ExperienceSection } from "@/components/sections/experience";
import { LeadershipSection } from "@/components/sections/leadership";
import { ProjectsSection } from "@/components/sections/projects";
import { PrinciplesSection } from "@/components/sections/principles";
import { TeachingSection } from "@/components/sections/teaching";
import { TestimonialsSection } from "@/components/sections/testimonials";
import { SkillsSection } from "@/components/sections/skills";
import { CertificationsSection } from "@/components/sections/certifications";
import { EducationSection } from "@/components/sections/education";
import { ContactSection } from "@/components/sections/contact";

type Props = {
  // Narrowed to Locale: dynamicParams=false in layout.tsx guarantees only
  // generateStaticParams values ever reach this page.
  params: Promise<{ locale: Locale }>;
};

export default async function Home({ params }: Props) {
  const { locale } = await params;
  const {
    profile,
    ui,
    navigation,
    contacts,
    experience,
    leadership,
    projects,
    principles,
    teaching,
    mentoring,
    testimonials,
    skills,
    certifications,
    education,
  } = getContent(locale);
  const emailContact = contacts.items.find((item) => item.type === "email");
  const linkedinContact = contacts.items.find((item) => item.type === "linkedin");
  const activeStatuses = profile.statuses
    .filter((s) => s.enabled)
    .map((s) => ({ key: s.key, label: ui.statusLabels[s.key], variant: STATUS_VARIANTS[s.key] }));
  // TRADEOFF(ceiling: the page is static, so an expiry only takes effect on the next build; upgrade: scheduled redeploy or ISR revalidate): expired credentials are hidden at build time.
  const activeCertifications = certifications.filter((item) => !isExpired(item.expires, new Date()));

  return (
    <ViewModeProvider>
      <ViewModeShell>
        <Header
          navigation={navigation}
          a11y={ui.a11y}
          locale={locale}
          localeSwitcher={ui.localeSwitcher}
          viewMode={ui.viewMode}
        />

        <ViewModeMain>
          <Hero profile={profile} statuses={activeStatuses} emailContact={emailContact} />
          <AboutSection profile={profile} ui={ui} />
          <ExperienceSection items={experience} ui={ui} />
          <LeadershipSection items={leadership} ui={ui} />
          <ProjectsSection items={projects} ui={ui} />
          <PrinciplesSection items={principles} ui={ui} />
          <TeachingSection items={teaching} mentoring={mentoring} ui={ui} />
          <TestimonialsSection items={testimonials} ui={ui} moreHref={linkedinContact?.href} />
          <SkillsSection groups={skills} ui={ui} />
          <CertificationsSection items={activeCertifications} ui={ui} />
          <EducationSection items={education} ui={ui} />
          <ContactSection contacts={contacts} ui={ui} />
        </ViewModeMain>

        <Footer contacts={contacts.items} logo={navigation.logo} name={profile.name} />
      </ViewModeShell>
    </ViewModeProvider>
  );
}
