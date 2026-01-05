// app/api/webhooks/stripe/route.ts
import { stripe } from "@/lib/stripe/stripe";
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import Stripe from "stripe";
import { supabaseAdmin } from "@/lib/supabase/client";

// Type definitions for better type safety
interface DatabaseSubscription {
  id: string;
  user_id: string;
  stripe_subscription_id: string;
  stripe_customer_id: string;
  plan_id: string | null;
  status: string;
  current_period_start: string | null;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  canceled_at: string | null;
  amount: number;
  currency: string;
  metadata: Record<string, string | number | boolean | null>;
}

interface DatabasePlan {
  id: string;
  stripe_price_id: string;
  name: string;
  description: string | null;
  amount: number;
  currency: string;
  interval: string | null;
  role: string | null;
  features: string[];
  popular: boolean;
  active: boolean;
}

export async function POST(req: Request) {
  const body = await req.text();
  const headersList = await headers();
  const signature = headersList.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "No signature" }, { status: 400 });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        await handleCheckoutCompleted(session);
        break;
      }

      case "invoice.paid":
      case "invoice.payment_succeeded": {
        const invoice = event.data.object as Stripe.Invoice;
        await handleInvoicePaid(invoice);
        break;
      }

      case "customer.subscription.created":
      case "customer.subscription.updated": {
        const subscription = event.data.object as Stripe.Subscription;
        await handleSubscriptionUpdate(subscription);
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        await handleSubscriptionDeleted(subscription);
        break;
      }

      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice;
        await handleInvoiceFailed(invoice);
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Error processing webhook:", error);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}

async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  try {
    const userId = session.metadata?.userId;
    console.log("Check out coplete Userid", userId);
    const referralCode = session.metadata?.referralCode;
    const customerId =
      typeof session.customer === "string"
        ? session.customer
        : session.customer?.id;

    if (!userId || !customerId) {
      console.error("Missing userId or customerId in checkout session");
      return;
    }

    // Update user profile
    const { error } = await supabaseAdmin
      .from("user_profiles")
      .update({
        stripe_customer_id: customerId,
        subscription_status: "pending",
      })
      .eq("user_id", userId);

    if (error) {
      console.error("Error updating user profile after checkout:", error);
    }

    // Process referral if present
    if (referralCode) {
      await processReferralQualification(referralCode, userId, session);
    }
  } catch (error) {
    console.error("Error in handleCheckoutCompleted:", error);
  }
}

/**
 * Processes referral qualification when user completes checkout
 */
async function processReferralQualification(
  referralCode: string,
  referredUserId: string,
  session: Stripe.Checkout.Session
) {
  try {
    // Find the referral record
    const { data: referral, error: referralError } = await supabaseAdmin
      .from("referrals")
      .select("*")
      .eq("referral_code", referralCode)
      .eq("status", "pending")
      .single();

    if (referralError || !referral) {
      console.log(`Referral not found for code: ${referralCode}`);
      return;
    }

    // Get referred user's email for self-referral check
    const { data: referredUser } = await supabaseAdmin
      .from("user_profiles")
      .select("email")
      .eq("user_id", referredUserId)
      .single();

    // Get referrer's email for self-referral check
    const { data: referrerUser } = await supabaseAdmin
      .from("user_profiles")
      .select("email")
      .eq("user_id", referral.referrer_therapist_id)
      .single();

    // Check for self-referral (same user or same email)
    const isSelfReferral =
      referral.referrer_therapist_id === referredUserId ||
      (referredUser?.email &&
        referrerUser?.email &&
        referredUser.email === referrerUser.email);

    // Determine if this is a paid plan
    const subscriptionId =
      typeof session.subscription === "string"
        ? session.subscription
        : session.subscription?.id;
    let isPaidPlan = false;

    if (subscriptionId) {
      const subscription = await stripe.subscriptions.retrieve(subscriptionId);
      const price = subscription.items.data[0]?.price;
      isPaidPlan = (price?.unit_amount || 0) > 0;
    }

    // Update referral record
    const updateData = {
      referred_user_id: referredUserId,
      referred_email: referredUser?.email || null,
      stripe_session_id: session.id,
      stripe_subscription_id: subscriptionId || null,
      plan_type: isPaidPlan ? "paid" : "free",
      is_self_referral: isSelfReferral,
      qualified_at: new Date().toISOString(),
      status: isSelfReferral ? "void" : "qualified",
    };

    const { error: updateError } = await supabaseAdmin
      .from("referrals")
      .update(updateData)
      .eq("id", referral.id);

    if (updateError) {
      console.error("Error updating referral:", updateError);
    }

    console.log(
      `Referral qualified: ${referralCode}, paid: ${isPaidPlan}, self: ${isSelfReferral}`
    );
  } catch (error) {
    console.error("Error processing referral qualification:", error);
  }
}

