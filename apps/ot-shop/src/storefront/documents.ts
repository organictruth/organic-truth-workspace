export const PRODUCT_CARD_FRAGMENT = /* GraphQL */ `
  fragment ProductCard on Product {
    id
    handle
    title
    tags
    availableForSale
    featuredImage {
      url
      altText
    }
    priceRange {
      minVariantPrice {
        amount
        currencyCode
      }
    }
    compareAtPriceRange {
      minVariantPrice {
        amount
        currencyCode
      }
    }
  }
`;

export const FILTER_FRAGMENT = /* GraphQL */ `
  fragment CatalogFilter on Filter {
    id
    label
    type
    values {
      id
      label
      count
      input
    }
  }
`;

export const SHOP_HOME_QUERY = /* GraphQL */ `
  ${PRODUCT_CARD_FRAGMENT}
  query ShopHome(
    $collectionCount: Int!
    $productCount: Int!
    $railCount: Int!
    $productQuery: String!
  ) {
    collections(first: $collectionCount) {
      nodes {
        id
        handle
        title
        image {
          url
          altText
        }
        products(first: $railCount) {
          nodes {
            ...ProductCard
          }
        }
      }
    }
    products(
      first: $productCount
      sortKey: CREATED_AT
      reverse: true
      query: $productQuery
    ) {
      nodes {
        ...ProductCard
      }
    }
  }
`;

export const COLLECTION_QUERY = /* GraphQL */ `
  ${PRODUCT_CARD_FRAGMENT}
  ${FILTER_FRAGMENT}
  query CollectionByHandle(
    $handle: String!
    $productCount: Int!
    $after: String
    $sortKey: ProductCollectionSortKeys
    $reverse: Boolean
    $filters: [ProductFilter!]
  ) {
    collection(handle: $handle) {
      id
      handle
      title
      description
      image {
        url
        altText
      }
      products(
        first: $productCount
        after: $after
        sortKey: $sortKey
        reverse: $reverse
        filters: $filters
      ) {
        filters {
          ...CatalogFilter
        }
        pageInfo {
          hasNextPage
          endCursor
        }
        nodes {
          ...ProductCard
        }
      }
    }
  }
`;

export const PRODUCT_QUERY = /* GraphQL */ `
  query ProductByHandle($handle: String!) {
    product(handle: $handle) {
      id
      handle
      title
      description
      descriptionHtml
      availableForSale
      tags
      featuredImage {
        url
        altText
      }
      images(first: 12) {
        nodes {
          url
          altText
        }
      }
      priceRange {
        minVariantPrice {
          amount
          currencyCode
        }
      }
      compareAtPriceRange {
        minVariantPrice {
          amount
          currencyCode
        }
      }
      options {
        name
        values
      }
      variants(first: 100) {
        nodes {
          id
          title
          availableForSale
          barcode
          sku
          quantityRule {
            minimum
            maximum
            increment
          }
          selectedOptions {
            name
            value
          }
          price {
            amount
            currencyCode
          }
          compareAtPrice {
            amount
            currencyCode
          }
          image {
            url
            altText
          }
        }
      }
    }
  }
`;

export const PRODUCT_RECOMMENDATIONS_QUERY = /* GraphQL */ `
  ${PRODUCT_CARD_FRAGMENT}
  query ProductRecommendations($productId: ID!) {
    productRecommendations(productId: $productId) {
      ...ProductCard
    }
  }
`;

export const SEARCH_QUERY = /* GraphQL */ `
  ${PRODUCT_CARD_FRAGMENT}
  ${FILTER_FRAGMENT}
  query SearchProducts(
    $query: String!
    $count: Int!
    $after: String
    $sortKey: SearchSortKeys
    $reverse: Boolean
    $productFilters: [ProductFilter!]
  ) {
    search(
      query: $query
      first: $count
      after: $after
      types: PRODUCT
      sortKey: $sortKey
      reverse: $reverse
      productFilters: $productFilters
    ) {
      productFilters {
        ...CatalogFilter
      }
      pageInfo {
        hasNextPage
        endCursor
      }
      nodes {
        ... on Product {
          ...ProductCard
        }
      }
    }
  }
`;

export const PREDICTIVE_SEARCH_QUERY = /* GraphQL */ `
  ${PRODUCT_CARD_FRAGMENT}
  query PredictiveSearch($query: String!, $limit: Int!) {
    predictiveSearch(query: $query, types: [PRODUCT, QUERY], limit: $limit) {
      queries {
        text
      }
      products {
        ...ProductCard
      }
    }
  }
`;

export const BARCODE_LOOKUP_QUERY = /* GraphQL */ `
  query BarcodeLookup($query: String!) {
    products(first: 20, query: $query) {
      nodes {
        id
        handle
        title
        tags
        variants(first: 100) {
          nodes {
            id
            barcode
            sku
          }
        }
      }
    }
  }
`;

export const REMOTE_CONFIG_METAOBJECT_QUERY = /* GraphQL */ `
  query AppRemoteConfig($handle: MetaobjectHandleInput!) {
    metaobject(handle: $handle) {
      handle
      type
      fields {
        key
        type
        value
      }
    }
  }
`;
