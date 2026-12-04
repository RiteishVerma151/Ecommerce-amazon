import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import mainRouter from "./routes/main.routes.js";
import cookieParser from "cookie-parser";

import dns from "dns";

const app = express();

app.use(express.json());

app.use(cookieParser());

app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://ecommerce-amazon-umber.vercel.app",
    ],
    credentials: true,
  }),
);

// const corsConfig = {
//     origin: [
//         "http://localhost:5173",
//         "https://ajio-clone-frontend-alpha.vercel.app"
//     ],
//     credentials: true
// };

// app.use(cors(corsConfig));

dotenv.config();

dns.setServers(["8.8.8.8", "1.1.1.1"]);

app.use("/api", mainRouter);

app.get("/", (req, res) => {
  res.send("Hello from backend.");
});

mongoose
  .connect(process.env.MONGO_URI)

  .then(() => console.log("Connected to MongoDB"))

  .catch((error) => console.log(error));

const PORT = process.env.PORT || 8000;

app.listen(PORT, () => console.log(`server is running on port ${PORT}.`));
