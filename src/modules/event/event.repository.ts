
import { pool } from "../../config/db";
import type { IEvent, IUpdateEvent } from "./event.interface";

const createEventIntoDB = async (
  payLoad: IEvent & {
    available_seats: number;
    organizer_id: number;
  },
) => {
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

const updateEventIntoDB = async (
  id: number,
  payLoad: IUpdateEvent,
) => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
  } = payLoad;

  const result = await pool.query(
    `
      UPDATE events
      SET
        title = COALESCE($1, title),
        description = COALESCE($2, description),
        category = COALESCE($3, category),
        date = COALESCE($4, date),
        location = COALESCE($5, location),
        total_seats = COALESCE($6, total_seats),
        available_seats = CASE
          WHEN $6::INTEGER IS NOT NULL THEN
            $6 - (
              SELECT COALESCE(SUM(tickets_booked), 0)
              FROM bookings
              WHERE event_id = $8
              AND status = 'confirmed'
            )
          ELSE available_seats
        END,
        price = COALESCE($7, price),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $8
        AND (
          $6::INTEGER IS NULL
          OR $6 >= (
            SELECT COALESCE(SUM(tickets_booked), 0)
            FROM bookings
            WHERE event_id = $8
            AND status = 'confirmed'
          )
        )
      RETURNING *
    `,
    [
      title ?? null,
      description ?? null,
      category ?? null,
      date ?? null,
      location ?? null,
      total_seats ?? null,
      price ?? null,
      id,
    ],
  );

  return result.rows[0];
};

const deleteEventFromDB = async (id: number) => {
  const result = await pool.query(
    `
      DELETE FROM events
      WHERE id = $1
      AND NOT EXISTS (
        SELECT 1
        FROM bookings
        WHERE event_id = $1
        AND status = 'confirmed'
      )
      RETURNING *
    `,
    [id],
  );

  return result.rows[0];
};

export const eventRepository = {
  createEventIntoDB,
  getAllEventsFromDB,
  getSingleEventFromDB,
  updateEventIntoDB,
  deleteEventFromDB
};
