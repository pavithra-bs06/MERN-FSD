const mongoose = require("mongoose");
const User = require("../model/userSchema");
const { AppError } = require("../middleware/errorMiddleware");

// Only these fields may be set or changed by the client
const EDITABLE_FIELDS = ["name", "email", "password", "age", "role"];

// Throws 400 when the id is not a valid MongoDB ObjectId (for example "123")
const assertValidId = (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError(400, "Invalid user id");
  }
};

const createUser = async (data = {}) => {
  const { name, email, password, age, role } = data;
  // create() runs the schema validation, then the pre("save") hook hashes the password
  return User.create({ name, email, password, age, role });
};

const getAllUsers = async () => {
  return User.find().sort({ createdAt: 1 });
};

const getUserById = async (id) => {
  assertValidId(id);
  const user = await User.findById(id);
  if (!user) throw new AppError(404, "User not found");
  return user;
};

const updateUser = async (id, body) => {
  assertValidId(id);

  // Keep only the fields that were actually sent
  const updates = {};
  EDITABLE_FIELDS.forEach((field) => {
    if (body && body[field] !== undefined) updates[field] = body[field];
  });
  if (Object.keys(updates).length === 0) {
    throw new AppError(400, "No fields provided to update");
  }

  // Load the document and call save() instead of findByIdAndUpdate().
  // save() runs validation on the changed fields and the password hashing hook.
  const user = await User.findById(id);
  if (!user) throw new AppError(404, "User not found");

  Object.assign(user, updates);
  await user.save();
  return user;
};

const deleteUser = async (id) => {
  assertValidId(id);
  const user = await User.findByIdAndDelete(id);
  if (!user) throw new AppError(404, "User not found");
  return user;
};

module.exports = { createUser, getAllUsers, getUserById, updateUser, deleteUser };
