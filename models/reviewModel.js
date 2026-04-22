const mongoose = require("mongoose");
const Tour = require("./tourModel");
const { findByIdAndUpdate } = require("./userModel");
const reviewSchema = new mongoose.Schema(
  {
    review: {
      type: String,
      required: [true, "Review can not be empty!"],
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    tour: {
      type: mongoose.Schema.ObjectId,
      ref: "Tour",
      required: [true, "Review must belong to a tour."],
    },
    user: {
      type: mongoose.Schema.ObjectId,
      ref: "User",
      required: [true, "Review must belong to a user."],
    },
  },
  {
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);
reviewSchema.statics.calcAverageRatings = async function (tourId) {
  const stats = await this.aggregate([
    { $match: { tour: tourId } },
    {
      $group: {
        _id: "$tour",
        nRating: { $sum: 1 },
        avgRating: { $avg: "$rating" },
      },
    },
  ]);
  console.log("Stats", stats);
  if (stats.length > 0) {
    await Tour.findByIdAndUpdate(tourId, {
      ratingsQuantity: stats[0].nRating,
      ratingsAverage: stats[0]?.avgRating,
    });
  } else {
    await Tour.findByIdAndUpdate(tourId, {
      ratingsQuantity: 0,
      ratingsAverage: 4.5,
    });
  }
};
reviewSchema.index({tour:1,user:1},{unique:true})
reviewSchema.post("save", function () {
  //This points to the current review
  //  Review.calcAverageRatings(this.tour);
  this.constructor.calcAverageRatings(this.tour);
});
reviewSchema.pre(/^find/, function () {
  // this.populate({
  //   path: "tour",
  //   select: "-__v",
  // }).populate({
  //   path: "user",
  //   // select: "-__v -passwordChangedAt",
  //   select: "name photo",

  // });
  this.populate({
    path: "user",
    // select: "-__v -passwordChangedAt",
    select: "name photo",
  });
  // ✅ No next() needed — just don't call it
});

// findByIdAndUpdate()
//findByIdAndDelete()

//This are the query middleware in query we don't have to access the document

reviewSchema.pre(/^findOneAnd/, async function () {
  // Important: don't execute the same query instance twice.
  // `this` is the current query (findOneAndUpdate/Delete). Use a *separate* query to fetch the doc.
  this.r = await this.model.findOne(this.getQuery());
});

reviewSchema.post(/^findOneAnd/, async function () {
  if (!this.r) return;
  await this.r.constructor.calcAverageRatings(this.r.tour);
});
const Review = mongoose.model("Review", reviewSchema); // ✅ "Review" not "Reviews"
module.exports = Review;

//POST /tour/234fad4/reviews  Show cleasr review is the child of tour
//GET  /tour/234fad4/reviews/98574  Show cleasr review is the child of tour
