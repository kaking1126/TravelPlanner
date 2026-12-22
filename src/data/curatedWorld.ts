import { CostSummaryData, Destination, TravelSpot } from '../types/travel';

export const DAY_COLORS = [
  '#0284C7', // Ocean Blue
  '#E11D48', // Coral Rose
  '#059669', // Emerald
  '#D97706', // Amber
  '#7C3AED', // Violet
  '#0891B2', // Cyan
  '#EA580C', // Orange
  '#4F46E5', // Indigo
];

export const CURATED_DESTINATIONS: Destination[] = [
  {
    id: 'tokyo',
    name: 'Tokyo',
    country: 'Japan',
    countryCode: 'JP',
    iataCode: 'HND',
    airportName: 'Haneda International Airport',
    position: [35.6762, 139.6503],
    timezone: 'Asia/Tokyo',
    description: 'A dazzling metropolis blending historic shrines, serene gardens, neon-lit neighborhoods, and world-class cuisine.',
    imageUrl: '',
    currencyCode: 'JPY',
    region: 'East Asia',
    source: 'curated',
  },
  {
    id: 'paris',
    name: 'Paris',
    country: 'France',
    countryCode: 'FR',
    iataCode: 'CDG',
    airportName: 'Charles de Gaulle Airport',
    position: [48.8566, 2.3522],
    timezone: 'Europe/Paris',
    description: 'The City of Light, celebrated for iconic landmarks, grand museums, riverside cafés, and timeless architecture.',
    imageUrl: '',
    currencyCode: 'EUR',
    region: 'Europe',
    source: 'curated',
  },
  {
    id: 'london',
    name: 'London',
    country: 'United Kingdom',
    countryCode: 'GB',
    iataCode: 'LHR',
    airportName: 'Heathrow Airport',
    position: [51.5074, -0.1278],
    timezone: 'Europe/London',
    description: 'Royal palaces, free world-class museums, West End theater, vibrant food markets, and lush city parks.',
    imageUrl: '',
    currencyCode: 'GBP',
    region: 'Europe',
    source: 'curated',
  },
  {
    id: 'new-york',
    name: 'New York',
    country: 'United States',
    countryCode: 'US',
    iataCode: 'JFK',
    airportName: 'John F. Kennedy International Airport',
    position: [40.7128, -74.006],
    timezone: 'America/New_York',
    description: 'Global hub of culture, iconic skylines, Broadway, diverse neighborhoods, and celebrated museums.',
    imageUrl: '',
    currencyCode: 'USD',
    region: 'North America',
    source: 'curated',
  },
  {
    id: 'hong-kong',
    name: 'Hong Kong',
    country: 'Hong Kong',
    countryCode: 'HK',
    iataCode: 'HKG',
    airportName: 'Hong Kong International Airport',
    position: [22.3193, 114.1694],
    timezone: 'Asia/Hong_Kong',
    description: 'Dramatic skyline overlooking Victoria Harbour, mountain hiking trails, dim sum culture, and lively night markets.',
    imageUrl: '',
    currencyCode: 'HKD',
    region: 'East Asia',
    source: 'curated',
  },
  {
    id: 'rome',
    name: 'Rome',
    country: 'Italy',
    countryCode: 'IT',
    iataCode: 'FCO',
    airportName: 'Leonardo da Vinci–Fiumicino Airport',
    position: [41.9028, 12.4964],
    timezone: 'Europe/Rome',
    description: 'The Eternal City, home to ancient ruins, Renaissance masterpieces, lively piazzas, and unforgettable pasta.',
    imageUrl: '',
    currencyCode: 'EUR',
    region: 'Europe',
    source: 'curated',
  },
  {
    id: 'seoul',
    name: 'Seoul',
    country: 'South Korea',
    countryCode: 'KR',
    iataCode: 'ICN',
    airportName: 'Incheon International Airport',
    position: [37.5665, 126.978],
    timezone: 'Asia/Seoul',
    description: 'Joseon-era palaces nestled beside sleek skyscrapers, thriving café culture, street food markets, and K-culture.',
    imageUrl: '',
    currencyCode: 'KRW',
    region: 'East Asia',
    source: 'curated',
  },
  {
    id: 'singapore',
    name: 'Singapore',
    country: 'Singapore',
    countryCode: 'SG',
    iataCode: 'SIN',
    airportName: 'Changi Airport',
    position: [1.3521, 103.8198],
    timezone: 'Asia/Singapore',
    description: 'Futuristic garden city uniting lush tropical conservatories, hawker food heritage, and multicultural quarters.',
    imageUrl: '',
    currencyCode: 'SGD',
    region: 'Southeast Asia',
    source: 'curated',
  },
  {
    id: 'bangkok',
    name: 'Bangkok',
    country: 'Thailand',
    countryCode: 'TH',
    iataCode: 'BKK',
    airportName: 'Suvarnabhumi Airport',
    position: [13.7563, 100.5018],
    timezone: 'Asia/Bangkok',
    description: 'Ornate golden temples, bustling riverside life, rooftop vistas, and some of the world’s best street food.',
    imageUrl: '',
    currencyCode: 'THB',
    region: 'Southeast Asia',
    source: 'curated',
  },
  {
    id: 'barcelona',
    name: 'Barcelona',
    country: 'Spain',
    countryCode: 'ES',
    iataCode: 'BCN',
    airportName: 'Josep Tarradellas Barcelona-El Prat Airport',
    position: [41.3874, 2.1686],
    timezone: 'Europe/Madrid',
    description: 'Gaudí’s whimsical modernism, sun-drenched Mediterranean beaches, Gothic lanes, and tapas culture.',
    imageUrl: '',
    currencyCode: 'EUR',
    region: 'Europe',
    source: 'curated',
  },
  {
    id: 'amsterdam',
    name: 'Amsterdam',
    country: 'Netherlands',
    countryCode: 'NL',
    iataCode: 'AMS',
    airportName: 'Amsterdam Airport Schiphol',
    position: [52.3676, 4.9041],
    timezone: 'Europe/Amsterdam',
    description: 'Picturesque UNESCO canals, cycling lanes, Golden Age art museums, and cozy waterfront neighborhoods.',
    imageUrl: '',
    currencyCode: 'EUR',
    region: 'Europe',
    source: 'curated',
  },
  {
    id: 'sydney',
    name: 'Sydney',
    country: 'Australia',
    countryCode: 'AU',
    iataCode: 'SYD',
    airportName: 'Sydney Kingsford Smith Airport',
    position: [-33.8688, 151.2093],
    timezone: 'Australia/Sydney',
    description: 'Sparkling harbor framed by the Opera House, golden surf beaches, coastal walks, and laid-back dining.',
    imageUrl: '',
    currencyCode: 'AUD',
    region: 'Oceania',
    source: 'curated',
  },
];

