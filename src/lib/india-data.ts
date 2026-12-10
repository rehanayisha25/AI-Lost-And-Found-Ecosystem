export interface IndianCity {
  name: string;
  state: string;
  district: string;
  pincode: string;
  latitude: number;
  longitude: number;
  meetupHubs: string[];
}

export const INDIAN_CITIES: IndianCity[] = [
  {
    name: "Hyderabad",
    state: "Telangana",
    district: "Hyderabad",
    pincode: "500081",
    latitude: 17.385,
    longitude: 78.4867,
    meetupHubs: [
      "HITEC City Metro Station Help Desk",
      "Ameerpet Metro Concourse Security Post",
      "Secunderabad Railway Station RPF Help Booth",
    ],
  },
  {
    name: "Bengaluru",
    state: "Karnataka",
    district: "Bengaluru Urban",
    pincode: "560001",
    latitude: 12.9716,
    longitude: 77.5946,
    meetupHubs: [
      "MG Road Metro Station Customer Care",
      "Majestic Kempegowda Bus Terminal Help Desk",
      "Indiranagar Metro Concourse",
    ],
  },
  {
    name: "Chennai",
    state: "Tamil Nadu",
    district: "Chennai",
    pincode: "600001",
    latitude: 13.0827,
    longitude: 80.2707,
    meetupHubs: [
      "Chennai Central Metro Help Desk",
      "T. Nagar Police Assistance Booth",
      "Anna Nagar Tower Park Gate",
    ],
  },
  {
    name: "Mumbai",
    state: "Maharashtra",
    district: "Mumbai Suburban",
    pincode: "400001",
    latitude: 19.076,
    longitude: 72.8777,
    meetupHubs: [
      "CSMT Station Railway Police Desk",
      "Andheri Metro Station Help Counter",
      "Bandra Kurla Complex Security Plaza",
    ],
  },
  {
    name: "Delhi",
    state: "Delhi",
    district: "New Delhi",
    pincode: "110001",
    latitude: 28.6139,
    longitude: 77.209,
    meetupHubs: [
      "Rajiv Chowk Metro Station Lost & Found Desk",
      "New Delhi Railway Station Help Booth",
      "Hauz Khas Metro Concourse",
    ],
  },
  {
    name: "Vijayawada",
    state: "Andhra Pradesh",
    district: "NTR",
    pincode: "520001",
    latitude: 16.5062,
    longitude: 80.648,
    meetupHubs: [
      "Vijayawada Junction RPF Assistance Booth",
      "PNBS Bus Terminal Enquiry Counter",
    ],
  },
  {
    name: "Visakhapatnam",
    state: "Andhra Pradesh",
    district: "Visakhapatnam",
    pincode: "530001",
    latitude: 17.6868,
    longitude: 83.2185,
    meetupHubs: [
      "Visakhapatnam Railway Station Help Desk",
      "RK Beach Police Outpost",
    ],
  },
  {
    name: "Kurnool",
    state: "Andhra Pradesh",
    district: "Kurnool",
    pincode: "518001",
    latitude: 15.8281,
    longitude: 78.0373,
    meetupHubs: [
      "Kurnool City Railway Station Help Booth",
      "Konda Reddy Fort Tourist Assistance Post",
    ],
  },
  {
    name: "Anantapur",
    state: "Andhra Pradesh",
    district: "Ananthapuramu",
    pincode: "515001",
    latitude: 14.6819,
    longitude: 77.6006,
    meetupHubs: [
      "Anantapur Clock Tower Police Booth",
      "Anantapur Railway Station Enquiry Desk",
    ],
  },
  {
    name: "Tirupati",
    state: "Andhra Pradesh",
    district: "Tirupati",
    pincode: "517501",
    latitude: 13.6288,
    longitude: 79.4192,
    meetupHubs: [
      "Tirupati Railway Station Help Counter",
      "RTC Central Bus Stand Assistance Booth",
    ],
  },
  {
    name: "Kochi",
    state: "Kerala",
    district: "Ernakulam",
    pincode: "682001",
    latitude: 9.9312,
    longitude: 76.2673,
    meetupHubs: [
      "MG Road Kochi Metro Station Customer Care",
      "Ernakulam South Junction Help Desk",
    ],
  },
  {
    name: "Pune",
    state: "Maharashtra",
    district: "Pune",
    pincode: "411001",
    latitude: 18.5204,
    longitude: 73.8567,
    meetupHubs: [
      "Shivajinagar Metro Station Help Desk",
      "Pune Junction RPF Booth",
    ],
  },
  {
    name: "Kolkata",
    state: "West Bengal",
    district: "Kolkata",
    pincode: "700001",
    latitude: 22.5726,
    longitude: 88.3639,
    meetupHubs: [
      "Esplanade Metro Station Help Counter",
      "Howrah Station RPF Assistance Desk",
    ],
  },
  {
    name: "Jaipur",
    state: "Rajasthan",
    district: "Jaipur",
    pincode: "302001",
    latitude: 26.9124,
    longitude: 75.7873,
    meetupHubs: [
      "Sindhi Camp Metro Station Help Desk",
      "Jaipur Junction Railway Assistance Booth",
    ],
  },
  {
    name: "Ahmedabad",
    state: "Gujarat",
    district: "Ahmedabad",
    pincode: "380001",
    latitude: 23.0225,
    longitude: 72.5714,
    meetupHubs: [
      "Kalupur Railway Station Help Desk",
      "Sabarmati Riverfront Security Post",
    ],
  },
  {
    name: "Lucknow",
    state: "Uttar Pradesh",
    district: "Lucknow",
    pincode: "226001",
    latitude: 26.8467,
    longitude: 80.9462,
    meetupHubs: [
      "Charbagh Metro Station Customer Care",
      "Hazratganj Police Assistance Booth",
    ],
  },
];

export const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
];

export const ITEM_CATEGORIES = [
  "Mobile Phones",
  "Wallets",
  "Bags",
  "Backpacks",
  "Watches",
  "Jewellery",
  "Keys",
  "Earbuds",
  "Laptops",
  "Documents",
  "Clothing",
  "Other",
] as const;

export const ITEM_COLOURS = [
  "Black",
  "Navy Blue",
  "Blue",
  "Grey",
  "Brown",
  "Tan",
  "Red",
  "Green",
  "White",
  "Silver",
  "Gold",
  "Multicolour",
] as const;

export function findCityByName(name: string): IndianCity | undefined {
  const normalized = name.trim().toLowerCase();
  return INDIAN_CITIES.find((c) => c.name.toLowerCase() === normalized);
}

export function findCityByPincode(pincode: string): IndianCity | undefined {
  const prefix3 = pincode.trim().slice(0, 3);
  return INDIAN_CITIES.find((c) => c.pincode.startsWith(prefix3));
}

export function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}
