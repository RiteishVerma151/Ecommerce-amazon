import UserSchema from "../models/users.schema.js";
import ProductSchema from "../models/products.schema.js";
import CartSchema from "../models/cart.schema.js";
import Address from "../models/address.schema.js";
import OrderSchema from "../models/orders.schema.js";
import SellerOrderSchema from "../models/sellerOrders.schema.js";
import bcrypt from "bcrypt";

export const getUserProfile = async (req, res) => {
  try {
    const userId = req.user._id;

    const user = await UserSchema.findById(userId).select(
      "name email mobile gender dob",
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      profile: user,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch user profile.",
    });
  }
};

export const updateUserProfile = async (req, res) => {
  try {
    const userId = req.user._id;

    const { firstName, lastName, email, mobile, gender, dob } = req.body;

    if (!firstName?.trim() || !lastName?.trim()) {
      return res.status(400).json({
        success: false,
        message: "First name and last name are required.",
      });
    }

    if (!email?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Email is required.",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    if (!mobile?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Mobile number is required.",
      });
    }

    if (!/^[6-9]\d{9}$/.test(mobile.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 10-digit mobile number.",
      });
    }

    const name = `${firstName.trim()} ${lastName.trim()}`.trim();

    const user = await UserSchema.findByIdAndUpdate(
      userId,
      {
        name,
        email: email.trim(),
        mobile: mobile.trim(),
        gender,
        dob,
      },
      {
        new: true,
        runValidators: true,
      },
    ).select("name email mobile gender dob");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      profile: user,
    });
  } catch (error) {
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern || {})[0];

      return res.status(409).json({
        success: false,
        message: `This ${field} is already registered.`,
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: "Please enter valid profile details.",
      });
    }

    console.error("Update profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update user profile.",
    });
  }
};

export const updatePassword = async (req, res) => {
  try {
    const userId = req.user._id;

    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Please fill all password fields.",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "New password and confirm password do not match.",
      });
    }

    if (
      newPassword.length < 8 ||
      !/[A-Z]/.test(newPassword) ||
      !/[a-z]/.test(newPassword) ||
      !/[0-9]/.test(newPassword)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Password must be at least 8 characters and include uppercase, lowercase and a number.",
      });
    }

    const user = await UserSchema.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const isPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password,
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect.",
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    user.password = hashedPassword;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password updated successfully.",
    });
  } catch (error) {
    console.error("Update password error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update password.",
    });
  }
};

export const addToCart = async (req, res) => {
  try {
    const { productId } = req.params;
    const userId = req.user._id;

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Product ID is required.",
      });
    }

    const product = await ProductSchema.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    // Seller cannot add their own product to cart
    if (product.sellerId && product.sellerId.toString() === userId.toString()) {
      return res.status(403).json({
        success: false,
        message: "You cannot purchase your own product.",
      });
    }

    let cart = await CartSchema.findOne({
      user: userId,
    });

    if (!cart) {
      cart = new CartSchema({
        user: userId,
        products: [
          {
            product: productId,
            quantity: 1,
            selectedSize: "",
          },
        ],
      });
    } else {
      const alreadyExists = cart.products.some((item) => {
        const existingProductId = item.product
          ? item.product.toString()
          : item.toString();

        return existingProductId === productId;
      });

      if (alreadyExists) {
        return res.status(200).json({
          success: true,
          message: "Product is already in your cart.",
        });
      }

      cart.products.push({
        product: productId,
        quantity: 1,
        selectedSize: "",
      });
    }

    await cart.save();

    return res.status(201).json({
      success: true,
      message: "Product successfully added to cart.",
    });
  } catch (error) {
    console.error("Add to cart error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to add product to cart.",
    });
  }
};

export const getCartProducts = async (req, res) => {
  try {
    const userId = req.user._id;

    const cart = await CartSchema.findOne({
      user: userId,
    }).populate("products.product");

    if (!cart) {
      return res.status(200).json({
        success: true,
        products: [],
      });
    }

    const products = cart.products
      .filter((item) => {
        if (!item.product) {
          return false;
        }

        // Seller's own product should not appear as a purchasable
        // product in their cart.
        if (
          item.product.sellerId &&
          item.product.sellerId.toString() === userId.toString()
        ) {
          return false;
        }

        return true;
      })
      .map((item) => ({
        ...item.product.toObject(),
        quantity: item.quantity,
        selectedSize: item.selectedSize,
      }));

    return res.status(200).json({
      success: true,
      products,
    });
  } catch (error) {
    console.error("Get cart products error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch cart products.",
    });
  }
};

