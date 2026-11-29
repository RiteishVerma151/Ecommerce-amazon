import { Router } from "express";

import {
  getUserProfile,
  updateUserProfile,
  updatePassword,
  addToCart,
  getCartProducts,
  removeFromCart,
  updateCartProduct,
  createAddress,
  getAddresses,
  placeOrder,
  getUserOrders,
  deleteAddress,
  getCheckout,
  getBuyNowCheckout,
  placeBuyNowOrder,
} from "../controllers/user.controllers.js";

const UserRouter = Router();

UserRouter.get("/profile", getUserProfile);
UserRouter.put("/profile", updateUserProfile);
UserRouter.put("/update-password", updatePassword);

// Cart
UserRouter.post("/add-to-cart/:productId", addToCart);
UserRouter.get("/get-cart-products", getCartProducts);
UserRouter.delete("/remove-from-cart/:productId", removeFromCart);
UserRouter.put("/update-cart-product/:productId", updateCartProduct);

// Checkout
UserRouter.get("/get-checkout", getCheckout);
UserRouter.get("/get-buy-now-checkout/:productId", getBuyNowCheckout);

// Address
UserRouter.post("/create-address", createAddress);
UserRouter.get("/get-addresses", getAddresses);
UserRouter.delete("/delete-address/:addressId", deleteAddress);

// Orders
UserRouter.post("/place-order", placeOrder);
UserRouter.post("/place-buy-now-order", placeBuyNowOrder);
UserRouter.get("/get-orders", getUserOrders);

export default UserRouter;
