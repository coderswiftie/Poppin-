export interface NutritionSpecs {
  servingSize: string;
  energyKcal: number;
  proteinG: number;
  carbsG: number;
  fibreG: number;
  sugarG: number;
  fatG: number;
  saturatedFatG: number;
  sodiumMg: number;
  glutenG: number;
}

export interface Flavour {
  id: string;
  index: number;
  name: string;
  shortLines: [string, string];
  color: string;
  accent: string;
  onColor: string;
  isDarkBg: boolean;
  badge: string;
  tagline: string;
  description: string;
  storyNote: string;
  price: number;
  pack3Price: number;
  pack6Price: number;
  weightG: number;
  spiceLevel: number; // 0 to 5
  crunchLevel: number; // 1 to 5
  ingredients: string;
  allergens: string;
  pairing: string;
  quizTitle: string;
  quizBlurb: string;
  nutrition: NutritionSpecs;
  motifType: 'peri' | 'cream' | 'salt' | 'cheese' | 'tomato' | 'mint';
}

export const FLAVOURS: Flavour[] = [
  {
    id: 'peri-peri-punch',
    index: 0,
    name: 'Peri Peri Punch',
    shortLines: ['PERI PERI', 'PUNCH'],
    color: '#FF6633',
    accent: '#FFE66D',
    onColor: '#25212B',
    isDarkBg: false,
    badge: 'SPICY ICON',
    tagline: "Fiery bird's eye chilli, smoky paprika & zesty lime.",
    description:
      "Loud, unapologetic heat wrapped around cloud-light popped lotus seeds. Warning: your fingertips will turn electric orange.",
    storyNote:
      'Roasted in small batches and dusted while warm so every puff holds a punchy peri-peri kick without a drop of deep-fry grease.',
    price: 149,
    pack3Price: 399,
    pack6Price: 749,
    weightG: 30,
    spiceLevel: 4,
    crunchLevel: 5,
    ingredients:
      "Popped Foxnuts (68%), Rice Bran Oil, Peri Peri Seasoning (Bird's Eye Chilli, Smoked Paprika, Garlic, Onion, Dried Lime, Sea Salt, Oregano).",
    allergens: 'Prepared in a facility that handles dairy and tree nuts.',
    pairing: 'Iced nimbu soda & late-night OTT binges',
    quizTitle: 'Main Character Firestarter',
    quizBlurb:
      'You never mute the group chat, you order extra spicy on purpose, and boring snacks are a personal insult.',
    nutrition: {
      servingSize: '1 pack (30 g)',
      energyKcal: 129,
      proteinG: 3.2,
      carbsG: 20.8,
      fibreG: 2.4,
      sugarG: 0.9,
      fatG: 3.6,
      saturatedFatG: 0.7,
      sodiumMg: 185,
      glutenG: 0,
    },
    motifType: 'peri',
  },
  {
    id: 'cream-and-onion',
    index: 1,
    name: 'Cream & Onion',
    shortLines: ['CREAM &', 'ONION'],
    color: '#B8E34A',
    accent: '#7655D9',
    onColor: '#25212B',
    isDarkBg: false,
    badge: 'HERB HERO',
    tagline: 'Velvety sour cream tang meets crispy toasted spring onion.',
    description:
      'Your childhood chip aisle obsession—except air-popped, light as air, and packed with zero post-snack regret.',
    storyNote:
      'Real dehydrated spring onion, parsley, and tangy cream culture clung to ultra-crisp makhana spheres.',
    price: 149,
    pack3Price: 399,
    pack6Price: 749,
    weightG: 30,
    spiceLevel: 1,
    crunchLevel: 5,
    ingredients:
      'Popped Foxnuts (69%), Rice Bran Oil, Cream & Onion Seasoning (Milk Solids, Dehydrated Spring Onion, Parsley, Garlic, White Pepper, Rock Salt).',
    allergens: 'Contains milk solids.',
    pairing: 'Cold brew coffee & 4 PM desk survival',
    quizTitle: 'Cool-Headed Nostalgist',
    quizBlurb:
      'Retro playlists, spotless aesthetics, and an unmatched eye for classic comfort with a clever modern upgrade.',
    nutrition: {
      servingSize: '1 pack (30 g)',
      energyKcal: 131,
      proteinG: 3.3,
      carbsG: 20.5,
      fibreG: 2.3,
      sugarG: 1.2,
      fatG: 3.8,
      saturatedFatG: 0.9,
      sodiumMg: 170,
      glutenG: 0,
    },
    motifType: 'cream',
  },
  {
    id: 'himalayan-pink-salt',
    index: 2,
    name: 'Himalayan Pink Salt',
    shortLines: ['HIMALAYAN', 'PINK SALT'],
    color: '#FF8FB1',
    accent: '#FFE66D',
    onColor: '#25212B',
    isDarkBg: false,
    badge: 'OG CLASSIC',
    tagline: 'Pure roasted crunch kissed with mineral-rich pink salt.',
    description:
      'Clean, crisp, and dangerously snackable. The effortless minimalist icon that lets the nutty roasted makhana shine.',
    storyNote:
      'Hand-harvested Bihar lotus seeds tumbled in pure coconut-rice oil and micro-flaked pink salt.',
    price: 139,
    pack3Price: 379,
    pack6Price: 699,
    weightG: 30,
    spiceLevel: 0,
    crunchLevel: 5,
    ingredients:
      'Popped Foxnuts (76%), Cold-Pressed Coconut & Rice Bran Oil, Pure Himalayan Pink Salt.',
    allergens: 'Naturally allergen-free (processed in a shared facility).',
    pairing: 'Matcha tonic & post-pilates walks',
    quizTitle: 'Effortless Minimalist Icon',
    quizBlurb:
      'You keep it real, hate overcomplicating things, and know that crisp perfection needs zero extra drama.',
    nutrition: {
      servingSize: '1 pack (30 g)',
      energyKcal: 124,
      proteinG: 3.4,
      carbsG: 21.2,
      fibreG: 2.5,
      sugarG: 0.4,
      fatG: 2.9,
      saturatedFatG: 0.8,
      sodiumMg: 145,
      glutenG: 0,
    },
    motifType: 'salt',
  },
  {
    id: 'cheese-overload',
    index: 3,
    name: 'Cheese Overload',
    shortLines: ['CHEESE', 'OVERLOAD'],
    color: '#FFE66D',
    accent: '#FF6633',
    onColor: '#25212B',
    isDarkBg: false,
    badge: 'MEGA CHEESY',
    tagline: 'Double-aged cheddar chaos with a cheeky garlic kick.',
    description:
      'Big golden cheese energy on every single puff. Rich, savoury, ridiculously crunchy, and gone in ninety seconds flat.',
    storyNote:
      'Crafted with real aged cheddar & gouda seasoning plus nutritional yeast for maximum umami depth.',
    price: 159,
    pack3Price: 429,
    pack6Price: 799,
    weightG: 30,
    spiceLevel: 1,
    crunchLevel: 5,
    ingredients:
      'Popped Foxnuts (66%), Rice Bran Oil, Cheddar & Gouda Cheese Powder, Nutritional Yeast, Roasted Garlic, Sea Salt, Turmeric Extract.',
    allergens: 'Contains milk.',
    pairing: 'Cola with extra ice & midnight gaming',
    quizTitle: 'Unapologetically Extra',
    quizBlurb:
      'You never do anything halfway. If there is an option to add extra cheese, extra sparkle, or extra volume—you hit yes.',
    nutrition: {
      servingSize: '1 pack (30 g)',
      energyKcal: 134,
      proteinG: 3.4,
      carbsG: 20.1,
      fibreG: 2.2,
      sugarG: 1.0,
      fatG: 4.1,
      saturatedFatG: 1.2,
      sodiumMg: 195,
      glutenG: 0,
    },
    motifType: 'cheese',
  },
  {
    id: 'tangy-tomato',
    index: 4,
    name: 'Tangy Tomato',
    shortLines: ['TANGY', 'TOMATO'],
    color: '#FF5E4D',
    accent: '#B8E34A',
    onColor: '#25212B',
    isDarkBg: false,
    badge: 'ZINGY AF',
    tagline: 'Sun-ripened tomato zing with chatpata street-style spice.',
    description:
      'Sweet, sour, punchy and nostalgic—like your favourite desi train-journey snack got a sleek studio makeover.',
    storyNote:
      'Vine-ripened tomato powder balanced with raw mango amchur, roasted cumin, and a touch of black salt.',
    price: 149,
    pack3Price: 399,
    pack6Price: 749,
    weightG: 30,
    spiceLevel: 2,
    crunchLevel: 5,
    ingredients:
      'Popped Foxnuts (68%), Rice Bran Oil, Tomato Powder, Dry Mango (Amchur), Black Salt, Roasted Cumin, Chilli, Cane Sugar, Spices.',
    allergens: 'Prepared in a facility that handles dairy and tree nuts.',
    pairing: 'Masala chai & rainy balcony afternoons',
    quizTitle: 'Chaotic Sweet-Tangy Sweetheart',
    quizBlurb:
      'Always bringing nostalgic vibes and unexpected plot twists. Equal parts sweet, chatpata, and impossible to ignore.',
    nutrition: {
      servingSize: '1 pack (30 g)',
      energyKcal: 128,
      proteinG: 3.1,
      carbsG: 21.5,
      fibreG: 2.4,
      sugarG: 1.6,
      fatG: 3.3,
      saturatedFatG: 0.6,
      sodiumMg: 180,
      glutenG: 0,
    },
    motifType: 'tomato',
  },
  {
    id: 'mint-masala',
    index: 5,
    name: 'Mint Masala',
    shortLines: ['MINT', 'MASALA'],
    color: '#7655D9',
    accent: '#B8E34A',
    onColor: '#FFF8E9',
    isDarkBg: true,
    badge: 'DESI COOL',
    tagline: 'Garden-fresh pudina breeze meets roasted chaat masala.',
    description:
      'Cooling pudina, zesty black salt, and crisp toasted cumin—refreshing, electric, and built for nonstop handfuls.',
    storyNote:
      'Sun-dried mint leaves crushed with green chilli, coriander seed, and kala namak for a bright herbaceous snap.',
    price: 149,
    pack3Price: 399,
    pack6Price: 749,
    weightG: 30,
    spiceLevel: 2,
    crunchLevel: 5,
    ingredients:
      'Popped Foxnuts (69%), Rice Bran Oil, Pudina (Mint) Leaf Powder, Chaat Masala, Black Salt, Coriander, Green Chilli, Ginger, Lemon.',
    allergens: 'Prepared in a facility that handles dairy and tree nuts.',
    pairing: 'Sparkling mango fizz & road-trip playlists',
    quizTitle: 'Chill Trendsetter',
    quizBlurb:
      'Always two steps ahead of the curve—cool under pressure, rooted in culture, and effortlessly refreshing.',
    nutrition: {
      servingSize: '1 pack (30 g)',
      energyKcal: 126,
      proteinG: 3.2,
      carbsG: 20.9,
      fibreG: 2.5,
      sugarG: 0.7,
      fatG: 3.2,
      saturatedFatG: 0.6,
      sodiumMg: 175,
      glutenG: 0,
    },
    motifType: 'mint',
  },
];