async function handleSubscriptionUpdate(subscription: Stripe.Subscription) {
  console.log("handle Subscription ", subscription);
  try {
    const customerId =
      typeof subscription.customer === "string"
        ? subscription.customer
        : subscription.customer?.id;

    if (!customerId) {
      console.error("No customer ID found in subscription");
      return;
    }

    const priceId = subscription.items.data[0]?.price?.id;
    if (!priceId) {
      console.error("No price ID found in subscription");
      return;
    }

    const status = subscription.status;

    // Find user by customer ID
    const { data: profile, error: profileError } = await supabaseAdmin
      .from("user_profiles")
      .select("user_id")
      .eq("stripe_customer_id", customerId)
      .single();

    if (profileError || !profile) {
      console.error("User profile not found for customer:", customerId);
      return;
    }

    // Get plan details from Stripe
    const price = await stripe.prices.retrieve(priceId);
    const productId =
      typeof price.product === "string" ? price.product : price.product?.id;

    if (!productId) {
      console.error("No product ID found for price:", priceId);
      return;
    }

    const product = await stripe.products.retrieve(productId);

    // Find or create plan in database
    const { data: plan } = await supabaseAdmin
      .from("plans")
      .select<"*", DatabasePlan>("*")
      .eq("stripe_price_id", priceId)
      .maybeSingle();

    let planId = plan?.id;

    if (!planId) {
      // Parse features safely
      let features: string[] = [];
      if (product.metadata?.features) {
        try {
          features = JSON.parse(product.metadata.features);
        } catch (e) {
          console.warn("Failed to parse product features:", e);
          features = [];
        }
      }

      // Create plan if it doesn't exist
      const { data: newPlan, error: planError } = await supabaseAdmin
        .from("plans")
        .insert({
          stripe_price_id: priceId,
          name: product.name,
          description: product.description,
          amount: price.unit_amount ? Math.round(price.unit_amount / 100) : 0,
          currency: price.currency,
          interval: price.recurring?.interval || null,
          role: product.metadata?.role || null,
          features,
          popular: product.metadata?.popular === "true",
          active: product.active,
        })
        .select("id")
        .single();

      if (planError) {
        console.error("Error creating plan:", planError);
        return;
      }

      planId = newPlan?.id;
    }

    // Check if subscription exists
    const { data: existingSub } = await supabaseAdmin
      .from("subscriptions")
      .select<"*", DatabaseSubscription>("*")
      .eq("stripe_subscription_id", subscription.id)
      .maybeSingle();
    console.log("Subscription MetaData", subscription);
    console.log(
      "===============>",
      "current_period_start" in subscription &&
        subscription.current_period_start !== undefined &&
        subscription.current_period_start !== null
        ? new Date(
            (subscription.current_period_start as number) * 1000
          ).toISOString()
        : null
    );
    // Use type-safe property access with proper checking
    const subscriptionData = {
      user_id: profile.user_id,
      stripe_subscription_id: subscription.id,
      stripe_customer_id: customerId,
      plan_id: planId,
      status: status,
      current_period_start:
        "current_period_start" in subscription &&
        subscription.current_period_start !== undefined &&
        subscription.current_period_start !== null
          ? new Date(
              (subscription.current_period_start as number) * 1000
            ).toISOString()
          : null,
      current_period_end:
        "current_period_end" in subscription &&
        subscription.current_period_end !== undefined &&
        subscription.current_period_end !== null
          ? new Date(
              (subscription.current_period_end as number) * 1000
            ).toISOString()
          : null,
      cancel_at_period_end: subscription.cancel_at_period_end,
      canceled_at: subscription.canceled_at
        ? new Date(subscription.canceled_at * 1000).toISOString()
        : null,
      amount: price.unit_amount ? Math.round(price.unit_amount / 100) : 0,
      currency: price.currency,
      metadata: subscription.metadata || {},
    };
    console.log("subscriptionData !!!", subscriptionData);
    if (existingSub) {
      // Update existing subscription
      const { error: updateError } = await supabaseAdmin
        .from("subscriptions")
        .update(subscriptionData)
        .eq("id", existingSub.id);

      if (updateError) {
        console.error("Error updating subscription:", updateError);
      }
    } else {
      // Create new subscription
      console.log("hy", subscriptionData);
      const { data: newSubscription, error: insertError } = await supabaseAdmin
        .from("subscriptions")
        .insert(subscriptionData)
        .select("id")
        .single();

      if (insertError) {
        console.error("Error creating subscription:", insertError);
        return;
      }

      if (newSubscription) {
        // Update user profile with current subscription
        console.log("Hello", newSubscription);
        const { error: profileUpdateError } = await supabaseAdmin
          .from("user_profiles")
          .update({
            current_subscription_id: newSubscription.id,
            subscription_status: status,
            current_plan_type: product.metadata?.type || null,
          })
          .eq("user_id", profile.user_id);

        if (profileUpdateError) {
          console.error("Error updating user profile:", profileUpdateError);
        }
      }
    }
  } catch (error) {
    console.error("Error in handleSubscriptionUpdate:", error);
  }
}

