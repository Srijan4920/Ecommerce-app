# ShopEasy - Full-Stack E-Commerce App

A simple full-stack e-commerce website inspired by Amazon, built as a beginner project for the **Skill Turtle Beginner Builder Challenge**. Users can browse products, search and filter by category, create an account, manage a shopping cart and place a dummy order. There are no real payments.

| | |
|---|---|
| **Live site** | https://ecommerce-app-psi-beryl.vercel.app |
| **Backend API** | https://ecommerce-backend-bl00.onrender.com |
| **GitHub repository** | https://github.com/Srijan4920/Ecommerce-app |
| **Demo video (1-2 min)** | _add your link here_ |

> **Note:** The backend runs on Render's free plan, which goes to sleep after 15 minutes without traffic. The first request after a quiet period can take about a minute while it wakes up.

---

## Table of contents

1. [What the project does](#what-the-project-does)
2. [Features](#features)
3. [Tech stack](#tech-stack)
4. [How it works](#how-it-works)
5. [Project structure](#project-structure)
6. [Run it locally](#run-it-locally)
7. [Environment variables](#environment-variables)
8. [API reference](#api-reference)
9. [Deployment](#deployment)
10. [How to use the app](#how-to-use-the-app)
11. [Security notes](#security-notes)
12. [Known limitations](#known-limitations)
13. [What I learned](#what-i-learned)
14. [Troubleshooting](#troubleshooting)
15. [Author](#author)

---

## What the project does

ShopEasy is a working online store with three connected parts: a React website that people see, a Node.js and Express server that handles the logic, and a MongoDB database that stores the data. A visitor can look through 20 products, open a product, add items to a cart, sign up, log in and place an order. Orders are saved in the database and a confirmation is shown on screen.

## Features

**Shopping**
- Homepage with product cards showing image, name, price and a short description
- Search box that searches product names and descriptions
- Category links (Electronics, Fashion, Home, Fitness, Stationery) with the current category highlighted
- Product details page that loads one product using its ID from the URL
- Loading messages and error messages with a "Try again" button

**Cart**
- Add to cart, remove items, increase and decrease quantity, and see the total price
- Cart item count shown in the navigation bar
- Guests: the cart is saved in the browser (`localStorage`) and survives a refresh
- Logged-in users: the cart is saved in MongoDB
- When a guest logs in, their browser cart is merged into their account cart

**Accounts**
- Signup, login and logout
- Passwords are hashed with bcrypt and never stored as plain text
- Login uses a JWT token, and the session is restored when the page is refreshed
- Checkout is a protected page. Guests are sent to login and then brought back

**Checkout**
- Name, phone number and delivery address with validation
- Order summary and total amount
- Place Order saves the order in MongoDB, empties the cart and shows a confirmation with an order ID
- The order total is calculated on the server from the saved cart, so it cannot be changed from the browser

**Other**
- Responsive layout that works on phones and desktops
- Product images are stored in the project (`frontend/public/images`)

## Tech stack

| Area | Technology |
|---|---|
| Frontend | React 18, Vite, React Router, Axios, plain CSS |
| Backend | Node.js, Express 4 |
| Database | MongoDB Atlas with Mongoose |
| Authentication | bcryptjs (password hashing), jsonwebtoken (JWT) |
| Hosting | Vercel (frontend), Render (backend), MongoDB Atlas (database) |
| Version control | Git and GitHub |

## How it works

```
Browser (React)  ->  Express API on Render  ->  MongoDB Atlas
   what the user         the logic               where data
   sees and clicks                               is stored
```

For example, when someone opens the homepage:

1. React sends a request to `GET /api/products`.
2. The backend reads the products from MongoDB.
3. The backend sends the products back as JSON.
4. React shows them as product cards. The search box and category links then filter that list.

When a logged-in user adds an item to the cart, React sends the login token with the request. The backend checks the token, saves the cart item in MongoDB and returns the updated cart.

## Project structure

```
ecommerce-app/
├── backend/
│   ├── middleware/
│   │   └── auth.js            # checks the login token on protected routes
│   ├── models/                # database shapes: Product, User, Cart, Order
│   ├── routes/                # products, auth, cart, orders
│   ├── download-images.js     # saves product images from seed.js into the frontend
│   ├── seed.js                # inserts the sample products into MongoDB
│   ├── server.js              # starts Express, CORS and the database connection
│   ├── .env.example           # template for the environment variables
│   └── package.json
├── frontend/
│   ├── public/images/         # product images
│   ├── src/
│   │   ├── components/        # Navbar, ProductCard, ProtectedRoute
│   │   ├── context/           # AuthContext and CartContext (shared state)
│   │   ├── pages/             # Home, ProductDetails, Login, Signup, Cart, Checkout, NotFound
│   │   ├── services/api.js    # Axios setup, adds the login token to requests
│   │   ├── App.jsx            # page routes
│   │   ├── main.jsx           # entry point
│   │   └── index.css          # all styles
│   ├── vercel.json            # makes page refreshes work on routes like /cart
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

## Run it locally

### What you need
- [Node.js](https://nodejs.org) 18 or newer (the LTS version is best)
- A free [MongoDB Atlas](https://www.mongodb.com/atlas) account
- Git

### 1. Get the code
```bash
git clone https://github.com/Srijan4920/Ecommerce-app.git
cd Ecommerce-app
```

### 2. Set up the database
1. In MongoDB Atlas, create a free (M0) cluster.
2. Create a database user with a password that uses letters and numbers only.
3. Under **Network Access**, allow your IP address (use `0.0.0.0/0` for development).
4. Click **Connect**, then **Drivers**, and copy the connection string. Replace `<db_password>` with your password and add `/ecommerce` before the `?`.

### 3. Start the backend
```bash
cd backend
npm install
cp .env.example .env        # on Windows: copy .env.example .env
```
Open `backend/.env` and fill in `MONGO_URI` and `JWT_SECRET` (see [Environment variables](#environment-variables)). Then:
```bash
npm run seed                # adds the sample products (run once)
npm run dev                 # starts the API at http://localhost:5000
```
Check it by opening http://localhost:5000/api/products. You should see the products as JSON.

### 4. Start the frontend
Open a second terminal:
```bash
cd frontend
npm install
cp .env.example .env        # on Windows: copy .env.example .env
npm run dev                 # opens at http://localhost:5173
```

### Adding or changing products
Products come from `backend/seed.js`. Edit the list, then run `npm run seed` again. This replaces all products, so carts that contain old products lose them. To save new Unsplash images into the project, set each product's image to `img("photo-...")` and run `node download-images.js` before seeding.

## Environment variables

Real values are never committed to GitHub. Only the names are listed here.

**Backend** (`backend/.env`, or the Environment tab on Render)

| Name | Purpose | Example |
|---|---|---|
| `MONGO_URI` | MongoDB Atlas connection string | `mongodb+srv://user:password@cluster0.xxxxx.mongodb.net/ecommerce?retryWrites=true&w=majority` |
| `JWT_SECRET` | Long random text used to sign login tokens | _generate your own_ |
| `CLIENT_URL` | Frontend address allowed by CORS. Several can be separated by commas, with no trailing slash | `http://localhost:5173` |
| `PORT` | Server port. Render sets this automatically | `5000` |

Generate a secret with:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**Frontend** (`frontend/.env`, or Environment Variables on Vercel)

| Name | Purpose | Example |
|---|---|---|
| `VITE_API_URL` | Address of the backend API, ending in `/api` | `http://localhost:5000/api` |

Vite puts `VITE_` variables into the site when it is built, so after changing one on Vercel you must redeploy.

## API reference

Routes marked "Login" need the header `Authorization: Bearer <token>`.

| Method | Route | Login | Description |
|---|---|---|---|
| GET | `/api/products` | No | List all products |
| GET | `/api/products/:id` | No | Get one product |
| POST | `/api/auth/signup` | No | Create an account `{ name, email, password }` |
| POST | `/api/auth/login` | No | Log in `{ email, password }`, returns a token |
| GET | `/api/auth/me` | Yes | Get the logged-in user |
| GET | `/api/cart` | Yes | Get the cart |
| POST | `/api/cart` | Yes | Add an item `{ productId, quantity }` |
| PUT | `/api/cart/:productId` | Yes | Set an item's quantity `{ quantity }` |
| DELETE | `/api/cart/:productId` | Yes | Remove one item |
| DELETE | `/api/cart` | Yes | Empty the cart |
| POST | `/api/orders` | Yes | Place an order `{ name, phone, address }` |
| GET | `/api/orders` | Yes | List the user's past orders |

Errors are returned as `{ "error": "message" }` with a suitable status code (400, 401, 404 or 500).

## Deployment

| Part | Service | Settings |
|---|---|---|
| Database | MongoDB Atlas | Network Access allows `0.0.0.0/0` so Render can connect |
| Backend | Render (Web Service, Free) | Root Directory `backend`, Build Command `npm install`, Start Command `npm start` |
| Frontend | Vercel | Root Directory `frontend`, Framework Preset Vite |

**Order of deployment**
1. Push the code to GitHub. Make sure `.env` is not included.
2. Deploy the backend on Render and add `MONGO_URI`, `JWT_SECRET` and `CLIENT_URL`.
3. Deploy the frontend on Vercel with `VITE_API_URL` set to the Render address plus `/api`.
4. Go back to Render and set `CLIENT_URL` to the Vercel address, then let it redeploy.

Every push to the `main` branch redeploys the frontend on Vercel. The backend redeploys on Render when files inside `backend/` change.

## How to use the app

1. Open the live site. Browse the products, or use the search box and category links.
2. Click **View Details** on a product, or **Add to Cart** straight from the list.
3. Open **Cart** to change quantities, remove items and see the total.
4. Click **Sign up** to create an account, or **Login** if you already have one.
5. From the cart, click **Proceed to Checkout**. Enter your name, phone number and address.
6. Click **Place Order**. You will see a confirmation with your order ID.

## Security notes

- Passwords are hashed with bcrypt before being saved.
- Login tokens are signed with a secret that only exists in environment variables and expire after 7 days.
- The login error message is the same for a wrong email and a wrong password.
- `.env` files are listed in `.gitignore`, so database passwords and secrets are not uploaded to GitHub.
- CORS only allows the addresses listed in `CLIENT_URL`.
- Cart and order routes need a valid token, and the backend works out order totals itself.

## Known limitations

This is a learning project, so some things were left out on purpose:

- No real payments. Orders are saved only as dummy orders.
- No admin page. Products are added through the seed script or directly in MongoDB Atlas.
- The API can return a user's past orders, but there is no "My Orders" page yet.
- No password reset, email verification or product reviews.
- No automated tests.
- The free hosting plan sleeps when idle, so the first load can be slow.

Ideas for later: an order history page, an admin dashboard for products, product images uploaded through the app, and payment integration.

## What I learned

- How the three parts of a web app fit together: frontend, backend and database
- Building a React app with Vite, with pages, reusable components and routing
- Creating a REST API with Express and connecting it to MongoDB with Mongoose
- Storing the cart and login state, using React Context
- How password hashing and JWT tokens work
- Handling errors and loading states, and keeping secrets out of GitHub
- Deploying a full-stack app with Vercel, Render and MongoDB Atlas, and fixing real deployment errors such as CORS, environment variables and the Atlas IP access list

## Troubleshooting

| Problem | Fix |
|---|---|
| Products do not load on the live site | Wait a minute for Render to wake up. Then check that `CLIENT_URL` on Render exactly matches the Vercel address and that `VITE_API_URL` ends with `/api`. |
| Browser console shows a CORS error | `CLIENT_URL` on the backend does not match the frontend address. Fix it and redeploy. |
| `MongoDB connection failed` in the backend log | Check `MONGO_URI`, and make sure Atlas Network Access allows `0.0.0.0/0`. |
| `uri parameter ... got "undefined"` | The `.env` file is missing or misnamed in the `backend` folder. |
| Refreshing `/cart` gives a 404 on Vercel | `frontend/vercel.json` must be in the `frontend` folder. |
| Changed `VITE_API_URL` but nothing changed | Redeploy the frontend, because Vite reads it at build time. |

## Author

Built by **Srijan Paul** ([Srijan4920](https://github.com/Srijan4920)) as a first full-stack project, with AI as a coding assistant.
