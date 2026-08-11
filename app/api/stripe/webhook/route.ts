import Stripe from "stripe";
import { sendPaidOrderEmails } from "../../../../lib/order-email";
import { getStripe } from "../../../../lib/stripe";

export const runtime = "nodejs";

async function startGeneration(order: Record<string, string>, email: string) {
  const url = process.env.GENERATION_WEBHOOK_URL;
  if (!url) return { configured: false };
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...(process.env.GENERATION_WEBHOOK_TOKEN ? { authorization: `Bearer ${process.env.GENERATION_WEBHOOK_TOKEN}` } : {}),
    },
    body: JSON.stringify({ ...order, email, pages: 24, size: "20x20cm", colorCover: true }),
  });
  if (!response.ok) throw new Error(`generation_webhook_${response.status}`);
  return { configured: true };
}

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!signature || !secret) return Response.json({ error: "webhook_not_configured" }, { status: 503 });

  const stripe = getStripe();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(await request.text(), signature, secret);
  } catch {
    return Response.json({ error: "invalid_signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    if (session.payment_status === "paid" && !session.metadata?.fulfilled_at) {
      const metadata = session.metadata ?? {};
      const format = metadata.format === "print" ? "print" : "pdf";
      const email = session.customer_details?.email || session.customer_email || "";
      await Promise.all([
        sendPaidOrderEmails({
          orderId: metadata.order_id || session.client_reference_id || session.id,
          email,
          customerName: metadata.customer_name || session.customer_details?.name || "",
          format,
          childName: metadata.child_name || "",
          theme: metadata.theme || "",
          language: metadata.language || "ru",
          phone: metadata.phone || session.customer_details?.phone || undefined,
          locker: metadata.locker_name ? `${metadata.locker_name}, ${metadata.locker_address || ""}` : undefined,
        }),
        startGeneration(metadata, email),
      ]);
      await stripe.checkout.sessions.update(session.id, {
        metadata: { ...metadata, fulfilled_at: new Date().toISOString() },
      });
    }
  }

  return Response.json({ received: true });
}
