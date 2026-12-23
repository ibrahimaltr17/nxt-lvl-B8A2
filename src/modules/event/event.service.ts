import AppError from "../../utils/error";
import { eventRepository } from "./event.repository";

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


export const eventService = {
  createEvent,
  getAllEvents,
  getSingleEvent
  
};
