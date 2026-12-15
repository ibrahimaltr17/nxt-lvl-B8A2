import express, { type Request, type Response } from "express";
import config from "./config";

const app = express();
const port = config.port;

// Middleware
app.use(express.json());

app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "This is root route",
    author: "Ibrahim",
  });
});

app.post("/", async (req: Request, res: Response) => {
  console.log(req.body);

  res.status(200).json({
    success: true,
    message: "Data received successfully",
    data: req.body,
  });
});

app.listen(port, () => {
  console.log(`The Express server is running on port ${config.port}`);
});