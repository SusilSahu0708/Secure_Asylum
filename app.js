// process.env.NODE_NO_WARNINGS = "1"; // In 2026, setting process.env.NODE_NO_WARNINGS = '1'; inside your application script is a method used to suppress all process warnings, including the DeprecationWarning you are seeing
if (process.env.NODE_ENV != "production") {
  require("dotenv").config();
}
// console.log(process.env);

const express = require("express");
const app = express();
const port = 7070;
const path = require("path");
// const Listing = require("./models/listing.js");
const mongoose = require("mongoose");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
// const wrapAsync = require("./utils/wrapAsync.js");
const ExpressError = require("./utils/ExpressError.js");
const { listingSchema } = require("./schema.js");
// const Review = require("./models/review.js");
// const { reviewSchema } = require("./schema.js");
const listingRoute = require("./routes/listing.js");
const reviewRoute = require("./routes/review.js");
const userRoute = require("./routes/user.js");
const session = require("express-session");
const MongoStore = require("connect-mongo").default;
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");
const contactRoute = require("./routes/contact.js");
const bookingRoute = require("./routes/booking.js");

app.engine("ejs", ejsMate);

// const MONGO_URL = "mongodb://localhost:27017/Air-BNB";
const dbUrl = process.env.ATLASDB_URL;

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(methodOverride("_method"));

app.use(express.static("public"));
app.use(express.static(path.join(__dirname, "public")));

main()
  .then(() => {
    console.log("Connection Established");
  })
  .catch((err) => {
    console.log("Not Connected");
  });

async function main() {
  await mongoose.connect(dbUrl);
}

const store = new MongoStore({
  mongoUrl: dbUrl,
  crypto: {
    secret: process.env.SECRET,
  },
  touchAfter: 24 * 3600,
});

store.on("error", () => {
  console.log("Error in mongo session store", err);
});

const sessionOptions = {
  store,
  secret: process.env.SECRET,
  resave: false,
  saveUninitialized: true,
  cookie: {
    expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    httpOnly: true,
  },
};

app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req, res, next) => {
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  res.locals.currUser = req.user; // store curr. user which is in curr. session.
  // console.log(res.locals.success);
  next();
});

// app.get("/demouser", async (req, res) => {
//   let fakeUser = new User({
//     email: "student@gmail.com",
//     username: "Student1",
//   });

//   let newUser = await User.register(fakeUser, "helloWorld");
//   console.log(newUser);
//   res.send(newUser);
// });

app.get("/", (req, res) => {
  res.render("./listing/home.ejs");
});
app.use("/listings", listingRoute);
app.use("/listings/:id/review", reviewRoute);
app.use("/", userRoute);
app.use("/", contactRoute);
app.use("/bookings", bookingRoute);

app.get("/about", (req, res) => {
  // ← correct path
  res.render("./listing/about.ejs");
});

// ! Geo-Coding route.
app.get("/geocoding", (req, res) => {
  res.render("./listing/geoCoding.ejs");
});

// ! ERROR HANDLING...

app.all(/.*/, (req, res, next) => {
  next(new ExpressError(404, "Page not found"));
});

app.use((err, req, res, next) => {
  let { statusCode = 401, message = "Something went Wrong!" } = err;
  res.status(statusCode).render("error.ejs", { message });
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
