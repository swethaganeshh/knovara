import { Request, Response } from "express";
import { createItem ,allItem, getItemById } from "./item.service";
import { CreateItemSchema,getItemParamsSchema } from "./item.validation";

export const createItemController = async (
    req: Request,
    res: Response
) => {
    try {
        const validationResult = CreateItemSchema.safeParse(req.body);
 
        if (!validationResult.success) {
            return res.status(400).json({
                message: "Invalid input data",
                errors: validationResult.error.flatten()
            });
        }

        const userId = (req as any).user?.userId;

        if (!userId) {
            return res.status(401).json({
                message: "Unauthorized"
            });
        }

        const item = await createItem({
            ...validationResult.data,
            user_id: userId
        });

        return res.status(201).json({
            message: "Item created successfully",
            data: item
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

export const getAllItemsController = async (
    req: Request,
    res: Response
) => {
    try {
        const userId = (req as any).user?.userId;
        const items = await allItem(userId);
        return res.status(200).json({
            message: "Items retrieved successfully",
            data: items
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

export const getItemByIdController = async (
    req: Request,
    res: Response
) => {
    try {
        const validationResult = getItemParamsSchema.safeParse(req.params);

        if (!validationResult.success) {
            return res.status(400).json({
                message: "Invalid input data",
                errors: validationResult.error.flatten()
            });
        }

        const userId = (req as any).user?.userId;

        if (!userId) {
            return res.status(401).json({
                message: "Unauthorized"
            });
        }

        const item = await getItemById(
            validationResult.data.itemId,
            userId
        );

        if (!item) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        return res.status(200).json({
            message: "Item retrieved successfully",
            data: item
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};