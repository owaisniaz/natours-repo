const crypto = require("crypto");
const mongoose = require("mongoose");
const validator = require("validator");
const bcrypt = require("bcrypt");
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    trim: true,
    required: [true, "A user must have name"],
    maxLength: [30, "A user must less than 31 character"],
    minLength: [3, "A user must at least 3 character"],
  },
  email: {
    type: String,
    trim: true,
    required: [true, "A user must have email"],
    validate: [validator.isEmail, "Please provide a valid email"],
    unique: true,
  },
  password: {
    type: String,
    required: [true, "password is required"],
    select: false,
  },
  photo: String,
  role: {
    type: String,
    enum: ["user", "guide", "lead-guide", "admin"],
    default: "user",
  },
  passwordConfirm: {
    type: String,
    required: [true, "password  confirm is required"],
    validate: {
      validator: function (val) {
        return this.password === val;
      },
      message: "Password confirm should be  equal to Password",
    },
  },
  passwordChangeAt: Date,
  passwordResetToken: String,
  passwordResetExpires: Date,
  active: {
    type: Boolean,
    default: true,
    select: false,
  },
});

userSchema.pre("save", function () {
  //Only run if password is modified
  if (!this.isModified("password")) return;
  this.password = bcrypt.hash(this.password, 12);
  this.passwordConfirm = undefined;
});

userSchema.methods.correctPassword = async function (
  candidatePasswod,
  password,
) {
  //Here the question raise why we don't use this.password instead of password parameter bcz we set the select:false
  return await bcrypt.compare(candidatePasswod, password);
};
userSchema.methods.changesPasswordAfter = function (JWTTimestamp) {
  if (this.passwordChangeAt) {
    const changedTimestamp = parseInt(this.passwordChangeAt.getTime() / 1000); //convert millisecond into second
    console.log(this.passwordChangeAt, JWTTimestamp);
    return JWTTimestamp < changedTimestamp;
  }
  //false means not changed
  return false;
};
userSchema.pre("save", function () {
  if (!this.isModified("password") || this.isNew) return;
  this.passwordChangeAt = Date.now() - 1000;
});
userSchema.pre(/^find/, function () {
  //this points to the current query
  this.find({ active:{$ne:false} });
});
userSchema.methods.createPasswordResetToken = function () {
  const resetToken = crypto.randomBytes(32).toString("hex");
  this.passwordResetToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");
  this.passwordResetExpires = Date.now() + 10 * 60 * 1000;
  console.log({ resetToken }, this.passwordResetToken);
  return resetToken;
};
const User = mongoose.model("User", userSchema);
module.exports = User;
