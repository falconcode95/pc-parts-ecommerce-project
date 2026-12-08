import { useState, useEffect } from "react";

const brandAndTypes  = {
    "cases": [],
    "fans": [],
    "cooler": ["Air Cooler", "Liquid Cooler"],
    "motherboard": ["ASRock", "MSI", "Gigabyte", "ASUS"],
    "cpu": ["AMD", "intel"],
    "graphics-card": ["NVIDIA","AMD", "intel"],
    "ram": ["DDR4", "DDR5"],
    "storage": ["SSD", "NVMe"],
    "power-supply": ["500W", "700W", "800W", "1000W", "1200W"],
    "combo": ["AMD", "intel"],
    "prebuilt": [],
    "select a category": []
}

const options = {
    ram: ["8GB", "16GB", "32GB", "64GB"],
    storage: ["256GB", "512GB", "1TB", "2TB"],
    "graphics-card": [{
        AMD: ["RX 9000 SERIES","RX 7000 SERIES","RX 6000 SERIES"],
        NVIDIA: ["RTX 50 SERIES","RTX 40 SERIES","RTX 30 SERIES"],
        intel: ["ARC A SERIES","ARC B SERIES"]
    }],
    cpu: [{
        AMD: ["RYZEN 9000 SERIES","RYZEN 7000 SERIES","RYZEN 5000 SERIES"],
        intel: ["CORE ULTRA 200S", "CORE 14TH GEN","CORE 13TH GEN", "CORE 12TH GEN"]
    }]
}

export type CategoryType = keyof typeof brandAndTypes;
type Optiontype = keyof typeof options;

export default function Types({category}: {category: CategoryType}) {
    const [cardOptions, setCardOptions] = useState<React.ReactNode>(null);

    useEffect(() => {
        if(cardOptions) setCardOptions(null)
    }, [category])

    const moreOptions = (category : CategoryType, type: string)=> {  
        if(category !== "graphics-card" && category !== "cpu") return;
        const selectedOptions : Record<string, string[]> = options[category][0];
        if(category === "cpu" && type === "NVIDIA") return;
        setCardOptions(selectedOptions[type].map((option, index)=> {
            return (
                <div key={index}>
                    <input type="radio" required name="type" value={option} id={option}/>
                    <label className="ml-2" htmlFor={option}>{option}</label>
                </div>
            )
        }))

    }
    return (
        <>
        <div className="flex flex-wrap gap-4">
            { brandAndTypes[category] && brandAndTypes[category].length > 0 && brandAndTypes[category].map((type, index) => {
                return (
                    <div key={index}>
                        <input type="radio"  onChange={() => moreOptions(category,type)}  required name="type" value={type} id={type} />
                        <label className="ml-2" htmlFor={type}>{type}</label>
                    </div>
                )
            })}
        </div>
        <div className="flex flex-wrap gap-4">
            {(category === "ram" || category === "storage") && <SizeRenderer option={category} />
            }
            {(category === "graphics-card" || category === "cpu") && cardOptions}
        </div>
        </>
    )
}

function SizeRenderer ({option}: {option: "ram" | "storage"}) {
    return (
        <>
            {options[option].map((option, index) => {
                return (
                    <div key={index}>
                        <input type="radio" required name="size" value={option} id={option}/>
                        <label className="ml-2" htmlFor={option}>{option}</label>
                    </div>
                )
            })}
        </>
    )

}