const express = require("express");
const reviewController = require("../controllers/reviewController");
const authController = require("../controllers/authController");
const router = express.Router({ mergeParams: true }); //mergeParams allow us to access the params from the parent router, in this case we can access tourId from the tourRoute

router.use(authController.protect);
router
  .route("/")
  .post(
    authController.restrictTo("user"),
    reviewController.sendTourUserIds,
    reviewController.createReview,
  )
  .get(authController.restrictTo("user"), reviewController.getAllReviews);
router
  .route("/:id")
  .get(reviewController.getReview)
  .patch(
    authController.restrictTo("user", "admin"),
    reviewController.updateReview,
  )
  .delete(
    authController.restrictTo("user", "admin"),
    reviewController.deleteReview,
  );
module.exports = router;
