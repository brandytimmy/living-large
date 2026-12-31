import { fieldsFor, validate, type EnquiryKind } from "@/lib/enquiry";

const KINDS: EnquiryKind[] = ["contact", "agent", "viewing"];

export async function POST(req: Request) {
  const data = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const kind = data?.kind as EnquiryKind;
  if (!data || !KINDS.includes(kind)) return Response.json({ error: "Invalid request" }, { status: 400 });
  // Hidden field that only bots fill in.
  if (data.company) return Response.json({ status: "sent" });

  const errors = validate(kind, data);
  if (Object.keys(errors).length) return Response.json({ errors }, { status: 422 });

  const hook = process.env.ENQUIRY_WEBHOOK_URL;
  if (!hook) {
    // Never pretend a real enquiry was delivered.
    if (process.env.NODE_ENV !== "production") return Response.json({ status: "preview" });
    return Response.json({ error: "Enquiries are not configured" }, { status: 503 });
  }

  const payload: Record<string, unknown> = { kind, receivedAt: new Date().toISOString() };
  if (typeof data.property === "string") payload.property = data.property.slice(0, 200);
  for (const f of fieldsFor(kind)) payload[f] = typeof data[f] === "string" ? (data[f] as string).trim() : "";
  try {
    const res = await fetch(hook, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload), signal: AbortSignal.timeout(10000) });
    if (!res.ok) throw new Error(`Webhook replied ${res.status}`);
    return Response.json({ status: "sent" });
  } catch (err) {
    console.error("Enquiry delivery failed:", err);
    return Response.json({ error: "Delivery failed" }, { status: 502 });
  }
}
