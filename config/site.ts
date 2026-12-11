export interface ServiceItem {
  id: string;
  name: string;
  category: string;
  duration: string;
  price: number;
  description: string;
  popular?: boolean;
}

export const siteConfig = {
  // 1. Brand Identity
  brandName: "STUDIO APEX",
  tagline: "Precision grooming & personal care. Book your slot in 30 seconds.",
  heroHeadline: "Sharp cuts. Zero waiting room.",
  heroSubheadline: "Pick your service, choose a time slot, and confirm directly on WhatsApp.",
  logoUrl: "/logo.png",

  // 2. Contact & Location
  whatsappNumber: "256700000000", // Client WhatsApp with country code (no +)
  phoneDisplay: "+256 700 000 000",
  supportEmail: "bookings@studioapex.com",
  address: "Plot 14, Main Avenue, City Center",
  hours: "Mon – Sat: 8:30 AM – 8:00 PM | Sun: 10:00 AM – 5:00 PM",
  instagramHandle: "@studioapex",
  instagramUrl: "https://instagram.com",

  // 3. Booking & Pricing Rules
  currencyCode: "UGX", // Swap to "$", "TZS", "KES", "INR" per client
  timeSlots: [
    "09:00 AM",
    "10:30 AM",
    "12:00 PM",
    "02:00 PM",
    "03:30 PM",
    "05:00 PM",
    "06:30 PM",
  ],
  enableDepositPayments: false, // Set true ONLY if client pays for gateway add-on
  depositPercentage: 30,

  // 4. Default Service Menu (Editable per client)
  services: [
    {
      id: "srv-1",
      name: "Signature Haircut & Fade",
      category: "Hair",
      duration: "45 mins",
      price: 35000,
      description: "Tailored scissor or clipper cut, hot towel finish, and razor edge-up.",
      popular: true,
    },
    {
      id: "srv-2",
      name: "Beard Sculpt & Hot Towel",
      category: "Beard",
      duration: "30 mins",
      price: 20000,
      description: "Precision beard shaping, essential oil steam towel, and straight-razor line.",
    },
    {
      id: "srv-3",
      name: "The Full Executive Package",
      category: "Packages",
      duration: "75 mins",
      price: 50000,
      description: "Signature haircut, beard sculpt, deep-cleansing facial scrub, and scalp massage.",
      popular: true,
    },
    {
      id: "srv-4",
      name: "Express Clean-Up",
      category: "Hair",
      duration: "25 mins",
      price: 20000,
      description: "Neckline taper, perimeter edge-up, and styling refresh between full cuts.",
    },
  ] as ServiceItem[],
};