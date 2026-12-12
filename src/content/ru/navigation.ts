import type { NavigationModel } from "../types";
import { profile } from "./profile";

export const navigation: NavigationModel = {
  logo: "<YURI SEMENENKO />",
  items: [
    { label: "Обо мне", href: "#about", sectionId: "about" },
    { label: "Опыт", href: "#experience", sectionId: "experience" },
    { label: "Лидерство", href: "#leadership", sectionId: "leadership" },
    { label: "Проекты", href: "#projects", sectionId: "projects" },
    { label: "Преподавание", href: "#teaching", sectionId: "teaching" },
    { label: "Отзывы", href: "#testimonials", sectionId: "testimonials" },
    { label: "Навыки", href: "#skills", sectionId: "skills" },
    { label: "Контакты", href: "#contact", sectionId: "contact" },
  ],
  horizontalItems: [
    { label: "Сертификаты", href: "#certifications", sectionId: "certifications" },
    { label: "Образование", href: "#education", sectionId: "education" },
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
