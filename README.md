# EventHive API

An event and ticket booking backend built with Node.js, TypeScript,
Express.js, and PostgreSQL. EventHive supports user authentication,
role-based event management, ticket booking, booking history, and
booking cancellation.

## Project Links

  -----------------------------------------------------------------------------------------------
  Item                                Link
  ----------------------------------- -----------------------------------------------------------
  Live API                            `[https://YOUR-VERCEL-DEPLOYMENT-URL.vercel.app](https://event-hive-gamma-eight.vercel.app/)`

  GitHub Repository                   `[https://github.com/YOUR-GITHUB-USERNAME/YOUR-REPOSITORY](https://github.com/ibrahimaltr17/nxt-lvl-B8A2)`

  Interview Video                     `[ADD-YOUR-GOOGLE-DRIVE-OR-UNLISTED-YOUTUBE-LINK](https://drive.google.com/file/d/1-KTUMeLEkjtdqXKblxIDuiuOibdBEuzq/view?usp=drive_link)`
  -----------------------------------------------------------------------------------------------



## Features

-   User registration and login using JWT authentication.
-   Two user roles: `attendee` and `organizer`.
-   Role-based access control for event management.
-   Public event listing, searching, and single-event details.
-   Event creation, updating, and deletion by the owning organizer.
-   Ticket booking with available-seat validation and automatic price
    calculation.
-   Users can view their own booking history and cancel their own
    bookings.
-   PostgreSQL database with relational constraints.
-   Parameterized SQL queries.
-   Centralized error handling.

## Technology Stack

-   Node.js
-   TypeScript
-   Express.js 5
-   PostgreSQL
-   `pg` (PostgreSQL connection pool)
-   `bcryptjs` (password hashing in the current implementation)
-   `jsonwebtoken` (JWT authentication)
-   `cors`
-   `dotenv`

## User Roles

  -----------------------------------------------------------------------
  Role                                Permissions
  ----------------------------------- -----------------------------------
  `attendee`                          Register, log in, browse/search
                                      events, book tickets, view own
                                      bookings, and cancel own bookings.

  `organizer`                         All attendee permissions except
                                      booking their own events.
                                      Organizers can create, update, and
                                      delete their own events.
  -----------------------------------------------------------------------

An organizer cannot book tickets for their own event. Users cannot
update or cancel resources owned by another user.

## Project Structure

The project follows a modular, layered Express architecture.

``` text
src/
├── app.ts
├── server.ts
├── config/
│   ├── db.ts
│   └── env.ts
├── middleware/
│   ├── auth.middleware.ts
│   └── error.middleware.ts
├── utils/
└── modules/
    ├── auth/
    │   ├── auth.route.ts
    │   ├── auth.controller.ts
    │   ├── auth.service.ts
    │   └── auth.repository.ts
    ├── event/
    │   ├── event.route.ts
    │   ├── event.controller.ts
    │   ├── event.service.ts
    │   └── event.repository.ts
    └── booking/
        ├── booking.route.ts
        ├── booking.controller.ts
        ├── booking.service.ts
        └── booking.repository.ts
```

The structure above describes the main organization. Actual filenames
may differ slightly in the repository.

## Live Deployment

The backend is deployed on Vercel.

**Base URL:**

``` text
[https://YOUR-VERCEL-DEPLOYMENT-URL.vercel.app](https://event-hive-gamma-eight.vercel.app/)
```

**Health check / root endpoint:**

``` http
GET /
```

Example response:

``` json
{
  "success": true,
  "message": "This is root route",
  "author": "Ibrahim"
}
```

## Local Installation and Setup

### Prerequisites

-   Node.js 22.x or later LTS version.
-   npm.
-   A PostgreSQL database (Neon, Supabase, Aiven, or local PostgreSQL).

### 1. Clone the repository

``` bash
git clone https://github.com/YOUR-GITHUB-USERNAME/YOUR-REPOSITORY.git
cd YOUR-REPOSITORY
```