export const removeFromCart = async (req, res) => {
  try {
    const { productId } = req.params;
    const userId = req.user._id;

    const cart = await CartSchema.findOne({
      user: userId,
    });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found.",
      });
    }

    const getProductId = (item) => {
      if (item?.product?._id) {
        return item.product._id.toString();
      }

      if (item?.product) {
        return item.product.toString();
      }

      if (item?._id) {
        return item._id.toString();
      }

      return item?.toString();
    };

    const productExists = cart.products.some(
      (item) => getProductId(item) === productId,
    );

    if (!productExists) {
      return res.status(404).json({
        success: false,
        message: "Product not found in cart.",
      });
    }

    cart.products = cart.products.filter(
      (item) => getProductId(item) !== productId,
    );

    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Product removed from cart.",
    });
  } catch (error) {
    console.error("Remove from cart error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to remove product from cart.",
    });
  }
};

export const updateCartProduct = async (req, res) => {
  try {
    const { productId } = req.params;
    const { quantity, selectedSize } = req.body;
    const userId = req.user._id;

    const cart = await CartSchema.findOne({
      user: userId,
    });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found.",
      });
    }

    const cartItem = cart.products.find((item) => {
      const existingProductId = item.product
        ? item.product.toString()
        : item.toString();

      return existingProductId === productId;
    });

    if (!cartItem) {
      return res.status(404).json({
        success: false,
        message: "Product not found in cart.",
      });
    }

    // Extra safety:
    // Check whether this product belongs to the current seller.
    const product = await ProductSchema.findById(productId);

    if (
      product?.sellerId &&
      product.sellerId.toString() === userId.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot purchase your own product.",
      });
    }

    if (quantity !== undefined) {
      const parsedQuantity = Number(quantity);

      if (
        !Number.isInteger(parsedQuantity) ||
        parsedQuantity < 1 ||
        parsedQuantity > 3
      ) {
        return res.status(400).json({
          success: false,
          message: "Quantity must be between 1 and 3.",
        });
      }

      cartItem.quantity = parsedQuantity;
    }

    if (selectedSize !== undefined) {
      const validSizes = ["S", "M", "L", "XL", "XXL"];

      if (!validSizes.includes(selectedSize)) {
        return res.status(400).json({
          success: false,
          message: "Invalid product size.",
        });
      }

      cartItem.selectedSize = selectedSize;
    }

    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Cart product updated successfully.",
    });
  } catch (error) {
    console.error("Update cart product error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update cart product.",
    });
  }
};

// CREATE ADDRESS
export const createAddress = async (req, res) => {
  try {
    const userId = req.user._id;

    const {
      name,
      mobile,
      pincode,
      locality,
      building,
      landmark,
      city,
      state,
      addressType,
      isDefault,
    } = req.body;

    if (
      !name?.trim() ||
      !mobile?.trim() ||
      !pincode?.trim() ||
      !locality?.trim() ||
      !building?.trim() ||
      !landmark?.trim() ||
      !city?.trim() ||
      !state?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all address fields.",
      });
    }

    if (!/^[6-9]\d{9}$/.test(mobile.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 10-digit mobile number.",
      });
    }

    if (!/^\d{6}$/.test(pincode.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 6-digit pincode.",
      });
    }

    if (isDefault) {
      await Address.updateMany(
        { user: userId },
        { $set: { isDefault: false } },
      );
    }

    const address = new Address({
      user: userId,
      name: name.trim(),
      mobile: mobile.trim(),
      pincode: pincode.trim(),
      locality: locality.trim(),
      building: building.trim(),
      landmark: landmark.trim(),
      city: city.trim(),
      state: state.trim(),
      addressType: addressType || "Home",
      isDefault: Boolean(isDefault),
    });

    await address.save();

    return res.status(201).json({
      success: true,
      message: "Address saved successfully.",
      address,
    });
  } catch (error) {
    console.error("Create address error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to save address.",
    });
  }
};

// GET ALL ADDRESSES
export const getAddresses = async (req, res) => {
  try {
    const userId = req.user._id;

    const addresses = await Address.find({
      user: userId,
    })
      .populate("user", "name email mobile")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      addresses,
    });
  } catch (error) {
    console.error("Get addresses error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch addresses.",
    });
  }
};

