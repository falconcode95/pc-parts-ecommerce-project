"use server";
import { type ClientUploadedFileData} from "uploadthing/types";
import { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { json } from "zod";

const productRelations = {
    descriptions: true,
    images: true
} satisfies Prisma.ProductInclude

export type CreatedProductType = Prisma.ProductGetPayload<{
    include: typeof productRelations
}>

function sanitizeField<T>(value: T): T | undefined {
  if (value === null || value === undefined) return undefined;
  if (typeof value === 'string' && value.trim() === '') return undefined;
  return value;
}

interface ImageFiles {
    "name": string,
    "size": number,
    "key": string,
    "ufsUrl": string,
    "serverData": {
      "color"?: string
    }
}

export async function test(){

    try {
        const singleProduct = await prisma.product.findUnique({
        where: { productId: "1" }
        });
    } catch (error) {
        return "Resource not found"
    }
}


export async function addProduct(formData: FormData, images: (ClientUploadedFileData<{
 color: string | undefined
}> | undefined)[] ){
    const category = formData.get("category") as string;
    const name = formData.get("name") as string;
    const type = formData.get("type") as string;
    const labels = formData.getAll("labels") as string[];
    const descriptions = formData.getAll("description") as string[];
    const stock = Number(formData.get("stock"));
    const price = Number(formData.get("price"));
    const productImages = images as unknown as ImageFiles[]

    const newProduct = await prisma.product.create({
        data : {
            category: category,
            name: name,
            type: type,
            stock: stock,
            price: price,
            descriptions: {
                create: descriptions.map((description,index)=> ({
                    label: labels[index],
                    text: description
                }))
            },
            images: {
                create: productImages.map((image) => ({
                    imageFileKey: image.key,
                    imageUrl: image.ufsUrl,
                    productColor: image.serverData?.color
                }))
            }
        },
        include: productRelations
    })
    return JSON.parse(JSON.stringify(newProduct))
}