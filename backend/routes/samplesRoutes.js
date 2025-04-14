import express from "express";
import {
  getSamples,
  getUserSamples,
  addSamples,
  deleteSamples,
  updateSamples,
  addSamplesResult,
  scheduleSample,
  getSampleByExmrn,
  
} from "../controllers/samplesController.js";
import auth from "../middlewares/auth.js";

// Creating an instance of Express router
const router = express.Router();

// Get all sample route
router.get("/", getSamples);

// Get user's sample route
router.get("/user", auth, getUserSamples);

// Add new sample route
router.post("/", auth, addSamples);

// Report Route

router.get('/search/:exmrn', auth, getSampleByExmrn);

// Delete sample route
router.delete("/:id", auth, deleteSamples);

// Update sample route
router.put("/:id", auth, updateSamples);

// Authorize sample route
router.patch('/:id/result', auth, addSamplesResult); // Specific result endpoint

router.post("/", auth, scheduleSample);

export { router as sampleRoutes };