// DELETE ADDRESS
export const deleteAddress = async (req, res) => {
  try {
    const userId = req.user._id;
    const { addressId } = req.params;

    const address = await Address.findOneAndDelete({
      _id: addressId,
      user: userId,
    });

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Address deleted successfully.",
    });
  } catch (error) {
    console.error("Delete address error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete address.",
    });
  }
};

// PLACE ORDER
export const placeOrder = async (req, res) => {
  try {
    const userId = req.user._id;

    const { addressId, paymentMode } = req.body;

    if (!addressId) {
      return res.status(400).json({
        success: false,
        message: "Address is required.",
      });
    }

    if (!paymentMode) {
      return res.status(400).json({
        success: false,
        message: "Payment mode is required.",
      });
    }

    const address = await Address.findOne({
      _id: addressId,
      user: userId,
    });

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found.",
      });
    }

    const cart = await CartSchema.findOne({
      user: userId,
    }).populate("products.product");

    if (!cart || cart.products.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Cart is empty.",
      });
    }

    const deliveryPercentage = Number(process.env.DELIVERY_COST) || 5;

    const marketplaceFee = Number(process.env.MARKETPLACE_FEE) || 100;

    const orderProducts = [];

    let itemsTotal = 0;
    let deliveryCharge = 0;

    for (const item of cart.products) {
      const product = item.product;

      if (!product) continue;

      // FINAL SAFETY CHECK
      // Seller cannot order their own product.
      if (
        product.sellerId &&
        product.sellerId.toString() === userId.toString()
      ) {
        return res.status(403).json({
          success: false,
          message: `You cannot purchase your own product: ${product.name}.`,
        });
      }

      const quantity = Number(item.quantity) || 1;
      const price = Number(product.price) || 0;

      if (product.stock < quantity) {
        return res.status(400).json({
          success: false,
          message: `${product.name} does not have enough stock.`,
        });
      }

      const productTotal = price * quantity;

      itemsTotal += productTotal;

      // 5% of original product price
      // NOT multiplied by quantity
      const productDelivery = (price * deliveryPercentage) / 100;

      deliveryCharge += productDelivery;

      orderProducts.push({
        productId: product._id,
        name: product.name,
        image: product.image,
        price,
        quantity,
        selectedSize: item.selectedSize || "M",
      });
    }

    if (orderProducts.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid products found.",
      });
    }

    const totalPrice = itemsTotal + deliveryCharge + marketplaceFee;

    // Delivery date = 5 days from now
    const deliveryDate = new Date();

    deliveryDate.setDate(deliveryDate.getDate() + 5);

    const formattedDeliveryDate = deliveryDate.toISOString();

    const orderAddress = {
      name: address.name,
      mobile: address.mobile,
      pincode: address.pincode,
      locality: address.locality,
      building: address.building,
      landmark: address.landmark,
      city: address.city,
      state: address.state,
      addressType: address.addressType,
      addressId: address._id.toString(),
    };

    // CREATE CUSTOMER ORDER
    const order = await OrderSchema.create({
      user: userId,

      products: orderProducts,

      address: orderAddress,

      delivery_status: "booked",

      payment_status: "unpaid",

      paymentMode,

      deliveryDate: formattedDeliveryDate,

      total_price: totalPrice,
    });

    // CREATE SELLER ORDERS
    const sellerOrders = [];

    for (const item of cart.products) {
      const product = item.product;

      if (!product) continue;

      const quantity = Number(item.quantity) || 1;

      const price = Number(product.price) || 0;

      const mfgCost = Number(product.mfgCost) || 0;

      const productTotal = price * quantity;

      const sellerDeliveryCost = (price * deliveryPercentage) / 100;

      const sellerServiceCost = marketplaceFee;

      const finalCost = productTotal - sellerDeliveryCost - sellerServiceCost;

      const totalMfgCost = mfgCost * quantity;

      const profit = finalCost - totalMfgCost;

      const sellerOrder = await SellerOrderSchema.create({
        orderId: order._id,

        user: userId,

        seller: product.sellerId,

        product: product._id,

        price: productTotal,

        mfgCost: totalMfgCost,

        finalCost,

        serviceCost: sellerServiceCost,

        deliveryCost: sellerDeliveryCost,

        profit,

        quantity,

        address: orderAddress,

        delivery_status: "booked",

        payment_status: "unpaid",
      });

      sellerOrders.push(sellerOrder);
    }

    // REDUCE STOCK
    for (const item of cart.products) {
      const product = item.product;

      if (!product) continue;

      const quantity = Number(item.quantity) || 1;

      product.stock -= quantity;

      await product.save();
    }

    // CLEAR CART
    cart.products = [];

    await cart.save();

    return res.status(201).json({
      success: true,
      message: "Order placed successfully.",

      order,

      pricing: {
        itemsTotal,
        deliveryCharge,
        marketplaceFee,
        totalPrice,
      },

      sellerOrders,
    });
  } catch (error) {
    console.error("Place Order Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to place order.",
    });
  }
};
export const placeBuyNowOrder = async (req, res) => {
  try {
    const userId = req.user._id;

    const { productId, quantity, addressId, paymentMode } = req.body;

    const buyQuantity = Number(quantity);

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Product ID is required.",
      });
    }

    if (!Number.isInteger(buyQuantity) || buyQuantity < 1 || buyQuantity > 3) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be between 1 and 3.",
      });
    }

    if (!addressId) {
      return res.status(400).json({
        success: false,
        message: "Address is required.",
      });
    }

    if (!paymentMode) {
      return res.status(400).json({
        success: false,
        message: "Payment mode is required.",
      });
    }

    const address = await Address.findOne({
      _id: addressId,
      user: userId,
    });

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found.",
      });
    }

    const product = await ProductSchema.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    if (product.sellerId && product.sellerId.toString() === userId.toString()) {
      return res.status(403).json({
        success: false,
        message: "You cannot purchase your own product.",
      });
    }

    if (product.stock < buyQuantity) {
      return res.status(400).json({
        success: false,
        message: `${product.name} does not have enough stock.`,
      });
    }

    const deliveryPercentage = Number(process.env.DELIVERY_COST) || 5;

    const marketplaceFee = Number(process.env.MARKETPLACE_FEE) || 100;

    const price = Number(product.price) || 0;
    const mfgCost = Number(product.mfgCost) || 0;

    const itemsTotal = price * buyQuantity;

    const deliveryCharge = (price * deliveryPercentage) / 100;

    const totalPrice = itemsTotal + deliveryCharge + marketplaceFee;

    const deliveryDate = new Date();

    deliveryDate.setDate(deliveryDate.getDate() + 5);

    const orderAddress = {
      name: address.name,
      mobile: address.mobile,
      pincode: address.pincode,
      locality: address.locality,
      building: address.building,
      landmark: address.landmark,
      city: address.city,
      state: address.state,
      addressType: address.addressType,
      addressId: address._id.toString(),
    };

    const order = await OrderSchema.create({
      user: userId,

      products: [
        {
          productId: product._id,
          name: product.name,
          image: product.image,
          price,
          quantity: buyQuantity,
          selectedSize: "M",
        },
      ],

      address: orderAddress,

      delivery_status: "booked",

      payment_status: "unpaid",

      paymentMode,

      deliveryDate: deliveryDate.toISOString(),

      total_price: totalPrice,
    });

    const productTotal = price * buyQuantity;

    const sellerDeliveryCost = (price * deliveryPercentage) / 100;

    const sellerServiceCost = marketplaceFee;

    const finalCost = productTotal - sellerDeliveryCost - sellerServiceCost;

    const totalMfgCost = mfgCost * buyQuantity;

    const profit = finalCost - totalMfgCost;

    const sellerOrder = await SellerOrderSchema.create({
      orderId: order._id,

      user: userId,

      seller: product.sellerId,

      product: product._id,

      price: productTotal,

      mfgCost: totalMfgCost,

      finalCost,

      serviceCost: sellerServiceCost,

      deliveryCost: sellerDeliveryCost,

      profit,

      quantity: buyQuantity,

      address: orderAddress,

      delivery_status: "booked",

      payment_status: "unpaid",
    });

    product.stock -= buyQuantity;

    await product.save();

    return res.status(201).json({
      success: true,
      message: "Order placed successfully.",

      order,

      pricing: {
        itemsTotal,
        deliveryCharge,
        marketplaceFee,
        totalPrice,
      },

      sellerOrder,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to place order.",
    });
  }
};

