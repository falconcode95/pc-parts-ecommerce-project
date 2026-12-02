"use client";

import { PlusCircleIcon } from "@heroicons/react/24/outline";
import { useState } from "react";
import Types, {CategoryType} from "./types";
import { useUploadThing } from "@/lib/uploadthing";
import imageCompression from "browser-image-compression";
import { addProduct } from "@/actions/actions";
import UploadProductImages from "./uploadProductImages";
import { type CreatedProductType } from "@/actions/actions";
import ProductVariant from "./productVariant";

export interface Files {
    id: string,
    file: File,
    previewUrl: string,
    color?: string
} 

type ContentUpdater = React.Dispatch<React.SetStateAction<CreatedProductType | null>>;


const categories = ["cases", "fans", "cooler", "motherboard", "cpu", "graphics-card", "ram", "storage", "power-supply", "combo", "prebuilt"];

export default function Form({setContent} : {setContent : ContentUpdater}) {
    const [category, setCategory] = useState<CategoryType>("select a category");
    const [descriptionCount, setDescriptionCount] = useState(3);
    const [files, setFiles] = useState<Files[]>([]);
    const [offersColor, setOffersColor] = useState(false);
    const { startUpload, isUploading } = useUploadThing("imageUploader", {
        //this is if i ever need the image files to be compressed before uploading them to uploadthing servers //
        onBeforeUploadBegin: async (files) => {
            try {
                const compressedFiles = await Promise.all(
                    files.map(async (file) => {
                        let currentFile = file;
                        let startingQuality = 0.90;
                        let LowestAcceptableSize = 128000;
                        if(currentFile.size <= 128000) return currentFile;
                        while(true){
                            const compressionOptions = {
                                maxSizeMb: 0.128,
                                useWebWorker: true,
                                maxIteration: 1,
                                initialQuality: startingQuality
                            }
                            const compressedImage = await imageCompression(currentFile, compressionOptions);
                            if(compressedImage.size < LowestAcceptableSize) break;
                            currentFile = compressedImage;
                            startingQuality -= 0.05;                        
                        } 
                        return currentFile                   
                    })
                );
                return compressedFiles;
            } catch (error) {
                console.error("Batch compression failed:", error);
                alert("One or more images could not be processed.");
                return []; 
            }
        },
        onClientUploadComplete: (res)=> {
            if(res && res.length > 0){
                alert("Upload of the images to the uploadthing servers was successful");
                console.log(res)
            }
        },
        onUploadError: (error: Error)=> {
            alert(`Error occurred: ${error.message}`)
        }
    });
    const handleFiles = (e: React.ChangeEvent<HTMLInputElement>, color: string = "white") => {
        console.log(color)
        if (e.target.files && e.target.files.length > 0) {
            let newFiles  = Array.from(e.target.files).map(file => ({
                id: `${file.name}-${Date.now()}-${Math.random()}`,
                file: file,
                previewUrl: URL.createObjectURL(file),
            }));
            if(color === "black"){
                newFiles = newFiles.map(file => ({
                    color: "black", ...file
                }))
            }
            if(color === "white" && offersColor) {
                newFiles = newFiles.map(file => ({
                    color: "white", ...file
                }))
            }
            setFiles(files => [...files, ...newFiles]);
        }
    };
    const deleteImage = (id: string, url: string) => {
            setFiles(files => files.filter(fileObj => fileObj.id !== id));
            URL.revokeObjectURL(url); 
    };
    const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const selectedValue = e.target.value as CategoryType;
        setCategory(selectedValue)
    }
    const clearImages = () => {
        files.forEach(image => URL.revokeObjectURL(image.previewUrl))
        setFiles([]); 
    }

    const toggleColorOptions = () => {
        if(files && files.length > 0){
            alert("please clear uploaded images to disable color options");
            return;
        }
        setOffersColor(!offersColor);
    }

    const handleForm = async (formData: FormData) => {

        const prepareImages = async (images : Files[], condition : boolean) => {
            if(!condition){
                const imgs = await startUpload(images.map(image => image.file), {});
                return imgs
            }
            const whiteImages = files.filter(file => file.color === "white");
            const blackImages = files.filter(file => file.color === "black");
            const whiteUpload = whiteImages.length ? startUpload(whiteImages.map(img => img.file), { color: "white" }) : [];
            const blackUpload = blackImages.length ? startUpload(blackImages.map(img => img.file), { color: "black" }) : [];
            const nestedResults = await Promise.all([whiteUpload, blackUpload]);

            if (nestedResults.includes(undefined)) {
                return null;
            }
            return nestedResults.flat();
        }

        const productImages  = await prepareImages(files, offersColor);

        if(!productImages) return 

        const price = formData.get("price");
        formData.set("price", Number(price).toFixed(2));

        const content = await addProduct(formData, productImages);

        setContent({...content})
    }

    const compress = async (e : React.ChangeEvent<HTMLInputElement>)=> {
        const file = e.target.files?.[0];
        console.log(`Original image size: ${file?.size} Bytes`);
        let currentFile = file;
        let startingQuality = 0.90;
        let LowestAcceptableSize = 128000;
        let iteration = 25;
        while(currentFile){
            if(iteration <= 0) break;
            const compressionOptions = {
                maxSizeMb: 0.128,
                useWebWorker: true,
                maxIteration: 1,
                initialQuality: startingQuality,
                // fileType: "image/webp",
            }
            const compressedImage = await imageCompression(currentFile, compressionOptions);
            console.log(`Image is currently at size: ${compressedImage.size} Bytes`);
            if(compressedImage.size < LowestAcceptableSize){
                console.log(`Image is over compressed, might lose substantial quality ${Math.floor(compressedImage.size/1000)} KB`);
            break;
            }
            currentFile = compressedImage;
            startingQuality -= 0.05;
        }
        console.log(`final image size: ${Math.floor(currentFile.size/1000)} KB`)
    }

    return (
        <form action={handleForm} className=" text-xl h-[70vh] w-1/3 overflow-y-auto rounded-2xl scrollbar-none text-slate-200 font-bold bg-linear-to-r from-violet-600 to-indigo-600 flex flex-col p-10 gap-4">
            <div className="flex flex-col gap-2">
                <label htmlFor="category">Choose a category:</label>
                <select required className="p-2 border border-gray-300" name="category" id="category" onChange={handleCategoryChange} value={category}>
                    <option value="select a category" className="text-slate-200" disabled>Select a category</option>
                    {categories.map((category) => (
                        <option key={category} value={category} className="text-black">{category.charAt(0).toUpperCase() + category.slice(1).replace("-", " ")}</option>
                    ))}
                </select>
            </div>
            <div className="flex flex-col gap-2">
                <label htmlFor="name">Name:</label>
                <input type="text" required className="border border-gray-300 block p-2  focus:outline-none focus:border-blue-500 focus:ring-2  focus:ring-blue-400" name="name" id="name" placeholder="Enter Product Name" />
            </div>
            <Types category={category} />
            <p>Product Description</p>
            {Array.from({ length: descriptionCount }).map((_, index) => {
                return (
                    <div key={index} className="flex flex-col gap-2">
                        <label htmlFor="labels">Label :</label>
                        <input type="text" id={`label-${index}`} className="border border-gray-200 block p-2  focus:outline-none focus:border-blue-500 focus:ring-2  focus:ring-blue-400" name="labels" placeholder={`Specs, warranty, etc... `} />
                        <label htmlFor="description">Description :</label>
                        <textarea rows={2} className="border border-gray-200 block  w-full resize-none p-2  focus:outline-none focus:border-blue-500 focus:ring-2  focus:ring-blue-400 " name="description"  placeholder={`Description... `}></textarea>
                    </div>
                );
            })}
            <div className="cursor-pointer flex gap-4" onClick={() => setDescriptionCount(descriptionCount + 1)}>
                <PlusCircleIcon className="text-gray-200 h-6 w-6"  />
                <span>Add Description</span>
            </div>
            {/* <div className="flex flex-col gap-2">
                <label htmlFor="name">Price</label>
                <input type="number" step="any" required className="border border-gray-300 block p-2  focus:outline-none focus:border-blue-500 focus:ring-2  focus:ring-blue-400" name="price" id="price" placeholder="Enter Product Price" />
            </div>
            <div className="flex flex-col gap-2">
                <label htmlFor="stock">Stock</label>
                <input type="number" required className="border border-gray-300 block p-2  focus:outline-none focus:border-blue-500 focus:ring-2  focus:ring-blue-400" name="stock" id="stock" placeholder="Enter available Stock" />
            </div> */}
            <button type="button" className="bg-blue-500 text-white p-2 rounded hover:bg-blue-600 cursor-pointer mt-2" onClick={toggleColorOptions}>{offersColor ? "Revert Color options" : "Offers Color options?"}</button>
            <ProductVariant />
            {/* <UploadProductImages deleteImage={deleteImage} handleFiles={handleFiles} files={files} offersColor={offersColor} /> */}
            {!(files.length > 0) && <p className="text-red-400">Please upload product images</p>}
            {/* <input type="file" accept="image/*" multiple onChange={compress} /> */}
            { files.length > 0 && <button disabled={files.length <= 0 }  type="button" onClick={clearImages} className={files.length > 0 ? "bg-blue-500 text-white p-2 rounded hover:bg-blue-600 cursor-pointer mt-2" : "bg-gray-200 text-gray-400 p-2 rounded  mt-2"}>Clear Images tray</button>}
            <button disabled={!(files.length > 0)}  type="submit" className={files.length > 0 ? "bg-blue-500 text-white p-2 rounded hover:bg-blue-600 cursor-pointer mt-2" : "bg-gray-200 text-gray-400 p-2 rounded  mt-2"}>
                Submit
            </button>
        </form>
    );
}