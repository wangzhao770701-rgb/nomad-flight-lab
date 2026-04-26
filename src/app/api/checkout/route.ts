import { NextResponse } from "next/server";

type CheckoutLineItem = {
  variantId: string;
  quantity: number;
};

export async function POST(request: Request) {
  try {
    const { lineItems } = (await request.json()) as {
      lineItems?: CheckoutLineItem[];
    };

    if (!Array.isArray(lineItems) || lineItems.length === 0) {
      return NextResponse.json(
        { error: "No line items provided." },
        { status: 400 }
      );
    }

    const endpoint =
      process.env.SHOPIFY_STOREFRONT_API_URL ||
      `https://${process.env.SHOPIFY_STORE_DOMAIN}/api/2024-01/graphql.json`;
    const token = process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN;

    if (!endpoint || !token) {
      return NextResponse.json(
        { error: "Missing Shopify checkout configuration." },
        { status: 500 }
      );
    }

    const mutation = `
      mutation cartCreate($input: CartInput) {
        cartCreate(input: $input) {
          cart {
            id
            checkoutUrl
          }
          userErrors {
            field
            message
          }
        }
      }
    `;

    const lines = lineItems.map((item) => ({
      merchandiseId: item.variantId,
      quantity: item.quantity,
    }));

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Storefront-Access-Token": token,
      },
      body: JSON.stringify({
        query: mutation,
        variables: { input: { lines } },
      }),
      cache: "no-store",
    });

    const result = (await response.json()) as {
      data?: {
        cartCreate?: {
          cart?: { checkoutUrl?: string | null };
          userErrors?: { message: string }[];
        };
      };
      errors?: { message: string }[];
    };

    if (result.errors?.length) {
      const message = result.errors[0]?.message || "Unknown Shopify error.";
      return NextResponse.json({ error: message }, { status: 502 });
    }

    const userErrors = result.data?.cartCreate?.userErrors || [];
    if (userErrors.length) {
      return NextResponse.json(
        { error: userErrors[0]?.message || "Checkout validation failed." },
        { status: 400 }
      );
    }

    const checkoutUrl = result.data?.cartCreate?.cart?.checkoutUrl;
    if (!checkoutUrl) {
      return NextResponse.json(
        { error: "No checkout URL returned by Shopify." },
        { status: 502 }
      );
    }

    return NextResponse.json({ checkoutUrl });
  } catch (error) {
    console.error("[Checkout API] cartCreate failed:", error);
    return NextResponse.json(
      { error: "Failed to create checkout." },
      { status: 500 }
    );
  }
}

