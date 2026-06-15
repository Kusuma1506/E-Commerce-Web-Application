<<<<<<< HEAD
# E-Commerce Web Application

A basic full-stack online store with product catalog, cart checkout, role-based login, admin product management, and order tracking.

## Stack

- Node.js and Express backend
- MongoDB with Mongoose models
- Vanilla HTML, CSS, and JavaScript frontend
- JWT authentication with `admin` and `user` roles

## Run Locally

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a `.env` file from `.env.example` and set `MONGODB_URI`.

3. Seed demo data:

   ```bash
   npm run seed
   ```

4. Start the app:

   ```bash
   npm run dev
   ```

5. Open `http://localhost:3000`.

Demo accounts after seeding:

- Admin: `admin@example.com` / `password123`
- User: `user@example.com` / `password123`

The first account registered through the app is also promoted to `admin`, which makes a fresh database easy to manage.

## API Overview

- `POST /api/auth/register` creates a user and returns a token.
- `POST /api/auth/login` signs in an existing user.
- `GET /api/products` lists products.
- `POST /api/products` creates a product. Admin only.
- `PUT /api/products/:id` updates a product. Admin only.
- `DELETE /api/products/:id` deletes a product. Admin only.
- `GET /api/orders` lists all orders for admins or the current user's orders.
- `POST /api/orders` checks out the current cart and reduces stock.
- `PATCH /api/orders/:id/status` updates an order status. Admin only.
=======
# E-Commerce-Web-Application
>>>>>>> 01428dd6d0b6e86601c24824c7fb6d541b6eff5e
