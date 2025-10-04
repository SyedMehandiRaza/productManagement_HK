import { register, login } from "../controllers/auth.controller.js";
import express from "express";
import { validate } from "../middlewares/auth.middleware.js";
import {
  loginValidator,
  registerValidator,
} from "../validator/user.validator.js";
const router = express.Router();

router.get("/login", (req, res) => {
  res.render("login", { message: null });
});
router.post("/login", validate(loginValidator), login);

router.get("/register", (req, res) => {
  res.render("register", { message: null });
});
router.post("/register", validate(registerValidator), register);

router.get("/logout", (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    path: "/",
  });
  res.redirect("/login");
});

router.post("/logout", (req, res) => {
  res.clearCookie("token");
  res.redirect("/login");
});
export default router;
