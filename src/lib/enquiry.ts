export type EnquiryKind = "contact" | "agent" | "viewing";
export type Errors = Record<string, string | undefined>;

const FIELDS: Record<EnquiryKind, string[]> = {
  contact: ["name", "email", "phone", "interest", "message"],
  agent: ["name", "email", "phone", "message"],
  viewing: ["name", "email", "phone", "date", "time"],
};
export const fieldsFor = (kind: EnquiryKind) => FIELDS[kind];

/** Shared by the browser form and the API route. */
export function validate(kind: EnquiryKind, d: Record<string, unknown>): Errors {
  const e: Errors = {};
  const get = (k: string) => (typeof d[k] === "string" ? (d[k] as string).trim() : "");
  if (get("name").length < 2) e.name = "Enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(get("email"))) e.email = "Enter an email address like name@example.com.";
  if (get("phone") && get("phone").replace(/\D/g, "").length < 7) e.phone = "Enter a full phone number, or leave this empty.";
  if (kind === "contact" && !get("interest")) e.interest = "Choose what you are interested in.";
  if (kind !== "viewing" && get("message").length < 5) e.message = "Write a short message.";
  if (kind === "viewing") {
    const day = get("date");
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) e.date = "Choose a date.";
    else if (day < today) e.date = "Choose a date from today onwards.";
  }
  for (const k of FIELDS[kind]) if (get(k).length > 3000) e[k] = "This is too long.";
  return e;
}
