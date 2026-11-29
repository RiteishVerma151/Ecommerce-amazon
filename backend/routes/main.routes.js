import { Router } from "express";

import AuthRouter from "./auth.routes.js";
import ProductRouter from "./product.routes.js";
import UserRouter from "./user.routes.js";
import SellerRouter from "./seller.routes.js";
import AdminRouter from "./admin.routes.js";

import token, {
  roleValidator,
} from "../middleware/authMiddlewares.js";

const MainRouter = Router();

// Authentication
MainRouter.use("/auth", AuthRouter);

// Public product routes
MainRouter.use("/products", ProductRouter);

// Buyer routes
// user + seller can access these
MainRouter.use(
  "/user",
  token,
  roleValidator("user"),
  UserRouter
);

// Seller routes
// seller only
MainRouter.use(
  "/seller",
  token,
  roleValidator("seller"),
  SellerRouter
);

// Admin routes
// admin only
MainRouter.use(
  "/admin",
  token,
  roleValidator("admin"),
  AdminRouter
);

export default MainRouter;