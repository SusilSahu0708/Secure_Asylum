const Booking = require("../models/booking.js");
const Listing = require("../models/listing.js");
const ExpressError = require("../utils/ExpressError.js");
const { bookingSchema } = require("../schema.js");

module.exports.createBooking = async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findById(id);

  if (!listing) {
    req.flash("error", "Listing not found!");
    return res.redirect("/listings");
  }

  // Validate booking data
  const { error } = bookingSchema.validate(req.body);
  if (error) {
    throw new ExpressError(400, error.details[0].message);
  }

  const { checkIn, checkOut, guests } = req.body;

  // Check availability
  const existingBookings = await Booking.find({
    listing: id,
    status: { $in: ["pending", "confirmed"] },
    $or: [
      { checkIn: { $lt: checkOut, $gte: checkIn } },
      { checkOut: { $gt: checkIn, $lte: checkOut } },
      { checkIn: { $lte: checkIn }, checkOut: { $gte: checkOut } },
    ],
  });

  if (existingBookings.length > 0) {
    req.flash("error", "These dates are not available!");
    return res.redirect(`/listings/${id}`);
  }

  // Calculate total price
  const checkInDate = new Date(checkIn);
  const checkOutDate = new Date(checkOut);
  const nights = Math.ceil(
    (checkOutDate - checkInDate) / (1000 * 60 * 60 * 24),
  );
  const totalPrice = nights * listing.price * guests;

  const booking = new Booking({
    listing: id,
    guest: req.user._id,
    checkIn: checkInDate,
    checkOut: checkOutDate,
    guests,
    totalPrice,
  });

  await booking.save();
  req.flash("success", "Booking request sent successfully!");
  res.redirect(`/bookings/${booking._id}`);
};

module.exports.showBooking = async (req, res) => {
  const { id } = req.params;
  const booking = await Booking.findById(id)
    .populate("listing")
    .populate("guest");

  if (!booking) {
    req.flash("error", "Booking not found!");
    return res.redirect("/bookings");
  }

  // Check if user is the guest or listing owner
  if (
    !booking.guest._id.equals(req.user._id) &&
    !booking.listing.owner.equals(req.user._id)
  ) {
    req.flash("error", "You don't have permission to view this booking!");
    return res.redirect("/listings");
  }

  res.render("booking/show.ejs", { booking });
};

module.exports.myBookings = async (req, res) => {
  const bookings = await Booking.find({ guest: req.user._id })
    .populate({
      path: "listing",
      model: "Listing",
      populate: {
        path: "owner",
        model: "User",
      },
    })
    .sort({ createdAt: -1 });

  //   console.log("First booking:", bookings[0]);
  //   console.log("Listing:", bookings[0]?.listing);
  //   console.log("Owner:", bookings[0]?.listing?.owner);
  //   console.log("Owner type:", typeof bookings[0]?.listing?.owner);

  res.render("booking/index.ejs", { bookings, title: "My Bookings" });
};

module.exports.listingBookings = async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findById(id);

  if (!listing.owner.equals(req.user._id)) {
    req.flash("error", "You don't own this listing!");
    return res.redirect(`/listings/${id}`);
  }

  const bookings = await Booking.find({ listing: id })
    .populate("guest")
    .sort({ createdAt: -1 });

  res.render("booking/index.ejs", {
    bookings,
    listing,
    title: "Listing Bookings",
  });
};

module.exports.updateBookingStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const booking = await Booking.findById(id).populate("listing");

   if (!booking) {
    req.flash("error", "Booking not found!");
    return res.redirect("/bookings");
  }

  if (!booking.listing.owner.equals(req.user._id)) {
    req.flash("error", "You don't have permission to update this booking!");
    return res.redirect(`/bookings/${id}`);
  }

  booking.status = status;
  await booking.save();

  req.flash("success", `Booking ${status} successfully!`);
  res.redirect(`/bookings/${id}`);
};

module.exports.cancelBooking = async (req, res) => {
  const { id } = req.params;
  const booking = await Booking.findById(id);

  if (!booking.guest.equals(req.user._id)) {
    req.flash("error", "You can only cancel your own bookings!");
    return res.redirect(`/bookings/${id}`);
  }

  booking.status = "cancelled";
  await booking.save();

  req.flash("success", "Booking cancelled successfully!");
  res.redirect("/bookings");
};
