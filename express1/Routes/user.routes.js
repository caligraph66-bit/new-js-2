import express from "express";
import {
  getAllUsers,
  getUserProfile,
  getUserByRole,
  addUser,
  updateUser,
  deleteUser,
} from "../controller/usercontroller.js";

const route = express.Router();

// Create the endpoints (specific routes before dynamic :id)
route.get("/all-users", getAllUsers);
route.get("/role/:role", getUserByRole);
route.get("/:id", getUserProfile);
route.post("/add-user", addUser);
route.put("/update/:id", updateUser);
route.delete("/delete/:id", deleteUser);

export default route;
