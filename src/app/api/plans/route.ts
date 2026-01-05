import { stripe } from "@/lib/stripe/stripe";
import { NextResponse } from "next/server";
import Stripe from "stripe";

interface Plan {
  priceId: string;
  productName: string;
  description: string | null;
  amount: number | null;
  currency: string;
  interval: Stripe.Price.Recurring.Interval | null;
  features: (string | Stripe.Product.MarketingFeature)[];
  popular: boolean;
  role: string | null;
}

export async function GET() {
  try {
    const prices = await stripe.prices.list({
      active: true,
      expand: ["data.product"],
    });

    const plans: Plan[] = prices.data.map((price) => {
      const product = price.product as Stripe.Product;
      console.log("product=====>", product);

      return {
        priceId: price.id,
        productName: product.name,
        description: product.description,
        amount: price.unit_amount,
        currency: price.currency,
        interval: price.recurring?.interval || null,
        features: (product.marketing_features || []) as Stripe.Product.MarketingFeature[],
        popular: product.metadata?.popular === "true",
        role: product.metadata?.role || null,
        active : product.active,
      };
    });

    return NextResponse.json(plans);
  } catch (error) {
    console.error("Error fetching plans:", error);
    return NextResponse.json(
      { error: "Failed to fetch plans" },
      { status: 500 }
    );
  }
}