export const REVIEWS = [
  {
    id: 'rev-1',
    handle: '@ananya.bites',
    city: 'Mumbai',
    platform: 'IG Reel',
    flavourId: 'peri-peri-punch',
    flavourName: 'Peri Peri Punch',
    quote:
      'Opened one packet during my 9 PM edit sesh and accidentally inhaled the whole thing. That crunch is unreal???',
    likes: '4.2k',
    tilt: -2.5,
    bg: '#FF6633',
    onBg: '#25212B',
  },
  {
    id: 'rev-2',
    handle: '@kabir_snax',
    city: 'Bengaluru',
    platform: 'X Post',
    flavourId: 'cheese-overload',
    flavourName: 'Cheese Overload',
    quote:
      'Finally a makhana brand that doesn’t look like my dadi’s medicine cabinet. Cheese Overload tastes like pure dopamine.',
    likes: '1.9k',
    tilt: 2.2,
    bg: '#FFE66D',
    onBg: '#25212B',
  },
  {
    id: 'rev-3',
    handle: '@meher.moves',
    city: 'Delhi NCR',
    platform: 'Story Reply',
    flavourId: 'mint-masala',
    flavourName: 'Mint Masala',
    quote:
      'Zero grease on my keyboard, actually gluten-free, and the pudina masala hits SO hard. Ordered the 6-pack immediately.',
    likes: '3.1k',
    tilt: -1.6,
    bg: '#7655D9',
    onBg: '#FFF8E9',
  },
  {
    id: 'rev-4',
    handle: '@rohan.gif',
    city: 'Pune',
    platform: 'DM',
    flavourId: 'cream-and-onion',
    flavourName: 'Cream & Onion',
    quote:
      'Me: just two puffs before dinner. Also me 4 minutes later shaking crumbs out of the POPPIN bag.',
    likes: '2.7k',
    tilt: 2.8,
    bg: '#B8E34A',
    onBg: '#25212B',
  },
];

