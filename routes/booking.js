const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const { isLoggedIn } = require("../middleware.js");
const bookingController = require("../controllers/booking.js");

// Create booking
router.post(
  "/listings/:id/book",
  isLoggedIn,
  wrapAsync(bookingController.createBooking),
);

// View booking
router.get("/:id", isLoggedIn, wrapAsync(bookingController.showBooking));

// My bookings
router.get("/", isLoggedIn, wrapAsync(bookingController.myBookings));

// Listing bookings (for owners)
router.get(
  "/listings/:id/bookings",
  isLoggedIn,
  wrapAsync(bookingController.listingBookings),
);

// Update booking status (for owners)
router.post(
  "/:id/status",
  isLoggedIn,
  wrapAsync(bookingController.updateBookingStatus),
);

// Cancel booking
router.post(
  "/:id/cancel",
  isLoggedIn,
  wrapAsync(bookingController.cancelBooking),
);

module.exports = router;
