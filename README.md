# EventHive API

EventHive is an event and ticket-booking backend built with Node.js,
TypeScript, Express, and PostgreSQL. Users can browse events, book
tickets, and manage their bookings. Organizers can manage the events
they create.

## Project Links

-   **Live API:** https://event-hive-gamma-eight.vercel.app/
-   **GitHub Repository:** https://github.com/ibrahimaltr17/nxt-lvl-B8A2
-   **Interview Video:**
    https://drive.google.com/file/d/1-KTUMeLEkjtdqXKblxIDuiuOibdBEuzq/view?usp=drive_link

## Features

-   User signup and login with JWT authentication
-   Two user roles: `attendee` and `organizer`
-   Public event listing, searching, and details
-   Organizers can create, update, and delete their own events
-   Users can book tickets, view their bookings, and cancel bookings
-   Seat availability and booking price are handled by the API
-   Protected routes with role-based authorization

## Technologies

-   Node.js
-   TypeScript
-   Express.js
-   PostgreSQL (`pg`)
-   JSON Web Token (`jsonwebtoken`)
-   `bcryptjs`
-   `dotenv`
-   `cors`


## API Documentation

**Base URL:** `https://event-hive-gamma-eight.vercel.app`

All endpoints use the `/api/v1` prefix.

### Authentication

#### Sign Up

`POST /api/v1/auth/signup`

Access: Public

Request body:

``` json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "attendee"
}
```

`role` is optional. If omitted, the account is created as an `attendee`.
Available roles are `attendee` and `organizer`.

#### Login

`POST /api/v1/auth/login`

Access: Public

Request body:

``` json
{
  "email": "john@example.com",
  "password": "password123"
}
```

A successful login returns a JWT token and user information.

### Authorization

Send the token with protected requests using the `Authorization` header:

``` http
Authorization: Bearer YOUR_JWT_TOKEN
```

The API also accepts the token without the `Bearer` prefix.

### Events

#### Create an Event

`POST /api/v1/events`

Access: Organizer

Request body:

``` json
{
  "title": "Web Development Workshop",
  "description": "A practical workshop on modern web development.",
  "category": "technology",
  "date": "2027-03-15T10:00:00.000Z",
  "location": "Dhaka, Bangladesh",
  "total_seats": 50,
  "price": 500
}
```

The organizer ID is taken from the authenticated user's token. Available
seats are initialized using `total_seats`.

#### Get All Events

`GET /api/v1/events`

Access: Public

Returns the list of events.

Optional search:

`GET /api/v1/events?search=workshop`

#### Get a Single Event

`GET /api/v1/events/:id`

Access: Public

Example: `GET /api/v1/events/1`

#### Update an Event

`PATCH /api/v1/events/:id`

Access: The organizer who created the event

Example: `PATCH /api/v1/events/1`

Request body (send only the fields to update):

``` json
{
  "title": "Advanced Web Development Workshop",
  "price": 700
}
```

#### Delete an Event

`DELETE /api/v1/events/:id`

Access: The organizer who created the event

Example: `DELETE /api/v1/events/1`

An event cannot be deleted while it has confirmed bookings.

### Bookings

#### Book Tickets

`POST /api/v1/bookings`

Access: Authenticated users

Request body:

``` json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

The API checks event availability and calculates the total price. An
organizer cannot book their own event.

#### Get My Bookings

`GET /api/v1/bookings`

Access: Authenticated users

Returns the bookings of the currently authenticated user.

#### Cancel a Booking

`PATCH /api/v1/bookings/:id/cancel`

Access: The user who made the booking

Example: `PATCH /api/v1/bookings/1/cancel`

A booking can only be cancelled by its owner. When a booking is
cancelled, the booked seats are added back to the event's available
seats.

## Response Format

Successful response:

``` json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

Error response:

``` json
{
  "success": false,
  "message": "Something went wrong"
}
```
