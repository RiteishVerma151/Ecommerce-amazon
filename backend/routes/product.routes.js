import { Router } from "express";

import {
  getAllProducts,
  getProductDetails,
} from "../controllers/product.controllers.js";

const ProductRouter = Router();

ProductRouter.get("/", getAllProducts);

ProductRouter.get("/:productId", getProductDetails);

export default ProductRouter;