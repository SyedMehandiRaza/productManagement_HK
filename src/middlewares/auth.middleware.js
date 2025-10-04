import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

export const verifyToken = async (req, res, next) => {
  const token = req.cookies.token;
  // console.log(token);

  if (!token) {
    return res.status(401).json({ message: "Please login first" });
    // return res.render('login.ejs',{message:"Please login first"});
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ message: "User not found" });
      // return res.render('login.ejs',{message:"User not found"});
    }

    req.user = user;

    next();
  } catch (error) {
    console.error(error);
    return res.render("login.ejs", { message: "Invalid token" });
  }
};

export const validate = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body, { abortEarly: false });
  if (error) {
    return res
      .status(400)
      .json({ errors: error.details.map((err) => err.message) });
  }
  next();
};
