const mongoose = require("mongoose");
const slugify = require("slugify");
const User = require("./userModel");
const tourSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      unique: true,
      required: [true, "A tour must have name"],
      trim: true,
      minLength: [2, "A tour name must have at least 2 characters"],
      maxLength: [30, "A tour name must be less than 31 characters"],
    },
    duration: {
      type: Number,
      required: [true, "A tour must have duration"],
    },
    maxGroupSize: {
      type: Number,
      required: [true, "A tour must have group size"],
    },
    difficulty: {
      type: String,
      required: [true, "A tour must have difficulty"],
      lowercase: true,
      enum: {
        values: ["easy", "medium", "difficult"],
        message: "Difficulty is either easy, medium, difficult",
      },
    },
    ratingsAverage: {
      type: Number,
      default: 4.5,
      min: [1, "Rating must be above 1.0"],
      max: [5, "Rating must be below 5.0"],
      // set callback runs when set the value
      set: (val) => Math.round(val * 10) / 10, //Math.round() 4.6 => 4.7 
    },
    ratingsQuantity: {
      type: Number,
      default: 0,
    },
    price: {
      type: Number,
      required: [true, "A tour must have price"],
    },
    priceDiscount: {
      type: Number,
      validate: {
        //in update case it also runs but this,price is undefined
        validator: function (val) {
          console.log("This.price", this.price);
          return val < this.price;
        },
        message: "Discount price ({VALUE}) should be less than price",
      },
    },
    summary: {
      type: String,
      required: [true, "A tour must have summary"],
      trim: true,
    },
    slug: String,
    description: {
      type: String,
      trim: true,
      required: [true, "A tour must have a description"],
    },
    imageCover: {
      type: String,
      required: [true, "A tour must have a cover image"],
    },
    images: [String],
    startDates: [Date],
    secretTour: {
      type: Boolean,
      default: false,
    },

    startLocation: {
      //GeoJSON
      type: {
        type: String,
        default: "Point",
        enum: ["Point"],
      },
      coordinates: [Number],
      address: String,
      description: String,
    },
    locations: [
      {
        type: {
          type: String,
          default: "Point",
          enum: ["Point"],
        },
        coordinates: [Number],
        address: String,
        description: String,
        day: Number,
      },
    ],
    // guides:Array //embedding

    guides: [{ type: mongoose.Schema.ObjectId, ref: "User" }],
  },
  {
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
    timestamps: true,
  },
);
tourSchema.virtual("reviews",{
ref:"Review",
foreignField:"tour", // another collection field
localField:"_id" // this table field
})
// Slug middleware
tourSchema.pre("save", function () {
  //HERE "this" is the currently processing docs
  this.slug = slugify(this.name, { lower: true });
});
tourSchema.pre(/^find/, function () {
  // Avoid circular populate: Tour -> reviews (Review) -> tour (Tour) -> ...
  // Populate reviews explicitly in controllers when needed.
  this.populate({ path: "guides", select: "-__v -passwordChangedAt" });

});
tourSchema.pre(/^find/, function () {
  this.find({ secretTour: { $ne: true } });
});
tourSchema.index({price:1,ratingsAverage:-1});
tourSchema.index({slug:1});
tourSchema.index({startLocation:"2dsphere"});
// this time instead of 1 or -1 different index we need to specify the type of index and for geospatial data we need to specify 2dsphere index
// for deopspetial data we need 2d sphere index if the data describe real points on earth
//2d index for fictional data like game data

// tourSchema.pre("save", async function () {
//   //HERE "this" is the currently processing docs
//   console.log("Will save document...");
//   const guidesPromises = this.guides.map((id) => User.findById(id));
//   await Promise.all(guidesPromises);
// });

tourSchema.post("save", (doc) => {
  //here doc refers to document that have been created
});
// ======= QUER MIDDLEWARE ==========



module.exports = mongoose.model("Tour", tourSchema);
