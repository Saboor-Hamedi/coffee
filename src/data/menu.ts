import type { NavMenuItem } from "@/types";

export const navMenuItems: NavMenuItem[] = [
  {
    id: 1,
    name: "Home",
    link: "/#",
    sectionId: "",
    headerTitle: "Best Coffee For You",
  },
  {
    id: 2,
    name: "Menu",
    link: "/#services",
    sectionId: "services",
    headerTitle: "Our Menu",
  },
  {
    id: 3,
    name: "About",
    link: "/#about",
    sectionId: "about",
    headerTitle: "About Us",
  },
  {
    id: 4,
    name: "Gallery",
    link: "/#gallery",
    sectionId: "gallery",
    headerTitle: "Gallery",
  },
  {
    id: 5,
    name: "Contact",
    link: "/#contact",
    sectionId: "contact",
    headerTitle: "Contact Us",
  },
];
