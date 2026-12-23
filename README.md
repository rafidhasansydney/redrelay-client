# RedRelay

RedRelay connects blood donors and people seeking donations across Bangladesh. It provides public donor search and pending blood requests, a role-based dashboard and a sandbox funding workflow.

## Features

- Responsive home page, location-based donor search and public pending blood requests.
- Better Auth registration, login, persistent sessions, profile updates and ImgBB profile photos.
- Donor request creation, editing, deletion, acceptance, filtering and pagination.
- Admin user management; volunteer request status management; dashboard statistics.
- SSLCOMMERZ **sandbox-only** contribution history and verified checkout return states.
- Educational Google Gemini blood donation assistant (requires a configured provider).
- Contact form and admin support inbox.

## Run locally

Use Node.js 22 or later. Install dependencies, configure the paired Express backend, then run:

```bash
npm install
npm run dev
```

Open http://localhost:3000. By default Next.js forwards API requests to http://127.0.0.1:5000. Set API_SERVER_URL in .env.local if using another backend. NEXT_PUBLIC_CONTACT_PHONE is an optional authorized public project support number; do not put any API keys in this repository.

```bash
npm run lint
npm run build
```

## Technology

Next.js App Router, React, Motion for React, Lucide React, custom responsive CSS and ESLint. MongoDB/Better Auth/ImgBB and payment/AI calls are handled by the Express API.

Image assets are original generated hospital-themed illustrative imagery, not photographs of actual RedRelay users. Location data is imported from nuhil/bangladesh-geocode with its license in lib/LOCATION_DATA_LICENSE.txt.

Backend repository: https://github.com/rafidhasansydney/redrelay-server

## Testing and deployment

The client lint and production build have passed locally. Real MongoDB authentication, ImgBB avatar upload, donation lifecycle and role permissions passed live smoke checks. A BDT 100 sandbox checkout was verified and persisted exactly once in MongoDB; no real money was collected. Chatbot provider verification, deployment and final browser checks remain pending. A live website URL will be added after deployment.

