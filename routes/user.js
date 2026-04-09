const express = require("express");
const router = express.Router();
const User = require("../models/user.js");
const wrapAsync = require("../utils/wrapAsync");
const passport = require("passport");
const { saveRedirectUrl, isLoggedIn } = require("../middleware.js");

const userController = require("../controllers/user.js");

//! Router.route
router
  .route("/signup")
  .get(userController.signUpform)
  .post(wrapAsync(userController.signup));

router
  .route("/login")
  .get(userController.loginForm)
  .post(
    saveRedirectUrl,
    passport.authenticate("local", {
      failureRedirect: "/login",
      failureFlash: true,
    }),
    userController.loginRes,
  );
// !------------

// router.get("/signup", userController.signUpform);

// router.post("/signup", wrapAsync(userController.signup));

// router.get("/login", userController.loginForm);

// router.post(
//   "/login",
//   saveRedirectUrl,
//   passport.authenticate("local", {
//     failureRedirect: "/login",
//     failureFlash: true,
//   }),
//   userController.loginRes
// );

router.get("/logout", userController.logout);

module.exports = router;
