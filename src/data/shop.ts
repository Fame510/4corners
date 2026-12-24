export const SHOP_INFO = {
  name: '4 Corners Wheels & Tires Inc.',
  shortName: '4 Corners',
  street: '16881 Lakeshore Dr',
  cityStateZip: 'Lake Elsinore, CA 92530',
  fullAddress: '16881 Lakeshore Dr, Lake Elsinore, CA 92530',
  phoneDisplay: '(951) 399-0002',
  phoneHref: 'tel:+19513990002',
  instagramHandle: '@4cornerswheelstires',
  instagramUrl: 'https://www.instagram.com/4cornerswheelstires/',
  yelpUrl: 'https://www.yelp.com/biz/4-corners-wheels-and-tires-lake-elsinore',
  googleShareUrl: 'https://share.google/JM4B3J1eQMAbH4ZzE',
  directionsUrl:
    'https://www.google.com/maps/place/4+Corners+Wheels+%26+Tires+Inc./@33.666,-117.345,15z/data=!4m2!3m1!1s0x80dc978be7f3fe41:0xf15854d0726d2de5',
  googleRating: '4.7',
  googleReviewCount: '69',
  images: {
    luxuryHero: '/src/assets/images/luxury_hero_atelier_1798060187547.jpg',
    luxuryTruck: '/src/assets/images/luxury_truck_stance_1798060189550.jpg',
    luxuryCaliper: '/src/assets/images/luxury_detail_caliper_1798060188611.jpg',
    heroBay: '/src/assets/images/hero_tire_shop_bay_1798059447511.jpg',
    tiresRack: '/src/assets/images/service_new_used_tires_1798059446130.jpg',
    wheelsWall: '/src/assets/images/service_custom_wheels_1798059449584.jpg',
    flatRepair: '/src/assets/images/service_flat_repair_1798059449212.jpg',
    mountBalance: '/src/assets/images/service_mount_balance_1798059448859.jpg',
    // Verified photos downloaded directly from 4 Corners Wheels & Tires Inc.'s Google Maps listing
    googleShowroom: '/src/assets/images/google/shop_photo_2.jpg',
    googleMerch: '/src/assets/images/google/shop_photo_5.jpg',
    googleBmw: '/src/assets/images/google/shop_photo_4.jpg',
    googleLounge: '/src/assets/images/google/shop_photo_1.jpg',
  },
} as const;

export type GalleryCategory = 'all' | 'google' | 'wheels' | 'service';

