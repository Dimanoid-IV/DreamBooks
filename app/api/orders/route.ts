import Stripe from "stripe";
import { getStripe, stripePrices } from "../../../lib/stripe";

type OrderPayload = {
  language: "ru" | "et";
  theme: string;
  childName: string;
  age: number;
  interests?: string;
  format: "pdf" | "print";
  customerName: string;
  email: string;
  phone?: string;
  locker?: { id: string; name: string; city: string; address: string } | null;
};

function isValid(payload: OrderPayload) {
  return payload && ["ru", "et"].includes(payload.language) && ["pdf", "print"].includes(payload.format)
    && payload.childName?.trim() && payload.customerName?.trim() && /^\S+@\S+\.\S+$/.test(payload.email ?? "")
    && Number.isInteger(payload.age) && payload.age >= 3 && payload.age <= 9
    && (payload.format === "pdf" || Boolean(payload.phone && payload.locker));
}

function clean(value: unknown, max = 450) {
  return String(value ?? "").trim().slice(0, max);
}

export async function POST(request: Request) {
  const payload = (await request.json()) as OrderPayload;
  if (!isValid(payload)) return Response.json({ error: "invalid_order" }, { status: 400 });

  const orderId = crypto.randomUUID();
  const origin = process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin;
  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [
    { price: payload.format === "pdf" ? stripePrices.pdf : stripePrices.print, quantity: 1 },
  ];
  if (payload.format === "print") lineItems.push({ price: stripePrices.shipping, quantity: 1 });

  const metadata: Record<string, string> = {
    order_id: orderId,
    format: payload.format,
    language: payload.language,
    theme: clean(payload.theme, 80),
    child_name: clean(payload.childName, 80),
    child_age: String(payload.age),
    interests: clean(payload.interests),
    customer_name: clean(payload.customerName, 120),
    phone: clean(payload.phone, 50),
    locker_id: clean(payload.locker?.id, 120),
    locker_name: clean(payload.locker?.name, 160),
    locker_address: clean(payload.locker ? `${payload.locker.address}, ${payload.locker.city}` : ""),
  };

  try {
    const stripe = getStripe();
    const params = {
      mode: "payment" as const,
      line_items: lineItems,
      customer_email: payload.email.trim().toLowerCase(),
      client_reference_id: orderId,
      metadata,
      payment_intent_data: { metadata },
      success_url: `${origin}/success?session_id={CHECKOUT_SESSION_ID}&lang=${payload.language}`,
      cancel_url: `${origin}/?checkout=cancelled#builder`,
      locale: payload.language === "et" ? "et" : "auto",
      phone_number_collection: { enabled: payload.format === "print" },
      submit_type: "pay" as const,
      integration_identifier: "dreambooks_coloring_qmavtpsz",
    } satisfies Stripe.Checkout.SessionCreateParams & { integration_identifier: string };
    const session = await stripe.checkout.sessions.create(params);
    return Response.json({ orderId, checkoutUrl: session.url, sessionId: session.id });
  } catch (error) {
    const code = error instanceof Error && error.message === "stripe_not_configured" ? 503 : 502;
    return Response.json({ error: code === 503 ? "payment_not_configured" : "checkout_failed" }, { status: code });
  }
}
