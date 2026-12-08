# SwiftParcel — Courier Booking & Tracking System

SwiftParcel is a full-stack courier booking and parcel tracking web application built for the AWDF Practical Examination. Customers can register, log in, calculate shipping charges dynamically, book parcels from operational courier hubs, filter and track their shipments, and cancel booked parcels. Courier agents can manage hub operational status and advance parcel delivery stages step by step through a lazy-loaded Agent Panel.

---

## Technologies Used

- **Frontend:** React, Vite, React Router (`react-router-dom`), Context API (`AuthContext`)
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Authentication & Security:** JWT (`jsonwebtoken`), password hashing (`bcrypt`)
- **Caching:** `node-cache` (60-second TTL)
- **Background Processing:** Node.js `EventEmitter`

---

## Folder Structure

```text
swiftparcel/
├── backend/
│   ├── config/
│   │   ├── cache.js
│   │   ├── db.js
│   │   └── seedHubs.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── hubController.js
│   │   └── parcelController.js
│   ├── events/
│   │   └── parcelEvents.js
│   ├── listeners/
│   │   └── notificationListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── requestLogger.js
│   │   └── validateParcel.js
│   ├── models/
│   │   ├── Customer.js
│   │   ├── Hub.js
│   │   └── Parcel.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── hubRoutes.js
│   │   └── parcelRoutes.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── NavBar.jsx
│   │   │   ├── ParcelCard.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── AgentPanel.jsx
│   │   │   ├── BookParcelPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   └── MyParcelsPage.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .env.example
├── .gitignore
└── README.md
```

---

## MongoDB Setup

1. Install and start **MongoDB Community Server** locally (default port `27017`), or create a free **MongoDB Atlas** cluster.
2. Copy `backend/.env.example` to `backend/.env` and set your `MONGO_URI`:
   ```env
   MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
   JWT_SECRET=your_secret_key_here
   PORT=5000
   ```
3. When the backend server starts, it automatically connects to MongoDB and seeds default courier hubs if the `hubs` collection is empty.

---

## Backend Installation and Run Commands

```bash
cd backend
cp .env.example .env
# Update MONGO_URI and JWT_SECRET inside backend/.env
npm install
npm start
```

The backend API runs at `http://localhost:5000`.

---

## Frontend Installation and Run Commands

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

The frontend runs at `http://localhost:5173`.

---

## API Endpoint List

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Public | Register a new customer or agent and return JWT |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user and return JWT |
| `GET` | `/api/v1/hubs` | Public | Fetch all courier hubs (cached 60s, returns `X-Cache: HIT/MISS`) |
| `PATCH` | `/api/v1/hubs/:id` | Agent only | Update hub details/status and clear hub cache |
| `POST` | `/api/v1/parcels` | Authenticated | Book a parcel, calculate charge, emit `parcel-booked` event |
| `GET` | `/api/v1/parcels/my` | Authenticated | Fetch logged-in customer's parcels sorted newest first |
| `GET` | `/api/v1/parcels` | Agent only | Fetch all parcels for agent management |
| `PATCH` | `/api/v1/parcels/:id/cancel` | Owner / Agent | Cancel a parcel (allowed only when status is `booked`) |
| `PATCH` | `/api/v1/parcels/:id/status` | Agent only | Advance parcel status one step forward |

---

## Richardson Maturity Model Explanation

The **Richardson Maturity Model (RMM)** classifies REST APIs into four levels based on how well they follow REST principles:

- **Level 0 (The Swamp of POX):** Single URI endpoint (e.g., `/api`) using only `POST` for all actions.
- **Level 1 (Resources):** Introduces distinct resource URIs such as `/api/v1/hubs` and `/api/v1/parcels` instead of one generic endpoint.
- **Level 2 (HTTP Verbs & Status Codes):** Uses proper HTTP methods (`GET`, `POST`, `PATCH`) along with meaningful status codes (`200 OK`, `201 Created`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`). **SwiftParcel implements Level 2.**
- **Level 3 (Hypermedia / HATEOAS):** Responses include hypermedia links telling the client what actions are available next.

---

## Before / After Lazy-Loading Bundle Size Table

Run `npm run build` inside `frontend/` before and after applying `React.lazy` + `Suspense` on `AgentPanel`, then record the Vite build output below:

| Build Variant | Main Bundle Size (kB) | AgentPanel Chunk Size (kB) | Notes |
| :--- | :--- | :--- | :--- |
| Before `React.lazy` | _Fill after test_ | N/A | All pages bundled in initial JS |
| After `React.lazy` (`AgentPanel`) | _Fill after test_ | _Fill after test_ | `AgentPanel` loaded only when `/agent` is visited |

---

## Cache MISS / HIT Response-Time Table

Test `GET /api/v1/hubs` twice in sequence and observe the `X-Cache` header and response time:

| Request # | Expected `X-Cache` Header | Measured Response Time (ms) | Notes |
| :--- | :--- | :--- | :--- |
| Request 1 (Cold Cache) | `MISS` | _Fill after test_ | Reads hubs from MongoDB and stores in `node-cache` |
| Request 2 (Warm Cache, within 60s) | `HIT` | _Fill after test_ | Served directly from in-memory `node-cache` |
| Request after `PATCH /api/v1/hubs/:id` | `MISS` | _Fill after test_ | Cache invalidated upon hub update |

---

## Scaling Analysis

1. **Database Indexing:** A compound index on `{ customerId: 1, createdAt: -1 }` ensures `GET /api/v1/parcels/my` scales efficiently without full collection scans as parcel volume grows.
2. **In-Memory Caching vs. Distributed Cache:** `node-cache` works well for a single Node.js instance. For horizontal scaling across multiple backend instances, replace `node-cache` with a shared Redis cache so all instances share cache hits and invalidations.
3. **Asynchronous Event Processing:** Offloading SMS notifications via `EventEmitter` keeps booking latency low. At high scale, replace in-process `EventEmitter` with a persistent message queue (e.g., BullMQ/Redis or RabbitMQ) so notifications survive server restarts and support retries.
4. **Stateless JWT Auth:** JWT allows any backend instance behind a load balancer to verify requests without shared session storage.
5. **Frontend Code Splitting:** Lazy-loading `AgentPanel` reduces initial JavaScript download time for customers.

---

## GitHub Upload Instructions

```bash
cd swiftparcel
git init
git branch -M main
git add .
git commit -m "Complete SwiftParcel full-stack practical exam project"
git remote add origin https://github.com/<USERNAME>/itue301-exam-24DCS058-B.git
git push -u origin main
```