export interface GalleryItem {
  id: string;
  src: string;
  title: string;
  caption: string;
  sourceLabel: string;
  category: Exclude<GalleryCategory, 'all'>;
  isGoogleReal: boolean;
  aspect: 'portrait' | 'landscape' | 'wide';
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'g-showroom',
    src: SHOP_INFO.images.googleShowroom,
    title: 'Showroom & Brand Wall',
    caption:
      'Inside 4 Corners Wheels & Tires on Lakeshore Dr with Nexen, Blackhawk, and Vision wheel displays.',
    sourceLabel: 'From Google Listing',
    category: 'google',
    isGoogleReal: true,
    aspect: 'portrait',
  },
  {
    id: 'g-merch',
    src: SHOP_INFO.images.googleMerch,
    title: '4 Corners Desk & Apparel',
    caption:
      'Leather-patch shop cap and Lakeshore Dr business card displayed inside the front counter.',
    sourceLabel: 'From Google Listing',
    category: 'google',
    isGoogleReal: true,
    aspect: 'portrait',
  },
  {
    id: 'g-bmw',
    src: SHOP_INFO.images.googleBmw,
    title: 'Fresh Wheel Fitment on Lakeshore Dr',
    caption:
      'White BMW sedan fitted with gloss black alloy wheels right outside the shop in Lake Elsinore.',
    sourceLabel: 'From Google Listing',
    category: 'google',
    isGoogleReal: true,
    aspect: 'portrait',
  },
  {
    id: 'g-lounge',
    src: SHOP_INFO.images.googleLounge,
    title: 'Customer Waiting Lounge',
    caption:
      'Complimentary coffee, seating, epoxy floor, and wheel displays while your vehicle is in the bay.',
    sourceLabel: 'From Google Listing',
    category: 'google',
    isGoogleReal: true,
    aspect: 'portrait',
  },
  {
    id: 'w-truck',
    src: SHOP_INFO.images.luxuryTruck,
    title: 'Deep-Concave Truck Fitment',
    caption: 'Satin bronze off-road wheels paired with aggressive all-terrain tread.',
    sourceLabel: 'Studio Showcase',
    category: 'wheels',
    isGoogleReal: false,
    aspect: 'landscape',
  },
  {
    id: 'w-caliper',
    src: SHOP_INFO.images.luxuryCaliper,
    title: 'Precision Spoke & Brake Clearance',
    caption: 'Brushed gunmetal wheel profile highlighting exact offset and caliper clearance.',
    sourceLabel: 'Studio Showcase',
    category: 'wheels',
    isGoogleReal: false,
    aspect: 'landscape',
  },
  {
    id: 'w-wall',
    src: SHOP_INFO.images.wheelsWall,
    title: 'Alloy & Finish Wall',
    caption: 'Matte black, satin bronze, and machined gunmetal wheel finishes.',
    sourceLabel: 'Studio Showcase',
    category: 'wheels',
    isGoogleReal: false,
    aspect: 'wide',
  },
  {
    id: 'w-hero',
    src: SHOP_INFO.images.luxuryHero,
    title: 'Forged Bronze Performance Set',
    caption: 'Low-profile performance rubber mounted on a bronze split-spoke forged wheel.',
    sourceLabel: 'Studio Showcase',
    category: 'wheels',
    isGoogleReal: false,
    aspect: 'wide',
  },
  {
    id: 's-bay',
    src: SHOP_INFO.images.heroBay,
    title: 'Service Bay Turnaround',
    caption: 'Sunlit multi-bay layout built for fast walk-in mounting and inspections.',
    sourceLabel: 'Studio Showcase',
    category: 'service',
    isGoogleReal: false,
    aspect: 'wide',
  },
  {
    id: 's-racks',
    src: SHOP_INFO.images.tiresRack,
    title: 'New & All-Terrain Stock',
    caption: 'Clean rows of passenger, crossover, and rugged truck tires ready to mount.',
    sourceLabel: 'Studio Showcase',
    category: 'service',
    isGoogleReal: false,
    aspect: 'wide',
  },
  {
    id: 's-repair',
    src: SHOP_INFO.images.flatRepair,
    title: 'Pressure & Tread Inspection',
    caption: 'Thorough puncture checks, patching, and valve stem service before every release.',
    sourceLabel: 'Studio Showcase',
    category: 'service',
    isGoogleReal: false,
    aspect: 'landscape',
  },
  {
    id: 's-balance',
    src: SHOP_INFO.images.mountBalance,
    title: 'Digital Spin Balancing',
    caption: 'Precision computer balancing for a vibration-free ride at freeway speeds.',
    sourceLabel: 'Studio Showcase',
    category: 'service',
    isGoogleReal: false,
    aspect: 'landscape',
  },
];

export interface DayHours {
  day: string;
  dayIndex: number; // 0 = Sun ... 6 = Sat
  label: string;
  openMinutes: number;
  closeMinutes: number;
}

// Verified directly from Google Maps listing for 4 Corners Wheels & Tires Inc.
export const WEEKLY_HOURS: DayHours[] = [
  { day: 'Monday', dayIndex: 1, label: '7:30 AM – 5:30 PM', openMinutes: 450, closeMinutes: 1050 },
  { day: 'Tuesday', dayIndex: 2, label: '7:30 AM – 5:30 PM', openMinutes: 450, closeMinutes: 1050 },
  { day: 'Wednesday', dayIndex: 3, label: '7:30 AM – 5:30 PM', openMinutes: 450, closeMinutes: 1050 },
  { day: 'Thursday', dayIndex: 4, label: '7:30 AM – 5:30 PM', openMinutes: 450, closeMinutes: 1050 },
  { day: 'Friday', dayIndex: 5, label: '7:30 AM – 5:30 PM', openMinutes: 450, closeMinutes: 1050 },
  { day: 'Saturday', dayIndex: 6, label: '7:45 AM – 3:00 PM', openMinutes: 465, closeMinutes: 900 },
  { day: 'Sunday', dayIndex: 0, label: '8:00 AM – 2:00 PM', openMinutes: 480, closeMinutes: 840 },
];

export interface ShopOpenStatus {
  isOpen: boolean;
  headline: string;
  detail: string;
  todayIndex: number;
}

