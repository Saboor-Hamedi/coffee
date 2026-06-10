import type { TestimonialItem } from "@/types";

/**
 * Testimonial entries for the Testimonials carousel. img URLs are external (picsum.photos); allow in next.config images.remotePatterns.
 */
export const testimonialData: TestimonialItem[] = [
  {
    id: 1,
    name: "Dilshad",
    text: "Best pour-over in town. Clean taste and friendly service every visit.",
    img: "https://picsum.photos/101/101",
  },
  {
    id: 2,
    name: "Sabir Ali",
    text: "I come for one cup and stay for the calm vibe and fast service.",
    img: "https://picsum.photos/102/102",
  },
  {
    id: 3,
    name: "Dipankar Kumar",
    text: "Their cappuccino is smooth, balanced, and never too sweet.",
    img: "https://picsum.photos/104/104",
  },
  {
    id: 5,
    name: "Satya Narayan",
    text: "Great coffee, quick service, and a space that helps me focus.",
    img: "https://picsum.photos/103/103",
  },
];
