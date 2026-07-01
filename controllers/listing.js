const Listing = require("../models/listing.js");
const Booking = require("../models/booking.js");
const Review = require("../models/review.js");
const mongoose = require("mongoose");
const ExpressError = require("../utils/ExpressError.js");

module.exports.index = async (req, res) => {
  const msg = req.query.msg;
  const { category } = req.query; // NEW: Extract category from query params

  let query = {}; // Base query object
  if (category) {
    query.category = category; // Add filter if category is provided
  }

  await Listing.find(query) // Use the query object for filtering
    .populate("owner")
    .then((data) => {
      let listings = data;
      res.render("./listing/index.ejs", {
        listings,
        msg,
        selectedCategory: category || null,
      }); // Pass selectedCategory to the view for highlighting
    })
    .catch((err) => {
      console.log(err);
    });
};

module.exports.getForm = (req, res) => {
  res.render("./listing/new.ejs");
};

module.exports.addList = async (req, res, next) => {
  let url = req.file.path;
  let filename = req.file.filename;
  let {
    title,
    description,
    price,
    location,
    country,
    latitude,
    longitude,
    category,
  } = req.body;

  await Listing.insertOne({
    title: title,
    description: description,
    image: { url, filename },
    price: price,
    location: location,
    country: country,
    category: category,
    latitude: parseFloat(latitude) || 28.61,
    longitude: parseFloat(longitude) || 77.21,
    owner: req.user._id,
  });

  // !let msg = `${title} Created successfully`;
  req.flash("success", "New Listing created");
  res.redirect(`/listings`);
};

module.exports.viewList = async (req, res) => {
  let { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ExpressError(400, "Invalid listing ID");
  }
  let data = await Listing.findById(id)
    .populate({ path: "reviews", populate: { path: "author" } })
    .populate("owner");
  if (data) {
    res.render("./listing/view.ejs", { data });
  }
  if (!data) {
    req.flash("error", "The Listing you find doesn't exists");
    res.redirect("/listings");
  }
};

module.exports.editList = async (req, res) => {
  let { id } = req.params;
  let data = await Listing.findById(id);
  if (data) {
    let originalImageUrl = data.image.url;
    originalImageUrl.replace("/upload", "/upload/h_300, w_250");
    res.render("./listing/edit.ejs", { data, originalImageUrl });
  }
  if (!data) {
    req.flash("error", "Listing is Doesn't exist");
    res.redirect("/listings");
  }
};

module.exports.updateList = async (req, res) => {
  let { id } = req.params;

  let {
    title,
    description,
    price,
    location,
    country,
    latitude,
    longitude,
    category,
  } = req.body;

  if (typeof req.file !== "undefined") {
    let url = req.file.path;
    let filename = req.file.filename;
    await Listing.findByIdAndUpdate(id, {
      title: title,
      description: description,
      image: { url, filename },
      price: price,
      location: location,
      country: country,
      latitude: parseFloat(latitude) || 28.61,
      longitude: parseFloat(longitude) || 77.21,
      category: category,
    });
  } else {
    await Listing.findByIdAndUpdate(id, {
      title: title,
      description: description,
      price: price,
      location: location,
      country: country,
      latitude: parseFloat(latitude) || 28.61,
      longitude: parseFloat(longitude) || 77.21,
      category: category,
    });
  }

  req.flash("success", "Listing Updated");
  res.redirect(`/listings/${id}`);
};

module.exports.deleteList = async (req, res) => {
  let { id } = req.params;
  await Listing.findByIdAndDelete(id);

  req.flash("success", "Listing Deleted");
  res.redirect(`/listings`);
};

// Owner dashboard route.
module.exports.myListings = async (req, res) => {
  const listings = await Listing.find({ owner: req.user._id });

  // Bookings made BY the current user (as a guest)
  const bookings = await Booking.find({ guest: req.user._id })
    .populate({
      path: "listing",
      populate: { path: "owner" },
    })
    .sort({ createdAt: -1 });

  // Reviews written BY the current user
  const reviews = await Review.find({ author: req.user._id })
    .populate("listing")
    .sort({ createdAt: -1 });

  res.render("./listing/owner.ejs", { listings, bookings, reviews });
};
