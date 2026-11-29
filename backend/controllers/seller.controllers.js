import ProductSchema from "../models/products.schema.js";
import SellerOrderSchema from "../models/sellerOrders.schema.js";
import OrderSchema from "../models/orders.schema.js";

export const getProducts = async (req, res) => {
  try {
    const products = await ProductSchema.find({
      sellerId: req.user._id,
    });

    return res.status(200).json({
      success: true,
      products,
    });
  } catch (error) {
    return res.status(500).json({
      error,
      success: false,
    });
  }
};

export const createProduct = async (req, res) => {
  try {
    const { category, description, image, name, price, mfgCost, stock } =
      req.body;

    if (
      !category ||
      !description ||
      !image ||
      !name ||
      price == null ||
      mfgCost == null ||
      stock == null
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required.",
      });
    }

    if (req.user.role !== "seller") {
      return res.status(403).json({
        success: false,
        message: "Access denied.",
      });
    }

    if (!req.user.isApprovedByAdmin) {
      return res.status(403).json({
        success: false,
        message: "Seller is not approved by admin.",
      });
    }

    const sellerId = req.user._id;

    const product = await ProductSchema.create({
      category,
      description,
      image,
      name,
      price,
      mfgCost,
      stock,
      sellerId,
    });

    return res.status(201).json({
      success: true,
      product,
      message: "Product created successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      error,
      success: false,
    });
  }
};

export const getOrders = async (req, res) => {
  try {
    const sellerId = req.user._id;

    const orders = await SellerOrderSchema.find({
      seller: sellerId,
    }).populate("user product seller");

    return res.status(200).json({
      success: true,
      orders,
    });
  } catch (error) {
    return res.status(500).json({
      error,
      success: false,
    });
  }
};

export const changePaymentStatus = async (req, res) => {
  try {
    const { orderId, newStatus } = req.body;

    if (!orderId || !["paid", "unpaid"].includes(newStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID or payment status.",
      });
    }

    const sellerId = req.user._id;

    const sellerOrder = await SellerOrderSchema.findOneAndUpdate(
      {
        _id: orderId,
        seller: sellerId,
      },
      {
        payment_status: newStatus,
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!sellerOrder) {
      return res.status(404).json({
        success: false,
        message: "Seller order not found.",
      });
    }

    await OrderSchema.findByIdAndUpdate(sellerOrder.orderId, {
      payment_status: newStatus,
    });

    const orders = await SellerOrderSchema.find({
      seller: sellerId,
    }).populate("user product");

    return res.status(200).json({
      success: true,
      orders,
    });
  } catch (error) {
    console.error("Change payment status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update payment status.",
    });
  }
};

export const changeDeliveryStatus = async (req, res) => {
  try {
    const { orderId, newStatus } = req.body;

    if (
      !orderId ||
      !["booked", "dispatched", "delivered"].includes(newStatus)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID or delivery status.",
      });
    }

    const sellerId = req.user._id;

    const sellerOrder = await SellerOrderSchema.findOneAndUpdate(
      {
        _id: orderId,
        seller: sellerId,
      },
      {
        delivery_status: newStatus,
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!sellerOrder) {
      return res.status(404).json({
        success: false,
        message: "Seller order not found.",
      });
    }

    await OrderSchema.findByIdAndUpdate(sellerOrder.orderId, {
      delivery_status: newStatus,
    });

    const orders = await SellerOrderSchema.find({
      seller: sellerId,
    }).populate("user product");

    return res.status(200).json({
      success: true,
      orders,
    });
  } catch (error) {
    console.error("Change delivery status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update delivery status.",
    });
  }
};

// GET SELLER DASHBOARD DATA
export const getDashboardData = async (req, res) => {
  try {
    const sellerId = req.user._id;

    // TOTAL ORDERS
    const totalOrders = await SellerOrderSchema.countDocuments({
      seller: sellerId,
    });

    // TOTAL PROFIT
    const totalProfit = await SellerOrderSchema.aggregate([
      {
        $match: {
          seller: sellerId,
        },
      },
      {
        $group: {
          _id: null,
          totalProfit: {
            $sum: "$profit",
          },
        },
      },
    ]);

    // TOTAL PRODUCTS
    const totalProducts = await ProductSchema.countDocuments({
      sellerId,
    });

    // TOTAL STOCK
    const totalStock = await ProductSchema.aggregate([
      {
        $match: {
          sellerId,
        },
      },
      {
        $group: {
          _id: null,
          totalStock: {
            $sum: "$stock",
          },
        },
      },
    ]);

    // PENDING ORDERS
    const totalPendingOrders = await SellerOrderSchema.countDocuments({
      seller: sellerId,
      delivery_status: "booked",
    });

    // DISPATCHED ORDERS
    const totalDispatchedOrders = await SellerOrderSchema.countDocuments({
      seller: sellerId,
      delivery_status: "dispatched",
    });

    // DELIVERED ORDERS
    const totalDeliveredOrders = await SellerOrderSchema.countDocuments({
      seller: sellerId,
      delivery_status: "delivered",
    });

    return res.status(200).json({
      success: true,
      data: {
        totalOrders,
        totalProfit: totalProfit[0]?.totalProfit || 0,
        totalProducts,
        totalStock: totalStock[0]?.totalStock || 0,
        totalPendingOrders,
        totalDispatchedOrders,
        totalDeliveredOrders,
      },
    });
  } catch (error) {
    console.error("Get dashboard data error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard data.",
    });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const { productId } = req.params;

    const { category, description, image, name, price, mfgCost, stock } =
      req.body;

    if (
      !productId ||
      !category ||
      !description ||
      !image ||
      !name ||
      price == null ||
      mfgCost == null ||
      stock == null
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required.",
      });
    }

    const product = await ProductSchema.findOne({
      _id: productId,
      sellerId: req.user._id,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    product.category = category;
    product.description = description;
    product.image = image;
    product.name = name;
    product.price = price;
    product.mfgCost = mfgCost;
    product.stock = stock;

    // Any product detail change requires admin approval again
    product.approvedByAdmin = false;
    product.status = "Pending";

    await product.save();

    return res.status(200).json({
      success: true,
      message: "Product updated and sent for admin approval.",
      product,
    });
  } catch (error) {
    console.error("Update product error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update product.",
    });
  }
};

export const updateProductStock = async (req, res) => {
  try {
    const { productId } = req.params;
    const { stock } = req.body;

    if (
      stock == null ||
      !Number.isInteger(Number(stock)) ||
      Number(stock) < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid stock is required.",
      });
    }

    const product = await ProductSchema.findOneAndUpdate(
      {
        _id: productId,
        sellerId: req.user._id,
      },
      {
        stock: Number(stock),
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Stock updated successfully.",
      product,
    });
  } catch (error) {
    console.error("Update stock error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update stock.",
    });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const { productId } = req.params;

    const product = await ProductSchema.findOneAndDelete({
      _id: productId,
      sellerId: req.user._id,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully.",
    });
  } catch (error) {
    console.error("Delete product error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete product.",
    });
  }
};

