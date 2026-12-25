import mongoose from "mongoose";

const { Schema } = mongoose;

/* ---------------- USER ---------------- */
const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    phone: { type: String, default: "" },
    gender: { type: String, default: "" },
    role: { type: String, enum: ["passenger", "driver", "admin"], default: "passenger", index: true },
    govtIdVerified: { type: Boolean, default: false },
    ratingAvg: { type: Number, default: 5.0 },
    ratingCount: { type: Number, default: 0 },
    totalRidesAsDriver: { type: Number, default: 0 },
    totalRidesAsPassenger: { type: Number, default: 0 },
    totalCo2SavedKg: { type: Number, default: 0 },
    referralCode: { type: String, unique: true, sparse: true },
    referralEarnings: { type: Number, default: 0 },
    referralCount: { type: Number, default: 0 },
    captainApplication: {
      status: { type: String, enum: ["none", "pending", "approved", "rejected"], default: "none" },
      submittedAt: { type: Date },
      documents: [{ label: String, fileName: String }],
    },
    blockedAt: { type: Date, default: null },
  },
  { timestamps: true }
);
userSchema.index({ role: 1, blockedAt: 1 });

/* ---------------- VEHICLE ---------------- */
const vehicleSchema = new Schema(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: { type: String, enum: ["car", "bike", "auto"], required: true },
    model: { type: String, required: true, trim: true },
    numberPlate: { type: String, default: "TBD", trim: true },
    seatsTotal: { type: Number, required: true, min: 1, max: 6 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

/* ---------------- TRIP ---------------- */
const coordsSchema = new Schema(
  {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
  },
  { _id: false }
);

const tripSchema = new Schema(
  {
    driverId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    vehicleId: { type: Schema.Types.ObjectId, ref: "Vehicle", required: true },
    startLocation: { type: String, required: true, trim: true },
    endLocation: { type: String, required: true, trim: true },
    startCoords: { type: coordsSchema, required: true },
    endCoords: { type: coordsSchema, required: true },
    routePolyline: { type: String, default: null },
    routePoints: { type: [coordsSchema], default: [] },
    totalDistanceKm: { type: Number, default: 0 },
    estimatedDurationMinutes: { type: Number, default: 0 },
    estimatedFuelCost: { type: Number, required: true, min: 1 },
    departureTime: { type: Date, required: true, index: true },
    seatsTotal: { type: Number, required: true, min: 1 },
    seatsAvailable: { type: Number, required: true, min: 0, index: true },
    status: {
      type: String,
      enum: ["draft", "open", "full", "completed", "cancelled", "flagged", "blocked"],
      default: "open",
      index: true,
    },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);
tripSchema.index({ status: 1, departureTime: 1 });
tripSchema.index({ driverId: 1, departureTime: -1 });

/* ---------------- MATCH ---------------- */
const matchSchema = new Schema(
  {
    tripId: { type: Schema.Types.ObjectId, ref: "Trip", required: true },
    passengerId: { type: Schema.Types.ObjectId, ref: "User", default: null },
    requestHash: { type: String, index: true },
    overlapDistanceKm: { type: Number, default: 0 },
    matchScore: { type: Number, default: 0 },
    costEstimate: { type: Number, default: 0 },
    detourMinutes: { type: Number, default: 0 },
    pickupSuggestion: { type: Object, default: null },
    dropSuggestion: { type: Object, default: null },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

/* ---------------- BOOKING ---------------- */
const bookingSchema = new Schema(
  {
    tripId: { type: Schema.Types.ObjectId, ref: "Trip", required: true, index: true },
    passengerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    seatsRequested: { type: Number, required: true, min: 1 },
    pickupLocation: { type: String, required: true },
    pickupCoords: { type: coordsSchema, required: true },
    dropLocation: { type: String, required: true },
    dropCoords: { type: coordsSchema, required: true },
    overlapDistanceKm: { type: Number, default: 0 },
    costContribution: { type: Number, default: 0 },
    status: {
      type: String,
      enum: [
        "pending_driver_approval",
        "approved_pending_payment",
        "confirmed",
        "cancelled",
        "completed",
        "rejected",
        "payment_failed",
      ],
      default: "pending_driver_approval",
      index: true,
    },
    approvedAt: { type: Date, default: null },
    confirmedAt: { type: Date, default: null },
    cancelledAt: { type: Date, default: null },
  },
  { timestamps: true }
);
bookingSchema.index({ tripId: 1, status: 1 });
bookingSchema.index({ passengerId: 1, createdAt: -1 });

/* ---------------- PAYMENT ---------------- */
const paymentSchema = new Schema(
  {
    bookingId: { type: Schema.Types.ObjectId, ref: "Booking", required: true, unique: true },
    provider: { type: String, enum: ["razorpay", "stripe", "upi", "card", "cash", "manual"], default: "upi" },
    providerOrderId: { type: String, index: true },
    providerPaymentId: { type: String, index: true, default: null },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "INR" },
    status: {
      type: String,
      enum: ["created", "pending", "captured", "failed", "refunded"],
      default: "created",
      index: true,
    },
    verifiedAt: { type: Date, default: null },
    rawWebhookRef: { type: String, default: null },
  },
  { timestamps: true }
);

/* ---------------- RATING ---------------- */
const ratingSchema = new Schema(
  {
    tripId: { type: Schema.Types.ObjectId, ref: "Trip", required: true },
    bookingId: { type: Schema.Types.ObjectId, ref: "Booking", required: true },
    raterId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    rateeId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    roleContext: { type: String, enum: ["driver", "passenger"], required: true },
    score: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, default: "" },
    moderationStatus: { type: String, enum: ["visible", "hidden", "flagged"], default: "visible" },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);
ratingSchema.index({ raterId: 1, bookingId: 1, rateeId: 1 }, { unique: true });

/* ---------------- AUDIT LOG ---------------- */
const auditLogSchema = new Schema(
  {
    actorId: { type: Schema.Types.ObjectId, ref: "User", default: null },
    action: { type: String, required: true, index: true },
    targetType: { type: String, required: true, index: true },
    targetId: { type: Schema.Types.ObjectId, required: true, index: true },
    before: { type: Object, default: null },
    after: { type: Object, default: null },
    reason: { type: String, default: "" },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);
auditLogSchema.index({ targetType: 1, targetId: 1, createdAt: -1 });

/* ---------------- ECO STAT ---------------- */
const ecoStatSchema = new Schema(
  {
    totalKmShared: { type: Number, default: 0 },
    totalCo2SavedKg: { type: Number, default: 0 },
    totalTripsCompleted: { type: Number, default: 0 },
  },
  { timestamps: { createdAt: false, updatedAt: true } }
);

/* ---------------- SUPPORT MESSAGE ---------------- */
const supportMessageSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", default: null },
    email: { type: String, default: "" },
    message: { type: String, required: true },
    status: { type: String, enum: ["open", "resolved"], default: "open" },
  },
  { timestamps: true }
);

export const User = mongoose.model("User", userSchema);
export const Vehicle = mongoose.model("Vehicle", vehicleSchema);
export const Trip = mongoose.model("Trip", tripSchema);
export const Match = mongoose.model("Match", matchSchema);
export const Booking = mongoose.model("Booking", bookingSchema);
export const Payment = mongoose.model("Payment", paymentSchema);
export const Rating = mongoose.model("Rating", ratingSchema);
export const AuditLog = mongoose.model("AuditLog", auditLogSchema);
export const EcoStat = mongoose.model("EcoStat", ecoStatSchema);
export const SupportMessage = mongoose.model("SupportMessage", supportMessageSchema);
