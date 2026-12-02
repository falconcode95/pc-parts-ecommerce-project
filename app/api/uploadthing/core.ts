import { createUploadthing, type FileRouter } from "uploadthing/next";
import { z } from "zod";

const inputSchema = z.object({
    color: z.string().optional()
})

const f = createUploadthing();

export const ourFileRouter = {
    imageUploader: f({
        image : {
            maxFileSize: "2MB",
            maxFileCount: 50
        },
    })

    .input(inputSchema)

    .middleware(async({input}) => {
        return {color: input?.color ?? undefined}
    })

    .onUploadComplete(async ({metadata, file}) => {
        return {
            color: metadata.color
        }
    })
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;