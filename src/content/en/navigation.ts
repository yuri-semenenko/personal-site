import type { NavigationModel } from "../types";
import { profile } from "./profile";

export const navigation: NavigationModel = {
  logo: "<YURI SEMENENKO />",
  items: [
    { label: "About", href: "#about", sectionId: "about" },
    { label: "Experience", href: "#experience", sectionId: "experience" },
    { label: "Engineering Cases", href: "#cases", sectionId: "cases" },
    { label: "Principles", href: "#principles", sectionId: "principles" },
    { label: "Teaching", href: "#teaching", sectionId: "teaching" },
    { label: "Contact", href: "#contact", sectionId: "contact" },
  ],
  horizontalItems: [
    { label: "About", href: "#about", sectionId: "about" },
    { label: "Experience", href: "#experience", sectionId: "experience" },
    { label: "Engineering Cases", href: "#cases", sectionId: "cases" },
    { label: "Projects", href: "#projects", sectionId: "projects" },
    { label: "Principles", href: "#principles", sectionId: "principles" },
    { label: "Teaching", href: "#teaching", sectionId: "teaching" },
    { label: "Testimonials", href: "#testimonials", sectionId: "testimonials" },
    { label: "Skills", href: "#skills", sectionId: "skills" },
    { label: "Certifications", href: "#certifications", sectionId: "certifications" },
    { label: "Education", href: "#education", sectionId: "education" },
    { label: "Contact", href: "#contact", sectionId: "contact" },
  ],
  actions: [
    {
      label: profile.cv.label,
      href: profile.cv.fileUrl,
      fileName: profile.cv.fileName,
      external: false,
      ariaLabel: profile.cv.ariaLabel,
    },
  ],
};
