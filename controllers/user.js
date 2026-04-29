const User = require("../models/user.js");

module.exports.signUpform = (req, res) => {
  res.render("../views/user/signupForm.ejs");
};

module.exports.signup = async (req, res, next) => {
  try {
    let { username, email, password } = req.body;
    const newUser = new User({ email, username });
    const registerUser = await User.register(newUser, password);
    // console.log(registerUser);

    req.login(registerUser, (err) => {
      if (err) {
        return next(err);
      }
      req.flash("success", "Welcome to WanderLust"); // signedup + loggedin.
      res.redirect("/listings");
    });
  } catch (e) {
    // console.log(e.message);
    req.flash("error", e.message);
    res.redirect("/signup");
  }
};

module.exports.loginForm = (req, res) => {
  res.render("../views/user/loginForm.ejs");
};

module.exports.loginRes = async (req, res) => {
  req.flash("success", "Welcome to WanderLust");
  if (res.locals.redirectUrl) {
    res.redirect(res.locals.redirectUrl);
  } else {
    res.redirect("/listings");
  }
};

module.exports.logout = (req, res, next) => {
  req.logout((err) => {
    if (err) {
      return next(err);
    }
    req.flash("success", "You Logged-out from Services");
    res.redirect("/listings");
  });
};
