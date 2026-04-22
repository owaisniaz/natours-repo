const express = require("express");
const multer = require("multer");
const upload = multer({ dest: "public/img/users" });
//uploaaded image will set on memory and then we can manipulate it with sharp and then save it to the disk
const router = express.Router();
const authController = require("../controllers/authController");
const userController = require("../controllers/userController");
router.post("/signup", authController.signup);
router.post("/login", authController.login);
router.post("/forgotPassword", authController.forgotPassword);
router.patch("/resetPassword/:token", authController.resetPassword);
router.use(authController.protect);
router.patch("/updateMyPassword", authController.updatePassword);
router.patch("/updateMe",userController.uploadUserPhoto,userController.resizeUserPhoto, userController.updateMe);
router.get("/me", authController.getMe, userController.getUser);
router.delete("/deleteMe", userController.deleteMe);
router.use(authController.restrictTo("admin"))
router.route("/").get(userController.getAllUsers);

//multer is the middle ware that is used to handle multipart/form-data which is used for uploading files
router
  .route("/:id")
  .get(userController.getUser)
  .patch(userController.updateUser);
//   .delete(userController)

module.exports = router;
