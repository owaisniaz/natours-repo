const Review = require("../models/reviewModel");
const User = require("../models/userModel");
const factory = require("./handleFactory");
exports.sendTourUserIds = (req, _, next) => {
  //Allow nested routes
  if (!req.body.tour) req.body.tour = req.params.tourId;
  if (!req.body.user) req.body.user = req.user.id;
  next();
};
exports.createReview = factory.createOne(Review);

exports.getAllReviews = factory.getAll(Review)
exports.getReview  = factory.getOne(Review)
exports.updateReview = factory.updateOne(Review);

exports.deleteReview = factory.deleteOne(Review);