### 2. Install dependencies

``` bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

``` env
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=7d
PORT=5000
```

Also include a `.env.example` file in the repository with placeholder values (never real credentials):

```env
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
PORT=5000
```

Do not commit the real `.env` file or production secrets to GitHub.

### 4. Run the development server

``` bash
npm run dev
```

The server starts using the configured `PORT`. Database tables are
initialized by the application when the server starts.

## Environment Variables

  -------------------------------------------------------------------------------------------------
  Variable                Description             Example
  ----------------------- ----------------------- -------------------------------------------------
  `DATABASE_URL`          PostgreSQL connection   `postgresql://user:password@host:5432/database`
                          string                  

  `JWT_SECRET`            Secret used to sign and Use a strong, private random value
                          verify JWTs             

  `JWT_EXPIRES_IN`        JWT expiration duration `7d`

  `PORT`                  Local server port       `5000`
  -------------------------------------------------------------------------------------------------

For Vercel, configure these values in **Project Settings → Environment
Variables**. Use a separate strong `JWT_SECRET` for production.

## Authentication

### Register

``` http
POST /api/v1/auth/signup
Content-Type: application/json
```

Request body:

``` json
{
  "name": "Sarah Connor",
  "email": "sarah@example.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

The `role` field is optional. If omitted, the account role defaults to
`attendee`. Accepted roles are `attendee` and `organizer`.

Success status: `201 Created`

### Login

``` http
POST /api/v1/auth/login
Content-Type: application/json
```

Request body:

``` json
{
  "email": "sarah@example.com",
  "password": "securePassword123"
}
```

Success status: `200 OK`

The response contains a JWT token and public user information. Use the
returned token for protected endpoints.

### Authorization header

Protected endpoints accept either format:

``` http
Authorization: Bearer YOUR_JWT_TOKEN
```

or:

``` http
Authorization: YOUR_JWT_TOKEN
```

The JWT payload contains the user's `id` and `role`.

## API Documentation

All API routes use the `/api/v1` prefix. Request and response bodies use
`snake_case` field names where applicable.

### Authentication Endpoints

  Method   Endpoint                Access   Description
  -------- ----------------------- -------- --------------------------
  `POST`   `/api/v1/auth/signup`   Public   Register a new user
  `POST`   `/api/v1/auth/login`    Public   Log in and receive a JWT

### Event Endpoints

  ----------------------------------------------------------------------------
  Method            Endpoint               Access            Description
  ----------------- ---------------------- ----------------- -----------------
  `POST`            `/api/v1/events`       Organizer         Create an event

  `GET`             `/api/v1/events`       Public            Get all events;
                                                             optional search

  `GET`             `/api/v1/events/:id`   Public            Get one event and
                                                             organizer details

  `PATCH`           `/api/v1/events/:id`   Owning organizer  Update an event

  `DELETE`          `/api/v1/events/:id`   Owning organizer  Delete an event
                                                             if it has no
                                                             confirmed
                                                             bookings
  ----------------------------------------------------------------------------

#### Create event

``` http
POST /api/v1/events
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json
```

``` json
{
  "title": "TypeScript Advanced Architecture",
  "description": "A workshop about TypeScript and modular design.",
  "category": "tech",
  "date": "2027-01-15T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500
}
```

The `organizer_id` is taken from the authenticated user's JWT, not from
the request body. `available_seats` is initialized from `total_seats`.

#### Get all events

``` http
GET /api/v1/events
```

Optional search:

``` http
GET /api/v1/events?search=TypeScript
```

Search performs a case-insensitive partial match against event titles
and descriptions. Without a search term, events are returned newest
first. An empty result returns `200 OK` with an empty `data` array.

#### Get a single event

``` http
GET /api/v1/events/:id
```

Returns the event details, including its organizer's `id`, `name`, and
`email`.

#### Update an event

``` http
PATCH /api/v1/events/:id
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json
```

Example body (send only the fields to update):

``` json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60
}
```

Allowed fields: `title`, `description`, `category`, `date`, `location`,
`total_seats`, and `price`.

When `total_seats` changes, available seats are recalculated using the
number of confirmed tickets already sold. The new total cannot be lower
than the number of confirmed tickets sold. A price update affects future
bookings; existing booking totals remain unchanged.

#### Delete an event

``` http
DELETE /api/v1/events/:id
Authorization: Bearer YOUR_JWT_TOKEN
```

An event with confirmed bookings cannot be deleted. Only the organizer
who created the event can delete it.

### Booking Endpoints

  -------------------------------------------------------------------------------------
  Method            Endpoint                        Access            Description
  ----------------- ------------------------------- ----------------- -----------------
  `POST`            `/api/v1/bookings`              Authenticated     Book event
                                                    user              tickets

  `GET`             `/api/v1/bookings`              Authenticated     Get the current
                                                    user              user's bookings

  `PATCH`           `/api/v1/bookings/:id/cancel`   Booking owner     Cancel a booking
  -------------------------------------------------------------------------------------

#### Book tickets

``` http
POST /api/v1/bookings
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json
```

``` json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

