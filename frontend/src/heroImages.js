// Base url for hero images from dota's cdn
const heroImageBase = "https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/heroes/";

export const getHeroImageUrl = (heroName) => {

  // Format the hero name to match Dota 2's image file naming method
  const formatted = heroName
    .toLowerCase()
    .replace(/[\s']/g, "_")  
    .replace(/[^a-z_]/g, ""); 

  // Return the full image URL for the item
  return `${heroImageBase}${formatted}.png`;
};
