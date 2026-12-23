import AppError from "../../utils/error";
import { bookingRepository } from "./booking.repository";

const createBooking = async (
  payLoad: {
    event_id: number;
    tickets_booked: number;
  },
  attendeeId: number,
) => {
  const { event_id, tickets_booked } = payLoad;

  if (!Number.isInteger(event_id) || event_id <= 0) {
    throw new AppError(400, "Invalid event ID");
  }

  if (!Number.isInteger(tickets_booked) || tickets_booked <= 0) {
    throw new AppError(400, "Tickets booked must be greater than 0");
  }

  const event = await bookingRepository.getEventForBookingFromDB(event_id);

  if (!event) {
    throw new AppError(404, "Event not found");
  }

  if (event.organizer_id === attendeeId) {
    throw new AppError(403, "Organizer cannot book their own event");
  }

  if (new Date(event.date).getTime() <= Date.now()) {
    throw new AppError(400, "Cannot book a past event");
  }

  if (event.available_seats < tickets_booked) {
    throw new AppError(400, "Not enough available seats");
  }

  const total_price = Number(event.price) * tickets_booked;

  const result = await bookingRepository.createBookingIntoDB({
    event_id,
    attendee_id: attendeeId,
    tickets_booked,
    total_price,
  });

  if (!result) {
    throw new AppError(400, "Not enough available seats");
  }

  return result;
};

const getMyBookings = async (attendeeId: number) => {
  const result = await bookingRepository.getMyBookingsFromDB(attendeeId);

  return result;
};

const cancelBooking = async (id: string, attendeeId: number) => {
  const bookingId = Number(id);

  if (!Number.isInteger(bookingId) || bookingId <= 0) {
    throw new AppError(400, "Invalid booking ID");
  }

  const booking = await bookingRepository.getSingleBookingFromDB(bookingId);

  if (!booking) {
    throw new AppError(404, "Booking not found");
  }


  if (booking.attendee_id !== attendeeId) {
    throw new AppError(403, "You are not allowed to cancel this booking");
  }

  if (booking.status === "cancelled") {
    throw new AppError(409, "Booking is already cancelled");
  }

  if (new Date(booking.event_date).getTime() <= Date.now()) {
    throw new AppError(400, "Cannot cancel booking for a past event");
  }

  const result = await bookingRepository.cancelBookingIntoDB(
    bookingId,
    attendeeId,
  );

  if (!result) {
    throw new AppError(409, "Booking is already cancelled");
  }

  return result;
};

export const bookingService = {
  createBooking,
  getMyBookings,
  cancelBooking,
};
