import { pool } from "../../config/db";

const getEventForBookingFromDB = async (eventId: number) => {
  const event = await pool.query(
    `
      SELECT
        id,
        organizer_id,
        date,
        price,
        available_seats
      FROM events
      WHERE id = $1
    `,
    [eventId],
  );

  return event.rows[0];
};

const createBookingIntoDB = async (payLoad: {
  event_id: number;
  attendee_id: number;
  tickets_booked: number;
  total_price: number;
}) => {
  const { event_id, attendee_id, tickets_booked, total_price } = payLoad;

  const seatResult = await pool.query(
    `
      UPDATE events
      SET
        available_seats = available_seats - $1,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      AND available_seats >= $1
      RETURNING id
    `,
    [tickets_booked, event_id],
  );

  if (seatResult.rows.length === 0) {
    return null;
  }

  const result = await pool.query(
    `
      INSERT INTO bookings (
        event_id,
        attendee_id,
        tickets_booked,
        total_price
      )
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `,
    [event_id, attendee_id, tickets_booked, total_price],
  );

  return result.rows[0];
};

const getMyBookingsFromDB = async (attendeeId: number) => {
  const result = await pool.query(
    `
      SELECT
        bookings.id,
        json_build_object(
          'id', events.id,
          'title', events.title,
          'date', events.date,
          'location', events.location
        ) AS event,
        bookings.tickets_booked,
        bookings.total_price,
        bookings.status,
        bookings.created_at
      FROM bookings
      JOIN events ON bookings.event_id = events.id
      WHERE bookings.attendee_id = $1
      ORDER BY bookings.created_at DESC
    `,
    [attendeeId],
  );

  return result.rows;
};

const getSingleBookingFromDB = async (id: number) => {
  const result = await pool.query(
    `
      SELECT
        bookings.*,
        events.date AS event_date
      FROM bookings
      JOIN events ON bookings.event_id = events.id
      WHERE bookings.id = $1
    `,
    [id],
  );

  return result.rows[0];
};

const cancelBookingIntoDB = async (id: number, attendeeId: number) => {
  const result = await pool.query(
    `
      UPDATE bookings
      SET status = 'cancelled',
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
        AND attendee_id = $2
        AND status = 'confirmed'
      RETURNING *
    `,
    [id, attendeeId],
  );

  if (result.rows.length === 0) return null;

  const booking = result.rows[0];

  await pool.query(
    `
      UPDATE events
      SET available_seats = available_seats + $1,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
    `,
    [booking.tickets_booked, booking.event_id],
  );

  return booking;
};

export const bookingRepository = {
  getEventForBookingFromDB,
  createBookingIntoDB,
  getMyBookingsFromDB,
  getSingleBookingFromDB,
  cancelBookingIntoDB,
};
