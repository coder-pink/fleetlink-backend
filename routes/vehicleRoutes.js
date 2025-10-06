import express from "express";
import { addVehicle, getVehicles, getAvailableVehicles, updateVehicles, deleteVehicle } from "../controllers/vehicleController.js";


const router = express.Router();


router.post("/", addVehicle);
router.get("/", getVehicles);
router.put("/:id", updateVehicles);
router.delete("/:id", deleteVehicle);
router.get("/available", getAvailableVehicles);

export default router;
