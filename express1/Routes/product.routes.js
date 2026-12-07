import express from "express";
import {
  getAllProducts,
  getOneProduct,
  filterProductsByCategory,
  addProduct,
  updateProduct,
  deleteProduct,
} from "../controller/productcontroller.js";

const route = express.Router();

// specific routes before dynamic :id
route.get("/all-products", getAllProducts);
route.get("/category/:category", filterProductsByCategory);
route.get("/:id", getOneProduct);
route.post("/add-product", addProduct);
route.put("/update/:id", updateProduct);
route.delete("/delete/:id", deleteProduct);

export default route;