export const QUIZ_QUESTIONS = [
  {
    id: 'mood',
    prompt: '01 / IT’S 11 PM ON A FRIDAY. WHAT ARE YOU DOING?',
    options: [
      {
        label: 'Hosting chaotic game night with the crew',
        scores: { 'cheese-overload': 2, 'peri-peri-punch': 1 },
      },
      {
        label: 'Curated playlist, skincare & comfort show',
        scores: { 'himalayan-pink-salt': 2, 'cream-and-onion': 1 },
      },
      {
        label: 'Midnight scooter run for street chaat',
        scores: { 'tangy-tomato': 2, 'mint-masala': 2 },
      },
      {
        label: 'Deep-diving a rabbit hole with iced coffee',
        scores: { 'peri-peri-punch': 2, 'cream-and-onion': 1 },
      },
    ],
  },
  {
    id: 'spice',
    prompt: '02 / HOW DO YOU HANDLE THE HEAT?',
    options: [
      {
        label: 'Make my eyes water or keep it',
        scores: { 'peri-peri-punch': 3 },
      },
      {
        label: 'Give me zingy chatpata tang & herbs',
        scores: { 'tangy-tomato': 2, 'mint-masala': 2 },
      },
      {
        label: 'Savoury, creamy, maximum umami',
        scores: { 'cheese-overload': 2, 'cream-and-onion': 2 },
      },
      {
        label: 'Keep it clean, salty & ultra-crisp',
        scores: { 'himalayan-pink-salt': 3 },
      },
    ],
  },
  {
    id: 'aesthetic',
    prompt: '03 / PICK YOUR DESK SNACK ENERGY:',
    options: [
      {
        label: 'Electric neon & loud stickers',
        scores: { 'peri-peri-punch': 2, 'mint-masala': 1 },
      },
      {
        label: 'Retro comic book & melted gold',
        scores: { 'cheese-overload': 2, 'tangy-tomato': 1 },
      },
      {
        label: 'Cool lime pop-art & nostalgic vibes',
        scores: { 'cream-and-onion': 2, 'mint-masala': 1 },
      },
      {
        label: 'Bubblegum pink & clean typography',
        scores: { 'himalayan-pink-salt': 2 },
      },
    ],
  },
];
