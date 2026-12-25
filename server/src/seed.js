import "dotenv/config";
import bcrypt from "bcryptjs";
import { connectDB } from "./config/db.js";
import { User, Vehicle, Trip, EcoStat } from "./models/index.js";

async function seed() {
  await connectDB();

  // Always ensure default Admin (owner) account exists
  const adminEmail = "admin@ridebuddy.app";
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const adminHash = await bcrypt.hash("admin123", 10);
    await User.create({
      name: "Platform Admin",
      email: adminEmail,
      passwordHash: adminHash,
      phone: "9999999999",
      role: "admin",
      govtIdVerified: true,
      ratingAvg: 5.0,
      referralCode: "ADMIN01",
    });
    console.log("[Seed] Created admin account -> admin@ridebuddy.app / admin123");
  } else {
    console.log("[Seed] Admin account already exists.");
  }

  const existingTrips = await Trip.countDocuments();
  if (existingTrips > 0) {
    console.log(`[Seed] Already has ${existingTrips} trips. Skipping duplicate seed.`);
    process.exit(0);
  }

  const demoPass = await bcrypt.hash("password123", 10);

  const usersData = [
    {
      name: "Karthik Reddy",
      email: "karthik@ridebuddy.app",
      passwordHash: demoPass,
      phone: "9876543210",
      role: "driver",
      govtIdVerified: true,
      ratingAvg: 4.9,
      ratingCount: 28,
      totalRidesAsDriver: 24,
      totalRidesAsPassenger: 6,
      totalCo2SavedKg: 185,
      referralCode: "KART100",
      referralEarnings: 1250,
      referralCount: 12,
    },
    {
      name: "Ananya Sharma",
      email: "ananya@ridebuddy.app",
      passwordHash: demoPass,
      phone: "9876543211",
      role: "driver",
      govtIdVerified: true,
      ratingAvg: 4.8,
      ratingCount: 19,
      totalRidesAsDriver: 15,
      totalRidesAsPassenger: 9,
      totalCo2SavedKg: 142,
      referralCode: "ANAN200",
      referralEarnings: 600,
      referralCount: 6,
    },
    {
      name: "Ramesh Kumar",
      email: "ramesh@ridebuddy.app",
      passwordHash: demoPass,
      phone: "9876543212",
      role: "driver",
      govtIdVerified: true,
      ratingAvg: 4.7,
      ratingCount: 34,
      totalRidesAsDriver: 31,
      totalRidesAsPassenger: 4,
      totalCo2SavedKg: 210,
      referralCode: "RAME300",
      referralEarnings: 400,
      referralCount: 4,
    },
  ];

  const users = [];
  for (const u of usersData) {
    const existing = await User.findOne({ email: u.email });
    users.push(existing || (await User.create(u)));
  }

  const [karthik, ananya, ramesh] = users;

  const car = await Vehicle.create({
    ownerId: karthik._id,
    type: "car",
    model: "Hyundai i20",
    numberPlate: "TS09EF4521",
    seatsTotal: 3,
  });

  const bike = await Vehicle.create({
    ownerId: ramesh._id,
    type: "bike",
    model: "Bajaj Pulsar 150",
    numberPlate: "TS12FG1877",
    seatsTotal: 1,
  });

  const auto = await Vehicle.create({
    ownerId: ananya._id,
    type: "auto",
    model: "Bajaj RE Compact",
    numberPlate: "KA01AB9034",
    seatsTotal: 3,
  });

  const suv = await Vehicle.create({
    ownerId: ananya._id,
    type: "car",
    model: "Maruti Ertiga",
    numberPlate: "KA05MN7788",
    seatsTotal: 4,
  });

  const hoursFromNow = (h) => new Date(Date.now() + h * 60 * 60 * 1000);

  await Trip.insertMany([
    {
      driverId: karthik._id,
      vehicleId: car._id,
      startLocation: "Panjagutta, Hyderabad",
      endLocation: "Hitech City, Hyderabad",
      startCoords: { lat: 17.4256, lng: 78.4508 },
      endCoords: { lat: 17.4435, lng: 78.3772 },
      totalDistanceKm: 11.2,
      estimatedDurationMinutes: 28,
      estimatedFuelCost: 120,
      departureTime: hoursFromNow(3),
      seatsTotal: 3,
      seatsAvailable: 3,
      status: "open",
    },
    {
      driverId: ananya._id,
      vehicleId: suv._id,
      startLocation: "Koramangala, Bengaluru",
      endLocation: "Mysuru Palace, Mysuru",
      startCoords: { lat: 12.9352, lng: 77.6245 },
      endCoords: { lat: 12.3051, lng: 76.6551 },
      totalDistanceKm: 145,
      estimatedDurationMinutes: 195,
      estimatedFuelCost: 1160,
      departureTime: hoursFromNow(8),
      seatsTotal: 4,
      seatsAvailable: 3,
      status: "open",
    },
    {
      driverId: ramesh._id,
      vehicleId: bike._id,
      startLocation: "Gachibowli, Hyderabad",
      endLocation: "Secunderabad Station, Hyderabad",
      startCoords: { lat: 17.4401, lng: 78.3489 },
      endCoords: { lat: 17.4344, lng: 78.5013 },
      totalDistanceKm: 19.5,
      estimatedDurationMinutes: 42,
      estimatedFuelCost: 90,
      departureTime: hoursFromNow(5),
      seatsTotal: 1,
      seatsAvailable: 1,
      status: "open",
    },
    {
      driverId: ananya._id,
      vehicleId: auto._id,
      startLocation: "Indiranagar, Bengaluru",
      endLocation: "Whitefield, Bengaluru",
      startCoords: { lat: 12.9784, lng: 77.6408 },
      endCoords: { lat: 12.9698, lng: 77.75 },
      totalDistanceKm: 14.8,
      estimatedDurationMinutes: 38,
      estimatedFuelCost: 180,
      departureTime: hoursFromNow(14),
      seatsTotal: 3,
      seatsAvailable: 2,
      status: "open",
    },
    {
      driverId: karthik._id,
      vehicleId: car._id,
      startLocation: "Bandra West, Mumbai",
      endLocation: "Shivajinagar, Pune",
      startCoords: { lat: 19.0596, lng: 72.8295 },
      endCoords: { lat: 18.5308, lng: 73.8475 },
      totalDistanceKm: 152,
      estimatedDurationMinutes: 180,
      estimatedFuelCost: 1200,
      departureTime: hoursFromNow(26),
      seatsTotal: 3,
      seatsAvailable: 3,
      status: "open",
    },
  ]);

  await EcoStat.findOneAndUpdate(
    {},
    { totalKmShared: 4820, totalCo2SavedKg: 1012, totalTripsCompleted: 148 },
    { upsert: true }
  );

  console.log("[Seed] Seeded 3 demo users, 4 vehicles, 5 open trips, and eco stats!");
  console.log("[Seed] Demo login -> karthik@ridebuddy.app / password123");
  process.exit(0);
}

seed().catch((err) => {
  console.error("[Seed] Error:", err);
  process.exit(1);
});
