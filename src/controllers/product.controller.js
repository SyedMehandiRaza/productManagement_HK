import Product from "../models/product.model.js";

const getProducts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 6;
    const skip = (page - 1) * limit;

    const query = req.query.q || "";

    const filter = { isDeleted: false };
    if (query) {
      filter.$or = [
        { name: { $regex: query, $options: "i" } },
        { description: { $regex: query, $options: "i" } },
      ];
    }

    const totalProducts = await Product.countDocuments(filter);
    const totalPages = Math.ceil(totalProducts / limit);

    const products = await Product.find(filter).skip(skip).limit(limit);

    res.render("home.ejs", {
      user: req.user,
      products,
      currentPage: page,
      totalPages,
      query,
    });
  } catch (error) {
    console.log(error);
    res.render("home.ejs", {
      user: req.user,
      products: [],
      currentPage: 1,
      totalPages: 1,
      query: "",
    });
  }
};

const createProduct = async (req, res) => {
  try {
    const imageUrl = req.file ? req.file.path : null;

    if (imageUrl) {
      req.body.image = imageUrl;
    }

    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Only admin can add product" });
    }

    if (req.body.manufacturedDate) {
      const mDate = new Date(req.body.manufacturedDate);
      const today = new Date();

      today.setHours(0, 0, 0, 0);

      if (mDate > today) {
        const products = await Product.find({ isDeleted: false });
        return res.render("addProduct.ejs", {
          user: req.user,
          message: "Manufactured date cannot be in the future",
          products,
        });
      }
    }

    const product = new Product({
      ...req.body,
      createdBy: req.user._id,
    });

    await product.save();

    const products = await Product.find({ isDeleted: false });

    return res.render("home.ejs", {
      user: req.user,
      products,
      message: "Product added successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Something went wrong" });
  }
};

const updateProduct = async (req, res) => {
  try {
    await Product.findByIdAndUpdate(req.params.id, req.body);

    const page = parseInt(req.query.page) || 1;
    const limit = 6;
    const skip = (page - 1) * limit;

    const searchQuery = req.query.q || "";

    const filter = {
      isDeleted: false,
      name: { $regex: searchQuery, $options: "i" },
    };

    const totalProducts = await Product.countDocuments(filter);
    const totalPages = Math.ceil(totalProducts / limit);

    const products = await Product.find(filter).skip(skip).limit(limit);

    return res.render("home.ejs", {
      user: req.user,
      products,
      message: "Product updated successfully",
      currentPage: page,
      totalPages,
      query: searchQuery,
    });
  } catch (error) {
    console.log(error);
    res.render("home.ejs", {
      user: req.user,
      products: [],
      message: "Something went wrong",
      currentPage: 1,
      totalPages: 1,
      query: "",
    });
  }
};

const deleteProduct = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Only admin can delete product" });
    }
    const product = await Product.findById(req.params.id);
    if (!product || product.isDeleted) {
      return res.status(404).json({ message: "Product not found" });
    }
    if (product.createdBy.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: "You can only delete products you created" });
    }

    product.isDeleted = true;
    await product.save();
    res.render("home.ejs", {
      user: req.user,
      products: await Product.find({ isDeleted: false }),
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Something went wrong" });
  }
};

export { getProducts, createProduct, updateProduct, deleteProduct };
