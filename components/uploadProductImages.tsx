import { useState } from "react";
import { PlusCircleIcon, TrashIcon } from "@heroicons/react/24/outline";
import Image from "next/image"; 
import { Files } from "./form";

interface ChildProps {
    files : Files[],
    handleFiles: (e: React.ChangeEvent<HTMLInputElement, Element>, color?: string) => void,
    offersColor: true | false,
    deleteImage: (id: string, url: string) => void
}

export default function UploadProductImages ({files, handleFiles, offersColor, deleteImage} : ChildProps) {
       
    const loop = offersColor ? [0,1] : [1];
    return (
        <>
            {loop.map((_, index) => (
                <div key={index}>
                    {offersColor && <p>{index === 0 ? "White Variant" : "Black Variant"}</p>}
                        <input type="file" className="hidden" id={`file-input-${index}`} accept="image/*" multiple onChange={index === 0 ? handleFiles : e => handleFiles(e, "black")} name={`file-input-${index}`} />
                        <label htmlFor={`file-input-${index}`} className="cursor-pointer flex gap-4">
                            <PlusCircleIcon className="inline-block cursor-pointer h-6 w-6 text-gray-200" />
                            <span>Upload Product Images</span>       
                        </label>
                        <div className="flex flex-wrap gap-4">
                            {files.filter(file => index === 0 ? file.color !== "black" : file.color === "black" ).map((fileObj) => {
                                return (
                                    <div className="relative" key={fileObj.id}>
                                        <Image src={fileObj.previewUrl} alt="Preview" width={100} height={100} className="inline" />
                                        <TrashIcon className="  absolute text-red-500 top-1 right-1 cursor-pointer h-6 w-6 " onClick={()=> deleteImage(fileObj.id, fileObj.previewUrl)} />        
                                    </div>
                                );
                            })}
                        </div>
                </div>
            ))}
        </>
    )
}