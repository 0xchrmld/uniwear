# UniWear — React Native Expo Snack conversion

This is a React Native conversion of the redesigned Flutter UI from the `design/minimal-refinement` branch. It preserves the source catalog and price audit and references the actual product and source photographs stored in this repository.

## Open in Expo Snack

1. Open https://snack.expo.dev/ and create a blank Snack.
2. Open `expo-snack/App.js` in this repository.
3. Copy the complete file contents into the Snack editor's `App.js`.
4. In Snack's Dependencies panel, add `@react-native-async-storage/async-storage` version `2.2.0` (or use the included `package.json` dependency entry if Snack offers package import).
5. Wait for the preview to reload.

## Included screens and features

- Intro / onboarding screen with the UniWear brand artwork and product images
- Sign-in and create-account preview forms (local-only; any valid email and password of at least 8 characters can enter)
- NEU campus sign-in image with attribution information
- Home screen with the original university-blue hero design, product image, level shortcuts and popular products
- Shop catalog with the 12 seeded product entries, search, section filters and group filters
- Product details with exact size/price options, quantity selection, supplier-verification notes and source-photo links
- Cart, quantity controls, checkout summary, demo order confirmation
- Order history, progress steps and cancellation for pending local demo orders
- Settings, persistent light/dark appearance, size guide and original photo archive
- Original source-photo gallery covering IMG_0527.jpg through IMG_0544.jpg, including price-list photos
- Full-screen source-photo viewer with previous/next controls
- Local-only admin preview for demo order status changes
- AsyncStorage persistence for preview profile, cart, orders, intro completion and theme

## Photo handling

The app loads the original files from the public GitHub repository using raw GitHub image URLs. This keeps the Snack source small while showing the actual repository images. It requires an internet connection for the images to load. The product images are in `assets/products/`; the original 18 photographs are in `assets/original_photos/`; brand assets are in `assets/brand/`.

## Backend intentionally disabled

No Supabase package, URL, key, auth request, database query, RPC, or remote order operation is included. The sign-in and sign-up forms only create a local preview profile. Cart, profile, settings and demo orders stay on the current device. The admin screen is a visual simulation and does not provide real authorization or order management. Password reset and real cross-device accounts require a backend and are therefore not active.

Prices and product names follow the project's `PRICING_AND_PHOTOS_AUDIT.md`. Integrated P.E. items remain view-only because the supplied price photographs do not show reliable prices. Several product/photo category matches are marked for supplier verification in the source app and remain marked here.
