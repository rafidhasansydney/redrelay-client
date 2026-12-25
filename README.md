# RedRelay

RedRelay connects blood donors and people seeking donations across Bangladesh. It provides public donor search and pending blood requests, a role-based dashboard and a sandbox funding workflow.

Live website: https://redrelay-client.vercel.app

Backend API: https://redrelay-server.onrender.com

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

Next.js App Router, React, DaisyUI, Tailwind CSS (via @tailwindcss/postcss), Motion for React, Lucide React, custom responsive CSS and ESLint. DaisyUI supplies scoped button, badge and loading components without replacing the original visual system. MongoDB/Better Auth/ImgBB and payment/AI calls are handled by the Express API.

Image assets are original generated hospital-themed illustrative imagery, not photographs of actual RedRelay users. Location data is imported from nuhil/bangladesh-geocode with its license in lib/LOCATION_DATA_LICENSE.txt.

Backend repository: https://github.com/rafidhasansydney/redrelay-server

## Testing and deployment

The client lint and production build have passed locally. Real MongoDB authentication, ImgBB avatar upload, donation lifecycle and role permissions passed live smoke checks. A BDT 100 sandbox checkout was verified and persisted exactly once in MongoDB; no real money was collected. Google Gemini chatbot returned a live answer to a general blood-donation preparation question. Three reviewer accounts (admin, volunteer and donor) passed live login, JWT and role-specific dashboard and user-management permission checks. Reviewer credentials are shared only privately. The Vercel frontend and Render API have deployed successfully. The public frontend API health endpoint returned a connected MongoDB status, and public home, donor search and blood request routes render in production. The production reviewer smoke check passed all 21 checks, including HTTPS sign-in and secure HTTP-only session cookies for all three roles, JWT, protected APIs, session revocation, public donor privacy, verified sandbox funding history, live Gemini and direct route HTTP reloads. The interactive admin dashboard also remained authenticated after a browser refresh and correctly showed the BDT 100 test funding total. A second BDT 50 sandbox checkout completed from the deployed Vercel website, returned to the hosted funding page, and displayed two verified test contributions (BDT 150 in total). No real money was collected.



## Deployment on Vercel

Import this repository as a Next.js project. Set API_SERVER_URL to the actual HTTPS public Express service origin (without a trailing path), then redeploy. NEXT_PUBLIC_CONTACT_PHONE is the authorized publicly listed platform support number, configured as a production environment variable. Never configure database, payment or Gemini credentials in the frontend project.

Browser API calls are same-origin and forwarded through the Next.js rewrite, including Better Auth cookie/JWT requests. In the server project set CLIENT_ORIGIN and BETTER_AUTH_URL to the final Vercel origin. Validate a direct private-route reload and hosted payment return after deploying both apps.

The dashboard includes seven-day request activity and the directory supports browser Print / Save PDF. The printed result includes only the public directory fields visible on screen.
