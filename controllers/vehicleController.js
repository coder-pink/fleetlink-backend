import Vehicle from "../models/Vehicle.js";
import Booking from "../models/Booking.js";


export const addVehicle = async (req, res) => {
  try {
    const { name, capacityKg, tyres } = req.body;

    
    if (!name || !capacityKg || !tyres) {
      return res.status(400).json({ error: "All fields are required" });
    }
    if (typeof capacityKg !== "number" || typeof tyres !== "number") {
      return res.status(400).json({ error: "capacityKg and tyres must be numbers" });
    }

    const newVehicle = new Vehicle({ name, capacityKg, tyres });
    const savedVehicle = await newVehicle.save();

    return res.status(201).json(savedVehicle);
  } catch (err) {
    console.error("Error adding vehicle:", err);
    return res.status(500).json({ error: "Server error" });
  }
};


// get all vehicles
export const getVehicles = async (req, res) => {
  try {
    const vehicles = await Vehicle.find();
    return res.status(200).json(vehicles);
  } catch (err) {
    console.error("Error fetching vehicles:", err);
    return res.status(500).json({ error: "Server error" });
  }
};


// (update vehicle)
export const updateVehicles = async (req, res) => {
  try {
    const updated = await Vehicle.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ error: "Vehicle not found" });
    res.status(200).json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to update vehicle" });
  }
};


export const deleteVehicle =  async (req, res) => {
  try {
    const deleted = await Vehicle.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Vehicle not found" });
    res.status(200).json({ message: "Vehicle deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to delete vehicle" });
  }
};



// Helper function to estimate ride duration based on pincodes


const calculateRideDuration = (fromPincode, toPincode) => {
  return Math.abs(parseInt(toPincode) - parseInt(fromPincode)) % 24;
};

/**
  capacityRequired, fromPincode, toPincode, startTime
 */
export const getAvailableVehicles = async (req, res) => {
  try {
    const { capacityRequired, fromPincode, toPincode, startTime } = req.query;

    // Basic validation
    if (!capacityRequired || !fromPincode || !toPincode || !startTime) {
      return res.status(400).json({ error: "Missing required query parameters" });
    }

    const start = new Date(startTime);
    if (isNaN(start.getTime())) {
      return res.status(400).json({ error: "Invalid startTime format" });
    }

    const estimatedRideDurationHours = calculateRideDuration(fromPincode, toPincode);
    const endTime = new Date(start.getTime() + estimatedRideDurationHours * 60 * 60 * 1000);

    // Step 1: Find vehicles that meet capacity requirement
    const candidates = await Vehicle.find({
      capacityKg: { $gte: Number(capacityRequired) }
    });

    // Step 2: Filter out vehicles with overlapping bookings
    const availableVehicles = [];
    for (const vehicle of candidates) {
      const conflict = await Booking.findOne({
        vehicleId: vehicle._id,
        $or: [
          // booking starts before requested end, ends after requested start
          { startTime: { $lt: endTime }, endTime: { $gt: start } }
        ]
      });

      if (!conflict) {
        availableVehicles.push({
          _id: vehicle._id,
          name: vehicle.name,
          capacityKg: vehicle.capacityKg,
          tyres: vehicle.tyres,
          estimatedRideDurationHours
        });
      }
    }

    return res.status(200).json(availableVehicles);
  } catch (err) {
    console.error("Error fetching available vehicles:", err);
    return res.status(500).json({ error: "Server error" });
  }
};
