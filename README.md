# Fanuna Mobile

## Student

Ahmed Yassine Tifour

## Application description

A native Android/iOS version of the existing Fanuna store. The app preserves the store's cream background, teal and warm brown identity, logos, Readex Pro typography, product imagery, and dark mode. It uses native React Native screens and controls rather than a WebView.

It reuses the existing Express API, authentication, and MongoDB database from the web store ([final-shop](https://github.com/ahmedyassinetifour/final-shop), `backend/`). No new backend or database is created.

## Live demo

- **API:** https://fanuna-api.onrender.com/api (the app uses it by default)
- **Website using the same API:** https://ahmedyassinetifour.github.io/final-shop/
- **Demo login:** `admin@test.com` / `Admin2026@` (opens the control panel)

The API runs on Render's free plan and sleeps after about 15 minutes without traffic. The first launch after a pause can take up to a minute while the server wakes; the app keeps retrying during that time.

## Technologies

- React Native, React, TypeScript/TSX, and Expo SDK 58
- Expo Router for native stacks, tabs, Android back navigation, and screen routes
- Redux Toolkit / React Redux for catalog, authentication, cart, wishlist, and theme
- Fetch API for HTTP requests
- Expo SecureStore for JWT session storage
- AsyncStorage for cart, wishlist, coupon, and theme persistence
- Expo Font, Readex Pro, Lucide React Native, SVG, and Safe Area Context
- Expo Go on a physical Android device for development

## Main features

- Home page and featured products with Fanuna branding
- Product catalog, details, image gallery, stock, and sale prices
- Search, active category filters, sorting, wishlist, and pull-to-refresh
- Cart with quantity limits, removal, subtotal, discount, and total
- Local coupons: `WELCOME10` (10%) and `FANUNA15` (15%)
- Registration, login, logout, secure JWT persistence, and expired-session handling
- Protected control panel for product creation, editing, and deletion
- Product images supplied as URLs, prices, stock, featured products, and category links
- Category creation, editing, activation, sorting, counts, and deletion/unlinking
- Input validation, loading indicators, retry, API error messages, and deletion confirmation
- Light/dark mode and persistent device preferences

The existing backend permits any authenticated account to manage products and categories; there is no separate administrator role. Cart and coupons are local to the device. Payment processing, orders, and image-file uploads are outside the existing API scope.

## Project structure

```text
src/
  app/                 Expo Router screens and layouts
    (tabs)/            Home, products, wishlist, cart, account
    product/[id].tsx   Product details
    admin.tsx          Protected control panel
    login.tsx          Sign in
    signup.tsx         Registration
  components/          Shared native UI, product card, record editor
  screens/             Reusable catalog and authentication screens
  lib/api.ts           HTTP requests, errors, types, and formatting
  store/               Redux state, API catalog, secure/local persistence
  theme.ts             Original Fanuna colors and font tokens
assets/                Existing Fanuna logos
```

## API used

The same Node.js/Express and MongoDB API as the web store:

| Endpoint | Purpose | Access |
|---|---|---|
| `GET /api/health` | Server readiness | Public |
| `GET /api/products` | Product catalog | Public; JWT included for cpanel reads |
| `GET /api/products/:id` | Individual product | Public |
| `POST /api/products` | Create product | Bearer JWT |
| `PUT /api/products/:id` | Edit product | Bearer JWT |
| `DELETE /api/products/:id` | Delete product | Bearer JWT |
| `GET /api/categories` | Active, ordered storefront categories | Public |
| `GET/POST /api/admin/categories` | List/create categories | Bearer JWT |
| `GET/PUT/DELETE /api/admin/categories/:id` | Read/edit/delete category | Bearer JWT |
| `POST /api/auth/register` | Register an account | Public |
| `POST /api/auth/login` | Obtain JWT | Public |

Product details are selected from the catalog's real API data. Protected requests send `Authorization: Bearer <token>`. HTTP 401 clears the local session. Signup does not automatically replay registration if login fails after the account is created. Safe reads wait briefly for a starting backend; mutation requests are never automatically replayed.

## Running the application

Requirements: Node.js 22 LTS, npm, and Expo Go (SDK 58) on an Android phone, or an Android emulator.

```bash
npm ci
npx expo start
```

Scan the QR code with Expo Go (phone and computer on the same network), or press `a` for an emulator. The app connects to the hosted API, so no local backend is needed.

### Building the APK

Requirements: Android Studio (Android SDK) with `ANDROID_HOME` set, and JDK 17.

```bash
npx expo prebuild --platform android
cd android
./gradlew assembleRelease
```

On Windows use `gradlew.bat assembleRelease`. The APK is written to `android/app/build/outputs/apk/release/app-release.apk`. Install it on a phone connected with USB debugging:

```bash
adb install -r android/app/build/outputs/apk/release/app-release.apk
```

The generated `android/` folder is not committed. The APK uses the hosted API unless `EXPO_PUBLIC_API_URL` is set in `.env` before building.

### Using a local backend instead (optional)

1. Start the API from the web store repository: `cd final-shop && npm run dev:backend`.
2. Copy `.env.example` to `.env` and uncomment `EXPO_PUBLIC_API_URL`:
   - **Phone over USB:** `http://127.0.0.1:3000/api`, then run `npm run usb` (forwards ports 3000 and 8081 with `adb reverse` and opens Expo Go).
   - **Android emulator:** `http://10.0.2.2:3000/api`.
   - **Phone over Wi-Fi:** your computer's LAN IP, for example `http://192.168.1.10:3000/api`.
3. Restart Metro after changing `.env`.

`EXPO_PUBLIC_API_URL` is a public address, not a secret. Never put MongoDB credentials or JWT secrets in this project.

## Checks

```bash
npm run typecheck
npm run lint
npx expo-doctor
```

## Testing

Tested on a physical Android phone with Expo Go: products load from the API, product details and image gallery, product selection, tab and back navigation, cart quantities and coupons, wishlist, the launch loading screen, API error and retry states, login/logout, and control-panel product and category management.
