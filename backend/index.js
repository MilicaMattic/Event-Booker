import dotenv from "dotenv";
dotenv.config(); // Ova komanda čita .env fajl i postavlja varijable

import express from "express";
import cors from "cors";
import eventRoutes from "./routes/eventRoutes.js";
import commentRoutes from "./routes/commentRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import rsvpRoutes from "./routes/rsvpRoutes.js";

const app = express();
const port = 3001;

app.use(cors());
app.use(express.json());

app.use("/api/event", eventRoutes);
app.use("/api/comment", commentRoutes);
app.use("/api/category", categoryRoutes);
app.use("/api/user", userRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/rsvp", rsvpRoutes);

app.listen(port, () => {
  console.log(`Server radi na http://localhost:${port}`);
});
