import type { NavigationModel } from "../types";
import { profile } from "./profile";

export const navigation: NavigationModel = {
  logo: "<YURI SEMENENKO />",
  items: [
    { label: "About", href: "#about", sectionId: "about" },
    { label: "Experience", href: "#experience", sectionId: "experience" },
    { label: "Leadership", href: "#leadership", sectionId: "leadership" },
    { label: "Projects", href: "#projects", sectionId: "projects" },
    { label: "Teaching", href: "#teaching", sectionId: "teaching" },
    { label: "Testimonials", href: "#testimonials", sectionId: "testimonials" },
    { label: "Skills", href: "#skills", sectionId: "skills" },
    { label: "Contact", href: "#contact", sectionId: "contact" },
  ],
  horizontalItems: [
    { label: "Certifications", href: "#certifications", sectionId: "certifications" },
    { label: "Education", href: "#education", sectionId: "education" },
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
