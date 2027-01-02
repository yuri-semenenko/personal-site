export type Locale = "en" | "ru" | "pl" | "be";

export type Theme = "light" | "dark" | "system";

export type SocialType = "email" | "linkedin" | "github" | "telegram" | "location" | "mentoring";

export interface SeoModel {
  title: string;
  description: string;
  keywords?: string[];
  /** Topics for JSON-LD `knowsAbout`. Subjects only: no person name, no place. */
  knowsAbout: string[];
  ogImage?: string;
}

export interface LinkModel {
  label: string;
  href: string;
  external?: boolean;
  ariaLabel?: string;
}

export interface ProfileModel {
  name: string;
  headline: string;
  /** Concise role for structured data (schema.org jobTitle); not the long headline. */
  jobTitle: string;
  /** Hero location line, including the work format (for example "Kraków, Poland · Remote"). */
  location: string;
  /** One line under the role in the hero: what the person specialises in. */
  specialization: string;
  /** The single availability line in the hero. Claims only what the owner has confirmed. */
  availability: string;
  summary: string;
  highlights: string[];
  /** Data rendered inside the decorative hero code card. */
  codeCard: {
    fileName: string;
    role: string;
    also: string;
    location: string;
    focus: string[];
  };
  cv: {
    label: string;
    ariaLabel: string;
    fileUrl: string;
    fileName: string;
  };
  cta: {
    contact: string;
  };
  seo: SeoModel;
}

export interface ContactItemModel {
  type: SocialType;
  label: string;
  value: string;
  href?: string;
  visible: boolean;
  external?: boolean;
  ariaLabel: string;
}

export interface ContactsModel {
  title: string;
  description: string;
  items: ContactItemModel[];
}

export interface NavigationItemModel {
  label: string;
  href: string;
  sectionId?: string;
  external?: boolean;
}

export interface NavigationModel {
  logo: string;
  /** Primary navigation: the desktop vertical nav and the mobile menu. */
  items: NavigationItemModel[];
  /** Complete ordered list of every section, in page order. Used instead of `items` in horizontal view mode, where each section is its own panel. */
  horizontalItems?: NavigationItemModel[];
  actions: Array<LinkModel & { fileName: string }>;
}

export interface PeriodModel {
  start: string;
  label: string;
}

export interface ExperienceItemModel {
  company: string;
  role: string;
  period: PeriodModel;
  summary: string;
  technologies: string[];
  links?: LinkModel[];
  featured?: boolean;
  /** Id of the engineering case that details this role (`EngineeringCaseModel.id`). */
  caseId?: string;
}

export interface TeachingItemModel {
  organization: string;
  role: string;
  period: PeriodModel;
  summary: string;
  /** Headline stat for the section card (e.g. "500+" / "Students trained"). */
  stat?: {
    value: string;
    label: string;
  };
  courses: string[];
  responsibilities: string[];
  achievements: string[];
  technologies: string[];
  links?: LinkModel[];
}

export interface SkillItemModel {
  name: string;
  featured?: boolean;
}

export type SkillGroupEmphasis = "core" | "standard" | "muted" | "languages";

export interface SkillGroupModel {
  title: string;
  description?: string;
  emphasis?: SkillGroupEmphasis;
  collapsible?: boolean;
  items: SkillItemModel[];
}

export interface EducationItemModel {
  institution: string;
  faculty?: string;
  department?: string;
  period: PeriodModel;
  description?: string;
}

/** "Before -> after" architecture sketch. Rendered as an HTML figure (text boxes) with a decorative inline SVG arrow. */
export interface CaseDiagramModel {
  /** Accessible one-sentence summary, rendered as <figcaption>. */
  caption: string;
  before: string[];
  after: string[];
}

export interface CaseEvidenceModel {
  label: string;
  href?: string;
  external?: boolean;
  ariaLabel?: string;
}

