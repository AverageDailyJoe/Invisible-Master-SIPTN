import express from "express";
import mongoose from "mongoose";
import { sampleRoutes } from "./routes/samplesRoutes.js";
import { usersRoutes } from "./routes/usersRoutes.js";

import http from 'http'
import { reportRoutes } from "./routes/reportRoutes.js";
import { approveRoutes } from "./routes/approveRoutes.js";
import { authorizeRoutes } from "./routes/authorizeRoutes.js";
import { sendRoutes } from "./routes/sendRoutes.js";
import { hasilRoutes } from "./routes/hasilRoutes.js";

// Initializing Express app
const app = express();

// Middleware to receive JSON
app.use(express.json());

// Adding the API end-points and the route handlers
app.use("/api/samples", sampleRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/report", reportRoutes);
app.use("/api/samples", authorizeRoutes)
app.use("/api/samples", approveRoutes)
app.use("/api/samples", sendRoutes)
app.use("/api/hasil", hasilRoutes)

// Connecting to MongoDB using Mongoose
mongoose.connect('mongodb://127.0.0.1:27017/server',)
  .then(() => {
    console.log("Koneksi Sukes");
    
    // Listening to requests if DB connection is successful
    app.listen(4000, "localhost", () => console.log("Listening to port 4000"));
  })
  .catch((err) => console.log(err));
