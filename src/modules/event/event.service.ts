import AppError from "../../utils/error";
import { eventRepository } from "./event.repository";
import type { IUpdateEvent } from "./event.interface";

const createEvent = async (
  payLoad: {
    title: string;
    description: string;
    category: string;
    date: string;
    location: string;
    total_seats: number;
    price: number;
  },
  organizerId: number,
) => {
  const { title, description, category, date, location, total_seats, price } =
    payLoad;

  if (
    !title ||
    !description ||
    !category ||
    !date ||
    !location ||
    total_seats === undefined ||
    price === undefined
  ) {
    throw new AppError(400, "All event fields are required");
  }

  if (total_seats <= 0) {
    throw new AppError(400, "Total seats must be greater than 0");
  }

  if (price < 0) {
    throw new AppError(400, "Price cannot be negative");
  }

  const eventData = {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    available_seats: total_seats,
    price,
    organizer_id: organizerId,
  };

  const result = await eventRepository.createEventIntoDB(eventData);

  return result;
};

const getAllEvents = async (search?: string) => {
  const result = await eventRepository.getAllEventsFromDB(search);
  return result;
};


const getSingleEvent = async (id: string) => {
  const eventId = Number(id);

  if (!Number.isInteger(eventId) || eventId <= 0) {
    throw new AppError(400, "Invalid event ID");
  }

  const result = await eventRepository.getSingleEventFromDB(eventId);

  if (!result) {
    throw new AppError(404, "Event not found");
  }

  return result;
};


const updateEvent = async (
  id: string,
  payLoad: IUpdateEvent,
  organizerId: number,
) => {
  const eventId = Number(id);

  if (!Number.isInteger(eventId) || eventId <= 0) {
    throw new AppError(400, "Invalid event ID");
  }

  const event = await eventRepository.getSingleEventFromDB(eventId);

  if (!event) {
    throw new AppError(404, "Event not found");
  }

  if (event.organizer_id !== organizerId) {
    throw new AppError(403, "You are not allowed to update this event");
  }

  const allowedFields = [
    "title",
    "description",
    "category",
    "date",
    "location",
    "total_seats",
    "price",
  ];

  const providedFields = Object.keys(payLoad);

  if (providedFields.length === 0) {
    throw new AppError(400, "At least one field is required");
  }

  if (providedFields.some((field) => !allowedFields.includes(field))) {
    throw new AppError(400, "Invalid update field");
  }

  const textFields = [
    "title",
    "description",
    "category",
    "date",
    "location",
  ] as const;

  for (const field of textFields) {
    const value = payLoad[field];

    if (
      value !== undefined &&
      (typeof value !== "string" || !value.trim())
    ) {
      throw new AppError(400, `${field} must be a non-empty string`);
    }
  }

  if (payLoad.total_seats !== undefined) {
    if (
      !Number.isInteger(payLoad.total_seats) ||
      payLoad.total_seats <= 0
    ) {
      throw new AppError(400, "Total seats must be greater than 0");
    }
  }

  if (
    payLoad.price !== undefined &&
    (typeof payLoad.price !== "number" || payLoad.price < 0)
  ) {
    throw new AppError(400, "Price cannot be negative");
  }

  const result = await eventRepository.updateEventIntoDB(
    eventId,
    payLoad,
  );

  if (!result) {
    throw new AppError(
      400,
      "Total seats cannot be less than confirmed booked tickets",
    );
  }

  return result;
};

const deleteEvent = async (id: string, organizerId: number) => {
  const eventId = Number(id);

  if (!Number.isInteger(eventId) || eventId <= 0) {
    throw new AppError(400, "Invalid event ID");
  }

  const event = await eventRepository.getSingleEventFromDB(eventId);

  if (!event) {
    throw new AppError(404, "Event not found");
  }

  if (event.organizer_id !== organizerId) {
    throw new AppError(403, "You are not allowed to delete this event");
  }

  const result = await eventRepository.deleteEventFromDB(eventId);

  if (!result) {
    throw new AppError(
      400,
      "Cannot delete an event with confirmed bookings",
    );
  }

  return null;
};

export const eventService = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent
  
};
