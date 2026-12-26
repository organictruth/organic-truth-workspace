export const PRODUCT_CARD_FRAGMENT = /* GraphQL */ `
  fragment ProductCard on Product {
    id
    handle
    title
    tags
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
  query CollectionByHandle($handle: String!, $productCount: Int!) {
    collection(handle: $handle) {
      id
      handle
      title
      description
      image {
        url
        altText
      }
      products(first: $productCount) {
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
      availableForSale
      tags
      featuredImage {
        url
        altText
      }
      images(first: 8) {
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
      variants(first: 50) {
        nodes {
          id
          title
          availableForSale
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

export const SEARCH_QUERY = /* GraphQL */ `
  ${PRODUCT_CARD_FRAGMENT}
  query SearchProducts($query: String!, $count: Int!) {
    search(query: $query, first: $count, types: PRODUCT) {
      nodes {
        ... on Product {
          ...ProductCard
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
