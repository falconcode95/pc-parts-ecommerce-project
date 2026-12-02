    
const priceLabels = ["whiteVariant", "blackVariant"];

// @ts-ignore
export default function ProductVariant({offersColor}){
    const loop = offersColor ? [1,2] : [0];
    return (
        <>
        {loop.map(num => {
            const title = num === 0 ? "defaultProduct" : priceLabels[num];

            return (
            <div key={num}>
                <label htmlFor={title}>Price</label>
                <input type="number" step="any" required className="border border-gray-300 block p-2  focus:outline-none focus:border-blue-500 focus:ring-2  focus:ring-blue-400" name={title} id={title} placeholder="Enter Product Price" />
                <label htmlFor={title}>Stock</label>
                <input type="number" step="any" required className="border border-gray-300 block p-2  focus:outline-none focus:border-blue-500 focus:ring-2  focus:ring-blue-400" name={title} id={title} placeholder="Enter Available Units" />
            </div>
            )}
        )}
        </>
    )
}