# Manual Customer Account test

Real sign-in cannot be completed headlessly without a test customer. Automated tests mock the auth server. Use this script on a development build with the Customer Account client ID in gitignored `.env`.

1. Install a development build. Expo Go cannot receive `shop.81841127734.app://callback`.
2. Open Account and tap **Sign In**. Shopify's hosted login should open.
3. Sign in with a test customer. Confirm the app returns to Account and shows the signed-in email.
4. Open Profile, change the first name, and save.
5. Open Addresses and add a street address.
6. Open Orders. If the test customer has an order, open it and confirm fulfillment status and any tracking link.
7. Save a product to the wishlist while signed out, then sign in. Confirm the item remains. Sync writes namespace `organic_truth`, key `wishlist`, only after that customer metafield definition grants customer write access.
8. Add a piece to the bag and open checkout. The signed-in customer token is attached to the cart. Do not place an order.
9. Tap **Sign out**. The mobile logout call should succeed and Account should show Sign In again.
10. Sign in, open **Delete account**, and confirm. The app records the request, clears local bag, wishlist, and tokens, and signs out. Do not treat the Shopify customer as erased until staff completes erasure.

Web deletion URL for the Play listing: `https://organictruth.shop/policies/privacy-policy`. Do not create a new Shopify page for this.
