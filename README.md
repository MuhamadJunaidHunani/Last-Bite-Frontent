# Last Bite - Frontend

Food rescue: surplus, near-expiry and leftover food, sold cheap or given away before it is wasted.

React + Vite (JavaScript), Tailwind CSS v4, Redux Toolkit, React Router, Framer Motion, Leaflet.

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env` and set `VITE_API_URL` to the backend address.

## Deploy (Vercel)

A built site talks to https://last-bite-backend.vercel.app/api/v1. To use another backend, set `VITE_API_URL` in Vercel and redeploy. Icons are from [Icons8](https://icons8.com), whose free use needs the credit link the app shows.

## Screens

| Route                                                                       | Who can open it |
| --------------------------------------------------------------------------- | --------------- |
| `/login`, `/signup` (buyers), `/sell` (anyone with food to share)           | Signed out      |
| `/`, `/browse`, `/explore`, `/food/:id`, `/shop/:id`, `/cart`, `/orders`, `/profile`, `/saved` | Buyers |
| `/seller`, `/seller/orders`, `/seller/listings`, `/seller/new`, `/seller/shop` | Sellers      |

Guards are in `src/Authentication`.

## Design rules

- The reason a post is cheap comes first, before the price (`src/Enums/Reasons.js`, `src/Components/Cards/ReasonTag.jsx`).
- Flat: thin borders (`.card`), no drop shadows or gradients.
- Real phone photos only, no stock or AI pictures.
- Colors are in `src/Styles/Index.css`, light and dark: `#E5E8CE` for soft backgrounds, `#789575` used sparingly.

## Where things are

- `src/Enums/BusinessTypes.js`, `Categories.js`: the kinds of sellers and food. The backend has the same lists in `Utils/Constants.js`.
- `src/Helpers/ListingForm.js`: the "share food" form and its limits (mirrors `Utils/ListingSchemas.js`).
- `src/Helpers/Format.js`: currency and time wording.
- `src/Utils/Motion.js`: animation presets.
