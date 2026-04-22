const mongoose = require("mongoose");
const Stripe = require("stripe");
const Tour = require("../models/tourModel");
const Booking = require("../models/bookingModel");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/appError");
const handleFactory = require("../controllers/handleFactory");
exports.getCheckoutSession = catchAsync(async (req, res, next) => {
  const { tourId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(tourId)) {
    return next(new AppError("Invalid tourId", 400));
  }

  if (!process.env.STRIPE_SECRET_KEY) {
    return next(
      new AppError(
        "Stripe secret key missing. Set STRIPE_SECRET_KEY in your environment.",
        500,
      ),
    );
  }

  const tour = await Tour.findById(tourId);
  if (!tour) return next(new AppError("No tour found with that ID", 404));

  const stripe = Stripe(process.env.STRIPE_SECRET_KEY);
  const frontendUrl =
    process.env.FRONTEND_URL || `${req.protocol}://${req.get("host")}`;

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    client_reference_id: tour.id,
    customer_email: req.user?.email,
    success_url: `${frontendUrl}/payment/success?session_id={CHECKOUT_SESSION_ID}&tourId=${tour.id}&userId=${req.user?.id ? String(req.user.id) : ""}&price=${tour.price} `,
    cancel_url: `${frontendUrl}/tours/${tour.slug}`,
    line_items: [
      {
        price_data: {
          currency: process.env.STRIPE_CURRENCY || "usd",
          unit_amount: Math.round(tour.price * 100),
          product_data: {
            name: `${tour.name} Tour`,
            description: tour.summary,
          },
        },
        quantity: 1,
      },
    ],
    metadata: {
      tourId: String(tour.id),
      userId: req.user?.id ? String(req.user.id) : "",
    },
  });

  res.status(200).json({
    status: "success",
    session,
  });
});

exports.createBookingCheckout = catchAsync(async (req, res, next) => {
  const { tourId, userId, price } = req.query;
  if(!tourId || !userId || !price) {
    return next();
  }
  await Booking.create({ tour: tourId, user: userId, price });
res.redirect(req.originalUrl.split("?")[0]);
});


exports.getMyBookings = catchAsync(async (req, res, next) => {
  const bookings = await Booking.find({ user: req.user.id }).populate("tour");
  res.status(200).json({ status: "success", results: bookings.length, data: { bookings } });
}); 


exports.getAllBookings = handleFactory.getAll(Booking);
exports.getBooking = handleFactory.getOne(Booking);
exports.createBooking = handleFactory.createOne(Booking);
exports.updateBooking = handleFactory.updateOne(Booking);
exports.deleteBooking = handleFactory.deleteOne(Booking);