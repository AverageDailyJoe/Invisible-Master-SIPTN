import express from "express";
import auth from "../middlewares/auth.js";
import { approvisasiSamples, rejectSamples } from '../controllers/samplesController.js';

const router = express.Router();

// Rute PUT untuk otorisasi sampel
router.put('/:mrn/approve', auth, approvisasiSamples);

router.put('/:mrn/reject', auth, rejectSamples);

export { router as approveRoutes };