async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  try {
    const customerId =
      typeof subscription.customer === "string"
        ? subscription.customer
        : subscription.customer?.id;

    if (!customerId) {
      console.error("No customer ID found in subscription");
      return;
    }

    const { data: profile, error: profileError } = await supabaseAdmin
      .from("user_profiles")
      .select("user_id")
      .eq("stripe_customer_id", customerId)
      .maybeSingle();

    if (profileError || !profile) {
      console.error("User profile not found for customer:", customerId);
      return;
    }

    // Update subscription status
    const { error: subError } = await supabaseAdmin
      .from("subscriptions")
      .update({
        status: "canceled",
        canceled_at: new Date().toISOString(),
      })
      .eq("stripe_subscription_id", subscription.id);

    if (subError) {
      console.error("Error updating subscription status:", subError);
    }

    // Update user profile
    const { error: profileUpdateError } = await supabaseAdmin
      .from("user_profiles")
      .update({
        subscription_status: "canceled",
        current_plan_type: null,
      })
      .eq("user_id", profile.user_id);

    if (profileUpdateError) {
      console.error("Error updating user profile:", profileUpdateError);
    }
  } catch (error) {
    console.error("Error in handleSubscriptionDeleted:", error);
  }
}

async function handleInvoicePaid(invoice: Stripe.Invoice) {
  try {
    // Get subscription ID from invoice lines
    const subscriptionId = invoice.lines?.data?.[0]?.subscription;

    const customerId =
      typeof invoice.customer === "string"
        ? invoice.customer
        : invoice.customer?.id;

    if (!subscriptionId || !customerId) {
      console.error("Missing subscription ID or customer ID in invoice");
      return;
    }

    // Convert subscriptionId to string if it's a Subscription object
    const subscriptionIdStr =
      typeof subscriptionId === "string" ? subscriptionId : subscriptionId.id;

    if (!subscriptionIdStr) {
      console.error("Could not extract subscription ID from invoice");
      return;
    }

    // 1. FIRST, TRY TO FIND THE SUBSCRIPTION IN YOUR DATABASE
    let { data: subscription } = await supabaseAdmin
      .from("subscriptions")
      .select<"*", DatabaseSubscription>("*")
      .eq("stripe_subscription_id", subscriptionIdStr)
      .maybeSingle();

    // 2. IF NOT FOUND, FETCH IT FROM STRIPE AND CREATE IT IN YOUR DB
    if (!subscription) {
      console.log(
        `Subscription ${subscriptionIdStr} not found locally. Fetching from Stripe...`
      );

      // Fetch full subscription and price details from Stripe
      const stripeSubscription = await stripe.subscriptions.retrieve(
        subscriptionIdStr,
        {
          expand: ["items.data.price.product"],
        }
      );

      const price = stripeSubscription.items.data[0]?.price;
      if (!price) {
        console.error("No price found in subscription items");
        return;
      }

      const product = price.product as Stripe.Product;

      // Find the user in your database using the Stripe customer ID
      const { data: profile, error: profileError } = await supabaseAdmin
        .from("user_profiles")
        .select("user_id")
        .eq("stripe_customer_id", customerId)
        .maybeSingle();

      if (profileError || !profile) {
        console.error(`User profile not found for customer ${customerId}`);
        return;
      }

      // Find or create the corresponding plan
      let planId: string | undefined;
      const { data: plan, error: planError } = await supabaseAdmin
        .from("plans")
        .select<"*", DatabasePlan>("*")
        .eq("stripe_price_id", price.id)
        .maybeSingle();

      if (!plan && !planError) {
        // Parse features safely
        let features: string[] = [];
        if (product.metadata?.features) {
          try {
            features = JSON.parse(product.metadata.features);
          } catch (e) {
            console.warn("Failed to parse product features:", e);
            features = [];
          }
        }

        const { data: newPlan, error: newPlanError } = await supabaseAdmin
          .from("plans")
          .insert({
            stripe_price_id: price.id,
            name: product.name,
            description: product.description,
            amount: price.unit_amount ? Math.round(price.unit_amount / 100) : 0,
            currency: price.currency,
            interval: price.recurring?.interval || null,
            role: product.metadata?.role || null,
            features,
            popular: product.metadata?.popular === "true",
            active: product.active,
          })
          .select("id")
          .single();

        if (newPlanError) {
          console.error("Error creating plan:", newPlanError);
          return;
        }
        planId = newPlan?.id;
      } else {
        planId = plan?.id;
      }

      // Type assertion to access subscription properties
      const subscriptionWithDates =
        stripeSubscription as unknown as Stripe.Subscription & {
          current_period_start?: number;
          current_period_end?: number;
          canceled_at?: number | null;
        };

      // SAFE DATE HANDLING: Check if dates exist before converting
      const currentPeriodStart = subscriptionWithDates.current_period_start
        ? new Date(
            subscriptionWithDates.current_period_start * 1000
          ).toISOString()
        : null;

      const currentPeriodEnd = subscriptionWithDates.current_period_end
        ? new Date(
            subscriptionWithDates.current_period_end * 1000
          ).toISOString()
        : null;

      const canceledAt = subscriptionWithDates.canceled_at
        ? new Date(subscriptionWithDates.canceled_at * 1000).toISOString()
        : null;

      // Create the subscription record in your database
      const subscriptionData = {
        user_id: profile.user_id,
        stripe_subscription_id: stripeSubscription.id,
        stripe_customer_id: customerId,
        plan_id: planId || null,
        status: stripeSubscription.status,
        current_period_start: currentPeriodStart,
        current_period_end: currentPeriodEnd,
        cancel_at_period_end: stripeSubscription.cancel_at_period_end,
        canceled_at: canceledAt,
        amount: price.unit_amount ? Math.round(price.unit_amount / 100) : 0,
        currency: price.currency,
        metadata: stripeSubscription.metadata || {},
      };

      const { data: newSubscription, error: insertError } = await supabaseAdmin
        .from("subscriptions")
        .insert(subscriptionData)
        .select("id, user_id")
        .single();

      if (insertError) {
        console.error("Error creating subscription:", insertError);
        return;
      }

      subscription = newSubscription as DatabaseSubscription;
      console.log(`Created subscription record for ${subscriptionIdStr}`);
    }

    if (!subscription) {
      console.error("No subscription found or created");
      return;
    }

    // 3. PROCEED TO CREATE BILLING HISTORY
    // Check if payment_intent exists on invoice
    const paymentIntentId =
      "payment_intent" in invoice && invoice.payment_intent
        ? typeof invoice.payment_intent === "string"
          ? invoice.payment_intent
          : (invoice.payment_intent as Stripe.PaymentIntent)?.id
        : null;

    const { error: billingError } = await supabaseAdmin
      .from("billing_history")
      .insert({
        user_id: subscription.user_id,
        stripe_invoice_id: invoice.id,
        stripe_payment_intent_id: paymentIntentId,
        subscription_id: subscription.id,
        amount: Math.round((invoice.amount_paid || 0) / 100),
        currency: invoice.currency,
        status: "paid",
        invoice_pdf_url: invoice.invoice_pdf || null,
        description:
          invoice.description ||
          `Invoice for subscription ${subscriptionIdStr}`,
        metadata: {
          billing_reason: invoice.billing_reason,
          hosted_invoice_url: invoice.hosted_invoice_url,
        },
      });

    if (billingError) {
      console.error("Error creating billing history:", billingError);
    }

    // Update user profile if this is a new subscription
    if (invoice.billing_reason === "subscription_create") {
      const { error: profileUpdateError } = await supabaseAdmin
        .from("user_profiles")
        .update({
          subscription_status: "active",
        })
        .eq("user_id", subscription.user_id);

      if (profileUpdateError) {
        console.error("Error updating user profile:", profileUpdateError);
      }
    }
    console.log("Invoice======>", invoice);
    // Process referral commission for the first paid invoice
    if (invoice.billing_reason === "subscription_create") {
      await processReferralCommission(invoice);
    }
  } catch (error) {
    console.error("Error in handleInvoicePaid:", error);
  }
}

