const express = require("express");
const app = express();
const errorController = require("./controllers/errorController");
const tourRoutes = require("./routes/tourRoute");
const userRoutes = require("./routes/userRoute");
const reviesRoutes = require("./routes/reviewRoute");
const bookingRoutes = require("./routes/bookingRoute");
const rateLimit = require("express-rate-limit");
const helmet = require("helmet");
const mongoSanitize = require('@exortek/express-mongo-sanitize');
const xss = require("xss-clean");
const compression = require("compression");
const hpp = require("hpp"); //http parameter pollution
require("./models/tourModel");    // ✅ registers "Tour"
require("./models/userModel");    // ✅ registers "User"
require("./models/reviewModel");
//Global middlewares
//Set security HTTP headers
app.use(helmet());

app.use((req, res, next) => {
  res.setHeader(
    "Access-Control-Allow-Origin",
    process.env.FRONTEND_URL || "*",
  );
  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET,POST,PATCH,PUT,DELETE,OPTIONS",
  );
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type, Authorization",
  );
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});
//limit requests from same api
const limiter = rateLimit({
  max: 100, //means 100 requests are allowed
  windowMs: 60 * 60 * 1000, //in time frame (in hour time period 100 requests are allowed)
  message: "To many request from this IP, please try again in an hour",
});
app.use("/", (req, res, next) => {
  // console.log("REQ.HEADERS", req.headers);
  next();
});
app.use(compression());
app.use(express.urlencoded({ extended: true }));

// Put it after body parser but before your routes
app.use("/api", limiter);
//Data Sanitization against NOSQL query injection
app.use(mongoSanitize()); // it looks the req body req query string and also req.params an it will filter out all dollar sign and dots and remove all these
app.use(xss()); // clean user input from the malicious code prevent all html symbols
//Prevent parameter pollution
app.use(
  hpp({
    whitelist: [
      "duration",
      "ratingsQuantity",
      "ratingsAverage",
      "maxGroupSize",
      "difficulty",
      "price",
    ], //allow duplicates in query string for these parameters, for example: ?duration=5&duration=9&duration=10&price=500&price=200
  }),
);
app.use(express.json({ limit: "10kb" }));
app.use("/api/v1/tours", tourRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/reviews", reviesRoutes);
app.use("/api/v1/bookings", bookingRoutes);

app.use(errorController);

module.exports = app;
