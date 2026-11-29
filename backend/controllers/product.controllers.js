import ProductSchema from "../models/products.schema.js";

export const getAllProducts = async (req, res) => {
  try {
    const products = await ProductSchema.find({
      approvedByAdmin: true,
      stock: { $gt: 0 },
    });

    return res.status(200).json({
      success: true,
      products,
    });
  } catch (error) {
    console.error("Get all products error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch products.",
    });
  }
};

export const getProductDetails = async (req, res) => {
  try {
    const { productId } = req.params;

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Product ID is required.",
      });
    }

    const product = await ProductSchema.findOne({
      _id: productId,
      approvedByAdmin: true,
      stock: { $gt: 0 },
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    return res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    console.error("Get product details error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch product details.",
    });
  }
};