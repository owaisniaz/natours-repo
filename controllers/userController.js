const multer = require("multer");
const AppError = require("../utils/appError");
const catchAsync = require("../utils/catchAsync");
const User = require("../models/userModel");
const factory = require("./handleFactory");
const sharp = require("sharp");
const filterObj = (obj, ...allowedFields) => {
  const newObj = {};
  Object.keys(obj).forEach((el) => {
    if (allowedFields.includes(el)) newObj[el] = obj[el];
  });
  return newObj;
};
exports.getMe = (req, res, next) => {
  req.params.id = req.user.id;
  next();
};
// const multerStorage = multer.diskStorage({
//   destination: (req, file, cb) => {
//     cb(null, "public/img/users");
//   },
//   filename: (req, file, cb) => {
//     const ext = file.mimetype.split("/")[1];
//     cb(null, `user-${req.user.id}-${Date.now()}.${ext}`);
//   },
// });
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
exports.resizeUserPhoto = catchAsync(async (req, res, next) => {
if(!req.file) return next();
const filename =  `user-${req.user.id}-${Date.now()}.jpeg`
req.file.filename = filename;
await sharp(req.file.buffer).resize(500, 500).toFormat("jpeg").jpeg({ quality: 90 }).toFile(`public/img/users/${filename}`);

next();
  
})

exports.uploadUserPhoto = upload.single("photo");
exports.updateMe = catchAsync(async (req, res, next) => {
  console.log("REQ.FILE", req.file);
  //1) Create error if user posted password data
  if (req.body.password || req.body.passwordConfirm)
    return next(
      new AppError(
        "This route is not for password update. Please use /updateMyPassword.",
        400,
      ),
    );
  const filteredBody = filterObj(req.body, "name", "email");
  if(req.file) filteredBody.photo = req.file.filename;
  //2) Update user document
  const user = await User.findByIdAndUpdate(req.user.id, filteredBody, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    status: "success",
    user,
  });
});

//Only for Administrator
exports.getAllUsers = factory.getAll(User);
exports.updateUser = factory.updateOne(User);
exports.getUser = factory.getOne(User);
exports.deleteMe = factory.deleteOne(User);
