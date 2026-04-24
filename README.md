# Student Boarding Hub

A full-stack boarding house advertisement web application designed for students to find accommodation and landlords to list properties. Features role-based access control, Stripe payment integration, and a modern responsive UI.

## Tech Stack

- **Frontend:** Next.js 16, React, Tailwind CSS v4, TypeScript
- **Backend:** Node.js, Express.js
- **Database:** MongoDB (Mongoose)
- **Authentication:** JWT + bcrypt
- **Payments:** Stripe
- **File Upload:** Cloudinary (with local fallback)

## Features

### User Roles
- **Students** — Browse, search, filter listings; save favorites; leave reviews; contact advertisers
- **Advertisers** — Create/manage property listings; upload images; track views & inquiries; select pricing plans
- **Admin** — Full platform control; user management; listing moderation; revenue analytics dashboard

### Core Features
- Role-based authentication & authorization
- Real-time search with filters (price, location, amenities, property type)
- Image gallery for listings
- Star rating & review system
- Messaging/inquiry system
- Favorites/wishlist
- Admin approval workflow for listings
- Dark/light mode toggle
- Mobile-first responsive design

### Monetization
- Three-tier pricing (Basic/Standard/Premium)
- Stripe checkout integration
- Featured listings for premium users
- Plan expiry with auto-downgrade (cron job)
- Revenue analytics dashboard
- Transaction history

## Project Structure

```
student-boarding-hub/
├── backend/
│   ├── config/          # DB, Cloudinary, Stripe config
│   ├── controllers/     # Route handlers
│   ├── middleware/       # Auth, validation, upload, error handling
│   ├── models/          # Mongoose schemas
│   ├── routes/          # API routes
│   ├── utils/           # Seed script, cron jobs
│   └── server.js        # Entry point
├── frontend/
│   ├── src/
│   │   ├── app/         # Next.js App Router pages
│   │   ├── components/  # Reusable UI components
│   │   ├── lib/         # API client, types, utils
│   │   └── store/       # Zustand state management
│   └── ...
└── README.md
```

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB
- Stripe account (for payments)
- Cloudinary account (optional, for image uploads)

### Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env with your MongoDB URI, JWT secret, Stripe keys, etc.
npm install
npm run seed   # Creates admin user
npm run dev    # Starts on port 5000
```

### Frontend Setup

```bash
cd frontend
cp .env.example .env.local
# Edit .env.local with your API URL and Stripe publishable key
npm install
npm run dev    # Starts on port 3000
```

### Default Admin Credentials
- Email: `admin@studentboardinghub.com`
- Password: `Admin@123456`

## API Endpoints

### Auth
- `POST /api/auth/register` — Register user
- `POST /api/auth/login` — Login
- `GET /api/auth/me` — Get current user
- `PUT /api/auth/profile` — Update profile
- `PUT /api/auth/change-password` — Change password

### Listings
- `GET /api/listings` — Browse listings (with search/filter/sort/pagination)
- `GET /api/listings/featured` — Get featured listings
- `GET /api/listings/:id` — Get listing detail
- `POST /api/listings` — Create listing (advertiser)
- `PUT /api/listings/:id` — Update listing
- `DELETE /api/listings/:id` — Delete listing
- `GET /api/listings/my-listings` — Get advertiser's listings

### Reviews
- `POST /api/reviews/listing/:listingId` — Add review (student)
- `GET /api/reviews/listing/:listingId` — Get listing reviews

### Favorites
- `POST /api/favorites/:listingId` — Toggle favorite (student)
- `GET /api/favorites` — Get my favorites

### Messages
- `POST /api/messages` — Send message
- `GET /api/messages/conversations` — Get conversations
- `GET /api/messages/:userId` — Get messages with user
- `GET /api/messages/unread` — Get unread count

### Payments
- `GET /api/payments/plans` — Get pricing plans
- `POST /api/payments/checkout` — Create Stripe checkout session
- `GET /api/payments/verify/:sessionId` — Verify payment
- `GET /api/payments/transactions` — Get my transactions

### Admin
- `GET /api/admin/dashboard` — Dashboard stats
- `GET /api/admin/revenue` — Revenue analytics
- `GET /api/admin/users` — Manage users
- `PUT /api/admin/users/:id/status` — Activate/deactivate user
- `DELETE /api/admin/users/:id` — Delete user
- `GET /api/admin/listings` — All listings
- `PUT /api/admin/listings/:id/moderate` — Approve/reject listing
- `GET /api/admin/transactions` — All transactions

## License

MIT