export const CURATED_SPOTS: TravelSpot[] = [
  // Tokyo
  { id: 'tokyo-sensoji', cityId: 'tokyo', name: 'Sensō-ji Temple', position: [35.7148, 139.7967], description: 'Tokyo’s oldest Buddhist temple in historic Asakusa, approached through the lively Nakamise shopping street.', category: 'Culture', suggestedDurationMin: 90, wikiTitle: 'Sensō-ji', source: 'curated' },
  { id: 'tokyo-shibuya', cityId: 'tokyo', name: 'Shibuya Crossing', position: [35.6595, 139.7005], description: 'World-famous scramble intersection framed by giant screens, shopping towers, and late-night dining.', category: 'Neighborhood', suggestedDurationMin: 60, wikiTitle: 'Shibuya Crossing', source: 'curated' },
  { id: 'tokyo-meiji', cityId: 'tokyo', name: 'Meiji Jingu Shrine', position: [35.6764, 139.6993], description: 'Tranquil forested Shinto shrine dedicated to Emperor Meiji, steps away from Harajuku.', category: 'Culture', suggestedDurationMin: 75, wikiTitle: 'Meiji Shrine', source: 'curated' },
  { id: 'tokyo-skytree', cityId: 'tokyo', name: 'Tokyo Skytree', position: [35.7101, 139.8107], description: 'Towering 634m observation tower offering panoramic views across Tokyo and Mount Fuji on clear days.', category: 'Landmark', suggestedDurationMin: 90, wikiTitle: 'Tokyo Skytree', source: 'curated' },
  { id: 'tokyo-tsukiji', cityId: 'tokyo', name: 'Tsukiji Outer Market', position: [35.6655, 139.7708], description: 'Bustling lanes packed with fresh sushi stalls, tamagoyaki, matcha, and artisan kitchenware.', category: 'Food', suggestedDurationMin: 90, wikiTitle: 'Tsukiji', source: 'curated' },
  { id: 'tokyo-teamlab', cityId: 'tokyo', name: 'Shinjuku Gyoen Garden', position: [35.6852, 139.7101], description: 'Expansive national garden uniting Japanese traditional, English landscape, and French formal gardens.', category: 'Nature', suggestedDurationMin: 90, wikiTitle: 'Shinjuku Gyoen', source: 'curated' },

  // Paris
  { id: 'paris-eiffel', cityId: 'paris', name: 'Eiffel Tower', position: [48.8584, 2.2945], description: 'Paris’s signature wrought-iron tower rising over the Champ de Mars with sweeping views of the Seine.', category: 'Landmark', suggestedDurationMin: 120, wikiTitle: 'Eiffel Tower', source: 'curated' },
  { id: 'paris-louvre', cityId: 'paris', name: 'Louvre Museum', position: [48.8606, 2.3376], description: 'The world’s largest art museum, home to the Mona Lisa, Winged Victory, and millennia of history.', category: 'Museum', suggestedDurationMin: 180, wikiTitle: 'Louvre', source: 'curated' },
  { id: 'paris-notredame', cityId: 'paris', name: 'Notre-Dame Cathedral', position: [48.853, 2.3499], description: 'Gothic masterpiece on Île de la Cité celebrated for its rose windows, towers, and riverside setting.', category: 'Culture', suggestedDurationMin: 75, wikiTitle: 'Notre-Dame de Paris', source: 'curated' },
  { id: 'paris-montmartre', cityId: 'paris', name: 'Montmartre & Sacré-Cœur', position: [48.8867, 2.3431], description: 'Bohemian hilltop village crowned by the white-domed basilica and panoramic city steps.', category: 'Neighborhood', suggestedDurationMin: 120, wikiTitle: 'Sacré-Cœur, Paris', source: 'curated' },
  { id: 'paris-orsay', cityId: 'paris', name: 'Musée d’Orsay', position: [48.86, 2.3266], description: 'Former Beaux-Arts railway station showcasing Impressionist icons by Monet, Van Gogh, and Renoir.', category: 'Museum', suggestedDurationMin: 120, wikiTitle: 'Musée d\'Orsay', source: 'curated' },
  { id: 'paris-luxembourg', cityId: 'paris', name: 'Luxembourg Gardens', position: [48.8462, 2.3372], description: 'Classic Parisian park with chestnut promenades, fountains, and sunny green chairs.', category: 'Nature', suggestedDurationMin: 60, wikiTitle: 'Luxembourg Garden', source: 'curated' },

  // London
  { id: 'london-tower', cityId: 'london', name: 'Tower of London', position: [51.5081, -0.0759], description: 'Historic royal fortress on the Thames housing the Crown Jewels and centuries of English history.', category: 'Landmark', suggestedDurationMin: 120, wikiTitle: 'Tower of London', source: 'curated' },
  { id: 'london-british', cityId: 'london', name: 'British Museum', position: [51.5194, -0.127], description: 'Vast museum featuring the Rosetta Stone, Parthenon sculptures, and artifacts from across the globe.', category: 'Museum', suggestedDurationMin: 150, wikiTitle: 'British Museum', source: 'curated' },
  { id: 'london-buckingham', cityId: 'london', name: 'Buckingham Palace', position: [51.5014, -0.1419], description: 'Official London residence of the British monarch, known for the Changing of the Guard ceremony.', category: 'Landmark', suggestedDurationMin: 60, wikiTitle: 'Buckingham Palace', source: 'curated' },
  { id: 'london-borough', cityId: 'london', name: 'Borough Market', position: [51.5055, -0.091], description: 'Historic wholesale and retail food market bursting with artisan breads, cheeses, and street eats.', category: 'Food', suggestedDurationMin: 90, wikiTitle: 'Borough Market', source: 'curated' },
  { id: 'london-eye', cityId: 'london', name: 'Big Ben & Westminster', position: [51.5007, -0.1246], description: 'Iconic Gothic clock tower and Houses of Parliament anchoring the bank of the River Thames.', category: 'Landmark', suggestedDurationMin: 60, wikiTitle: 'Big Ben', source: 'curated' },
  { id: 'london-hyde', cityId: 'london', name: 'Hyde Park', position: [51.5073, -0.1657], description: 'Expansive royal park with the Serpentine lake, leafy paths, and historic Speakers’ Corner.', category: 'Nature', suggestedDurationMin: 75, wikiTitle: 'Hyde Park, London', source: 'curated' },

  // New York
  { id: 'nyc-central-park', cityId: 'new-york', name: 'Central Park', position: [40.7829, -73.9654], description: 'Manhattan’s iconic green oasis with Bow Bridge, Bethesda Terrace, and wooded walking loops.', category: 'Nature', suggestedDurationMin: 120, wikiTitle: 'Central Park', source: 'curated' },
  { id: 'nyc-liberty', cityId: 'new-york', name: 'Statue of Liberty', position: [40.6892, -74.0445], description: 'Colossal neoclassical monument in New York Harbor symbolizing freedom and welcome.', category: 'Landmark', suggestedDurationMin: 150, wikiTitle: 'Statue of Liberty', source: 'curated' },
  { id: 'nyc-met', cityId: 'new-york', name: 'The Metropolitan Museum of Art', position: [40.7794, -73.9632], description: 'One of the world’s premier art museums spanning 5,000 years of global creativity.', category: 'Museum', suggestedDurationMin: 180, wikiTitle: 'Metropolitan Museum of Art', source: 'curated' },
  { id: 'nyc-highline', cityId: 'new-york', name: 'The High Line', position: [40.748, -74.0048], description: 'Elevated linear park built on a historic freight rail line with Hudson views and public art.', category: 'Neighborhood', suggestedDurationMin: 75, wikiTitle: 'High Line', source: 'curated' },
  { id: 'nyc-bridge', cityId: 'new-york', name: 'Brooklyn Bridge', position: [40.7061, -73.9969], description: 'Storied cable-stayed suspension bridge with a pedestrian boardwalk framing Lower Manhattan.', category: 'Landmark', suggestedDurationMin: 60, wikiTitle: 'Brooklyn Bridge', source: 'curated' },

  // Hong Kong
  { id: 'hk-peak', cityId: 'hong-kong', name: 'Victoria Peak', position: [22.2759, 114.1455], description: 'Hong Kong Island’s highest summit reached by the historic Peak Tram with sweeping harbor vistas.', category: 'Landmark', suggestedDurationMin: 120, wikiTitle: 'Victoria Peak', source: 'curated' },
  { id: 'hk-starferry', cityId: 'hong-kong', name: 'Tsim Sha Tsui Promenade', position: [22.2932, 114.1722], description: 'Waterfront walkway offering front-row views of the Hong Kong skyline and Symphony of Lights.', category: 'Neighborhood', suggestedDurationMin: 60, wikiTitle: 'Tsim Sha Tsui Promenade', source: 'curated' },
  { id: 'hk-manmo', cityId: 'hong-kong', name: 'Man Mo Temple', position: [22.2839, 114.1503], description: 'Atmospheric 19th-century Taoist temple scented with hanging incense coils in Sheung Wan.', category: 'Culture', suggestedDurationMin: 45, wikiTitle: 'Man Mo Temple', source: 'curated' },
  { id: 'hk-mplus', cityId: 'hong-kong', name: 'M+ Museum', position: [22.301, 114.1592], description: 'Striking contemporary visual culture museum anchoring the West Kowloon waterfront.', category: 'Museum', suggestedDurationMin: 120, wikiTitle: 'M+ (museum)', source: 'curated' },
  { id: 'hk-temple-st', cityId: 'hong-kong', name: 'Temple Street Night Market', position: [22.3051, 114.17], description: 'Vibrant evening bazaar known for claypot rice, street snacks, souvenirs, and neon energy.', category: 'Food', suggestedDurationMin: 90, wikiTitle: 'Temple Street, Hong Kong', source: 'curated' },
  { id: 'hk-bigbuddha', cityId: 'hong-kong', name: 'Tian Tan Buddha (Ngong Ping)', position: [22.254, 113.905], description: 'Monumental bronze statue high in Lantau’s mountains, paired with Po Lin Monastery and cable car.', category: 'Culture', suggestedDurationMin: 180, wikiTitle: 'Tian Tan Buddha', source: 'curated' },

  // Rome
  { id: 'rome-colosseum', cityId: 'rome', name: 'Colosseum', position: [41.8902, 12.4922], description: 'Ancient Flavian amphitheater where gladiators once fought, standing as Rome’s grandest icon.', category: 'Landmark', suggestedDurationMin: 120, wikiTitle: 'Colosseum', source: 'curated' },
  { id: 'rome-trevi', cityId: 'rome', name: 'Trevi Fountain', position: [41.9009, 12.4833], description: 'Dramatic Baroque fountain sculpted into a palace façade where visitors toss coins for luck.', category: 'Landmark', suggestedDurationMin: 45, wikiTitle: 'Trevi Fountain', source: 'curated' },
  { id: 'rome-pantheon', cityId: 'rome', name: 'Pantheon', position: [41.8986, 12.4769], description: 'Remarkably preserved Roman temple crowned by the world’s largest unreinforced concrete dome.', category: 'Culture', suggestedDurationMin: 60, wikiTitle: 'Pantheon, Rome', source: 'curated' },
  { id: 'rome-vatican', cityId: 'rome', name: 'Vatican Museums', position: [41.9065, 12.4536], description: 'Extraordinary papal art collections culminating in Michelangelo’s Sistine Chapel ceiling.', category: 'Museum', suggestedDurationMin: 180, wikiTitle: 'Vatican Museums', source: 'curated' },

  // Seoul
  { id: 'seoul-gyeongbok', cityId: 'seoul', name: 'Gyeongbokgung Palace', position: [37.5796, 126.977], description: 'Grand main royal palace of the Joseon dynasty backed by Bugaksan Mountain.', category: 'Culture', suggestedDurationMin: 120, wikiTitle: 'Gyeongbokgung', source: 'curated' },
  { id: 'seoul-bukchon', cityId: 'seoul', name: 'Bukchon Hanok Village', position: [37.5826, 126.983], description: 'Hillside neighborhood of traditional Korean hanok houses, teahouses, and artisan studios.', category: 'Neighborhood', suggestedDurationMin: 90, wikiTitle: 'Bukchon Hanok Village', source: 'curated' },
  { id: 'seoul-namsan', cityId: 'seoul', name: 'N Seoul Tower', position: [37.5512, 126.9882], description: 'Iconic mountaintop observatory glowing over the Han River and sprawling city skyline.', category: 'Landmark', suggestedDurationMin: 90, wikiTitle: 'N Seoul Tower', source: 'curated' },
  { id: 'seoul-myeongdong', cityId: 'seoul', name: 'Gwangjang Market', position: [37.57, 126.999], description: 'Storied covered market famous for bindaetteok, hand-cut noodles, and vibrant food stalls.', category: 'Food', suggestedDurationMin: 90, wikiTitle: 'Gwangjang Market', source: 'curated' },

  // Singapore
  { id: 'sg-gardens', cityId: 'singapore', name: 'Gardens by the Bay', position: [1.2816, 103.8636], description: 'Award-winning futuristic park featuring the towering Supertree Grove and cooled glass domes.', category: 'Nature', suggestedDurationMin: 150, wikiTitle: 'Gardens by the Bay', source: 'curated' },
  { id: 'sg-mbs', cityId: 'singapore', name: 'Marina Bay Sands SkyPark', position: [1.2834, 103.8607], description: 'Architectural landmark hovering above Marina Bay with sweeping skyline and harbor panoramas.', category: 'Landmark', suggestedDurationMin: 60, wikiTitle: 'Marina Bay Sands', source: 'curated' },
  { id: 'sg-maxwell', cityId: 'singapore', name: 'Maxwell Food Centre', position: [1.2804, 103.8448], description: 'Beloved Chinatown hawker centre serving Michelin-recognized Hainanese chicken rice and local favorites.', category: 'Food', suggestedDurationMin: 60, wikiTitle: 'Maxwell Food Centre', source: 'curated' },
  { id: 'sg-botanic', cityId: 'singapore', name: 'Singapore Botanic Gardens', position: [1.3138, 103.8159], description: 'UNESCO-listed tropical garden boasting a lush National Orchid Garden and tranquil lakes.', category: 'Nature', suggestedDurationMin: 90, wikiTitle: 'Singapore Botanic Gardens', source: 'curated' },

  // Bangkok
  { id: 'bkk-grandpalace', cityId: 'bangkok', name: 'The Grand Palace', position: [13.75, 100.4913], description: 'Dazzling complex of royal halls and the revered Temple of the Emerald Buddha.', category: 'Culture', suggestedDurationMin: 120, wikiTitle: 'Grand Palace', source: 'curated' },
  { id: 'bkk-watarun', cityId: 'bangkok', name: 'Wat Arun', position: [13.7437, 100.4889], description: 'Porcelain-encrusted riverside spire glowing brilliantly across the Chao Phraya at sunset.', category: 'Landmark', suggestedDurationMin: 75, wikiTitle: 'Wat Arun', source: 'curated' },
  { id: 'bkk-chatuchak', cityId: 'bangkok', name: 'Chatuchak Weekend Market', position: [13.7999, 100.5506], description: 'Massive open-air market with thousands of stalls offering crafts, vintage fashion, and street bites.', category: 'Shopping', suggestedDurationMin: 150, wikiTitle: 'Chatuchak Weekend Market', source: 'curated' },

  // Barcelona
  { id: 'bcn-sagrada', cityId: 'barcelona', name: 'Sagrada Família', position: [41.4036, 2.1744], description: 'Antoni Gaudí’s breathtaking unfinished basilica filled with forest-like columns and stained light.', category: 'Landmark', suggestedDurationMin: 120, wikiTitle: 'Sagrada Família', source: 'curated' },
  { id: 'bcn-guell', cityId: 'barcelona', name: 'Park Güell', position: [41.4145, 2.1527], description: 'Whimsical hillside park adorned with Gaudí mosaics, terraced viewpoints, and Mediterranean flora.', category: 'Nature', suggestedDurationMin: 90, wikiTitle: 'Park Güell', source: 'curated' },
  { id: 'bcn-gothic', cityId: 'barcelona', name: 'Gothic Quarter', position: [41.3833, 2.1777], description: 'Atmospheric labyrinth of medieval alleys, hidden plazas, tapas bars, and the Barcelona Cathedral.', category: 'Neighborhood', suggestedDurationMin: 90, wikiTitle: 'Gothic Quarter, Barcelona', source: 'curated' },

  // Amsterdam
  { id: 'ams-rijksmuseum', cityId: 'amsterdam', name: 'Rijksmuseum', position: [52.36, 4.8852], description: 'Dutch national museum showcasing Rembrandt’s Night Watch and Vermeer masterpieces.', category: 'Museum', suggestedDurationMin: 150, wikiTitle: 'Rijksmuseum', source: 'curated' },
  { id: 'ams-annefrank', cityId: 'amsterdam', name: 'Anne Frank House', position: [52.3752, 4.884], description: 'Moving historic canal house and museum preserving the wartime diary and Secret Annex.', category: 'Museum', suggestedDurationMin: 90, wikiTitle: 'Anne Frank House', source: 'curated' },
  { id: 'ams-jordaan', cityId: 'amsterdam', name: 'Jordaan Canal District', position: [52.3745, 4.881], description: 'Charming canal-lined neighborhood dotted with indie boutiques, galleries, and brown cafés.', category: 'Neighborhood', suggestedDurationMin: 90, wikiTitle: 'Jordaan', source: 'curated' },

  // Sydney
  { id: 'syd-opera', cityId: 'sydney', name: 'Sydney Opera House', position: [ -33.8568, 151.2153], description: 'UNESCO-listed architectural icon with gleaming sail shells projecting into Sydney Harbour.', category: 'Landmark', suggestedDurationMin: 90, wikiTitle: 'Sydney Opera House', source: 'curated' },
  { id: 'syd-bridge', cityId: 'sydney', name: 'Sydney Harbour Bridge', position: [-33.8523, 151.2108], description: 'Storied steel arch bridge spanning the harbor with scenic pedestrian walkways and views.', category: 'Landmark', suggestedDurationMin: 60, wikiTitle: 'Sydney Harbour Bridge', source: 'curated' },
  { id: 'syd-bondi', cityId: 'sydney', name: 'Bondi to Coogee Walk', position: [-33.8915, 151.2767], description: 'Spectacular clifftop coastal trail linking golden surf beaches, ocean pools, and lookout points.', category: 'Nature', suggestedDurationMin: 120, wikiTitle: 'Bondi Beach', source: 'curated' },
];

