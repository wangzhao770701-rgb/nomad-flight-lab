// src/lib/shopify.ts
// 定义“产品”的结构，就像给夹克画一张规格表
export interface Product {
  id: string;
  handle: string;    // 这个是 URL 里的名字，比如 "ma1-flight-jacket"
  title: string;     // 名字
  description: string; // 描述
  /** Shopify `descriptionHtml` when queried; used for tactical detail panel. */
  descriptionHtml?: string | null;
  images: {
    nodes: { node: { url: string; altText?: string | undefined; }; }[];
    edges: {
      node: {
        url: string;     // 图片地址
        altText: string; // 图片描述
      };
    }[];
  };
  priceRange: {
    minVariantPrice: {
      amount: string;       // 价格数字
      currencyCode: string; // 币种，比如 CNY 或 USD
    };
  };
  variants: {
    edges: {
      node: {
        id: string;
        title: string;
        availableForSale: boolean;
        image?: {
          url: string;
          altText?: string | null;
        };
        price: {
          amount: string;
          currencyCode: string;
        };
      };
    }[];
  };
}
const domain = process.env.SHOPIFY_STORE_DOMAIN;
const accessToken = process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN;

// 这是一个通用的 Shopify Fetch 工具
export async function shopifyFetch<T>({
  query,
  variables
}: {
  query: string;
  variables?: Record<string, unknown>;
}): Promise<{ data: T } | never> {
  
  const endpoint = `https://${domain}/api/2024-01/graphql.json`;

  try {
    const result = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Storefront-Access-Token': accessToken!,
      },
      body: JSON.stringify({ query, variables }),
      // Next.js 15 的缓存设置：默认一小时更新一次数据
      next: { revalidate: 3600 } 
    });

    const body = await result.json();

    if (body.errors) {
      throw new Error(body.errors[0].message);
    }

    return {
      data: body.data
    };
  } catch (e) {
    console.error('Shopify Fetch Error:', e);
    throw new Error('Failed to fetch data from Shopify');
  }
}
//这里会返回一个Promise，resolve时会返回一个Product数组
export async function getProducts(): Promise<Product[]> {
  // 这就是 GraphQL 查询语句，语法很像 JSON，但它是用来“要货”的
  const query = `
    query getProducts {
      products(first: 24) {
        edges {
          node {
            id
            handle
            title
            description
            images(first: 1) {
              edges {
                node {
                  url
                  altText
                }
              }
            }
            priceRange {
              minVariantPrice {
                amount
                currencyCode
              }
            }
          }
        }
      }
    }
  `;

  // 派司机去拿货
  const response = await shopifyFetch<{
    products: { edges: { node: Product }[] };
  }>({ query });

  // 重点：在这里做个兜底，防止有的产品数据不全导致整页白屏
  return response.data.products.edges.map((edge) => {
    const node = edge.node;
    // 如果没有价格，给它一个默认值，防止前端挂掉
    if (!node.priceRange) {
      node.priceRange = {
        minVariantPrice: { amount: "0.0", currencyCode: "USD" }
      };
    }
    return node;
  });
}
export async function getProductByHandle(handle: string): Promise<Product | null> {
  const query = `
     query getProduct($handle: String!) {
       product(handle: $handle) {
         id
         handle
         title
         description
         descriptionHtml # 新增：获取带 HTML 的描述
         images(first: 10) { # 建议多拿几张，详情页轮播用
           edges {
             node {
               url
               altText
             }
           }
         }
         variants(first: 15) {
           edges {
             node {
               id
               title
               availableForSale
               image { # 确保这个 image 能取到
                 url
                 altText
               }
               price {
                 amount
                 currencyCode
               }
             }
           }
         }
       }
     }
   `;

  // 注意：这里 variables 里的 handle 也要传给 shopifyFetch
  const response = await shopifyFetch<{ product: Product }>({
    query,
    variables: { handle }, 
  });

  return response.data.product;
}