// GET USER ORDERS
export const getUserOrders = async (req, res) => {
  try {
    const userId = req.user._id;

    const orders = await OrderSchema.find({
      user: userId,
    })
      .populate({
        path: "products.productId",
        select: "name category image",
      })
      .sort({ createdAt: -1 });

    const formattedOrders = orders.map((order) => ({
      orderId: order._id.toString(),

      orderDate: order.createdAt
        ? new Date(order.createdAt).toLocaleDateString("en-GB")
        : "",

      deliveryDate: order.deliveryDate,

      paymentMode: order.paymentMode,

      delivery_status: order.delivery_status,

      payment_status: order.payment_status,

      status:
        order.delivery_status === "delivered"
          ? "Delivered"
          : order.delivery_status === "dispatched"
            ? "Dispatched"
            : "Confirmed",

      totalAmount: order.total_price,

      address: order.address,

      products: order.products.map((item) => ({
        id: item.productId?._id?.toString() || item.normalProductId,

        name: item.productId?.name || item.name,

        image: item.productId?.image || item.image,

        category: item.productId?.category || item.category || "",

        price: `₹${item.price}`,

        quantity: item.quantity,

        selectedSize: item.selectedSize || "",
      })),
    }));

    return res.status(200).json({
      success: true,
      orders: formattedOrders,
    });
  } catch (error) {
    console.error("Get user orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch orders.",
    });
  }
};

