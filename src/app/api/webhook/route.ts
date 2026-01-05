import { stripe } from "@/lib/stripe/stripe";
import { headers } from "next/headers";

export async function POST(req: Request) {
  console.log("webhook Call");
  const body = await req.text();
  const sig = (await headers()).get("stripe-signature")!;

  const event = stripe.webhooks.constructEvent(
    body,
    sig,
    process.env.STRIPE_WEBHOOK_SECRET!
  );

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    console.log("session", session);

    // save subscription in Supabase
  }

  if (event.type === "customer.subscription.updated") {
    // update status
  }

  return new Response("OK");
}
