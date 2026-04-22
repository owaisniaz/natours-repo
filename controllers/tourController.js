const Tour = require("../models/tourModel");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/appError");
const factory = require("./handleFactory");
const sharp = require("sharp");
const multer = require("multer");

const multerStorage = multer.memoryStorage(); // this way image is stored in the memory as a buffer and then we can manipulate it with sharp and then save it to the disk
// buffer is available like req.file.buffer
const multerFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image")) {
    cb(null, true);
  } else {
    cb(new AppError("Not an image! Please upload only images", 400), false);
  }
};
const upload = multer({
  storage: multerStorage,
  fileFilter: multerFilter,
});
exports.uploadTourImages = upload.fields([
  { name: "imageCover", maxCount: 1 },
  { name: "images", maxCount: 3 },
]);

//upload.single("image");
// upload.array("images",5) upload.fields are the shortend
exports.resizeTourImages = catchAsync(async (req, res, next) => {
  if (!req.files.imageCover || !req.files.images) return next();
  //1) Cover image
  const imageCoverFilename = `tour-${req.params.id}-${Date.now()}-cover.jpeg`;
  await sharp(req.files.imageCover[0].buffer)
    .resize(2000, 1333) //convert into 2/3 ratio
    .toFormat("jpeg")
    .jpeg({ quality: 90 })
    .toFile(`public/img/tours/${imageCoverFilename}`);
  req.body.imageCover = imageCoverFilename;

  //2) Images
  req.body.images = [];
  //   req.files.images.foreach((file, i) => {
  // const filename = `tour-${req.params.id}-${Date.now()}-${i + 1}.jpeg`;
  // await sharp(file.buffer)
  //     .resize(2000, 1333) //convert into 2/3 ratio
  //     .toFormat("jpeg")
  //     .jpeg({ quality: 90 })
  //     .toFile(`public/img/tours/${filename}`);
  //     req.body.images.push(filename);
  //   });

await Promise.all(  req.files.images.map(async (file, i) => {
    const filename = `tour-${req.params.id}-${Date.now()}-${i + 1}.jpeg`;

    await sharp(file.buffer)
      .resize(2000, 1333) //convert into 2/3 ratio
      .toFormat("jpeg")
      .jpeg({ quality: 90 })
      .toFile(`public/img/tours/${filename}`);
    req.body.images.push(filename);
    req.body.images.push(filename);
  }));

  next();
});
exports.getAllTours = factory.getAll(Tour);

exports.createTour = factory.createOne(Tour);

exports.updateTour = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  // const { price, priceDiscount } = req.body;
  // if (price || priceDiscount) {
  //   const data = await Tour.findById(id);
  //   if (price ?? data.price < priceDiscount ?? data.priceDiscount) {
  //     return next(
  //       new AppError("Price must be greater than Discount price", 400),
  //     );
  //   }
  // }
  const tour = await Tour.findByIdAndUpdate(id, req.body, {
    returnDocument: "after", // instead of new: true
    runValidators: true,
  });
  res.status(200).json({
    status: "success",
    data: {
      tour,
    },
  });
});

exports.deleteTours = factory.deleteOne(Tour);
exports.getTour = factory.getOne(Tour, { path: "reviews" });

exports.getToursStats = catchAsync(async (req, res, next) => {
  const stats = await Tour.aggregate([
    { $match: { ratingsAverage: { $gte: 4.5 } } },
    {
      $group: {
        _id: { $toUpper: "$difficulty" },
        avgRating: { $avg: "$ratingsAverage" },
        avgPrie: { $avg: "$price" },
        minPrice: { $min: "$price" },
        maxPrice: { $max: "$price" },
      },
    },
    {
      $sort: { avgPrice: 1 },
    },
    { $match: { _id: { $ne: "EASY" } } },
  ]);
  res.status(200).json({
    status: "success",
    data: {
      data: stats,
    },
  });
});

// /tours-within/:distance/center/:latlang/unit/:unit
// tour-within/233/center/34.111745,-118.113491/unit/mi
exports.getToursWithin = catchAsync(async (req, res, next) => {
  const { distance, latlang, unit } = req.params;
  const [lat, lang] = latlang?.split(",");
  if (!lat || !lang) {
    next(
      new AppError("Please provide lat and lang in the format lat,lang", 400),
    );
  }
  //divide the radius to radius of the earth to get the radians
  const radius = distance / (unit === "mi" ? 3963.2 : 6378.1); // radius of the earth  should be in the radians
  // find the distance with in a sphere with radius distance / radius of earth
  const tours = await Tour.find({
    startLocation: {
      $geoWithin: { $centerSphere: [[lang, lat], distance / radius] },
    },
  });
  res.status(200).json({
    data: {
      data: tours,
    },
  });
});

exports.getDistances = catchAsync(async (req, res, next) => {
  const { latlang, unit } = req.params;

  const [lat, lang] = latlang?.split(",");
  if (!lat || !lang) {
    next(
      new AppError("Please provide lat and lang in the format lat,lang", 400),
    );
  }
  const multiplier = unit === "mi" ? 0.000621371 : 0.001;
  const distance = await Tour.aggregate([
    {
      $geoNear: {
        near: {
          type: "Point",
          coordinates: [lang * 1, lat * 1],
        },
        distanceField: "distance",
        distanceMultiplier: multiplier,

        // distanceMultiplier: unit === "mi" ? 0.000621371 : 0.001
      }, //geoNear always be the first stage in the pipeline and it requires at least one of the fields to have a geospatial index
      //geoNear automatically uses this field for calculations but if you have multiple geospatial fields you can specify which one to use with the key "key"
    },
    {
      $project: {
        distance: 1,
        name: 1,
      },
    },
  ]);

  res.status(200).json({
    status: "success",
    data: {
      data: distance,
    },
  });
});
