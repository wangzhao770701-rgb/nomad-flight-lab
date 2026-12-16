# Nomad Flight Lab

A Next.js storefront that brings together **Shopify** and **Prismic**:

- **Shopify** is the source of truth for products, including names, descriptions, images, prices, variants, and availability.
- **Prismic** is the content management system for editorial pages and page layouts. Editors manage the homepage content in Prismic; the app renders it with Prismic slices.
- **Next.js** connects the two services and serves the storefront. Product data is queried from Shopify's Storefront GraphQL API, while page content is queried from Prismic.

## Requirements

- Node.js and npm
- A Shopify store with a Storefront API access token
- A Prismic repository configured for this project

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a `.env.local` file in the project root and configure the service credentials:

   ```env
   SHOPIFY_STORE_DOMAIN=your-store.myshopify.com
   SHOPIFY_STOREFRONT_ACCESS_TOKEN=your-storefront-access-token
   NEXT_PUBLIC_PRISMIC_ENVIRONMENT=nomad-flight-lab
   ```

   Set `NEXT_PUBLIC_PRISMIC_ENVIRONMENT` to your Prismic repository name. The project defaults to `nomad-flight-lab` when this variable is omitted.

3. Start the development server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Editing content

- **Products:** Create and maintain product information in Shopify. The storefront fetches product listings and product details from Shopify using the Storefront API.
- **Pages and editorial content:** Edit the homepage and its slices in the Prismic dashboard. Run `npm run slicemachine` to open Slice Machine when working on slice models locally.

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run slicemachine` | Start Slice Machine |

## Project structure

- `src/lib/shopify.ts` — Shopify Storefront API client and product queries
- `src/prismicio.ts` — Prismic client and preview setup
- `src/app/page.tsx` — Loads the Prismic homepage and renders its slices
- `src/slices/` — Prismic slice components
- `customtypes/` — Prismic custom type models

## Learn more

- [Next.js documentation](https://nextjs.org/docs)
- [Prismic documentation](https://prismic.io/docs)
- [Shopify Storefront API](https://shopify.dev/docs/api/storefront)