export function getShopStatusPT(now: Date = new Date()): ShopOpenStatus {
  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Los_Angeles',
      weekday: 'short',
      hour: 'numeric',
      minute: 'numeric',
      hour12: false,
    });
    const parts = formatter.formatToParts(now);
    const weekdayStr = parts.find((p) => p.type === 'weekday')?.value ?? 'Mon';
    const hourVal = Number(parts.find((p) => p.type === 'hour')?.value ?? '12') % 24;
    const minuteVal = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
    const dayMap: Record<string, number> = {
      Sun: 0,
      Mon: 1,
      Tue: 2,
      Wed: 3,
      Thu: 4,
      Fri: 5,
      Sat: 6,
    };
    const todayIndex = dayMap[weekdayStr] ?? 1;
    const minutesNow = hourVal * 60 + minuteVal;
    const today = WEEKLY_HOURS.find((h) => h.dayIndex === todayIndex)!;

    if (minutesNow >= today.openMinutes && minutesNow < today.closeMinutes) {
      const closeLabel = today.label.split('–')[1]?.trim() ?? '';
      return {
        isOpen: true,
        headline: 'Open now',
        detail: `Closes ${closeLabel} PT`,
        todayIndex,
      };
    }
    if (minutesNow < today.openMinutes) {
      const openLabel = today.label.split('–')[0]?.trim() ?? '';
      return {
        isOpen: false,
        headline: 'Closed now',
        detail: `Opens today ${openLabel} PT`,
        todayIndex,
      };
    }
    const nextDayIndex = (todayIndex + 1) % 7;
    const nextDay = WEEKLY_HOURS.find((h) => h.dayIndex === nextDayIndex)!;
    const nextOpenLabel = nextDay.label.split('–')[0]?.trim() ?? '';
    return {
      isOpen: false,
      headline: 'Closed now',
      detail: `Opens ${nextDay.day} ${nextOpenLabel} PT`,
      todayIndex,
    };
  } catch {
    return {
      isOpen: true,
      headline: 'Open 7 days',
      detail: 'Mon–Fri 7:30 AM – 5:30 PM',
      todayIndex: new Date().getDay(),
    };
  }
}

export type ServiceId = 'tires' | 'wheels' | 'repair' | 'balance';

export const TIRE_CATEGORIES = [
  {
    id: 'passenger',
    label: 'Passenger',
    summary:
      'Touring and ultra-high-performance sets from brands like Nexen and Blackhawk for quiet highway comfort and wet-road grip.',
    examples: '205/55R16 · 215/60R16 · 225/45R18',
    typicalSize: '225/45R18',
  },
  {
    id: 'suv',
    label: 'SUV & Crossover',
    summary:
      'All-season and highway-terrain replacements matched to your load rating for long, even tread life.',
    examples: '225/65R17 · 235/55R19 · 265/65R18',
    typicalSize: '235/55R19',
  },
  {
    id: 'truck',
    label: 'Light Truck',
    summary:
      'All-terrain and mud-terrain options built for Inland Empire commutes, towing, and weekend trail runs.',
    examples: '265/70R17 · 275/55R20 · 285/70R17',
    typicalSize: '265/70R17',
  },
  {
    id: 'used',
    label: 'Used Sets',
    summary:
      'Inspected single replacements, matched pairs, and budget-friendly sets when you need safe tread fast.',
    examples: 'Call (951) 399-0002 with your size for live stock',
    typicalSize: '',
  },
] as const;

export interface TirePreset {
  label: string;
  vehicle: string;
  width: number;
  aspect: number;
  rim: number;
}

export const TIRE_PRESETS: TirePreset[] = [
  { label: '225/45R18', vehicle: 'Sport Sedan', width: 225, aspect: 45, rim: 18 },
  { label: '235/55R19', vehicle: 'SUV', width: 235, aspect: 55, rim: 19 },
  { label: '265/70R17', vehicle: 'Midsize Truck', width: 265, aspect: 70, rim: 17 },
  { label: '275/55R20', vehicle: 'Full-Size Truck', width: 275, aspect: 55, rim: 20 },
  { label: '205/55R16', vehicle: 'Commuter', width: 205, aspect: 55, rim: 16 },
];

// Verbatim public review quotes from Google Maps listing for 4 Corners Wheels & Tires Inc.
export const VERIFIED_GOOGLE_QUOTES = [
  {
    index: '01',
    quote: 'Family owned, very nice people with good service and prices.',
    source: 'Google Maps Review · Verified Listing',
  },
  {
    index: '02',
    quote: 'This place offers the kindest and best customer service anywhere in town.',
    source: 'Google Maps Review · Verified Listing',
  },
  {
    index: '03',
    quote: '100% recommend: fair prices, honest work, and welcoming environment.',
    source: 'Google Maps Review · Verified Listing',
  },
] as const;

export const CHECKLIST_ITEMS = [
  {
    id: 'vehicle',
    title: 'Vehicle year, make, and model',
    note: 'Include trim or drivetrain (2WD / 4WD) if shopping custom wheels or truck tires.',
  },
  {
    id: 'size',
    title: 'Sidewall tire size code',
    note: 'Read the three numbers on your tire wall or driver door jamb, like 265/70R17.',
  },
  {
    id: 'qty',
    title: 'Quantity and condition preference',
    note: 'Single patch, one replacement, matched pair, or full set of four.',
  },
  {
    id: 'budget',
    title: 'New, used, or Acima option',
    note: 'Ask about inspected used inventory or lease-to-own availability for full sets.',
  },
  {
    id: 'special',
    title: 'Specialty fitment check',
    note: 'Confirm TPMS sensor programming or alignment compatibility before stopping by.',
  },
] as const;