async function handleInvoiceFailed(invoice: Stripe.Invoice) {
  try {
    // Get subscription ID from invoice lines
    const subscriptionId = invoice.lines?.data?.[0]?.subscription;

    if (!subscriptionId) {
      console.error("No subscription ID found in invoice");
      return;
    }

    // Convert subscriptionId to string if it's a Subscription object
    const subscriptionIdStr =
      typeof subscriptionId === "string" ? subscriptionId : subscriptionId.id;

    const { data: subscription, error: subError } = await supabaseAdmin
      .from("subscriptions")
      .select<"*", DatabaseSubscription>("*")
      .eq("stripe_subscription_id", subscriptionIdStr)
      .maybeSingle();

    if (subError || !subscription) {
      console.error("Subscription not found for failed invoice");
      return;
    }

    // Check if payment_intent exists on invoice
    const paymentIntentId =
      "payment_intent" in invoice && invoice.payment_intent
        ? typeof invoice.payment_intent === "string"
          ? invoice.payment_intent
          : (invoice.payment_intent as Stripe.PaymentIntent)?.id
        : null;

    // Create billing history record for failed payment
    const { error: billingError } = await supabaseAdmin
      .from("billing_history")
      .insert({
        user_id: subscription.user_id,
        stripe_invoice_id: invoice.id,
        stripe_payment_intent_id: paymentIntentId,
        subscription_id: subscription.id,
        amount: Math.round((invoice.amount_due || 0) / 100),
        currency: invoice.currency,
        status: "failed",
        description:
          invoice.description ||
          `Failed payment for subscription ${subscriptionIdStr}`,
        metadata: {
          billing_reason: invoice.billing_reason,
          attempt_count: invoice.attempt_count,
        },
      });

    if (billingError) {
      console.error("Error creating billing history:", billingError);
    }

    // Update subscription status
    const { error: updateError } = await supabaseAdmin
      .from("subscriptions")
      .update({
        status: "past_due",
      })
      .eq("stripe_subscription_id", subscriptionIdStr);

    if (updateError) {
      console.error("Error updating subscription status:", updateError);
    }
  } catch (error) {
    console.error("Error in handleInvoiceFailed:", error);
  }
}

