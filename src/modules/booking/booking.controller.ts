import type { Request, Response, NextFunction } from "express";
import { bookingService } from "./booking.service";
import AppError from "../../utils/error";

const createBooking = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const attendeeId = req.user?.id;

    if (!attendeeId) {
      throw new AppError(401, "Unauthorized access");
    }

    const result = await bookingService.createBooking(
      req.body,
      attendeeId,
    );

    res.status(201).json({
      success: true,
      message: "Booking created successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getMyBookings = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const attendeeId = req.user?.id;

    if (!attendeeId) {
      throw new AppError(401, "Unauthorized access");
    }

    const result = await bookingService.getMyBookings(attendeeId);

    res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const cancelBooking = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id = req.params.id;

    if (typeof id !== "string") {
      throw new AppError(400, "Invalid booking ID");
    }

    const attendeeId = req.user?.id;

    if (!attendeeId) {
      throw new AppError(401, "Unauthorized access");
    }

    await bookingService.cancelBooking(id, attendeeId);

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

export const bookingController = {
  createBooking,
  getMyBookings,
  cancelBooking,
};