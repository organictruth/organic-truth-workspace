#!/usr/bin/env node
/**
 * Live Storefront smoke check.
 *
 * Usage:
 *   EXPO_PUBLIC_SHOPIFY_STOREFRONT_TOKEN=... node scripts/smoke-live.mjs
 *
 * Reads gitignored .env when present. Never prints token values.
 */

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const API_VERSION = '2026-10';

function loadDotEnv() {
  try {
    const raw = readFileSync(resolve(process.cwd(), '.env'), 'utf8');
    for (const line of raw.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#') || !trimmed.includes('=')) {
        continue;
      }
      const index = trimmed.indexOf('=');
      const key = trimmed.slice(0, index).trim();
      const value = trimmed.slice(index + 1).trim();
      if (!(key in process.env)) {
        process.env[key] = value;
      }
    }
  } catch {
    // .env is optional
  }
}

loadDotEnv();

const domain =
  process.env.EXPO_PUBLIC_SHOPIFY_STORE_DOMAIN?.trim() || '165e83-2.myshopify.com';
const token = process.env.EXPO_PUBLIC_SHOPIFY_STOREFRONT_TOKEN?.trim() || '';

async function storefront(query, variables) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers['X-Shopify-Storefront-Access-Token'] = token;
  }

  const response = await fetch(`https://${domain}/api/${API_VERSION}/graphql.json`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ query, variables }),
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const json = await response.json();
  if (json.errors?.length) {
    throw new Error(json.errors[0].message);
  }
  return json.data;
}

async function countProducts() {
  let cursor = null;
  let total = 0;
  let available = 0;

  while (true) {
    const data = await storefront(
      `query ProductCount($cursor: String) {
        products(first: 250, after: $cursor) {
          pageInfo { hasNextPage endCursor }
          nodes { availableForSale }
        }
      }`,
      { cursor },
    );
    const connection = data.products;
    total += connection.nodes.length;
    available += connection.nodes.filter((node) => node.availableForSale).length;
    if (!connection.pageInfo.hasNextPage) {
      break;
    }
    cursor = connection.pageInfo.endCursor;
  }

  return { total, available };
}

async function main() {
  console.log(`Storefront smoke · ${domain} · API ${API_VERSION}`);
  console.log(`Token present: ${token ? 'yes' : 'no (tokenless catalog access)'}`);

  const shop = await storefront('{ shop { name } }');
  console.log(`shop.name: ${shop.shop.name}`);

  const counts = await countProducts();
  console.log(`products: ${counts.total} total, ${counts.available} available for sale`);

  const home = await storefront(`
    query Home {
      collections(first: 6) {
        nodes {
          handle
          title
          products(first: 2) { nodes { handle title } }
        }
      }
      products(first: 4, sortKey: CREATED_AT, reverse: true) {
        nodes { handle title }
      }
    }
  `);
  const nonempty = home.collections.nodes.filter(
    (collection) => collection.products.nodes.length,
  );
  console.log(
    `home collections with products: ${nonempty.map((collection) => collection.handle).join(', ')}`,
  );
  console.log(
    `home new arrivals: ${home.products.nodes.map((product) => product.handle).join(', ')}`,
  );

  const firstHandle = home.products.nodes[0]?.handle;
  if (!firstHandle) {
    throw new Error('Home query returned no products');
  }

  const product = await storefront(
    `query Product($handle: String!) {
      product(handle: $handle) {
        handle
        title
        featuredImage { url }
        variants(first: 1) { nodes { id availableForSale } }
      }
    }`,
    { handle: firstHandle },
  );
  console.log(
    `product: ${product.product.handle} · image: ${product.product.featuredImage ? 'yes' : 'missing'} · variants: ${product.product.variants.nodes.length}`,
  );

  const search = await storefront(
    `query Search($query: String!) {
      search(query: $query, first: 5, types: PRODUCT) {
        nodes { ... on Product { handle title tags } }
      }
    }`,
    { query: "soap -tag:'channel:os-only'" },
  );
  const leaked = search.search.nodes.filter((node) =>
    (node.tags ?? []).includes('channel:os-only'),
  );
  if (leaked.length) {
    throw new Error('Search returned a web-only product');
  }
  console.log(
    `search "soap": ${search.search.nodes
      .map((node) => node.handle)
      .filter(Boolean)
      .join(', ')}`,
  );

  console.log('Live Storefront smoke passed.');
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
