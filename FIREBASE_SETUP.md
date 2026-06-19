# Production Firebase Setup — Settlement Sense PMS

## 1. Create Firebase project

1. Open [Firebase Console](https://console.firebase.google.com)
2. **Add project** → name it e.g. `settlement-sense-pms`
3. Disable Google Analytics (optional)

## 2. Enable services

| Service | Steps |
|---------|--------|
| **Authentication** | Build → Authentication → Get started → **Email/Password** → Enable |
| **Firestore** | Build → Firestore → Create database → **Production mode** → pick region |

## 3. Register web app & env file

1. Project settings (gear) → **Your apps** → Web `</>` → register app
2. Copy the `firebaseConfig` values
3. Run from project root:

```bash
npm run firebase:env -- \
  --apiKey=YOUR_API_KEY \
  --authDomain=YOUR_PROJECT.firebaseapp.com \
  --projectId=YOUR_PROJECT_ID \
  --storageBucket=YOUR_PROJECT.firebasestorage.app \
  --messagingSenderId=YOUR_SENDER_ID \
  --appId=YOUR_APP_ID
```

This creates `.env.local` and `.firebaserc`.

## 4. Service account (for seeding users)

1. Project settings → **Service accounts**
2. **Generate new private key** → save as `firebase-service-account.json` in project root  
   (already gitignored)

## 5. Deploy security rules & seed data

```bash
# Login to Firebase CLI (first time only)
npx firebase login

# Deploy Firestore rules
npm run firebase:deploy-rules

# Create Auth users + Firestore staff + role claims
npm run firebase:seed
```

Default seed password: `SettlementSense2026!`  
Override: `SEED_DEFAULT_PASSWORD='YourPass!' npm run firebase:seed`

## 6. Run the app

```bash
npm run dev
```

Sign in at `/login` with production credentials:

| Role | Email |
|------|-------|
| Front Desk | `alice.s@hospital.com` |
| Doctor | `amanda.v@hospital.com` |
| Admin | `admin@hospital.com` |

## Architecture

- **Firebase Auth** — email/password, session persistence
- **Custom claims** — `role` on JWT (`frontdesk` | `doctor` | `admin`)
- **Firestore `staff/{uid}`** — profile metadata (name, specialty, status)
- **Middleware** — cookie + role checks on `/dashboard/*`

## Troubleshooting

| Issue | Fix |
|-------|-----|
| Still shows "Mock Mode" | Restart dev server after adding `.env.local` |
| "Account not registered" | Run `npm run firebase:seed` |
| Permission denied on staff read | Run `npm run firebase:deploy-rules` |
| Reset email not sent | Check Auth → Templates; verify email in Firebase Auth users |
