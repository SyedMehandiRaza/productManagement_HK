import express from "express";
import { verifyToken } from "../middlewares/auth.middleware.js";
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/product.controller.js";
import { upload } from "../middlewares/upload.middileware.js";
import Product from "../models/product.model.js";

const router = express.Router();

router.get("/addProduct", verifyToken, (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Only admin can add product" });
  }
  res.render("addProduct.ejs", { user: req.user, message: null });
});

router.get("/updateProducts/:id", verifyToken, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).send("Product not found");
    }
    res.render("updateProduct.ejs", { user: req.user, product, message: null });
  } catch (error) {
    console.log(error);
    res.status(500).send("Something went wrong");
  }
});

router.get("/", verifyToken, getProducts);

router.post(
  "/createProducts",
  verifyToken,
  upload.single("image"),
  createProduct
);

router.post("/updateProducts/:id", verifyToken, updateProduct);

router.post("/deleteProducts/:id", verifyToken, deleteProduct);

export default router;
