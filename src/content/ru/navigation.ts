import type { NavigationModel } from "../types";
import { profile } from "./profile";

export const navigation: NavigationModel = {
  logo: "<YURI SEMENENKO />",
  items: [
    { label: "Обо мне", href: "#about", sectionId: "about" },
    { label: "Опыт", href: "#experience", sectionId: "experience" },
    { label: "Инженерные кейсы", href: "#cases", sectionId: "cases" },
    { label: "Принципы", href: "#principles", sectionId: "principles" },
    { label: "Преподавание", href: "#teaching", sectionId: "teaching" },
    { label: "Контакты", href: "#contact", sectionId: "contact" },
  ],
  horizontalItems: [
    { label: "Обо мне", href: "#about", sectionId: "about" },
    { label: "Опыт", href: "#experience", sectionId: "experience" },
    { label: "Инженерные кейсы", href: "#cases", sectionId: "cases" },
    { label: "Проекты", href: "#projects", sectionId: "projects" },
    { label: "Принципы", href: "#principles", sectionId: "principles" },
    { label: "Преподавание", href: "#teaching", sectionId: "teaching" },
    { label: "Отзывы", href: "#testimonials", sectionId: "testimonials" },
    { label: "Навыки", href: "#skills", sectionId: "skills" },
    { label: "Сертификаты", href: "#certifications", sectionId: "certifications" },
    { label: "Образование", href: "#education", sectionId: "education" },
    { label: "Контакты", href: "#contact", sectionId: "contact" },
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
