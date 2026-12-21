const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

// Simple email pattern: something@something.something, no spaces
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true, // creates a unique index; a duplicate gives MongoDB error code 11000
      lowercase: true,
      trim: true,
      match: [EMAIL_REGEX, "Please provide a valid email address"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      select: false, // never returned by queries unless asked for
      // These run on the PLAIN password, before the pre("save") hook hashes it
      validate: [
        { validator: (v) => v.length >= 8, message: "Password must be at least 8 characters" },
        { validator: (v) => /[A-Z]/.test(v), message: "Password must contain an uppercase letter" },
        { validator: (v) => /[a-z]/.test(v), message: "Password must contain a lowercase letter" },
        { validator: (v) => /[^A-Za-z0-9]/.test(v), message: "Password must contain a special character" },
      ],
    },
    age: {
      type: Number,
      required: [true, "Age is required"],
      min: [18, "Age must be 18 or above"],
    },
    role: {
      type: String,
      enum: { values: ["USER", "ADMIN"], message: "Role must be USER or ADMIN" },
      default: "USER",
    },
  },
  { timestamps: true } // adds createdAt and updatedAt
);

// Hash the password before saving, but only when it was set or changed.
// (Otherwise every save would hash the existing hash again.)
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

// Remove the password and version key from every JSON response
userSchema.set("toJSON", {
  transform: (doc, ret) => {
    delete ret.password;
    delete ret.__v;
    return ret;
  },
});

// Exported directly (not inside an object) so later exercises and scripts can require it simply
module.exports = mongoose.model("User", userSchema);