export interface EngineeringCaseModel {
  /** Stable anchor id, `case-<slug>`. Part of the URL contract. */
  id: string;
  title: string;
  organization: string;
  periodLabel: string;
  /** One-sentence thesis of the case. */
  summary: string;
  /** Context and constraints. */
  context: string[];
  /** Options considered. */
  options: string[];
  /** Decision and trade-offs. */
  decision: string[];
  /** What changed. */
  outcome: string[];
  /** Artifacts and evidence. */
  evidence: CaseEvidenceModel[];
  diagram?: CaseDiagramModel;
}

export interface CertificationModel {
  title: string;
  issuer: string;
  issued: string;
  issuedLabel: string;
  expires?: string;
  expiresLabel?: string;
  credentialUrl?: string;
  skills?: string[];
}

export type TestimonialRelationship = "direct-manager" | "peer" | "cross-functional" | "mentee";

export interface TestimonialModel {
  quote: string;
  author: string;
  role: string;
  relationship: TestimonialRelationship;
  relationshipLabel: string;
  date: string;
  sourceUrl?: string;
}

export interface PrincipleModel {
  title: string;
  body: string;
}

export interface MentoringModel {
  title: string;
  description: string;
  platform: string;
  cta: {
    label: string;
    href: string;
    ariaLabel: string;
  };
  topics: string[];
}

export interface SectionHeadingModel {
  eyebrow: string;
  title: string;
}

/** UI chrome copy: section headings, micro-labels, and a11y strings. */
export interface UiModel {
  sections: {
    about: SectionHeadingModel;
    experience: SectionHeadingModel;
    cases: SectionHeadingModel;
    projects: SectionHeadingModel;
    principles: SectionHeadingModel;
    teaching: SectionHeadingModel;
    testimonials: SectionHeadingModel;
    skills: SectionHeadingModel;
    certifications: SectionHeadingModel;
    education: SectionHeadingModel;
    /** Contact title comes from `contacts.title`; only the eyebrow lives here. */
    contact: Pick<SectionHeadingModel, "eyebrow">;
  };
  labels: {
    highlights: string;
    principle: string;
    courses: string;
    topics: string;
    viewCredential: string;
    /** Engineering case slot headings. */
    caseContext: string;
    caseOptions: string;
    caseDecision: string;
    caseOutcome: string;
    caseEvidence: string;
    /** Diagram column headings. */
    before: string;
    after: string;
    /** Link text from an experience entry to its case. */
    readCase: string;
  };
  testimonialsNote: {
    prefix: string;
    linkLabel: string;
    suffix: string;
  };
  localeSwitcher: {
    /** aria-label for the switcher nav landmark. */
    ariaLabel: string;
    /** Short display names keyed by locale (e.g. "EN", "RU"). */
    names: Record<Locale, string>;
  };
  viewMode: {
    label: string;
    vertical: string;
    horizontal: string;
    switchToVertical: string;
    switchToHorizontal: string;
  };
  a11y: {
    primaryNav: string;
    mobileNav: string;
    openMenu: string;
    closeMenu: string;
    switchToLightTheme: string;
    switchToDarkTheme: string;
    /** Template; `{title}` is replaced with the credential title. */
    viewCredential: string;
    /** Template; `{title}` is replaced with the case title. Starts with `labels.readCase`. */
    readCase: string;
  };
}

export interface LocaleContent {
  profile: ProfileModel;
  ui: UiModel;
  contacts: ContactsModel;
  navigation: NavigationModel;
  experience: ExperienceItemModel[];
  teaching: TeachingItemModel[];
  mentoring: MentoringModel;
  skills: SkillGroupModel[];
  education: EducationItemModel[];
  /** Engineering cases tied to roles in `experience` (`ExperienceItemModel.caseId`). */
  cases: EngineeringCaseModel[];
  /** Standalone projects, written as engineering cases too. */
  projects: EngineeringCaseModel[];
  certifications: CertificationModel[];
  testimonials: TestimonialModel[];
  principles: PrincipleModel[];
}
