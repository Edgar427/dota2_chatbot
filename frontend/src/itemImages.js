// Base url for item images from dota's cdn
const itemImageBase = "https://cdn.cloudflare.steamstatic.com/apps/dota2/images/items/";

// Some item names don't match the image file name exactly
//This fixes those mismatches manually
const itemNameOverrides = {
    "Heaven's Halberd": "heavens_halberd",
    "Eul's Scepter of Divinity": "cyclone", 
  };
  
export function getItemImageUrl(itemName) {
  // Clean the item name by removing extra spaces and special characters
  const cleanedName = itemName.trim().replace(/[\r\n\t\u00A0]/g, "");
  // Check if the item has a manual override
  const override = itemNameOverrides[cleanedName];

  // Format the item name to match Dota 2's image file naming method
  const formatted = override
    ? override
    : cleanedName
        .toLowerCase()
        .replace(/[\s']/g, "_")
        .replace(/[^a-z_]/g, "");

  // Return the full image URL for the item
  return `${itemImageBase}${formatted}_lg.png`;
}

  