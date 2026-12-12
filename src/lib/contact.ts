/**
 * Who answers for the site and how to reach them. The legal pages read only
 * from here; an empty field is simply not shown.
 */
export const SITE_OWNER: { name: string; email: string; phone: string; whatsapp: string; city: string } = {
  name: "Augusto Natan Gama Noronha",
  email: "gamazxx01@gmail.com",
  /** Shown as written; the link adds Brazil's +55. */
  phone: "(93) 99233-3083",
  whatsapp: "",
  city: "",
};

/** Digits only, for a wa.me link. */
export function whatsappLink(number: string): string {
  return `https://wa.me/${number.replace(/\D/g, "")}`;
}

/** A Brazilian number as a tel: link. */
export function phoneLink(number: string): string {
  return `tel:+55${number.replace(/\D/g, "")}`;
}
