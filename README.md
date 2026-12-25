# Last Bite - Frontend

React + Vite (JavaScript), Tailwind CSS v4, Redux Toolkit, React Router.

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env` and set `VITE_API_URL` to the backend address.

## Routes

| Route                                                     | Who can open it |
| --------------------------------------------------------- | --------------- |
| `/login` (everyone), `/signup` (buyers), `/sell` (givers) | Signed out      |
| `/`, `/reservations`                                      | Buyers          |
| `/seller`, `/seller/post`                                 | Givers          |

Guards are in `src/Authentication`. Light and dark colors are in `src/Styles/Index.css`.

## Questions that follow the answers

- `src/Enums/GiverTypes.js`: wedding hall, bakery, grocery store, or other (restaurant, fruit & veg, dairy, something else).
- `src/Enums/FoodTypes.js`: which food each giver is offered, and whether it has a countdown or an expiry date. The backend has the same rules in `Utils/FoodTypes.js`; change both together.

The currency is set in `src/Helpers/Format.js`.

## Animations

Framer Motion. Reuse the presets in `src/Utils/Motion.js`, the pop-up in `src/Components/Popups/Modal.jsx` and `src/Components/Motion/SmoothHeight.jsx`.

## Colors

Set in `src/Styles/Index.css` for light and dark.

| Token   | Light     | Use                                        |
| ------- | --------- | ------------------------------------------ |
| `card`  | `#E5E8CE` | Pale Sage Ivory: cards and soft backgrounds |
| `brand` | `#789575` | Muted Forest Sage: small brand details only |
