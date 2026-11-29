import jwt from "jsonwebtoken";
import UserSchema from "../models/users.schema.js";

const token = async (req, res, next) => {
  try {
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Access denied. No token provided.",
      });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    const user = await UserSchema.findOne({
      email: decoded.email,
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized.",
      });
    }

    req.user = user;

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token.",
    });
  }
};

export const roleValidator = (requiredRole) => {
  return (req, res, next) => {
    const currentRole = req.user?.role;

    if (!currentRole) {
      return res.status(403).json({
        success: false,
        message: "Role not found.",
      });
    }

    /*
      USER ROUTES
      user  -> allowed
      seller -> allowed
      admin -> blocked
    */
    if (requiredRole === "user") {
      if (
        currentRole !== "user" &&
        currentRole !== "seller"
      ) {
        return res.status(403).json({
          success: false,
          message: "Access denied.",
        });
      }
    }

    /*
      SELLER ROUTES
      only seller
    */
    if (requiredRole === "seller") {
      if (currentRole !== "seller") {
        return res.status(403).json({
          success: false,
          message: "Access denied.",
        });
      }
    }

    /*
      ADMIN ROUTES
      only admin
    */
    if (requiredRole === "admin") {
      if (currentRole !== "admin") {
        return res.status(403).json({
          success: false,
          message: "Access denied.",
        });
      }
    }

    next();
  };
};

export default token;