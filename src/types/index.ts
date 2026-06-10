export interface NavMenuItem {
  id: number;
  name: string;
  link: string;
  sectionId: string;
  headerTitle: string;
}

export interface ServiceItem {
  id: number;
  img: string;
  name: string;
  description: string;
  price: string;
  aosDelay: string;
}

export interface TestimonialItem {
  id: number;
  name: string;
  text: string;
  img: string;
}

export interface FooterLinkItem {
  title: string;
  link: string;
}

export interface GalleryItem {
  id: number;
  img: string;
  alt: string;
}

export interface OpeningHour {
  day: string;
  hours: string;
}
