const Listing = require("../models/listing.js");
const mongoose = require("mongoose");

module.exports.index = async (req, res) => {
  const msg = req.query.msg;
  await Listing.find()
    .then((data) => {
      // console.log(data);
      let listings = data;
      res.render("./listing/index.ejs", { listings, msg });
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
  let { title, description, price, location, country } = req.body;

  await Listing.insertOne({
    title: title,
    description: description,
    image: { url, filename },
    price: price,
    location: location,
    country: country,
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

  // let url = req.file.path;
  // let filename = req.file.filename;

  let { title, description, price, location, country } = req.body;
  await Listing.findByIdAndUpdate(id, {
    title: title,
    description: description,
    // image: image.url,
    price: price,
    location: location,
    country: country,
  });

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
    });
  }

  // let msg = "Updated successfully";
  req.flash("success", "Listing Updated");
  res.redirect(`/listings/${id}`);
};

module.exports.deleteList = async (req, res) => {
  let { id } = req.params;
  await Listing.findByIdAndDelete(id);
  // res.redirect("/listings");

  // let msg = "Deleted successfully";
  req.flash("success", "Listing Deleted");
  res.redirect(`/listings`);
};