The API checks that the event exists, has not passed, and has enough
available seats. An organizer cannot book their own event. The total
price is calculated by the server using the event price and requested
ticket quantity. Available seats are reduced after a successful booking.

#### Get my bookings

``` http
GET /api/v1/bookings
Authorization: Bearer YOUR_JWT_TOKEN
```

Returns only the authenticated user's bookings, newest first. Event
details are included in each booking. If the user has no bookings, the
API returns `200 OK` with an empty `data` array.

#### Cancel a booking

``` http
PATCH /api/v1/bookings/:id/cancel
Authorization: Bearer YOUR_JWT_TOKEN
```

Only the booking owner can cancel it. A booking cannot be cancelled if
it is already cancelled or if its event has already passed. On
successful cancellation, the booked seats are returned to the event's
available seat count.

## Response Format

### Successful response

Successful responses follow this structure:

``` json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {}
}
```

Depending on the endpoint, `data` may be an object, an array, or `null`.

### Error response

``` json
{
  "success": false,
  "message": "An error occurred"
}
```

### HTTP status codes

  -----------------------------------------------------------------------
  Status                              Meaning
  ----------------------------------- -----------------------------------
  `200`                               Successful GET, PATCH, or DELETE
                                      request

  `201`                               Resource created successfully

  `400`                               Invalid input or business-rule
                                      violation

  `401`                               Missing, malformed, expired, or
                                      invalid authentication token

  `403`                               Authenticated user does not have
                                      permission

  `404`                               Requested resource does not exist

  `409`                               Duplicate email or conflicting
                                      state, such as cancelling an
                                      already-cancelled booking

  `500`                               Unexpected server or database error
  -----------------------------------------------------------------------

Raw SQL errors and stack traces should not be exposed in API responses.

## Database Design

The application uses three PostgreSQL tables:

-   **users**: Stores user details, hashed passwords, and roles.
-   **events**: Stores event information, seat capacity, price, and
    organizer reference.
-   **bookings**: Stores ticket reservations, attendee/event references,
    total price, and booking status.

The database uses primary keys, foreign keys, unique constraints, check
constraints, and required fields to protect data integrity.

## Technical Interview Video

The assignment requires answering any two of the five technical
interview questions. Each answer should be 2--4 minutes.

**Recorded topics:** 1. Role-Based Authorization (RBAC) 2. SQL Injection
and Parameterized Queries

**Video link:** `ADD-YOUR-GOOGLE-DRIVE-OR-UNLISTED-YOUTUBE-LINK`

Recording requirements: - Record in landscape (horizontal) mode. - Keep
your face fully visible. - Record in a well-lit and quiet place. -
Upload to Google Drive with **Anyone with the link** access, or upload
to YouTube as **Unlisted**.

## Author

**Kamruzzaman Ibrahim**
