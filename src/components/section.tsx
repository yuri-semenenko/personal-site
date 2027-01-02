import { cn } from "@/lib/utils";
import { Reveal } from "@/components/reveal";
import type { ComponentProps, ReactNode } from "react";

type Props = ComponentProps<"section"> & {
  id: string;
  /** Extra anchor that lands at the top of this section, kept so renamed sections keep their old URLs. */
  aliasId?: string;
  /**
   * Print opt-in for a section whose first content block is taller than a page (the case lists): the block
   * may break across pages instead of moving to a page of its own, so the heading is not left alone on one.
   */
  printSplit?: boolean;
  title: string;
  eyebrow?: string;
  children?: ReactNode;
};

export function Section({ id, aliasId, printSplit, title, eyebrow, className, children, ...rest }: Props) {
  const headingId = `${id}-heading`;
  return (
    <section aria-labelledby={headingId} className={cn("px-4 py-16 sm:px-6 sm:py-20", className)} {...rest}>
      {/* Outside [data-print-section]: PrintHandler pairs that block's first two children, the heading and its content. */}
      {aliasId && <span id={aliasId} className="block scroll-mt-4" />}
      <div
        id={id}
        data-print-section
        data-print-split={printSplit ? "" : undefined}
        className="mx-auto max-w-6xl scroll-mt-4"
      >
        <Reveal className="mb-10 flex flex-col gap-2">
          {eyebrow && <p className="font-mono text-xs uppercase tracking-widest text-primary">{eyebrow}</p>}
          <h2 id={headingId} className="text-3xl tracking-tight text-foreground sm:text-4xl">
            {title}
          </h2>
        </Reveal>
        {children}
      </div>
    </section>
  );
}
