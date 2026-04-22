const express = require("express");
const router = express.Router();
const tourController = require("../controllers/tourController");
const authController = require("../controllers/authController");
const reviewController = require("../controllers/reviewController");
const reviewRouter = require("./reviewRoute");
router.use("/:tourId/reviews", reviewRouter);

// router.route("/top-5-cheap").get(tourController.aliasTopTours,tourController.getAllTours)
// router.route("/tour-stats").get(tourController.getTourStats)
// router.route("/monthly-plan/:year").get(authController.protect,
//   authController.restrictTo("admin","lead-guide","guide"),
//   tourController.getMonthlyPlan
// )

router.route("/tours-within/:distance/center/:latlang/unit/:unit").get(tourController.getToursWithin);
// /tours-distance?distance=223&center=-40.45&unit=mi
// /tours-distance/234/center/-40.45,45/unit/mi

router.route("/distances/:latlang/unit/:unit").get(tourController.getDistances);
router
  .route("/")
  .get(tourController.getAllTours)
  .post(
    authController.protect,
    authController.restrictTo("admin", "lead-guide"),
    tourController.createTour,
  );

router
  .route("/:id")
  .patch(
    authController.protect,
    authController.restrictTo("admin", "lead-guide"),
    tourController.uploadTourImages,
    tourController.resizeTourImages,
    tourController.updateTour,
  )
  .delete(
    authController.protect,
    authController.restrictTo("admin", "lead-guide"),
    tourController.deleteTours,
  )
  .get(tourController.getTour);

module.exports = router;
