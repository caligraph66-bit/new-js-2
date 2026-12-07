import express from "express";
import {
  getAllCategories,
  getOneCategory,
} from "../controller/categorycontroller.js";

const route = express.Router();

route.get("/all-categories", getAllCategories);
route.get("/:id", getOneCategory);

export default route;
