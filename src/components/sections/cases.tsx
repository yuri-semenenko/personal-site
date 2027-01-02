import { CaseStudy } from "@/components/case-study";
import { StaggeredItem, StaggeredList } from "@/components/reveal";
import { Section } from "@/components/section";
import type { EngineeringCaseModel, UiModel } from "@/content/types";

type Props = {
  items: EngineeringCaseModel[];
  ui: UiModel;
};

export function CasesSection({ items, ui }: Props) {
  return (
    // `leadership` is the id of the section this replaced; old `/#leadership` links land on the cases.
    <Section
      id="cases"
      aliasId="leadership"
      printSplit
      eyebrow={ui.sections.cases.eyebrow}
      title={ui.sections.cases.title}
    >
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
