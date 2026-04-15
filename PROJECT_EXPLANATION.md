# YLX-Biddy Project Explanation

## Overview

YLX-Biddy is a campus marketplace platform built for VIT students. It allows verified student users to buy, sell, rent, and bid on products inside a student-only ecosystem. The project is split into two parts:

- Frontend: `my-app`
- Backend: `Course Project Be`

The platform focuses on trusted student-to-student transactions by restricting authentication to `@vitstudent.ac.in` accounts and by showing seller contact details only after the required interaction is completed.

## Main Idea of the Project

This project solves a common student problem: many students want to sell used items, rent products for a short duration, or run bidding for high-demand items, but they need a simple and trusted campus-only platform. YLX-Biddy provides that by combining:

- Fixed-price buying
- Rental listings
- Auction-based bidding
- Student verification
- Wishlist support
- Profile and contact management
- Admin moderation tools

## Frontend Explanation

## Frontend Tech Stack

The frontend is built with:

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- Zustand for state management
- Framer Motion for UI animation
- Radix UI components

## Frontend Structure

The frontend code is inside `my-app`.

Important folders:

- `app/`: Next.js App Router pages
- `components/`: reusable UI components
- `lib/`: API and service layer
- `store/`: Zustand state stores

## Main Frontend Pages

### Home Page

The home page shows:

- Navbar
- Hero section
- Product listing grid

It acts as the main marketplace feed where users can explore available listings.

### Item Details Page

Path: `app/items/[id]/page.tsx`

This page displays full product details such as:

- title
- image
- price
- listing type
- seller info
- description
- bid status or interest queue

Behavior based on listing type:

- `BID`: users can place bids and see auction countdown
- `BUY` or `RENT`: users can confirm interest

A key privacy feature is that seller contact details stay hidden until:

- the user places a valid bid in an auction, or
- the owner approves that user in a buy/rent queue

### Post Product Page

Path: `app/post-product/page.tsx`

This page lets authenticated users create a new listing. The form supports:

- product title and description
- category
- condition
- price
- quantity
- image URLs
- pickup modes
- tags
- negotiable flag
- returns flag
- featured flag
- rent duration
- bid end time
- product specifications like brand, model, color, and warranty

The form validates data before sending it to the backend.

### Profile Page

Path: `app/profile/page.tsx`

This page works as the personal dashboard of the user. It shows:

- user profile details
- my listings
- my activity
- liked items

From here, users can:

- edit profile
- mark listings as sold, rented, or available
- delete their own listing
- view interested users
- lock one interested buyer/renter for buy and rent listings

### Wishlist Page

Path: `app/wishlist/page.tsx`

This page shows all liked items saved by the user.

### Admin Page

Path: `app/admin/page.tsx`

This is the admin dashboard. Admin users can:

- log in with admin credentials
- view all registered users
- warn users
- ban users
- unban users

## Frontend State Management

Zustand is used for global state.

### `store/auth.ts`

This store manages:

- logged-in user
- auth loading state
- login
- registration
- logout
- session check

It also persists auth state locally.

### `store/useStore.ts`

This store manages marketplace data like:

- product listings
- user profile
- search query
- likes
- bids
- interest confirmation
- listing creation

It maps backend product data into frontend-friendly listing objects.

## Frontend Service Layer

The frontend does not directly call `fetch` everywhere. Instead, it uses a service layer inside `lib/`.

### `lib/api.ts`

This is the common API wrapper. It:

- uses `NEXT_PUBLIC_API_URL`
- sends cookies with requests using `credentials: "include"`
- sends JSON by default
- throws structured API errors when a request fails

### `lib/auth-service.ts`

Handles:

- register
- login
- logout
- get current user
- Google auth URL

### `lib/product-service.ts`

Handles:

- get all products
- get product by id
- create product
- replace or patch product
- delete product
- place bid
- confirm purchase/rent interest
- lock an interested user

### `lib/user-service.ts`

Handles:

- get profile
- update profile
- like or unlike a product

### `lib/admin-service.ts`

Handles admin actions like:

- fetch all users
- warn user
- ban user
- unban user

## Backend Explanation

## Backend Tech Stack

The backend is built with:

- Node.js
- Express 5
- TypeScript
- MongoDB with Mongoose
- Passport.js
- Google OAuth 2.0
- Express Session
- Redis
- Helmet
- CORS
- Morgan

## Backend Structure

The backend code is inside `Course Project Be/src`.

Important folders:

- `controllers/`: business logic
- `routes/`: API route definitions
- `models/`: MongoDB schemas
- `middleware/`: route protection and rate limiting
- `config/`: DB, Redis, Passport, and session config
- `scripts/`: seed utilities

## Backend Entry Point

File: `src/server.ts`

The server does the following:

- loads environment variables
- connects to MongoDB
- configures CORS
- enables JSON parsing
- applies security middleware using Helmet
- logs requests with Morgan
- creates session support using Redis
- initializes Passport
- mounts all route modules

Mounted route groups:

- `/auth`
- `/products`
- `/user`
- `/admin`
- `/rent`
- `/moderation`

## Authentication System

Authentication is session-based, not token-based.

### Local Authentication

In `authController.ts`:

