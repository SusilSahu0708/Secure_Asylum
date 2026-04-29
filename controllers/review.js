const Listing = require("../models/listing.js");
const Review = require("../models/review.js");

module.exports.postView = async (req, res) => {
  let listing = await Listing.findById(req.params.id);
  let { rating, comment } = req.body;

  let newReview = new Review({
    rating: rating,
    comment: comment,
  });

  newReview.author = req.user._id;
  newReview.listing = req.params.id; // ← add this

  listing.reviews.push(newReview);
  await newReview.save();
  await listing.save();

  req.flash("success", "Review added successfully");
  res.redirect(`/listings/${req.params.id}`);
};

module.exports.deleteReview = async (req, res) => {
  let { id, reviewid } = req.params;
  await Listing.findByIdAndUpdate(id, { $pull: { reviews: reviewid } });
  await Review.findByIdAndDelete(reviewid);
  req.flash("success", "Review Deleted");
  res.redirect(`/listings/${id}`);
};
