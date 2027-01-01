import { Router } from "express";
import { createItemController , getAllItemsController,getItemByIdController } from "./item.controller";
import { authenticateUser } from "../../middleware/auth.middleware";

const router = Router();

router.post(
    "/",
    authenticateUser,
    createItemController
);
router.get(
    "/",
    authenticateUser,
    getAllItemsController
);
router.get(
    "/:itemId",
    authenticateUser,
    getItemByIdController
);

export default router;