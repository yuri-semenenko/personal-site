import { CaseStudy } from "@/components/case-study";
import { StaggeredItem, StaggeredList } from "@/components/reveal";
import { Section } from "@/components/section";
import type { EngineeringCaseModel, UiModel } from "@/content/types";

type Props = {
  items: EngineeringCaseModel[];
  ui: UiModel;
};

export function ProjectsSection({ items, ui }: Props) {
  return (
    <Section id="projects" printSplit eyebrow={ui.sections.projects.eyebrow} title={ui.sections.projects.title}>
      <StaggeredList className="grid gap-6">
        {items.map((item) => (
          <StaggeredItem key={item.id}>
            <CaseStudy item={item} ui={ui} />
          </StaggeredItem>
        ))}
      </StaggeredList>
    </Section>
  );
}
