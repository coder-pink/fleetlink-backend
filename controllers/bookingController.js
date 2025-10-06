import Booking from "../models/Booking.js";
import Vehicle from "../models/Vehicle.js";

/**
 ride duration
 */
const calculateRideDuration = (fromPincode, toPincode) => {
  return Math.abs(parseInt(toPincode) - parseInt(fromPincode)) % 24;
};

/**
{ vehicleId, fromPincode, toPincode, startTime, customerId }
 */
export const createBooking = async (req, res) => {
  try {
    const { vehicleId, fromPincode, toPincode, startTime, customerId } = req.body;

    // Validate required fields
    if (!vehicleId || !fromPincode || !toPincode || !startTime || !customerId) {
      return res.status(400).json({ error: "All fields are required" });
    }

    // Validate vehicle exists
    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle) {
      return res.status(404).json({ error: "Vehicle not found" });
    }

    // Calculate booking times
    const start = new Date(startTime);
    if (isNaN(start.getTime())) {
      return res.status(400).json({ error: "Invalid startTime format" });
    }

    const estimatedRideDurationHours = calculateRideDuration(fromPincode, toPincode);
    const endTime = new Date(start.getTime() + estimatedRideDurationHours * 60 * 60 * 1000);

    // Conflict checking to ensure no overlapping booking exists
    const conflict = await Booking.findOne({
      vehicleId,
      $or: [
        { startTime: { $lt: endTime }, endTime: { $gt: start } }
      ]
    });

    if (conflict) {
      return res.status(409).json({ error: "Vehicle is already booked in this time window" });
    }

    // Create booking
    const booking = new Booking({
      vehicleId,
      fromPincode,
      toPincode,
      startTime: start,
      endTime,
      customerId
    });

    const savedBooking = await booking.save();
    return res.status(201).json(savedBooking);

  } catch (err) {
    console.error("Error creating booking:", err);
    return res.status(500).json({ error: "Server error" });
  }
};






export const cancelBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const booking = await Booking.findByIdAndDelete(id);

    if (!booking) {
      return res.status(404).json({ error: "Booking not found" });
    }

    return res.status(200).json({ message: "Booking cancelled successfully" });
  } catch (err) {
    console.error("Error cancelling booking:", err);
    return res.status(500).json({ error: "Server error" });
  }
};


export const getBookingsByCustomer = async (req, res) => {
  try {
    const { customerId } = req.query;
    if (!customerId) {
      return res.status(400).json({ error: "customerId query parameter is required" });
    } 

    const bookings = await Booking.find({ customerId }).populate('vehicleId');
    return res.status(200).json(bookings);
  } catch (err) {
    console.error("Error fetching bookings:", err);
    return res.status(500).json({ error: "Server error" });
  } 
};


// admin parts

export const getAllBookings =  async (req, res) => {

   try {
    const { status } = req.query;
    const query = status ? { status } : {};

    const bookings = await Booking.find(query)
      .populate("vehicleId")
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (err) {
    console.error("Error fetching admin bookings:", err);
    res.status(500).json({ message: "Server error fetching admin bookings" });
  }
};






    