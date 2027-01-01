import { ArrowRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { CaseDiagramModel, CaseEvidenceModel, EngineeringCaseModel, UiModel } from "@/content/types";

type Props = {
  item: EngineeringCaseModel;
  ui: UiModel;
};

const LINK_CLASS =
  "inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-sm text-foreground transition-colors hover:border-primary/40 hover:text-primary max-lg:touch-target";

function Bullets({ lines, className }: { lines: string[]; className?: string }) {
  return (
    <ul className={cn("mt-3 space-y-2", className)}>
      {lines.map((line) => (
        <li key={line} className="flex items-start gap-2 text-sm leading-relaxed">
          <span aria-hidden className="mt-2 h-1 w-1 shrink-0 rounded-full bg-primary" />
          {line}
        </li>
      ))}
    </ul>
  );
}

function Evidence({ evidence }: { evidence: CaseEvidenceModel }) {
  if (!evidence.href) {
    return (
      <span className="flex items-start gap-2 text-sm leading-relaxed text-foreground">
        <span aria-hidden className="mt-2 h-1 w-1 shrink-0 rounded-full bg-primary" />
        {evidence.label}
      </span>
    );
  }

  return (
    <a
      href={evidence.href}
      aria-label={evidence.ariaLabel}
      target={evidence.external ? "_blank" : undefined}
      rel={evidence.external ? "noopener noreferrer" : undefined}
      className={LINK_CLASS}
    >
      {evidence.label}
      {evidence.external && <ArrowUpRight aria-hidden="true" className="h-3 w-3 shrink-0" />}
    </a>
  );
}

function DiagramColumn({
  id,
  heading,
  lines,
  itemClassName,
}: {
  id: string;
  heading: string;
  lines: string[];
  itemClassName: string;
}) {
  return (
    <div>
      <p id={id} className="font-mono text-xs uppercase tracking-wide text-muted-foreground">
        {heading}
      </p>
      <ul aria-labelledby={id} className="mt-2 space-y-2">
        {lines.map((line) => (
          <li key={line} className={cn("rounded-md border bg-card px-3 py-2 text-sm leading-snug", itemClassName)}>
            {line}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Diagram({ caseId, diagram, ui }: { caseId: string; diagram: CaseDiagramModel; ui: UiModel }) {
  return (
    <figure className="mt-6 rounded-md border border-border bg-background p-4 sm:p-5">
      <div className="grid gap-4 lg:grid-cols-[1fr_auto_1fr]">
        <DiagramColumn
          id={`${caseId}-before`}
          heading={ui.labels.before}
          lines={diagram.before}
          itemClassName="border-border text-muted-foreground"
        />
        <ArrowRight aria-hidden="true" className="mx-auto h-6 w-6 rotate-90 self-center text-primary lg:rotate-0" />
        <DiagramColumn
          id={`${caseId}-after`}
          heading={ui.labels.after}
          lines={diagram.after}
          itemClassName="border-primary/40 text-foreground"
        />
      </div>
      <figcaption className="mt-4 border-t border-border pt-3 text-sm leading-relaxed text-muted-foreground">
        {diagram.caption}
      </figcaption>
    </figure>
  );
}

/** One engineering case: thesis, the optional before/after sketch, four prose slots and evidence. Empty slots are skipped. */
export function CaseStudy({ item, ui }: Props) {
  const titleId = `${item.id}-title`;
  const slots = [
    { key: "context", heading: ui.labels.caseContext, lines: item.context, emphasis: false },
    { key: "options", heading: ui.labels.caseOptions, lines: item.options, emphasis: false },
    { key: "decision", heading: ui.labels.caseDecision, lines: item.decision, emphasis: false },
    { key: "outcome", heading: ui.labels.caseOutcome, lines: item.outcome, emphasis: true },
  ].filter((slot) => slot.lines.length > 0);

  return (
    <article
      id={item.id}
      aria-labelledby={titleId}
      className="scroll-mt-4 rounded-lg border border-border bg-card p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="font-mono text-xs uppercase tracking-wide text-primary">{item.organization}</p>
        <p className="font-mono text-xs uppercase tracking-wide text-muted-foreground">{item.periodLabel}</p>
      </div>
      <h3 id={titleId} className="mt-3 text-xl leading-snug text-foreground sm:text-2xl">
        {item.title}
      </h3>
      <p className="mt-3 max-w-3xl leading-relaxed text-foreground">{item.summary}</p>

      {item.diagram && <Diagram caseId={item.id} diagram={item.diagram} ui={ui} />}

      {slots.length > 0 && (
        <div className="mt-8 grid gap-x-10 gap-y-8 lg:grid-cols-2">
          {slots.map((slot) => (
            <div key={slot.key}>
              <h4
                className={cn(
                  "font-mono text-xs uppercase tracking-wide",
                  slot.emphasis ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {slot.heading}
              </h4>
              <Bullets lines={slot.lines} className={slot.emphasis ? "text-foreground" : "text-muted-foreground"} />
            </div>
          ))}
        </div>
      )}

      {item.evidence.length > 0 && (
        <div className="mt-8 border-t border-border pt-6">
          <h4 className="font-mono text-xs uppercase tracking-wide text-muted-foreground">{ui.labels.caseEvidence}</h4>
          <ul className="mt-3 flex flex-wrap gap-2">
            {item.evidence.map((evidence) => (
              <li key={evidence.label}>
                <Evidence evidence={evidence} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  );
}
