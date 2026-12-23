import { pool } from "../../config/db";

const createEventIntoDB = async (payLoad: {
  title: string;
  description: string;
  category: string;
  date: string;
  location: string;
  total_seats: number;
  available_seats: number;
  price: number;
  organizer_id: number;
}) => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    available_seats,
    price,
    organizer_id,
  } = payLoad;

  const result = await pool.query(
    `
      INSERT INTO events (
        title,
        description,
        category,
        date,
        location,
        total_seats,
        available_seats,
        price,
        organizer_id
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price,
      organizer_id,
    ],
  );

  return result.rows[0];
};

const getAllEventsFromDB = async (search?: string) => {
  const searchTerm = search?.trim();

  const result = await pool.query(
    searchTerm
      ? `
        SELECT *
        FROM events
        WHERE title ILIKE $1 OR description ILIKE $1
        ORDER BY created_at DESC
      `
      : `
        SELECT *
        FROM events
        ORDER BY created_at DESC
      `,
    searchTerm ? [`%${searchTerm}%`] : [],
  );

  return result.rows;
};

const getSingleEventFromDB = async (id: number) => {
  const result = await pool.query(
    `
      SELECT
        events.*,
        json_build_object(
          'id', users.id,
          'name', users.name,
          'email', users.email
        ) AS organizer
      FROM events
      JOIN users ON events.organizer_id = users.id
      WHERE events.id = $1
    `,
    [id],
  );

  return result.rows[0];
};


const getEventForUpdateFromDB = async (id: number) => {
  const result = await pool.query(
    `
      SELECT
        events.*,
        COALESCE(SUM(bookings.tickets_booked), 0) AS confirmed_tickets
      FROM events
      LEFT JOIN bookings
        ON events.id = bookings.event_id
        AND bookings.status = 'confirmed'
      WHERE events.id = $1
      GROUP BY events.id
    `,
    [id],
  );

  return result.rows[0];
};


export const eventRepository = {
  createEventIntoDB,
  getAllEventsFromDB,
  getSingleEventFromDB,
  getEventForUpdateFromDB
};