- users can register with name, email, and password
- password is hashed using `bcryptjs`
- only `@vitstudent.ac.in` email addresses are accepted
- after login or registration, the session is stored and the user becomes authenticated

### Google Authentication

In `config/passport.ts` and `routes/auth.ts`:

- Google OAuth is configured using Passport
- only student emails ending with `@vitstudent.ac.in` are allowed
- users are serialized into the session
- returning users are found by `googleId` or email

## Backend Middleware

### Auth Middleware

File: `middleware/auth.ts`

Provides:

- `ensureAuth`: only logged-in users can access the route
- `ensureAdmin`: only admin users can access the route
- `ensureGuest`: blocks already logged-in users from guest-only flows
- `checkBanned`: blocks banned users

### Rate Limiting

The project includes a rate limiter and applies stricter limits to:

- buy/interest requests
- bid requests

This helps prevent spam and abuse.

## Database Models

## User Model

File: `models/User.ts`

The `User` model stores:

- Google ID
- name
- email
- password
- registration number
- room number
- block
- phone
- campus
- UPI ID
- UPI visibility setting
- liked products
- role
- warnings
- banned status

This model supports both normal users and admins.

## Product Model

File: `models/Product.ts`

The `Product` model stores:

- owner
- title
- description
- price
- type: `buy`, `rent`, or `bid`
- category
- condition
- status
- images
- tags
- pickup modes
- quantity
- condition rating
- featured status
- negotiable flag
- return support flag
- available from date
- location note
- specifications

Type-specific fields:

- auction fields: `bidEndTime`, `currentBid`, `bidHistory`
- rent fields: `rentDuration`, `interestedUsers`, `selectedInterestedUser`
- moderation fields: `contentStatus`, `flagReason`

## Product Flow in the Backend

## Product Creation

When a logged-in user creates a listing:

1. Request goes to `POST /products`
2. `createProduct` builds a clean payload
3. input is validated
4. product is saved with the logged-in user as owner
5. populated product data is returned to the frontend

## Product Fetching

`getProducts` returns only available products and populates:

- owner details
- interested users
- selected interested user
- bid history user details

This allows the frontend to directly display rich listing data.

## Buy/Rent Interest Queue

For `buy` and `rent` products:

- users do not instantly purchase
- they enter an interest queue using `POST /products/:id/buy`
- maximum queue size is 5
- duplicate interest is prevented
- owner cannot request their own listing

The owner can later choose one user using:

- `PATCH /products/:id/select-interest`

Once selected, that user becomes the approved buyer/renter and can view the seller’s contact details on the frontend.

## Auction / Bidding Flow

For `bid` products:

- users place bids using `POST /products/:id/bid`
- bid must be higher than current bid
- owner cannot bid on own listing
- bids are blocked after auction end time
- each valid bid updates `currentBid`
- bid history is stored in MongoDB
- bid event is also pushed into Redis

This supports both persistent history and quick in-memory tracking.

## Rental Timer Support

The backend also includes rental session support in `rentController.ts`.

Routes:

- `POST /rent/start`
- `POST /rent/end`

Redis is used to:

- store rent start time
- calculate rent duration when the session ends

## User Profile and Wishlist Flow

The `/user` routes support:

- fetching current profile
- updating profile
- liking and unliking products

Liked products are saved on the user record, then synced back into frontend listing state so the wishlist page can display them.

## Admin and Moderation Features

## Admin Features

Admin routes allow:

- viewing all users
- warning a user
- banning a user
- unbanning a user

The warning system is important because:

- every warning increases `warnings`
- once warnings reach 4, the user is automatically banned

## Moderation Features

Moderation routes allow:

- reporting a product
- viewing flagged products
- approving a flagged product
- rejecting a flagged product

If a product is rejected:

- its status becomes rejected
- the owner can receive a warning
- repeated violations can lead to banning

## How Frontend and Backend Work Together

The full application flow is:

1. User opens the Next.js frontend.
2. Frontend fetches listing data from the Express backend.
3. Backend reads data from MongoDB and returns populated product objects.
4. Zustand stores the data and makes it available across pages.
5. When the user logs in, the backend creates a session and stores it through Redis-backed session storage.
6. The browser sends the session cookie with future requests.
7. Protected actions like posting a product, placing a bid, liking a product, or entering the interest queue are only allowed for authenticated users.

## Security and Trust Features

This project includes several trust and safety measures:

- only VIT student emails are accepted
- session-based authentication with cookies
- Redis-backed session storage
- protected routes using auth middleware
- admin-only routes
- warning and ban system
- moderation reporting flow
- rate limiting for sensitive actions
- seller contact details hidden until interaction rules are satisfied

## Why This Project Is Strong

This project is more than a normal buy/sell website because it combines multiple transaction models in one platform:

- marketplace selling
- rental management
- auction system
- interest approval queue
- student-only access control
- admin moderation tools

That makes it a complete full-stack campus commerce platform.

## Conclusion

YLX-Biddy is a full-stack marketplace application for VIT students. The frontend delivers a modern, responsive user experience using Next.js and Zustand, while the backend handles authentication, product management, bidding, rentals, moderation, and admin control using Express, MongoDB, Passport, and Redis. Together, both parts create a trusted student marketplace where users can safely buy, rent, sell, and bid on products within campus.
