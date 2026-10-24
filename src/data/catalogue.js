// Mock catalogue: everyday groceries for a Pakistani household.
// Generic names (no real brands) so screenshots and the study are brand-neutral.
// Prices are realistic approximations in rupees, for the study only.
//
// Strategy §2: 6 top categories, one level only, everyday words, each with a photo AND a text label.
// `keywords` hold synonyms, including common Roman Urdu words, so search understands how people actually type.

// Each category is shown with the photo of one typical product in it
export const CATEGORIES = [
  { slug: 'flour-rice-daal', name: 'Flour, rice and daal', image: '/products/atta-10kg.jpg' },
  { slug: 'oil-ghee-spices', name: 'Cooking oil, ghee and spices', image: '/products/garam-masala-100g.jpg' },
  { slug: 'tea-milk-breakfast', name: 'Tea, milk and breakfast', image: '/products/tea-450g.jpg' },
  { slug: 'snacks-drinks', name: 'Biscuits, snacks and drinks', image: '/products/juice-1l.jpg' },
  { slug: 'cleaning-laundry', name: 'Cleaning and laundry', image: '/products/toilet-cleaner-500ml.jpg' },
  { slug: 'personal-care', name: 'Personal care and first aid', image: '/products/soap-3.jpg' },
]

export const PRODUCTS = [
  // Flour, rice and daal
  { id: 'atta-10kg', category: 'flour-rice-daal', name: 'Chakki atta (wheat flour)', size: '10 kg bag', price: 1850, emoji: '🌾', keywords: ['atta', 'aata', 'flour', 'wheat', 'roti', 'chapati'], description: 'Stone-ground whole wheat flour for soft rotis and chapatis.' },
  { id: 'atta-5kg', category: 'flour-rice-daal', name: 'Chakki atta (wheat flour)', size: '5 kg bag', price: 960, emoji: '🌾', keywords: ['atta', 'aata', 'flour', 'wheat', 'roti', 'chapati'], description: 'Stone-ground whole wheat flour, in a smaller bag that is easier to lift.' },
  { id: 'basmati-5kg', category: 'flour-rice-daal', name: 'Basmati rice', size: '5 kg bag', price: 2400, emoji: '🍚', keywords: ['rice', 'chawal', 'chawal basmati', 'biryani', 'pulao'], description: 'Long-grain basmati rice for everyday meals, pulao and biryani.' },
  { id: 'sella-rice-5kg', category: 'flour-rice-daal', name: 'Sella rice', size: '5 kg bag', price: 2150, emoji: '🍚', keywords: ['rice', 'chawal', 'sella', 'parboiled'], description: 'Parboiled rice that stays separate and fluffy when cooked.' },
  { id: 'daal-masoor-1kg', category: 'flour-rice-daal', name: 'Masoor daal (red lentils)', size: '1 kg pack', price: 420, emoji: '🫘', keywords: ['daal', 'dal', 'masoor', 'lentils', 'lentil'], description: 'Split red lentils that cook quickly and soften well.' },
  { id: 'daal-chana-1kg', category: 'flour-rice-daal', name: 'Chana daal (split chickpeas)', size: '1 kg pack', price: 380, emoji: '🫘', keywords: ['daal', 'dal', 'chana', 'chickpeas', 'lentils'], description: 'Split yellow chickpeas for daal, halwa and snacks.' },
  { id: 'daal-moong-1kg', category: 'flour-rice-daal', name: 'Moong daal (yellow lentils)', size: '1 kg pack', price: 450, emoji: '🫘', keywords: ['daal', 'dal', 'moong', 'mung', 'lentils', 'khichdi'], description: 'Light, easy-to-digest yellow lentils. Good for khichdi.' },
  { id: 'besan-1kg', category: 'flour-rice-daal', name: 'Besan (gram flour)', size: '1 kg pack', price: 360, emoji: '🌾', keywords: ['besan', 'gram flour', 'pakora', 'flour'], description: 'Gram flour for pakoras and kadhi.' },

  // Cooking oil, ghee and spices
  { id: 'oil-1l', category: 'oil-ghee-spices', name: 'Cooking oil', size: '1 litre pouch', price: 580, emoji: '🫗', keywords: ['oil', 'tail', 'cooking oil', 'canola', 'sunflower'], description: 'Light cooking oil in a smaller, easy-to-pour pouch.' },
  { id: 'oil-5l', category: 'oil-ghee-spices', name: 'Cooking oil', size: '5 litre bottle', price: 2750, emoji: '🫗', keywords: ['oil', 'tail', 'cooking oil', 'canola', 'sunflower'], description: 'Light cooking oil for everyday frying and cooking.' },
  { id: 'ghee-1kg', category: 'oil-ghee-spices', name: 'Banaspati ghee', size: '1 kg tin', price: 590, emoji: '🧈', keywords: ['ghee', 'banaspati', 'cooking fat'], description: 'Vegetable ghee for parathas and traditional cooking.' },
  { id: 'salt-800g', category: 'oil-ghee-spices', name: 'Iodised salt', size: '800 g pack', price: 70, emoji: '🧂', keywords: ['salt', 'namak'], description: 'Fine iodised table salt.' },
  { id: 'chilli-200g', category: 'oil-ghee-spices', name: 'Red chilli powder', size: '200 g pack', price: 330, emoji: '🌶️', keywords: ['chilli', 'chili', 'mirch', 'lal mirch', 'spice', 'masala'], description: 'Ground red chilli for everyday cooking.' },
  { id: 'haldi-200g', category: 'oil-ghee-spices', name: 'Turmeric powder (haldi)', size: '200 g pack', price: 260, emoji: '🟡', keywords: ['haldi', 'turmeric', 'spice', 'masala'], description: 'Ground turmeric for colour and flavour.' },
  { id: 'garam-masala-100g', category: 'oil-ghee-spices', name: 'Garam masala', size: '100 g pack', price: 240, emoji: '🫚', keywords: ['garam masala', 'masala', 'spice', 'spices'], description: 'A warm blend of whole spices, ground.' },

  // Tea, milk and breakfast
  { id: 'tea-950g', category: 'tea-milk-breakfast', name: 'Black tea (chai patti)', size: '950 g pack', price: 2450, emoji: '🍵', keywords: ['tea', 'chai', 'chai patti', 'patti', 'black tea'], description: 'Strong black tea leaves for doodh patti and everyday chai.' },
  { id: 'tea-450g', category: 'tea-milk-breakfast', name: 'Black tea (chai patti)', size: '450 g pack', price: 1250, emoji: '🍵', keywords: ['tea', 'chai', 'chai patti', 'patti', 'black tea'], description: 'Strong black tea leaves in a smaller pack.' },
  { id: 'milk-1l', category: 'tea-milk-breakfast', name: 'UHT milk', size: '1 litre carton', price: 290, emoji: '🥛', keywords: ['milk', 'doodh', 'dairy'], description: 'Long-life full cream milk. Keeps unopened without a fridge.' },
  { id: 'milk-powder-400g', category: 'tea-milk-breakfast', name: 'Milk powder', size: '400 g pouch', price: 1150, emoji: '🥛', keywords: ['milk', 'doodh', 'powder', 'whitener'], description: 'Full cream milk powder for tea and cooking.' },
  { id: 'sugar-1kg', category: 'tea-milk-breakfast', name: 'White sugar', size: '1 kg pack', price: 165, emoji: '🍬', keywords: ['sugar', 'cheeni', 'chini'], description: 'Fine white sugar.' },
  { id: 'rusk-200g', category: 'tea-milk-breakfast', name: 'Cake rusk', size: '200 g pack', price: 280, emoji: '🍞', keywords: ['rusk', 'cake rusk', 'breakfast', 'tea time'], description: 'Crisp, sweet rusk. Perfect with chai.' },
  { id: 'oats-500g', category: 'tea-milk-breakfast', name: 'Porridge oats', size: '500 g pack', price: 650, emoji: '🥣', keywords: ['oats', 'porridge', 'daliya', 'breakfast'], description: 'Plain oats for a quick, filling breakfast.' },

  // Biscuits, snacks and drinks
  { id: 'biscuits-family', category: 'snacks-drinks', name: 'Tea biscuits', size: 'Family pack', price: 260, emoji: '🍪', keywords: ['biscuits', 'biscuit', 'cookies', 'tea'], description: 'Plain sweet biscuits for tea time.' },
  { id: 'nimko-200g', category: 'snacks-drinks', name: 'Mixed nimko', size: '200 g pack', price: 230, emoji: '🥜', keywords: ['nimko', 'namkeen', 'snack', 'mix'], description: 'Savoury mix of lentils, nuts and crisp noodles.' },
  { id: 'dates-500g', category: 'snacks-drinks', name: 'Dates (khajoor)', size: '500 g box', price: 900, emoji: '🌴', keywords: ['dates', 'khajoor', 'khajur', 'fruit'], description: 'Soft, sweet dates.' },
  { id: 'water-6x1.5l', category: 'snacks-drinks', name: 'Mineral water', size: '6 bottles × 1.5 litre', price: 600, emoji: '💧', keywords: ['water', 'pani', 'mineral water', 'bottle'], description: 'A pack of six large bottles of mineral water.' },
  { id: 'squash-800ml', category: 'snacks-drinks', name: 'Fruit squash', size: '800 ml bottle', price: 520, emoji: '🧃', keywords: ['squash', 'sharbat', 'drink', 'juice'], description: 'Concentrated fruit drink. Mix with cold water.' },
  { id: 'juice-1l', category: 'snacks-drinks', name: 'Mango juice', size: '1 litre carton', price: 360, emoji: '🥭', keywords: ['juice', 'mango', 'aam', 'drink'], description: 'Sweet mango fruit drink.' },

  // Cleaning and laundry
  { id: 'detergent-1kg', category: 'cleaning-laundry', name: 'Washing powder', size: '1 kg pack', price: 650, emoji: '🧺', keywords: ['detergent', 'washing powder', 'surf', 'laundry', 'kapray'], description: 'Washing powder for hand and machine wash.' },
  { id: 'dish-liquid-500ml', category: 'cleaning-laundry', name: 'Dishwashing liquid', size: '500 ml bottle', price: 380, emoji: '🍽️', keywords: ['dish', 'dishwashing', 'bartan', 'washing up', 'liquid'], description: 'Lemon dishwashing liquid that cuts through grease.' },
  { id: 'dish-bar', category: 'cleaning-laundry', name: 'Dishwashing bar', size: '3 bars', price: 210, emoji: '🍽️', keywords: ['dish', 'bartan', 'bar', 'soap'], description: 'Bars for washing pots and pans.' },
  { id: 'floor-cleaner-1l', category: 'cleaning-laundry', name: 'Floor cleaner', size: '1 litre bottle', price: 520, emoji: '🧽', keywords: ['floor', 'cleaner', 'phenyl', 'mop'], description: 'Disinfecting floor cleaner. Mix with water.' },
  { id: 'toilet-cleaner-500ml', category: 'cleaning-laundry', name: 'Toilet cleaner', size: '500 ml bottle', price: 450, emoji: '🚽', keywords: ['toilet', 'bathroom', 'cleaner'], description: 'Thick toilet cleaner with an angled neck.' },
  { id: 'tissue-4', category: 'cleaning-laundry', name: 'Toilet rolls', size: '4 rolls', price: 480, emoji: '🧻', keywords: ['tissue', 'toilet roll', 'toilet paper'], description: 'Soft two-ply toilet rolls.' },

  // Personal care and first aid
  { id: 'soap-3', category: 'personal-care', name: 'Bath soap', size: '3 bars', price: 390, emoji: '🧼', keywords: ['soap', 'sabun', 'bath', 'body'], description: 'Gentle bath soap for everyday use.' },
  { id: 'shampoo-400ml', category: 'personal-care', name: 'Shampoo', size: '400 ml bottle', price: 880, emoji: '🧴', keywords: ['shampoo', 'hair'], description: 'Mild shampoo for regular washing.' },
  { id: 'toothpaste-150g', category: 'personal-care', name: 'Toothpaste', size: '150 g tube', price: 320, emoji: '🪥', keywords: ['toothpaste', 'teeth', 'dant', 'manjan'], description: 'Fluoride toothpaste for strong teeth.' },
  { id: 'denture-tablets-30', category: 'personal-care', name: 'Denture cleaning tablets', size: '30 tablets', price: 950, emoji: '🦷', keywords: ['denture', 'false teeth', 'tablets', 'teeth'], description: 'Fizzy tablets that clean dentures overnight.' },
  { id: 'ors-10', category: 'personal-care', name: 'ORS (oral rehydration salts)', size: '10 sachets', price: 250, emoji: '💊', keywords: ['ors', 'rehydration', 'dehydration', 'sachets', 'heat'], description: 'Mix one sachet in one litre of clean water. Helps in heat and stomach upsets.' },
  { id: 'plasters-20', category: 'personal-care', name: 'Plasters', size: 'Box of 20', price: 180, emoji: '🩹', keywords: ['plaster', 'bandage', 'first aid', 'cut'], description: 'Fabric plasters for small cuts.' },
  { id: 'thermometer', category: 'personal-care', name: 'Digital thermometer', size: '1 thermometer', price: 650, emoji: '🌡️', keywords: ['thermometer', 'fever', 'bukhar', 'temperature'], description: 'Easy-to-read digital thermometer with a large display.' },
]

// Every product has a photo in public/products/<id>.jpg (sources in PHOTO_CREDITS.md)
for (const product of PRODUCTS) product.image = `/products/${product.id}.jpg`

export function getProduct(id) {
  return PRODUCTS.find((p) => p.id === id)
}

export function getCategory(slug) {
  return CATEGORIES.find((c) => c.slug === slug)
}

export function productsInCategory(slug) {
  return PRODUCTS.filter((p) => p.category === slug)
}
