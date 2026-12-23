import type { Request, Response, NextFunction } from "express";
import { eventService } from "./event.service";
import AppError from "../../utils/error";
import type { IUpdateEvent } from "./event.interface";

const createEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const organizerId = req.user?.id;

    if (!organizerId) {
      throw new AppError(401, "Unauthorized access");
    }

    const result = await eventService.createEvent(req.body, organizerId);

    res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getAllEvents = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const search = req.query.search as string | undefined;

    const result = await eventService.getAllEvents(search);

    res.status(200).json({
      success: true,
      message: "Events retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getSingleEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id = req.params.id;

    if (typeof id !== "string") {
      throw new AppError(400, "Invalid event ID");
    }

    const result = await eventService.getSingleEvent(id);

    res.status(200).json({
      success: true,
      message: "Event retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const updateEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id = req.params.id;

    if (typeof id !== "string") {
      throw new AppError(400, "Invalid event ID");
    }

    const organizerId = req.user?.id;

    if (!organizerId) {
      throw new AppError(401, "Unauthorized access");
    }

    const payLoad: IUpdateEvent = req.body;

    const result = await eventService.updateEvent(
      id,
      payLoad,
      organizerId,
    );

    res.status(200).json({
      success: true,
      message: "Event updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const deleteEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id = req.params.id;

    if (typeof id !== "string") {
      throw new AppError(400, "Invalid event ID");
    }

    const organizerId = req.user?.id;

    if (!organizerId) {
      throw new AppError(401, "Unauthorized access");
    }

    await eventService.deleteEvent(id, organizerId);

    res.status(200).json({
      success: true,
      message: "Event deleted successfully",
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

export const eventController = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent
};
