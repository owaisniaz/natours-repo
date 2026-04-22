const express = require("express");
const bookingController = require("../controllers/bookingController");
const authController = require("../controllers/authController");
const router = express.Router({ mergeParams: true }); //mergeParams allow us to access the params from the parent router, in this case we can access tourId from the tourRoute
router.use(authController.protect);
router.get("/checkout-session/:tourId", bookingController.getCheckoutSession);
router.get("/create-booking", bookingController.createBookingCheckout);
router.get("/my-bookings", bookingController.getMyBookings);
router.use(authController.restrictTo("admin", "lead-guide"));
router.use(authController.restrictTo("admin","lead-guide"));
router.route("/")
  .get(bookingController.getAllBookings)
  .post(bookingController.createBooking);   
router.route("/:id")
  .get(bookingController.getBooking)
  .patch(bookingController.updateBooking)
  .delete(bookingController.deleteBooking);
module.exports = router;
