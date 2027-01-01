import { z } from "zod";

export const CreateItemSchema = z.object({
    title: z.string()
        .min(1, "Title is required")
        .max(255),

    content: z.string()
        .min(1, "Content is required"),

    source_type: z.enum([
        "article",
        "pdf",
        "document",
        "image",
        "video",
        "note",
        "link"
    ]),

    source_url: z.string()
        .url("Please provide a valid URL")
        .optional()
        .or(z.literal(""))
});

export const getItemParamsSchema = z.object({
    itemId: z.string().regex(/^\d+$/, "Item ID must be a number")
});

