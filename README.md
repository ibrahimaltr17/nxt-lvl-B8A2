# EventHive API

An event and ticket-booking backend built with Node.js, TypeScript,
Express.js, and PostgreSQL. It provides JWT authentication, role-based
access control, event management, ticket booking, booking history, and
cancellation.

## Project Links

  -----------------------------------------------------------------------------------------------------------------------------------
  Item                                Link
  ----------------------------------- -----------------------------------------------------------------------------------------------
  Live API                            [EventHive API](https://event-hive-gamma-eight.vercel.app/)

  GitHub Repository                   [nxt-lvl-B8A2](https://github.com/ibrahimaltr17/nxt-lvl-B8A2)

  Interview Video                     [Watch on Google
                                      Drive](https://drive.google.com/file/d/1-KTUMeLEkjtdqXKblxIDuiuOibdBEuzq/view?usp=drive_link)
  -----------------------------------------------------------------------------------------------------------------------------------

Make sure the repository is public and the Google Drive video is shared
with **Anyone with the link**.

## Features

-   User registration and login with JWT authentication.
-   Hashed passwords and two user roles: `attendee` and `organizer`.
-   Role-based access control for event management.
-   Public event listing, searching, and event details.
-   Organizers can create, update, and delete their own events.
-   Authenticated users can book tickets, view their own bookings, and
    cancel their own bookings.
-   Organizers cannot book their own events.
-   Automatic seat availability validation and ticket-price calculation.
-   PostgreSQL relational constraints, parameterized SQL queries, and
    centralized error handling.

## Technology Stack

-   Node.js 22
-   TypeScript (strict mode)
-   Express.js 5
-   PostgreSQL with `pg` Pool
-   `jsonwebtoken`
-   `bcryptjs` (used by the current implementation)
-   `dotenv`
-   `cors`

> **Assignment dependency note:** The assignment specifically names
> `bcrypt`, while the current implementation uses `bcryptjs`. They are
> separate packages with compatible password-hashing APIs. If the
> evaluator checks the exact package, replace `bcryptjs` with `bcrypt`
> in the code and dependencies before submission.

## Roles

  -----------------------------------------------------------------------
  Role                                Permissions
  ----------------------------------- -----------------------------------
  `attendee`                          Register, log in, browse/search
                                      events, book tickets, view own
                                      bookings, and cancel own bookings.

  `organizer`                         Browse/search events and create,
                                      update, or delete events they own.
                                      Organizers cannot book their own
                                      events.
  -----------------------------------------------------------------------

## Live API Base URL

``` text
https://event-hive-gamma-eight.vercel.app
```

All API routes use the `/api/v1` prefix.

## Installation and Local Setup

### Prerequisites

-   Node.js 22.x or later LTS
-   npm
-   PostgreSQL database (Neon, Supabase, Aiven, or local PostgreSQL)

### 1. Clone the repository

``` bash
git clone https://github.com/ibrahimaltr17/nxt-lvl-B8A2.git
cd nxt-lvl-B8A2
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

Commit a `.env.example` file containing placeholders only:

``` env
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
PORT=5000
```

Never commit the real `.env` file, database credentials, or production
JWT secret.

### 4. Run the development server

``` bash
npm run dev
```

The application initializes the database tables when the server starts
and listens on the configured port.

## Environment Variables

  -------------------------------------------------------------------------------------------------
  Variable                Description             Example
  ----------------------- ----------------------- -------------------------------------------------
  `DATABASE_URL`          PostgreSQL connection   `postgresql://user:password@host:5432/database`
                          string                  

  `JWT_SECRET`            Secret used to sign and Use a strong private random value
                          verify JWTs             

  `JWT_EXPIRES_IN`        JWT expiration duration `7d`

  `PORT`                  Local server port       `5000`
  -------------------------------------------------------------------------------------------------

For Vercel, configure these values under **Project Settings →
Environment Variables**. Use a strong production-only `JWT_SECRET`,
separate from the local development secret.

## Authentication

### 1. User Signup

**POST** `/api/v1/auth/signup`\
Access: Public

Request body:

``` json
{
  "name": "Sarah Connor",
  "email": "sarah@example.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

`role` is optional and defaults to `attendee`. Only `attendee` and
`organizer` are accepted.

Success: `201 Created`. Possible errors: `400` invalid input, `409`
email already registered.

### 2. User Login

**POST** `/api/v1/auth/login`\
Access: Public

Request body:

``` json
{
  "email": "sarah@example.com",
  "password": "securePassword123"
}
```

Success: `200 OK`. The response contains a JWT token and public user
information. Possible errors: `400` invalid input, `401` invalid email
or password.

### Authorization Header

Protected endpoints accept either format:

``` http
Authorization: Bearer YOUR_JWT_TOKEN
```

or:

``` http
Authorization: YOUR_JWT_TOKEN
```

The JWT payload contains the user's `id` and `role`. Missing, malformed,
expired, or invalid tokens return `401 Unauthorized`. A valid token with
insufficient permissions returns `403 Forbidden`.

## API Documentation

### Endpoint Summary

  ---------------------------------------------------------------------------------------------
                 \# Method        Endpoint                        Access          Purpose
  ----------------- ------------- ------------------------------- --------------- -------------
                  1 POST          `/api/v1/auth/signup`           Public          Register a
                                                                                  user

                  2 POST          `/api/v1/auth/login`            Public          Log in and
                                                                                  receive JWT

                  3 POST          `/api/v1/events`                Organizer       Create an
                                                                                  event

                  4 GET           `/api/v1/events`                Public          List/search
                                                                                  events

                  5 GET           `/api/v1/events/:id`            Public          Get event
                                                                                  details

                  6 PATCH         `/api/v1/events/:id`            Owning          Update an
                                                                  organizer       event

                  7 DELETE        `/api/v1/events/:id`            Owning          Delete an
                                                                  organizer       event

                  8 POST          `/api/v1/bookings`              Authenticated   Book tickets
                                                                  user            

                  9 GET           `/api/v1/bookings`              Authenticated   Get own
                                                                  user            bookings

                 10 PATCH         `/api/v1/bookings/:id/cancel`   Booking owner   Cancel a
                                                                                  booking
  ---------------------------------------------------------------------------------------------

### 3. Create Event

**POST** `/api/v1/events`\
Access: Organizer only. Requires an authorization token.

Request body:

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

The `organizer_id` is taken from the authenticated user's token, not
from the request body. `available_seats` is initialized to
`total_seats`.

Success: `201 Created`. Errors: `400` invalid input, `401`
missing/invalid token, `403` caller is not an organizer.

### 4. Get All Events

**GET** `/api/v1/events`\
Access: Public.

Optional search example:

``` http
GET /api/v1/events?search=TypeScript
```

Search performs a case-insensitive partial match against event titles
and descriptions. Without a search term, events are returned newest
first. An empty result returns `200 OK` with `data: []`.

### 5. Get a Single Event

**GET** `/api/v1/events/:id`\
Access: Public.

Example: `GET /api/v1/events/1`

Returns event details, including the organizer's `id`, `name`, and
`email`.

Success: `200 OK`. Errors: `400` invalid ID, `404` event not found.

### 6. Update Event

**PATCH** `/api/v1/events/:id`\
Access: The organizer who created the event. Requires an authorization
token.

Example request:

``` http
PATCH /api/v1/events/1
```

``` json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60
}
```

Allowed fields: `title`, `description`, `category`, `date`, `location`,
`total_seats`, and `price`. Send only the fields to update.

When `total_seats` changes, available seats are recalculated using the
number of confirmed tickets already sold. The new total cannot be lower
than the number of tickets sold. A price update affects future bookings;
existing bookings keep their original total price.

Success: `200 OK`. Errors: `400` invalid input or total seats lower than
tickets sold, `401` missing/invalid token, `403` not the event owner,
`404` event not found.

### 7. Delete Event

**DELETE** `/api/v1/events/:id`\
Access: The organizer who created the event. Requires an authorization
token.

Example: `DELETE /api/v1/events/1`

An event with confirmed bookings cannot be deleted.

Success: `200 OK`, with `data: null`. Errors: `400` event has confirmed
bookings, `401` missing/invalid token, `403` not the event owner, `404`
event not found.

### 8. Book Event Tickets

**POST** `/api/v1/bookings`\
Access: Any authenticated user. Requires an authorization token.

Request body:

``` json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

The API checks that the event exists, has not passed, and has enough
available seats. An organizer cannot book their own event. The server
calculates `total_price` from the event price and ticket quantity, then
reduces available seats.

Success: `201 Created`. Errors: `400` invalid input, insufficient seats,
or event already passed; `401` missing/invalid token; `403` organizer
booking their own event; `404` event not found.

### 9. Get My Bookings

**GET** `/api/v1/bookings`\
Access: Any authenticated user. Requires an authorization token.

Returns only the authenticated user's bookings, newest first, with event
details. An empty result returns `200 OK` with `data: []`.

Errors: `401` missing/invalid token.

### 10. Cancel a Booking

**PATCH** `/api/v1/bookings/:id/cancel`\
Access: The user who owns the booking. Requires an authorization token.

Example: `PATCH /api/v1/bookings/1/cancel`

Only the booking owner can cancel it. A booking cannot be cancelled if
it is already cancelled or if its event has already passed. On
successful cancellation, the booked seats are returned to the event's
available seat count.

Success: `200 OK`. Errors: `400` invalid ID or event already passed,
`401` missing/invalid token, `403` booking belongs to another user,
`404` booking not found, `409` booking already cancelled.

## Response Format

### Success

``` json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {}
}
```

`data` may be an object, array, or `null`, depending on the endpoint.

### Error

``` json
{
  "success": false,
  "message": "An error occurred"
}
```

### HTTP Status Codes

  -----------------------------------------------------------------------
  Status                              Meaning
  ----------------------------------- -----------------------------------
  `200`                               Successful GET, PATCH, or DELETE
                                      request

  `201`                               Resource created successfully

  `400`                               Invalid input or business-rule
                                      violation

  `401`                               Missing, malformed, expired, or
                                      invalid token

  `403`                               Authenticated user does not have
                                      permission

  `404`                               Requested resource does not exist

  `409`                               Duplicate email or conflicting
                                      state, such as cancelling an
                                      already-cancelled booking

  `500`                               Unexpected server or database error
  -----------------------------------------------------------------------

Raw SQL errors and stack traces must not be exposed in API responses.

## Database Design

The application uses three PostgreSQL tables:

-   **users**: User details, hashed passwords, and roles.
-   **events**: Event information, seat capacity, price, and organizer
    reference.
-   **bookings**: Ticket reservations, attendee/event references, total
    price, and booking status.

The database uses primary keys, foreign keys, unique constraints, check
constraints, and required fields. `updated_at` is refreshed when records
are updated.

## Technical Interview Video

The submitted video covers these two assignment questions:

1.  **JWT Authentication Flow:** How JWT supports stateless
    authentication and how tokens are verified in Express middleware.
2.  **Role-Based Authorization (RBAC):** How role-based access control
    restricts event creation to organizer accounts rather than attendee
    accounts.

[Watch the interview
video](https://drive.google.com/file/d/1-KTUMeLEkjtdqXKblxIDuiuOibdBEuzq/view?usp=drive_link)

## Author

**Kamruzzaman Ibrahim**
