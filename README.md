# ShopEasy - E-Commerce App

A beginner-friendly full-stack e-commerce app (inspired by Amazon, no real payments).
Built for the Skill Turtle Beginner Builder Challenge.

**Live site:** https://ecommerce-app-psi-beryl.vercel.app
**Backend API:** https://ecommerce-backend-bl00.onrender.com

## Features
- Browse products and open a product details page
- Sign up, log in and log out (passwords hashed with bcrypt, sessions with JWT)
- Add to cart, increase/decrease quantity, remove items, see the total
- Cart saved in the browser for guests and in MongoDB for logged-in users
  (a guest cart is merged into your account when you log in)
- Checkout with name, phone and address, which places a dummy order

## Tech stack
React (Vite), React Router, Axios, Node.js, Express, MongoDB Atlas (Mongoose),
Vercel (frontend), Render (backend)

## Project structure
```
ecommerce-app/
├── backend/
│   ├── models/        Product, User, Cart, Order
│   ├── routes/        products, auth, cart, orders
│   ├── middleware/    auth (checks the JWT)
│   ├── seed.js        inserts sample products
│   └── server.js
└── frontend/
    └── src/
        ├── components/  Navbar, ProductCard, ProtectedRoute
        ├── context/     AuthContext, CartContext
        ├── pages/       Home, ProductDetails, Login, Signup, Cart, Checkout
        └── services/    api.js (Axios setup)
```

## Run locally

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env        # Windows: copy .env.example .env
```
Open `.env` and fill in `MONGO_URI` (from MongoDB Atlas) and a long random `JWT_SECRET`.
```bash
npm run seed                # adds the sample products (run once)
npm run dev                 # starts the API on http://localhost:5000
```
Check it: open http://localhost:5000/api/products

### 2. Frontend (in a second terminal)
```bash
cd frontend
npm install
cp .env.example .env
npm run dev                 # opens on http://localhost:5173
```

## Environment variables (names only)
| Where | Name | Purpose |
|---|---|---|
| backend | `MONGO_URI` | MongoDB Atlas connection string |
| backend | `JWT_SECRET` | secret used to sign login tokens |
| backend | `CLIENT_URL` | frontend address(es) allowed by CORS |
| backend | `PORT` | set automatically by Render |
| frontend | `VITE_API_URL` | backend API address, ending in `/api` |

## API
| Method | Route | Auth | Purpose |
|---|---|---|---|
| GET | `/api/products` | no | list products |
| GET | `/api/products/:id` | no | one product |
| POST | `/api/auth/signup` | no | create account |
| POST | `/api/auth/login` | no | log in, returns token |
| GET | `/api/auth/me` | yes | current user |
| GET | `/api/cart` | yes | get cart |
| POST | `/api/cart` | yes | add item `{productId, quantity}` |
| PUT | `/api/cart/:productId` | yes | set quantity |
| DELETE | `/api/cart/:productId` | yes | remove item |
| POST | `/api/orders` | yes | place order `{name, phone, address}` |
| GET | `/api/orders` | yes | your past orders |

## Deploy

**Backend (Render)**
1. Push the repo to GitHub (make sure `.env` is NOT committed).
2. New > Web Service > pick the repo. Root directory `backend`, build command `npm install`, start command `npm start`.
3. Add environment variables `MONGO_URI`, `JWT_SECRET` and `CLIENT_URL` (your Vercel URL, once you have it).
4. In MongoDB Atlas > Network Access, allow `0.0.0.0/0`.

**Frontend (Vercel)**
1. New Project > pick the repo. Root directory `frontend` (framework: Vite).
2. Add the environment variable `VITE_API_URL` = `https://your-backend.onrender.com/api`.
3. Deploy. `vercel.json` makes page refreshes on routes like `/cart` work.
4. Go back to Render and set `CLIENT_URL` to your Vercel URL, then redeploy the backend.

> Render's free plan sleeps when idle, so the first request after a while can take up to a minute.
