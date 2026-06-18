# E-Commerce Admin API

A production-ready RESTful API for e-commerce administration, built with **Node.js**, **Express**, and **MongoDB**. Provides complete backend management for products, categories, orders, users, and a real-time analytics dashboard — all secured with JWT authentication and hardened for production use.

![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=flat-square&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.x-000000?style=flat-square&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-8.x-47A248?style=flat-square&logo=mongodb&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT-F60?style=flat-square&logo=jsonwebtokens&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Variables](#environment-variables)
  - [Running the Server](#running-the-server)
- [API Reference](#api-reference)
  - [Authentication](#authentication)
  - [Products](#products)
  - [Categories](#categories)
  - [Orders](#orders)
  - [Users](#users)
  - [Dashboard](#dashboard)
- [Authentication Flow](#authentication-flow)
- [Security](#security)
- [Validation Rules](#validation-rules)
- [Error Handling](#error-handling)
- [Rate Limiting](#rate-limiting)
- [Data Models](#data-models)
- [Order Status Lifecycle](#order-status-lifecycle)
- [Response Format](#response-format)

---

## Features

- **JWT Authentication** — Secure admin login and registration with role-based access control
- **Product Management** — Full CRUD with SKU, discount pricing, stock tracking, image management, and category linking
- **Category Management** — Hierarchical categories with parent/child relationships and auto-generated slugs
- **Order Management** — Status lifecycle enforcement, payment tracking, and a full audit history per order
- **User Management** — View, update, activate/deactivate, and manage customer accounts
- **Analytics Dashboard** — Real-time overview, monthly revenue comparison, revenue chart, and top-selling products
- **Production Security** — Helmet headers, CORS, NoSQL injection prevention, request size limits, and rate limiting
- **Input Validation** — Comprehensive field-level and cross-field validation on every endpoint
- **Pagination, Filtering & Sorting** — Consistent query interface across all list endpoints

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 18+ |
| Framework | Express 4.x |
| Database | MongoDB via Mongoose 8.x |
| Authentication | JSON Web Tokens (jsonwebtoken) |
| Password Hashing | bcryptjs |
| Validation | express-validator |
| Security Headers | helmet |
| CORS | cors |
| NoSQL Injection Guard | express-mongo-sanitize |
| Rate Limiting | express-rate-limit |
| Compression | compression |
| Logging | morgan |
| Dev Server | nodemon |

---

## Project Structure

```
ecommerce-admin-api/
├── server.js                        # Application entry point
├── package.json
├── .env.example                     # Environment variable template
├── .gitignore
└── src/
    ├── config/
    │   └── db.js                    # MongoDB connection
    ├── controllers/
    │   ├── authController.js        # Register, login, profile, change password
    │   ├── productController.js     # Product CRUD + stock + toggle
    │   ├── categoryController.js    # Category CRUD
    │   ├── orderController.js       # Order listing, status & payment updates
    │   ├── userController.js        # User management
    │   └── dashboardController.js   # Analytics & stats
    ├── middleware/
    │   ├── auth.js                  # JWT protect + adminOnly guards
    │   ├── errorHandler.js          # Global error handler
    │   ├── rateLimiter.js           # Auth, register & general limiters
    │   └── validate.js              # express-validator error formatter
    ├── models/
    │   ├── User.js
    │   ├── Product.js
    │   ├── Category.js
    │   └── Order.js
    ├── routes/
    │   ├── authRoutes.js
    │   ├── productRoutes.js
    │   ├── categoryRoutes.js
    │   ├── orderRoutes.js
    │   ├── userRoutes.js
    │   └── dashboardRoutes.js
    ├── validators/
    │   ├── commonValidator.js       # ObjectId, pagination, sort validators
    │   ├── authValidator.js
    │   ├── productValidator.js
    │   ├── categoryValidator.js
    │   ├── orderValidator.js
    │   └── userValidator.js
    └── utils/
        └── apiResponse.js           # Consistent success/error response helpers
```

---

## Getting Started

### Prerequisites

- **Node.js** v18 or higher
- **MongoDB** v6 or higher (local installation or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas))
- **npm** v8 or higher

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/your-username/ecommerce-admin-api.git
cd ecommerce-admin-api
```

**2. Install dependencies**

```bash
npm install
```

**3. Configure environment variables**

```bash
cp .env.example .env
```

Open `.env` and fill in your values (see [Environment Variables](#environment-variables) below).

### Environment Variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `PORT` | No | `5000` | Port the server listens on |
| `NODE_ENV` | No | `development` | `development`, `production`, or `test` |
| `MONGO_URI` | **Yes** | — | MongoDB connection string |
| `JWT_SECRET` | **Yes** | — | Secret key for signing JWTs — use a long random string in production |
| `JWT_EXPIRES_IN` | No | `7d` | JWT expiry (e.g. `1d`, `7d`, `30d`) |
| `ALLOWED_ORIGINS` | No | `http://localhost:3000` | Comma-separated list of allowed CORS origins |

**Example `.env`**

```env
PORT=5000
NODE_ENV=development

MONGO_URI=mongodb://localhost:27017/ecommerce_admin

JWT_SECRET=replace_this_with_a_long_random_secret_in_production
JWT_EXPIRES_IN=7d

ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173
```

> **Security note:** Never commit your `.env` file. It is listed in `.gitignore`.

### Running the Server

```bash
# Development (hot-reload via nodemon)
npm run dev

# Production
npm start
```

The server will start at `http://localhost:5000`.

---

## API Reference

All endpoints are prefixed with `/api/admin`.  
Protected routes require the `Authorization: Bearer <token>` header.

---

### Authentication

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/admin/auth/register` | Public | Register a new admin account |
| `POST` | `/api/admin/auth/login` | Public | Log in and receive a JWT |
| `GET` | `/api/admin/auth/me` | Admin | Get the authenticated admin's profile |
| `PUT` | `/api/admin/auth/change-password` | Admin | Change the current admin's password |

#### POST `/api/admin/auth/register`

```json
// Request Body
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Secure@123",
  "role": "admin"
}

// Response 201
{
  "success": true,
  "message": "Admin registered successfully.",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": "665f1a2b3c4d5e6f7a8b9c0d",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "admin"
    }
  }
}
```

#### POST `/api/admin/auth/login`

```json
// Request Body
{
  "email": "john@example.com",
  "password": "Secure@123"
}

// Response 200
{
  "success": true,
  "message": "Login successful.",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": { "id": "...", "name": "John Doe", "email": "john@example.com", "role": "admin" }
  }
}
```

---

### Products

All product routes require admin authentication.

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/admin/products` | List all products (paginated, filterable) |
| `GET` | `/api/admin/products/:id` | Get a single product |
| `POST` | `/api/admin/products` | Create a new product |
| `PUT` | `/api/admin/products/:id` | Update a product |
| `DELETE` | `/api/admin/products/:id` | Delete a product |
| `PATCH` | `/api/admin/products/:id/stock` | Update stock quantity |
| `PATCH` | `/api/admin/products/:id/toggle` | Activate / deactivate a product |

#### GET `/api/admin/products` — Query Parameters

| Parameter | Type | Description |
|---|---|---|
| `page` | integer | Page number (default: `1`) |
| `limit` | integer | Results per page, max `100` (default: `10`) |
| `search` | string | Search by product name |
| `category` | ObjectId | Filter by category ID |
| `isActive` | boolean | `true` or `false` |
| `isFeatured` | boolean | `true` or `false` |
| `sortBy` | string | `createdAt`, `name`, `price`, `stock`, `updatedAt` |
| `order` | string | `asc` or `desc` (default: `desc`) |

#### POST `/api/admin/products` — Request Body

```json
{
  "name": "Wireless Headphones",
  "description": "Noise-cancelling over-ear headphones with 30hr battery life.",
  "price": 2999.00,
  "discountPrice": 2499.00,
  "stock": 150,
  "sku": "WH-NC-001",
  "category": "665f1a2b3c4d5e6f7a8b9c0d",
  "images": [
    { "url": "https://cdn.example.com/wh-front.jpg", "alt": "Front view" },
    { "url": "https://cdn.example.com/wh-side.jpg",  "alt": "Side view" }
  ],
  "tags": ["electronics", "audio", "wireless"],
  "isFeatured": true
}
```

---

### Categories

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/admin/categories` | List all categories |
| `GET` | `/api/admin/categories/:id` | Get a single category |
| `POST` | `/api/admin/categories` | Create a category |
| `PUT` | `/api/admin/categories/:id` | Update a category |
| `DELETE` | `/api/admin/categories/:id` | Delete a category (blocked if products are linked) |

#### POST `/api/admin/categories` — Request Body

```json
{
  "name": "Electronics",
  "description": "Consumer electronics and gadgets.",
  "image": "https://cdn.example.com/electronics.jpg",
  "parent": null
}
```

---

### Orders

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/admin/orders` | List all orders (paginated, filterable) |
| `GET` | `/api/admin/orders/stats/summary` | Aggregated order & revenue stats |
| `GET` | `/api/admin/orders/:id` | Get a single order with full details |
| `PATCH` | `/api/admin/orders/:id/status` | Advance the order status |
| `PATCH` | `/api/admin/orders/:id/payment` | Update the payment status |

#### GET `/api/admin/orders` — Query Parameters

| Parameter | Type | Description |
|---|---|---|
| `page` / `limit` | integer | Pagination |
| `orderStatus` | string | `pending`, `confirmed`, `processing`, `shipped`, `delivered`, `cancelled`, `returned` |
| `paymentStatus` | string | `pending`, `paid`, `failed`, `refunded` |
| `search` | string | Search by order number |
| `startDate` | ISO 8601 | Filter from date (e.g. `2024-01-01`) |
| `endDate` | ISO 8601 | Filter to date |
| `sortBy` | string | `createdAt`, `totalAmount`, `orderStatus`, `updatedAt` |
| `order` | string | `asc` or `desc` |

#### PATCH `/api/admin/orders/:id/status`

```json
// Request Body
{
  "status": "shipped",
  "note": "Dispatched via BlueDart, tracking #BD123456"
}
```

---

### Users

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/admin/users` | List all users (paginated, filterable) |
| `GET` | `/api/admin/users/:id` | Get a user with order statistics |
| `GET` | `/api/admin/users/:id/orders` | Get a user's order history |
| `PUT` | `/api/admin/users/:id` | Update user details |
| `PATCH` | `/api/admin/users/:id/toggle` | Activate / deactivate a user account |
| `DELETE` | `/api/admin/users/:id` | Permanently delete a user |

#### GET `/api/admin/users` — Query Parameters

| Parameter | Type | Description |
|---|---|---|
| `page` / `limit` | integer | Pagination |
| `search` | string | Search by name or email |
| `role` | string | `admin` or `customer` |
| `isActive` | boolean | `true` or `false` |
| `sortBy` | string | `createdAt`, `name`, `email`, `updatedAt` |
| `order` | string | `asc` or `desc` |

---

### Dashboard

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/admin/dashboard/stats` | Overview cards — users, products, orders, revenue, growth |
| `GET` | `/api/admin/dashboard/revenue-chart` | Monthly revenue & order count for the last N months |
| `GET` | `/api/admin/dashboard/top-products` | Top 10 products by units sold |

#### GET `/api/admin/dashboard/revenue-chart` — Query Parameters

| Parameter | Type | Description |
|---|---|---|
| `months` | integer | Number of past months to include (default: `6`) |

---

## Authentication Flow

```
Client                              Server
  │                                   │
  │  POST /api/admin/auth/login        │
  │  { email, password }              │
  │ ─────────────────────────────────>│
  │                                   │  1. Find user by email
  │                                   │  2. Compare bcrypt hash
  │                                   │  3. Sign JWT (HS256, 7d expiry)
  │  { token, user }                  │
  │ <─────────────────────────────────│
  │                                   │
  │  GET /api/admin/products           │
  │  Authorization: Bearer <token>    │
  │ ─────────────────────────────────>│
  │                                   │  4. Verify JWT signature
  │                                   │  5. Load user from DB
  │                                   │  6. Check role === 'admin'
  │  { products, pagination }         │
  │ <─────────────────────────────────│
```

---

## Security

| Measure | Implementation |
|---|---|
| Security headers | `helmet` — sets X-Frame-Options, CSP, HSTS, and 12 others |
| CORS | Configurable origin whitelist via `ALLOWED_ORIGINS` env var |
| NoSQL injection | `express-mongo-sanitize` strips `$` and `.` from all request data |
| Payload size limit | `express.json({ limit: '10kb' })` — rejects oversized bodies |
| Password hashing | `bcryptjs` with salt rounds `10` |
| JWT | HS256 algorithm, configurable expiry, invalidated on user deactivation |
| Rate limiting | Per-IP limits on all routes (see [Rate Limiting](#rate-limiting)) |
| Sensitive data | Passwords excluded from all API responses and validation error messages |

---

## Validation Rules

### Password (register & change-password)
- 8–72 characters (bcrypt hard limit)
- At least one **uppercase** letter
- At least one **lowercase** letter
- At least one **digit**
- At least one **special character** (`@$!%*?&-_#^`)

### Product
- `name`: 2–200 characters
- `price`: 0.01 – 9,999,999.99
- `discountPrice`: must be **less than** `price` (cross-field check)
- `sku`: 2–50 chars, alphanumeric + hyphens/underscores only
- `images`: max 10 entries, each `url` must be a valid `http/https` URL
- `tags`: max 20 tags, each 1–30 characters
- `category`: must be a valid MongoDB ObjectId

### Category
- `name`: 2–100 characters
- `image`: valid `http/https` URL
- `parent`: valid MongoDB ObjectId

### Order
- `status`: must follow allowed [lifecycle transitions](#order-status-lifecycle)
- `note`: max 500 characters
- `startDate` / `endDate`: ISO 8601 format, `endDate >= startDate`

### User
- `phone`: international format (e.g. `+919876543210`)
- `address.postalCode`: 3–10 alphanumeric characters

### Common (all list endpoints)
- `page`: positive integer
- `limit`: 1–100
- `sortBy`: whitelisted fields only (no arbitrary field injection)
- `:id` params: valid MongoDB ObjectId — rejected before hitting the database

---

## Error Handling

All errors return a consistent JSON shape:

```json
{
  "success": false,
  "message": "Human-readable error description.",
  "errors": [
    { "field": "price", "message": "Price must be between 0.01 and 9,999,999.99.", "received": -5 }
  ]
}
```

The global error handler (`src/middleware/errorHandler.js`) automatically translates:

| Mongoose Error | HTTP Status | Response Message |
|---|---|---|
| Duplicate key (`E11000`) | `409` | `"{field}" already exists.` |
| Validation error | `400` | Joined field messages |
| Cast error (bad ObjectId) | `400` | `Invalid {path}: {value}` |
| Unhandled | `500` | `Internal Server Error` |

In `development` mode, the response also includes a `stack` trace.

---

## Rate Limiting

| Limiter | Applies to | Window | Max requests |
|---|---|---|---|
| `registerLimiter` | `POST /auth/register` | 1 hour | 5 per IP |
| `authLimiter` | `POST /auth/login` | 15 minutes | 10 per IP |
| `generalLimiter` | All `/api/*` routes | 15 minutes | 200 per IP |

Rate limit headers (`RateLimit-*`) are included in every response. When the limit is exceeded the API returns:

```json
HTTP 429 Too Many Requests

{
  "success": false,
  "message": "Too many requests from this IP. Please try again after 15 minutes."
}
```

---

## Data Models

### User
| Field | Type | Notes |
|---|---|---|
| `name` | String | Required, 2–50 chars |
| `email` | String | Required, unique, lowercase |
| `password` | String | Bcrypt hashed, hidden from responses |
| `role` | String | `admin` or `customer` |
| `isActive` | Boolean | Inactive users are blocked at login |
| `phone` | String | International format |
| `address` | Object | street, city, state, postalCode, country |

### Product
| Field | Type | Notes |
|---|---|---|
| `name` | String | Required |
| `slug` | String | Auto-generated from name, unique |
| `price` | Number | Required, min 0.01 |
| `discountPrice` | Number | Must be < price |
| `stock` | Number | Non-negative integer |
| `sku` | String | Unique, uppercase alphanumeric |
| `images` | Array | `{ url, alt }`, max 10 |
| `category` | ObjectId | Ref → Category |
| `tags` | Array | Lowercase strings, max 20 |
| `ratings` | Object | `{ average, count }` |
| `isFeatured` | Boolean | — |
| `isActive` | Boolean | — |

### Category
| Field | Type | Notes |
|---|---|---|
| `name` | String | Required, unique |
| `slug` | String | Auto-generated, unique |
| `description` | String | Max 500 chars |
| `image` | String | https URL |
| `parent` | ObjectId | Ref → Category (for sub-categories) |
| `isActive` | Boolean | — |

### Order
| Field | Type | Notes |
|---|---|---|
| `orderNumber` | String | Auto-generated `ORD-XXXXXX-XXX`, unique |
| `user` | ObjectId | Ref → User |
| `items` | Array | `{ product, name, price, quantity, image }` |
| `shippingAddress` | Object | fullName, phone, street, city, state, postalCode, country |
| `paymentMethod` | String | `credit_card`, `debit_card`, `upi`, `cod`, `net_banking` |
| `paymentStatus` | String | `pending`, `paid`, `failed`, `refunded` |
| `orderStatus` | String | See lifecycle below |
| `subtotal` | Number | — |
| `shippingCharge` | Number | — |
| `discount` | Number | — |
| `totalAmount` | Number | — |
| `statusHistory` | Array | Immutable audit log of every status change |

---

## Order Status Lifecycle

Status transitions are strictly enforced — invalid transitions are rejected with `400`.

```
               ┌─────────────┐
               │   pending   │
               └──────┬──────┘
                ┌─────┴──────┐
                ▼            ▼
          ┌──────────┐  ┌───────────┐
          │confirmed │  │ cancelled │
          └────┬─────┘  └───────────┘
               │
               ▼
         ┌───────────┐
         │ processing│
         └─────┬─────┘
          ┌────┴────┐
          ▼         ▼
      ┌────────┐ ┌───────────┐
      │shipped │ │ cancelled │
      └───┬────┘ └───────────┘
          │
          ▼
      ┌───────────┐
      │ delivered │
      └─────┬─────┘
            │
            ▼
       ┌──────────┐
       │ returned │
       └──────────┘
```

---

## Response Format

Every API response follows a consistent envelope:

**Success**
```json
{
  "success": true,
  "message": "Products fetched.",
  "data": {
    "products": [...],
    "pagination": {
      "total": 84,
      "page": 1,
      "limit": 10,
      "pages": 9
    }
  }
}
```

**Validation Error**
```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": [
    { "field": "email", "message": "Please provide a valid email address.", "received": "not-an-email" },
    { "field": "password", "message": "Password must contain at least one uppercase letter." }
  ]
}
```

**Not Found**
```json
{
  "success": false,
  "message": "Product not found."
}
```

---

## License

This project is licensed under the [MIT License](LICENSE).
