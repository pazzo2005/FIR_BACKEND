import express from "express";
import dotenv from "dotenv";
import path from "path";
import firRoutes from "./routes/firRoutes.js";

dotenv.config();

const app = express();
app.use(express.json());

// mount FIR routes
app.use("/fir", firRoutes);

// (your other routes/middlewares)
export default app;