export const DEFAULT_STATIC_COSTS: CostSummaryData = {
  flights: [
    { id: 'cost-f1', name: 'Round-trip Airfare Estimate', cost: 680 },
  ],
  accommodation: [
    { id: 'cost-a1', name: 'Boutique Hotel (3 nights)', cost: 480 },
  ],
  activities: [
    { id: 'cost-act1', name: 'Museum & Landmark Tickets', cost: 85 },
    { id: 'cost-act2', name: 'Guided Walking Tour', cost: 45 },
  ],
  food: [
    { id: 'cost-fd1', name: 'Daily Dining & Cafés (est.)', cost: 240 },
  ],
  transportation: [
    { id: 'cost-tr1', name: 'Airport Express & Transit Pass', cost: 65 },
  ],
};

export const FALLBACK_GRADIENTS: Record<string, string> = {
  tokyo: 'from-sky-500 via-indigo-500 to-rose-400',
  paris: 'from-amber-400 via-rose-400 to-sky-500',
  london: 'from-slate-600 via-sky-600 to-cyan-500',
  'new-york': 'from-blue-600 via-sky-500 to-amber-400',
  'hong-kong': 'from-cyan-600 via-blue-600 to-rose-500',
  rome: 'from-amber-500 via-orange-500 to-rose-500',
  seoul: 'from-sky-500 via-teal-500 to-emerald-400',
  singapore: 'from-emerald-500 via-teal-500 to-sky-500',
  bangkok: 'from-amber-500 via-rose-500 to-orange-500',
  barcelona: 'from-orange-400 via-amber-500 to-sky-500',
  amsterdam: 'from-sky-500 via-cyan-500 to-amber-400',
  sydney: 'from-cyan-500 via-sky-500 to-blue-600',
};
