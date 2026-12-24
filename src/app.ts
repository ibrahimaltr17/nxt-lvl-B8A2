import type { Application, Request, Response } from "express";
import express from "express";
import { pool } from "./config/db";
import globalErrorHandler from "./middleware/error.middleware";
import cors from "cors";
import { authRoute } from "./modules/auth/auth.route";
import auth from "./middleware/auth.middleware";
import { eventRoute } from "./modules/event/event.route";
import { bookingRoute } from "./modules/booking/booking.route";

const app: Application = express();
const corsOptions = {
  origin: "http://localhost:3000",
  optionsSuccessStatus: 200,
};
app.use(cors(corsOptions));
app.use(express.json());
app.use((req, _res, next) => {
  req.body = req.body ?? {};
  next();
});

app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "This is root route",
    author: "Ibrahim",
  });
});

app.use("/api/v1/auth", authRoute);
app.use("/api/v1/events", eventRoute);
app.use("/api/v1/bookings", bookingRoute);

app.use(globalErrorHandler);

export default app;
