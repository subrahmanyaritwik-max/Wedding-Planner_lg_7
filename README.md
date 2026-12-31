# Wedding Planner Management System – Backend

BDF LG7, Brief 55. This project implements the six role areas in the group brief.

## Features

1. Express server, MongoDB connection and environment configuration.
2. User registration and bcrypt password hashing.
3. Login and JWT token generation.
4. JWT authentication middleware and planner-only access control.
5. CRUD operations for couples and vendors.
6. Validation, centralized error handling and the three business rules:
   - Only the planner can assign vendors to a wedding.
   - A vendor cannot be booked twice on the same date.
   - A wedding cannot be confirmed until a venue vendor is assigned.

## Requirements

- Node.js and npm
- MongoDB Atlas account (or a local MongoDB server)
- Postman

## Setup

1. Extract the ZIP file and open the folder in VS Code.
2. Open the VS Code terminal in the project folder.
3. Install dependencies:

   ```bash
   npm install
   ```

4. Copy `.env.example` to `.env`.
5. Replace `MONGODB_URI` with your MongoDB connection string.
6. Set a long, private `JWT_SECRET`.
7. Set the planner name, email and password in `.env`.
8. Create the planner account:

   ```bash
   npm run seed:planner
   ```

9. Start the server:

   ```bash
   npm run dev
   ```

The API runs at `http://localhost:5000`.

## Deployment

- Backend: https://wedding-planner-lg-7.onrender.com
- Frontend: https://wedding-planner-lg-7-1.onrender.com
- Frontend deployment: deploy this repository to a Render web service using `npm run frontend`
- Set `API_URL=https://wedding-planner-lg-7.onrender.com` in the frontend service environment.

**Never share your `.env` file or commit it to GitHub.**

## Authentication

### Register

`POST /api/auth/register`

```json
{
  "name": "Ananya",
  "email": "ananya@example.com",
  "password": "sample123",
  "role": "couple"
}
```

Public registration creates `couple` or `vendor` accounts. Planner accounts are created using the seed script, not public registration.

### Login

`POST /api/auth/login`

```json
{
  "email": "planner@example.com",
  "password": "ChangeThisPassword123"
}
```

Copy the returned token. For protected endpoints, add this header:

`Authorization: Bearer YOUR_TOKEN`

## API routes

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| POST | `/api/auth/register` | Register user | Public |
| POST | `/api/auth/login` | Login | Public |
| POST | `/api/couples` | Create couple | Logged in |
| GET | `/api/couples` | List couples | Logged in |
| GET | `/api/couples/:id` | Get couple | Logged in |
| PUT | `/api/couples/:id` | Update couple | Logged in |
| DELETE | `/api/couples/:id` | Delete couple | Logged in |
| POST | `/api/vendors` | Create vendor | Logged in |
| GET | `/api/vendors` | List vendors | Logged in |
| GET | `/api/vendors/:id` | Get vendor | Logged in |
| PUT | `/api/vendors/:id` | Update vendor | Logged in |
| DELETE | `/api/vendors/:id` | Delete vendor | Logged in |
| POST | `/api/weddings` | Create wedding | Logged in |
| GET | `/api/weddings` | List weddings | Logged in |
| POST | `/api/weddings/:id/vendors` | Assign vendor | Planner only |
| PATCH | `/api/weddings/:id/status` | Change wedding status | Planner only |

## Example request bodies

### Create a couple

`POST /api/couples`

```json
{
  "names": "Ananya and Arjun",
  "email": "couple@example.com",
  "weddingDate": "2027-02-14",
  "notes": "Outdoor wedding"
}
```

### Create a vendor

`POST /api/vendors`

```json
{
  "name": "Grand Garden Hall",
  "category": "venue",
  "email": "venue@example.com",
  "phone": "9876543210",
  "price": 150000
}
```

Allowed categories: `venue`, `catering`, `photography`, `decoration`, `music`, `makeup`, `other`.

### Create a wedding

`POST /api/weddings`

```json
{
  "couple": "PASTE_COUPLE_OBJECT_ID",
  "weddingDate": "2027-02-14"
}
```

### Assign a vendor (planner token required)

`POST /api/weddings/PASTE_WEDDING_ID/vendors`

```json
{
  "vendorId": "PASTE_VENDOR_OBJECT_ID"
}
```

### Confirm a wedding (planner token required)

`PATCH /api/weddings/PASTE_WEDDING_ID/status`

```json
{
  "status": "confirmed"
}
```

The API rejects confirmation if a venue vendor has not been assigned.

## Postman testing order

1. Register a couple user.
2. Register a vendor user.
3. Log in as the planner using credentials from `.env`.
4. Try `GET /api/couples` without a token; expect `401`.
5. Create a couple and copy its MongoDB `_id`.
6. Create a venue vendor and copy its `_id`.
7. Create a wedding using the couple ID.
8. Try to confirm before assigning a venue; expect `400`.
9. Assign the venue using the planner token.
10. Confirm the wedding; expect success.
11. Try assigning the same vendor to another wedding on the same date; expect `409`.
12. Log in as a non-planner user and try vendor assignment; expect `403`.

## Important notes

- This is a teaching-project starter. Review and test it with your faculty's exact expectations before submission.
- Couple/vendor CRUD endpoints are available to any authenticated user; planner-only restrictions are applied to vendor assignment and wedding status changes as specified in the brief.
- For a production system, add ownership-based authorization, stronger validation, rate limiting and automated tests.
