const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const Review = require("./review.js");

const listingSchema = new Schema({
  title: {
    type: String,
    // required: true,
  },
  description: {
    type: String,
    // required: true,
  },
  image: {
    url: String,
    filename: String,
  },
  price: {
    type: Number,
    // required: true,
  },
  location: {
    type: String,
    // required: true,
  },
  country: {
    type: String,
    // required: true,
  },
  category: {
    type: String,
    enum: [
      "Trending",
      "Swimming Pool",
      "Mountain",
      "Arctic",
      "Beach",
      "Mountain Cities",
      "Camping",
      "Adventure",
    ],
  },
  latitude: {
    type: Number,
  },
  longitude: {
    type: Number,
  },
  reviews: [
    {
      type: Schema.Types.ObjectId,
      ref: "Review",
    },
  ],
  owner: {
    type: Schema.Types.ObjectId,
    ref: "User",
  },
});

// ! Mongoose middleware.

listingSchema.post("findOneAndDelete", async (listing) => {
  // console.log(listing);
  if (listing.reviews.length) {
    let res = await Review.deleteMany({ _id: { $in: listing.reviews } });
    // console.log(res);
  }
});

const Listing = mongoose.model("Listing", listingSchema);

module.exports = Listing;