export const getCheckout = async (req, res) => {
  try {
    const userId = req.user._id;

    const cart = await CartSchema.findOne({
      user: userId,
    }).populate("products.product");

    if (!cart || cart.products.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Cart is empty.",
      });
    }

    const deliveryPercentage = Number(process.env.DELIVERY_COST) || 5;

    const marketplaceFee = Number(process.env.MARKETPLACE_FEE) || 100;

    const products = [];

    let itemsTotal = 0;
    let deliveryCharge = 0;

    for (const item of cart.products) {
      const product = item.product;

      if (!product) continue;

      // Prevent seller from reaching checkout
      // with their own product already present in cart.
      if (
        product.sellerId &&
        product.sellerId.toString() === userId.toString()
      ) {
        return res.status(403).json({
          success: false,
          message: `You cannot purchase your own product: ${product.name}.`,
        });
      }

      const quantity = Number(item.quantity) || 1;
      const price = Number(product.price) || 0;

      if (product.stock < quantity) {
        return res.status(400).json({
          success: false,
          message: `${product.name} does not have enough stock.`,
        });
      }

      const itemTotal = price * quantity;

      itemsTotal += itemTotal;

      // 5% delivery charge
      // Calculated once per product,
      // not multiplied by quantity.
      const productDelivery = (price * deliveryPercentage) / 100;

      deliveryCharge += productDelivery;

      products.push({
        product: product._id,
        name: product.name,
        image: product.image,
        price,
        quantity,
        itemTotal,
      });
    }

    if (products.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid products found.",
      });
    }

    const totalPrice = itemsTotal + deliveryCharge + marketplaceFee;

    return res.status(200).json({
      success: true,

      products,

      pricing: {
        itemsTotal,

        deliveryCharge,

        serviceCharge: marketplaceFee,

        marketplaceFee,

        totalPrice,
      },
    });
  } catch (error) {
    console.error("Get Checkout Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to load checkout.",
    });
  }
};

export const getBuyNowCheckout = async (req, res) => {
  try {
    const userId = req.user._id;
    const { productId } = req.params;
    const quantity = Number(req.query.quantity) || 1;

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Product ID is required.",
      });
    }

    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 3) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be between 1 and 3.",
      });
    }

    const product = await ProductSchema.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    if (product.sellerId && product.sellerId.toString() === userId.toString()) {
      return res.status(403).json({
        success: false,
        message: "You cannot purchase your own product.",
      });
    }

    if (product.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: `${product.name} does not have enough stock.`,
      });
    }

    const deliveryPercentage = Number(process.env.DELIVERY_COST) || 5;

    const marketplaceFee = Number(process.env.MARKETPLACE_FEE) || 100;

    const price = Number(product.price) || 0;

    const itemTotal = price * quantity;

    const deliveryCharge = (price * deliveryPercentage) / 100;

    const totalPrice = itemTotal + deliveryCharge + marketplaceFee;

    return res.status(200).json({
      success: true,

      product: {
        product: product._id,
        name: product.name,
        image: product.image,
        price,
        quantity,
        itemTotal,
      },

      pricing: {
        itemsTotal: itemTotal,
        deliveryCharge,
        serviceCharge: marketplaceFee,
        marketplaceFee,
        totalPrice,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to load buy now checkout.",
    });
  }
};
