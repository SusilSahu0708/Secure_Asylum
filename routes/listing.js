const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const { listingValidation } = require("../middleware.js");
const { isLoggedIn, isOwner } = require("../middleware.js"); //!{because of exports OBJECT}.

const listingController = require("../controllers/listing.js");

const multer = require("multer");
const { storage } = require("../cloudConfig.js");
const upload = multer({ storage });

// ! Router.route----

router.route("/").get(wrapAsync(listingController.index)).post(
  isLoggedIn, //if req. sent through postman.
  upload.single("image"),
  listingValidation,
  wrapAsync(listingController.addList),
);
// .post(upload.single("image"), (req, res) => {
//   res.send(req.file);
// });

// ! Create route (get form and post to the listings.) :
router.get("/new", isLoggedIn, listingController.getForm);

// ! owner dashboard route
router.get("/my", isLoggedIn, wrapAsync(listingController.myListings));

router
  .route("/:id")
  .get(wrapAsync(listingController.viewList))
  .patch(
    isLoggedIn,
    isOwner,
    upload.single("image"),
    listingValidation,
    wrapAsync(listingController.updateList),
  )
  .delete(isLoggedIn, isOwner, wrapAsync(listingController.deleteList));

// ! Show all Listings. (Index route).
// router.get("/", wrapAsync(listingController.index));

// router.post(
//   "/",
//   isLoggedIn, //if req. sent through postman.
//   listingValidation,
//   wrapAsync(listingController.addList)
// );

// ! View route (to show perticular doc of the listing.) :
// router.get("/:id", wrapAsync(listingController.viewList));

// ! Edit rout :

router.get(
  "/:id/edit",
  isLoggedIn,
  isOwner,
  wrapAsync(listingController.editList),
);

// ! Update route :

// router.patch(
//   "/:id",
//   isLoggedIn,
//   isOwner,
//   listingValidation,
//   wrapAsync(listingController.updateList)
// );

// !Delete Route :

// router.delete(
//   "/:id",
//   isLoggedIn,
//   isOwner,
//   wrapAsync(listingController.deleteList)
// );

module.exports = router;
