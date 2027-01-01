"use client";

import { createContext, useContext, useRef, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { useReveal } from "@/hooks/use-reveal";

// Markup is always rendered fully visible. The hidden/shown states and the
// animation live in globals.css under [data-reveal]; `useReveal` decides when
// they are applied.

type RevealProps = Omit<ComponentPropsWithoutRef<"div">, "ref"> & {
  delay?: number;
  children: ReactNode;
};

export function Reveal({ delay = 0, children, ...props }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  useReveal(ref, { delay });

  return (
    <div ref={ref} {...props}>
      {children}
    </div>
  );
}

type StaggerTag = "div" | "ul" | "ol";

type StaggeredListProps = {
  children: ReactNode;
  className?: string;
  as?: StaggerTag;
  stagger?: number;
};

const StaggerContext = createContext(0);

export function StaggeredList({ children, className, as: Tag = "div", stagger = 0.09 }: StaggeredListProps) {
  return (
    <StaggerContext.Provider value={stagger}>
      <Tag className={className}>{children}</Tag>
    </StaggerContext.Provider>
  );
}

type ItemTag = "div" | "li";

type StaggeredItemProps = {
  children: ReactNode;
  className?: string;
  as?: ItemTag;
};

export function StaggeredItem({ children, className, as: Tag = "div" }: StaggeredItemProps) {
  const ref = useRef<HTMLDivElement & HTMLLIElement>(null);
  const stagger = useContext(StaggerContext);
  useReveal(ref, { stagger });

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
