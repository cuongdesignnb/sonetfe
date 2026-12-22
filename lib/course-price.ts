import { formatPrice } from "@/lib/utils";

export type PricedCourse = {
  price: string | number;
  contact_only?: boolean;
  price_range?: [number, number];
  duration_tiers?: { id: number }[];
};

export type CoursePriceDisplay =
  | { kind: "contact" }
  | { kind: "free" }
  | { kind: "price"; value: number; prefix: string };

/**
 * What to show as a course's price on cards and listings:
 * - contact-to-enrol courses never show a price ("Liên hệ"),
 * - courses sold by duration packages show the cheapest public package
 *   ("Từ 3.600.000 ₫"),
 * - otherwise the course price, or "Miễn phí" at 0.
 */
export function getCoursePriceDisplay(course: PricedCourse): CoursePriceDisplay {
  if (course.contact_only) return { kind: "contact" };

  const tiered = (course.duration_tiers?.length ?? 0) > 0 && Array.isArray(course.price_range);
  if (tiered) {
    const [min, max] = course.price_range!;
    return { kind: "price", value: Number(min), prefix: min !== max ? "Từ " : "" };
  }

  const value = Number(course.price) || 0;
  return value === 0 ? { kind: "free" } : { kind: "price", value, prefix: "" };
}

export function formatCoursePrice(course: PricedCourse, labels = { contact: "Liên hệ", free: "Miễn phí" }): string {
  const display = getCoursePriceDisplay(course);
  if (display.kind === "contact") return labels.contact;
  if (display.kind === "free") return labels.free;
  return `${display.prefix}${formatPrice(display.value)}`;
}
