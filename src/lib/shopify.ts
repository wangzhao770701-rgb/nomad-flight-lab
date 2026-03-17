// src/lib/shopify.ts
// 定义“产品”的结构，就像给夹克画一张规格表
export interface Product {
  id: string;
  handle: string;    // 这个是 URL 里的名字，比如 "ma1-flight-jacket"
  title: string;     // 名字
  description: string; // 描述
  images: {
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
  variables?: any;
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
      products(first: 10) {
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

  // 整理一下拿回来的货，把多余的包装（edges/node）拆掉，直接返回产品数组
  return response.data.products.edges.map((edge) => edge.node);
}
export async function getProductByHandle(handle: string): Promise<Product | null> {
  const query = `
     query getProduct($handle: String!) {
       product(handle: $handle) {
         id
         title
         description
         images(first: 5) {
           edges {
             node {
               url
               altText
             }
           }
         }
         # --- 检查你这里有没有写 variants ---
         variants(first: 10) {
           edges {
             node {
               id
               title
               availableForSale
               # 必须要取 image 字段，点击尺码才能换图
               image {
                 url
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

  const response = await shopifyFetch<{ product: Product }>({
    query,
    variables: { handle }, // 把 Prismic 传过来的 handle 传给 Shopify
  });

  return response.data.product;
}