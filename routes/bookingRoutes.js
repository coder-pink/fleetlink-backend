import express from "express";
import { createBooking, cancelBooking, getBookingsByCustomer, getAllBookings } from "../controllers/bookingController.js";

const router = express.Router();


router.get("/",getBookingsByCustomer)
router.post("/", createBooking);
router.delete("/:id", cancelBooking);
router.get("/admin", getAllBookings);


export default router;
