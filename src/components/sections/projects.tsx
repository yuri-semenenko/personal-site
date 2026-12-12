import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { StaggeredItem, StaggeredList } from "@/components/reveal";
import { Section } from "@/components/section";
import type { ProjectItemModel, UiModel } from "@/content/types";

type Props = {
  items: ProjectItemModel[];
  ui: UiModel;
};

export function ProjectsSection({ items, ui }: Props) {
  return (
    <Section id="projects" eyebrow={ui.sections.projects.eyebrow} title={ui.sections.projects.title}>
      <StaggeredList as="ul" className="grid gap-4">
        {items.map((item) => (
          <StaggeredItem
            as="li"
            key={`${item.title}-${item.company ?? "x"}`}
            className={cn(
              "flex flex-col gap-4 rounded-lg border bg-card p-5 transition-colors",
              item.featured ? "border-primary/30" : "border-border hover:border-primary/30",
            )}
          >
            <div>
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <h3 className="text-lg leading-tight text-foreground">{item.title}</h3>
                {item.company && <span className="font-mono text-xs text-muted-foreground">· {item.company}</span>}
              </div>
              <p className="mt-1 font-mono text-xs text-primary">{item.role}</p>
            </div>

            <p className="text-sm leading-relaxed text-muted-foreground">{item.summary}</p>

            {item.impact.length > 0 && (
              <div>
                <p className="font-mono text-xs uppercase tracking-wide text-foreground">{ui.labels.impact}</p>
                <ul className="mt-2 space-y-1">
                  {item.impact.map((line) => (
                    <li key={line} className="flex items-start gap-2 text-sm text-foreground">
                      <span aria-hidden className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-primary" />
                      {line}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {item.technologies.length > 0 && (
              <ul className="flex flex-wrap gap-1.5">
                {item.technologies.map((tech) => (
                  <li
                    key={tech}
                    className="rounded-md border border-border px-2 py-0.5 font-mono text-[0.6875rem] text-muted-foreground"
                  >
                    {tech}
                  </li>
                ))}
              </ul>
            )}

            {item.links && item.links.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {item.links.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    aria-label={link.ariaLabel}
                    target={link.external ? "_blank" : undefined}
                    rel={link.external ? "noopener noreferrer" : undefined}
                    className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 font-mono text-xs text-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {link.label}
                    <ArrowUpRight aria-hidden="true" className="h-3 w-3" />
                  </a>
                ))}
              </div>
            )}

            {item.badges && item.badges.length > 0 && (
              <ul className="mt-auto flex flex-wrap gap-1.5 border-t border-border/50 pt-3">
                {item.badges.map((badge) => (
                  <li
                    key={badge.label}
                    className="font-mono text-[0.625rem] uppercase tracking-wider text-muted-foreground"
                  >
                    {badge.label}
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
