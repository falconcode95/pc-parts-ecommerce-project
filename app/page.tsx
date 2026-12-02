"use client";

import Image from "next/image";
import Form from "../components/form";
import { useState } from "react";
import { test } from "@/actions/actions";
import { type CreatedProductType } from "@/actions/actions";

export default function Home() {

  const [content, setContent] = useState<CreatedProductType | null>(null);
  const showCaseImage = content?.images?.[0]?.imageUrl
  const handleTest = async () => {
    const query = await test();
    console.log("returned query is:", query)
  }

  return (
    <div className="flex flex-col justify-center items-center" >
      {/* <button type="button" onClick={handleTest}>Test Prisma operations</button> */}
      <Form setContent={setContent} />
      <div className="grid grid-cols-3">
        {content?.images.map(image => 
          <Image key={image.imageFileKey} src={image.imageUrl} alt="Product showcase" width={200} height={200} />
        )}
      </div>
      <div className="w-1/6 text-[12px] font-bold">
      {showCaseImage && <Image src={showCaseImage} alt="Product showcase" width={200} height={200} />}
        <p>{content?.name}</p>
        <p>{content?.category}</p>
        <p>{content?.type}</p>
        <p>{content?.productId}</p>
        <p>{content?.price.toString()}</p>
        <p>{content?.stock}</p>
      </div>
      <div>
        {content && content.descriptions.map((description,index, descriptions) => <p key={index}><strong>{descriptions[index].label }</strong>{description.text}</p>)}
      </div>
    </div>
  );
}
