# RedRelay

RedRelay is a blood donation network intended to connect registered donors with people who need blood, coordinate donation requests, and provide a role-based donor, volunteer, and administrator workspace.

## Current development milestone

The responsive frontend and initial user-interface preview are implemented. Authentication, MongoDB-backed records, role authorization, payment verification, and the AI provider still require backend integration. Preview actions do not create real requests, transfer funds, or send messages to external services.

## Local preview

```bash
npm install
npm run dev
```

Open http://localhost:3000.

```bash
npm run lint
npm run build
```

## Interface

- Home, blood donor search, and public donation requests
- Registration and login
- Donor, admin, and volunteer dashboard layout previews
- Profile and donation-request form previews
- Request details and donation confirmation preview
- Funding and educational chatbot interface previews
- Responsive navigation, page entrance transitions, scroll reveals, hover and tap feedback

## Technology

Next.js App Router, React, Motion for React, Lucide React, and ESLint.

The website uses original generated hospital-themed imagery and a custom RedRelay brand mark. The production images are optimized WebP/PNG files.

## Live site

Production URL will be added after deployment.
