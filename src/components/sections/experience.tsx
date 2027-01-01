import { cn } from "@/lib/utils";
import { StaggeredItem, StaggeredList } from "@/components/reveal";
import { Section } from "@/components/section";
import type { ExperienceItemModel, UiModel } from "@/content/types";

type Props = {
  items: ExperienceItemModel[];
  ui: UiModel;
};

export function ExperienceSection({ items, ui }: Props) {
  return (
    <Section id="experience" eyebrow={ui.sections.experience.eyebrow} title={ui.sections.experience.title}>
      <StaggeredList as="ol" className="relative space-y-10 border-l border-border pl-8 sm:pl-10">
        {items.map((item) => (
          <StaggeredItem as="li" key={`${item.company}-${item.period.start}`} className="relative">
            <span
              aria-hidden
              className={cn(
                "absolute -left-9.5 top-2 h-3 w-3 rounded-full border-2 sm:-left-11.5",
                item.featured ? "border-primary bg-background" : "border-border bg-card",
              )}
            />
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 className="text-xl text-foreground">{item.company}</h3>
              <p className="font-mono text-xs uppercase tracking-wide text-muted-foreground">{item.period.label}</p>
            </div>
            <p className="mt-1 font-mono text-sm text-primary">{item.role}</p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.summary}</p>

            {item.technologies.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-1.5">
                {item.technologies.map((tech) => (
                  <li
                    key={tech}
                    className="rounded-md border border-border bg-card px-2 py-0.5 font-mono text-[0.6875rem] text-muted-foreground"
                  >
                    {tech}
                  </li>
                ))}
              </ul>
            )}
          </StaggeredItem>
        ))}
      </StaggeredList>
    </Section>
  );
}