async function processReferralCommission(invoice: Stripe.Invoice) {
  try {
    // Get subscription ID from invoice lines
    const subscriptionId = invoice.lines?.data?.[0]?.subscription;
    console.log("SubscriptionId", subscriptionId);
    if (!subscriptionId) {
      return;
    }

    // Convert subscriptionId to string if it's a Subscription object
    const subscriptionIdStr =
      typeof subscriptionId === "string" ? subscriptionId : subscriptionId.id;

    // Find qualified referral for this subscription
    const { data: referral, error: referralError } = await supabaseAdmin
      .from("referrals")
      .select("*")
      .eq("stripe_subscription_id", subscriptionIdStr)
      .eq("status", "qualified")
      .eq("plan_type", "paid")
      .eq("is_self_referral", false)
      .single();
    console.log("Referral Data", referral);
    if (referralError || !referral) {
      // No eligible referral found
      return;
    }
    const { data: existingCommission } = await supabaseAdmin
      .from("referral_commissions")
      .select("id")
      .eq("referral_id", referral.id)
      .single();

    if (existingCommission) {
      console.log(`Commission already exists for referral: ${referral.id}`);
      return;
    }
    // Calculate commission (15% of first month)
    const commissionRate = 0.15;
    const invoiceAmount = (invoice.amount_paid || 0) / 100; // Convert from cents
    const commissionAmount =
      Math.round(invoiceAmount * commissionRate * 100) / 100; // Round to 2 decimals

    if (commissionAmount <= 0) {
      return;
    }

    // Get payment intent ID safely with proper type checking
    let paymentIntentId: string | null = null;

    // Create a type-safe interface for the invoice with payment_intent
    interface InvoiceWithPaymentIntent extends Stripe.Invoice {
      payment_intent?: string | { id?: string };
    }

    const invoiceWithPaymentIntent = invoice as InvoiceWithPaymentIntent;

    if (invoiceWithPaymentIntent.payment_intent) {
      if (typeof invoiceWithPaymentIntent.payment_intent === "string") {
        paymentIntentId = invoiceWithPaymentIntent.payment_intent;
      } else if (invoiceWithPaymentIntent.payment_intent.id) {
        paymentIntentId = invoiceWithPaymentIntent.payment_intent.id;
      }
    }

    // Create commission record
    const { error: commissionError } = await supabaseAdmin
      .from("referral_commissions")
      .insert({
        referral_id: referral.id,
        therapist_id: referral.referrer_therapist_id,
        amount: commissionAmount,
        commission_rate: commissionRate,
        stripe_invoice_id: invoice.id,
        stripe_payment_intent_id: paymentIntentId,
        status: "paid",
        paid_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (commissionError) {
      console.error("Error creating commission:", commissionError);
      return;
    }

    // Update referral status to paid
    await supabaseAdmin
      .from("referrals")
      .update({
        status: "paid",
        paid_at: new Date().toISOString(),
        commission_amount: commissionAmount,
      })
      .eq("id", referral.id);

    console.log(
      `Commission created: $${commissionAmount} for referral ${referral.referral_code}`
    );
  } catch (error) {
    console.error("Error processing referral commission:", error);
  }
}
