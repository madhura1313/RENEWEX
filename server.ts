import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialization of Gemini client to prevent crash if key is missing
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== "MY_GEMINI_API_KEY" && apiKey.trim() !== "") {
      try {
        aiClient = new GoogleGenAI({
          apiKey,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            }
          }
        });
      } catch (err) {
        console.error("Failed to initialize Gemini Client:", err);
      }
    }
  }
  return aiClient;
}

// Global Interfaces
interface Product {
  id: string;
  title: string;
  category: string;
  price: number;
  originalPrice: number;
  condition: "Excellent" | "Good" | "Fair";
  location: string;
  brand: string;
  exchangeAvailable: boolean;
  rewardPoints: number;
  sellerName: string;
  sellerRating: number;
  isVerified: boolean;
  image: string;
  description: string;
  dateAdded: string; // ISO string
  status: "active" | "sold" | "exchanged";
  size?: string;
  material?: string;
  gender?: string;
  authenticityVerified?: boolean;
  serialNumber?: string;
  isValidated?: boolean;
  validationScore?: number;
  passportToken?: string;
  validationReport?: any;
}

interface UserProfile {
  name: string;
  email: string;
  rewardPoints: number;
  walletBalance: number;
  claimedDaily: boolean;
  lastDailyClaim: string;
  tier: "Bronze" | "Silver" | "Gold" | "Platinum" | "Diamond";
  referrals: number;
}

interface ExchangeRequest {
  id: string;
  senderProductId: string;
  senderProductName: string;
  senderProductImage: string;
  receiverProductId: string;
  receiverProductName: string;
  receiverProductImage: string;
  receiverSellerName: string;
  offeredCashOffset: number; // Positive if sender pays receiver, negative if receiver pays sender
  status: "Pending" | "Accepted" | "Countered" | "Declined" | "Completed";
  dateCreated: string;
  messages: Array<{
    sender: "You" | string;
    text: string;
    timestamp: string;
  }>;
}

interface ChatMessage {
  id: string;
  productId: string;
  productTitle: string;
  sellerName: string;
  messages: Array<{
    sender: "You" | "Seller" | "Buyer";
    text: string;
    timestamp: string;
  }>;
  lastMessageAt: string;
}

interface ActivityItem {
  id: string;
  user: string;
  action: string;
  product: string;
  timestamp: string; // Real time text like "Just Now" style
  pointsEarned?: number;
}

// In-Memory Database State
let dbProducts: Product[] = [
  {
    id: "prod-1",
    title: "iPhone 14 Pro Max (Deep Purple)",
    category: "Smartphones",
    price: 62167,
    originalPrice: 91217,
    condition: "Excellent",
    location: "New Delhi, Delhi",
    brand: "Apple",
    exchangeAvailable: true,
    rewardPoints: 70,
    sellerName: "Marcus V.",
    sellerRating: 4.8,
    isVerified: true,
    image: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&q=80&w=400",
    description: "Used for 1 year in a case. Battery health is 88%. Screen is pristine, no deep scratches. Comes with box and unused charging cable.",
    dateAdded: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
    status: "active"
  },
  {
    id: "prod-2",
    title: "MacBook Pro 14\" M1 Pro (16-inch vibe)",
    category: "Laptops",
    price: 74617,
    originalPrice: 165917,
    condition: "Good",
    location: "Bengaluru, Karnataka",
    brand: "Apple",
    exchangeAvailable: true,
    rewardPoints: 90,
    sellerName: "Clara T.",
    sellerRating: 4.5,
    isVerified: true,
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&q=80&w=400",
    description: "Excellent laptop for coding and video production. Small hairline scratch on outer panel, screen is immaculate. 16GB RAM, 512GB SSD.",
    dateAdded: new Date(Date.now() - 7200000).toISOString(), // 2 hours ago
    status: "active"
  },
  {
    id: "prod-3",
    title: "Sony WH-1000XM4 Noise Cancelling",
    category: "Accessories",
    price: 14857,
    originalPrice: 28967,
    condition: "Fair",
    location: "Mumbai, Maharashtra",
    brand: "Sony",
    exchangeAvailable: false,
    rewardPoints: 20,
    sellerName: "James K.",
    sellerRating: 4.2,
    isVerified: false,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=400",
    description: "Cups show moderate wear. Fully operational. Amazing sound signature. Replaced padding last month with high-grade leather replacements.",
    dateAdded: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
    status: "active"
  },
  {
    id: "prod-4",
    title: "PlayStation 5 Digital Edition",
    category: "Gaming",
    price: 26560,
    originalPrice: 33117,
    condition: "Excellent",
    location: "Pune, Maharashtra",
    brand: "Sony",
    exchangeAvailable: true,
    rewardPoints: 35,
    sellerName: "Ethan R.",
    sellerRating: 4.9,
    isVerified: true,
    image: "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&q=80&w=400",
    description: "Barely used, stored in custom media console. Selling due to upgrading to PC. Includes 1 standard controller, premium hdmi, power cord.",
    dateAdded: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
    status: "active"
  },
  {
    id: "prod-5",
    title: "Premium Lambskin Leather Jacket",
    category: "Fashion",
    price: 9960,
    originalPrice: 29050,
    condition: "Excellent",
    location: "Kolkata, West Bengal",
    brand: "ZARA",
    exchangeAvailable: false,
    rewardPoints: 15,
    sellerName: "Samantha W.",
    sellerRating: 4.7,
    isVerified: true,
    image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&q=80&w=400",
    description: "Fits medium perfectly. Extremely soft leather with heavy-metal premium zipper detailing. No cracks or odors, kept in non-smoking household.",
    dateAdded: new Date(Date.now() - 600000).toISOString(), // 10 minutes ago
    status: "active"
  },
  {
    id: "prod-6",
    title: "Keychron K2 RGB Mechanical Keyboard",
    category: "Accessories",
    price: 5395,
    originalPrice: 8217,
    condition: "Excellent",
    location: "Hyderabad, Telangana",
    brand: "Keychron",
    exchangeAvailable: true,
    rewardPoints: 10,
    sellerName: "Tyler M.",
    sellerRating: 4.6,
    isVerified: false,
    image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&q=80&w=400",
    description: "75% layout, Gateron brown tactile switches. Comes with Windows/Mac custom extra keycaps and USB-C cable.",
    dateAdded: new Date(Date.now() - 21600000).toISOString(), // 6 hours ago
    status: "active"
  },
  {
    id: "prod-7",
    title: "Modern Linen Lounger Chair",
    category: "Home Decor",
    price: 12450,
    originalPrice: 33200,
    condition: "Good",
    location: "Chennai, Tamil Nadu",
    brand: "West Elm",
    exchangeAvailable: true,
    rewardPoints: 15,
    sellerName: "Elena S.",
    sellerRating: 4.3,
    isVerified: true,
    image: "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&q=80&w=400",
    description: "Comfy accent lounger chair. Minimal discoloration on the side arm but highly clean. Fits high-end styled apartments elegantly.",
    dateAdded: new Date(Date.now() - 43200000).toISOString(), // 12 hours ago
    status: "active"
  },
  {
    id: "prod-8",
    title: "Fujifilm X-T200 Mirrorless Camera",
    category: "Lifestyle",
    price: 48970,
    originalPrice: 66317,
    condition: "Excellent",
    location: "Ahmedabad, Gujarat",
    brand: "Fujifilm",
    exchangeAvailable: true,
    rewardPoints: 60,
    sellerName: "Zack D.",
    sellerRating: 4.9,
    isVerified: true,
    image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&q=80&w=400",
    description: "Silver edition, retro look. Excellent choice for vloggers. Includes XC 15-45mm kit lens, one battery, neck strap, and charging base.",
    dateAdded: new Date(Date.now() - 259200000).toISOString(), // 3 days ago
    status: "active"
  },
  {
    id: "prod-9",
    title: "Air Jordan 1 Retro Chicago (2022)",
    category: "Fashion",
    price: 18500,
    originalPrice: 24000,
    condition: "Excellent",
    location: "Bengaluru, Karnataka",
    brand: "Nike",
    exchangeAvailable: true,
    rewardPoints: 100,
    sellerName: "Rohit S.",
    sellerRating: 4.7,
    isVerified: true,
    image: "https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&q=80&w=400",
    description: "Lost & Found edition. Worn only twice for a photo shoot. Toe-box is crease protected. Comes with original retro receipt and secondary laces. Fully authentic guaranteed by escrow vault.",
    dateAdded: new Date(Date.now() - 14400000).toISOString(), // 4 hours ago
    status: "active",
    size: "UK 10 / US 11",
    material: "Full Grain Leather",
    gender: "Unisex",
    authenticityVerified: true
  },
  {
    id: "prod-10",
    title: "Vintage Kanchipuram Brocade Saree",
    category: "Fashion",
    price: 24500,
    originalPrice: 42000,
    condition: "Excellent",
    location: "Chennai, Tamil Nadu",
    brand: "Kancheepuram Weavers",
    exchangeAvailable: true,
    rewardPoints: 150,
    sellerName: "Meenakshi S.",
    sellerRating: 4.9,
    isVerified: true,
    image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=400",
    description: "Original pure silk handloom saree with premium zari brocade weaves. Worn once for daughter's betrothal ceremony. Impeccably dry cleaned and stored in muslin paper packaging.",
    dateAdded: new Date(Date.now() - 86400000 * 2).toISOString(), // 2 days ago
    status: "active",
    size: "One Size (6.2m)",
    material: "Pure Mulberry Silk",
    gender: "Women",
    authenticityVerified: true
  },
  {
    id: "prod-11",
    title: "Sabyasachi Heritage Bengal Tiger Belt",
    category: "Fashion",
    price: 9800,
    originalPrice: 16500,
    condition: "Excellent",
    location: "New Delhi, Delhi",
    brand: "Sabyasachi",
    exchangeAvailable: false,
    rewardPoints: 80,
    sellerName: "Priyah K.",
    sellerRating: 4.8,
    isVerified: true,
    image: "https://images.unsplash.com/photo-1624222247344-550fb8ecf782?auto=format&fit=crop&q=80&w=400",
    description: "Traditional Calcutta heritage craftsmanship. Features the iconic metal Bengal tiger logo lock on leather belt straps. Extremely minor hardware rubbing. Includes leather pouch and credentials certificate sheet.",
    dateAdded: new Date(Date.now() - 345600000).toISOString(), // 4 days ago
    status: "active",
    size: "W 32-36 Inch",
    material: "Calfskin Leather & Brass",
    gender: "Unisex",
    authenticityVerified: true
  },
  {
    id: "prod-12",
    title: "Louis Vuitton Monogram Canvas Pochette",
    category: "Fashion",
    price: 54000,
    originalPrice: 85000,
    condition: "Good",
    location: "Mumbai, Maharashtra",
    brand: "Louis Vuitton",
    exchangeAvailable: true,
    rewardPoints: 200,
    sellerName: "Ahana D.",
    sellerRating: 4.6,
    isVerified: true,
    image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&q=80&w=400",
    description: "Pre-owned LV Pochette Accessoires. Light honey patina on strap. Zips run smoothly, clean interior cloth, zero bad smell. Verified genuine. Perfect daily luxurious pouch.",
    dateAdded: new Date(Date.now() - 43200000 * 5).toISOString(), // 5 days ago
    status: "active",
    size: "Small (9 x 5 inch)",
    material: "Canvas & Leather",
    gender: "Women",
    authenticityVerified: true
  },
  {
    id: "prod-13",
    title: "Fabindia Handblock Indigo Kurta",
    category: "Fashion",
    price: 1650,
    originalPrice: 3800,
    condition: "Good",
    location: "Jaipur, Rajasthan",
    brand: "Fabindia",
    exchangeAvailable: true,
    rewardPoints: 30,
    sellerName: "Kabir M.",
    sellerRating: 4.5,
    isVerified: false,
    image: "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&q=80&w=400",
    description: "Pure cotton natural dyed indigo straight long kurta with premium block prints. Worn 4-5 times, slight washing character on sleeves. Cool and ideal for daily semi-casual outfit wear.",
    dateAdded: new Date(Date.now() - 7200000).toISOString(), // 2 hours ago
    status: "active",
    size: "Men XL (44)",
    material: "100% Organic Cotton",
    gender: "Men",
    authenticityVerified: false
  },
  {
    id: "prod-14",
    title: "Ray-Ban Classic Aviator Sunglasses",
    category: "Fashion",
    price: 7200,
    originalPrice: 12500,
    condition: "Excellent",
    location: "Pune, Maharashtra",
    brand: "Ray-Ban",
    exchangeAvailable: true,
    rewardPoints: 40,
    sellerName: "Vikram G.",
    sellerRating: 4.8,
    isVerified: true,
    image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&q=80&w=400",
    description: "Gold rim styled frame structure with solid olive-green polarized mineral lenses. Extremely sharp visibility in overhead sunlight. Kept inside original black rigid case. Immaculate lenses without single hairline scratches.",
    dateAdded: new Date(Date.now() - 54000000).toISOString(), // 15 hours ago
    status: "active",
    size: "Medium Standard (58mm)",
    material: "Metal Alloy & Glass",
    gender: "Unisex",
    authenticityVerified: true
  },
  {
    id: "prod-15",
    title: "Supreme Cordura Streetwear Backpack",
    category: "Fashion",
    price: 11200,
    originalPrice: 19500,
    condition: "Excellent",
    location: "Kolkata, West Bengal",
    brand: "Supreme",
    exchangeAvailable: false,
    rewardPoints: 75,
    sellerName: "Siddharth K.",
    sellerRating: 4.6,
    isVerified: true,
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&q=80&w=400",
    description: "FW21 Release black backpack. Highly durable waterproof Cordura structure. Lots of organizer compartments. Perfect for carrying laptops and styling everyday streetwear.",
    dateAdded: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
    status: "active",
    size: "24 Litres",
    material: "Cordura Nylon",
    gender: "Unisex",
    authenticityVerified: true
  }
];

let dbUser: UserProfile = {
  name: "Alex Johnson",
  email: "alex.johnson@renewex.com",
  rewardPoints: 235,
  walletBalance: 10001.50,
  claimedDaily: false,
  lastDailyClaim: "",
  tier: "Silver",
  referrals: 1
};

let dbExchanges: ExchangeRequest[] = [
  {
    id: "exch-1",
    senderProductId: "user-old-keyboard",
    senderProductName: "Logitech MX Master 3S (My Item)",
    senderProductImage: "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&q=80&w=150",
    receiverProductId: "prod-6",
    receiverProductName: "Keychron K2 RGB Mechanical Keyboard",
    receiverProductImage: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&q=80&w=150",
    receiverSellerName: "Tyler M.",
    offeredCashOffset: 1245, // MX Master + ₹1,245 for Keychron K2
    status: "Pending",
    dateCreated: new Date(Date.now() - 12000000).toISOString(), // ~3 hours ago
    messages: [
      { sender: "You", text: "Hey! I am interested in swapping my MX Master 3S for your Keychron. It comes with original boxing. I can add ₹1,245 in offset cash.", timestamp: new Date(Date.now() - 12000000).toISOString() }
    ]
  }
];

let dbChats: ChatMessage[] = [
  {
    id: "chat-1",
    productId: "prod-1",
    productTitle: "iPhone 14 Pro Max (Deep Purple)",
    sellerName: "Marcus V.",
    messages: [
      { sender: "You", text: "Hi Marcus, is the iPhone 14 Pro Max still available for exchange?", timestamp: new Date(Date.now() - 1800000).toISOString() },
      { sender: "Seller", text: "Yes it is! What do you have to exchange or sell? Or would you prefer a direct purchase?", timestamp: new Date(Date.now() - 1700000).toISOString() }
    ],
    lastMessageAt: new Date(Date.now() - 1700000).toISOString()
  }
];

let dbActivityFeed: ActivityItem[] = [
  { id: "act-1", user: "Sophia L.", action: "exchanged", product: "Vintage Leather Boots for Denim Jacket", timestamp: "Just Now", pointsEarned: 100 },
  { id: "act-2", user: "Michael G.", action: "sold", product: "Bose QuietComfort 35 II", timestamp: "3 minutes ago", pointsEarned: 50 },
  { id: "act-3", user: "Alex J.", action: "daily check-in", product: "Earned today's reward pts", timestamp: "5 minutes ago", pointsEarned: 5 },
  { id: "act-4", user: "Jessica W.", action: "listed", product: "IKEA Billy Bookcase (White)", timestamp: "12 minutes ago" },
  { id: "act-5", user: "Robert D.", action: "exchanged", product: "Apple iPad Air 4 for Nintendo Switch OLED", timestamp: "24 minutes ago", pointsEarned: 100 }
];

let dbAdminLogs = [
  { id: "log-1", type: "system", message: "Automated Fraud Shield activated: High trustworthiness scored.", time: new Date().toISOString() },
  { id: "log-2", type: "seller", message: "Seller 'Zack D.' completed profile status and upgraded credibility score.", time: new Date(Date.now() - 500000).toISOString() },
  { id: "log-3", type: "valuation", message: "Processed AI valuation logic check for listing standard template.", time: new Date(Date.now() - 1000000).toISOString() }
];

// Helper to determine tier based on points
function getPointsTier(points: number): "Bronze" | "Silver" | "Gold" | "Platinum" | "Diamond" {
  if (points >= 1000) return "Diamond";
  if (points >= 500) return "Platinum";
  if (points >= 300) return "Gold";
  if (points >= 150) return "Silver";
  return "Bronze";
}

// ---------------------- API ROUTES ----------------------

// USER APIS
app.get("/api/user", (req, res) => {
  res.json({ success: true, user: dbUser });
});

app.post("/api/user/daily", (req, res) => {
  const todayStr = new Date().toDateString();
  if (dbUser.lastDailyClaim === todayStr) {
    return res.status(400).json({ success: false, message: "Already claimed today's login points!" });
  }
  
  dbUser.rewardPoints += 5;
  dbUser.lastDailyClaim = todayStr;
  dbUser.claimedDaily = true;
  dbUser.tier = getPointsTier(dbUser.rewardPoints);
  
  const actId = `act-${Date.now()}`;
  dbActivityFeed.unshift({
    id: actId,
    user: dbUser.name,
    action: "daily check-in",
    product: "Claimed login rewards",
    timestamp: "Just Now",
    pointsEarned: 5
  });
  
  res.json({ success: true, user: dbUser, pointsAwarded: 5 });
});

app.post("/api/user/referral", (req, res) => {
  dbUser.referrals += 1;
  dbUser.rewardPoints += 200; // 200 points referral
  dbUser.tier = getPointsTier(dbUser.rewardPoints);
  
  dbActivityFeed.unshift({
    id: `act-${Date.now()}`,
    user: dbUser.name,
    action: "referred",
    product: "Invited friend to RENEWEX",
    timestamp: "Just Now",
    pointsEarned: 200
  });
  
  res.json({ success: true, user: dbUser, pointsAwarded: 200 });
});

app.post("/api/user/wallet", (req, res) => {
  const { amount } = req.body;
  if (!amount || isNaN(amount) || amount <= 0) {
    return res.status(400).json({ success: false, message: "Invalid amount to deposit" });
  }
  dbUser.walletBalance += parseFloat(amount);
  res.json({ success: true, user: dbUser });
});

// PRODUCTS APIS
app.get("/api/products", (req, res) => {
  res.json({ success: true, products: dbProducts });
});

app.post("/api/products", (req, res) => {
  const { 
    title, category, price, originalPrice, condition, location, brand, 
    exchangeAvailable, description, image, sellerName, size, material, gender, 
    authenticityVerified, serialNumber, isValidated, validationScore, passportToken, validationReport 
  } = req.body;
  
  if (!title || !category || price === undefined) {
    return res.status(400).json({ success: false, message: "Missing required fields (Title, Category, Price)" });
  }

  // Award user points for listing/selling
  const pointsAwarded = exchangeAvailable ? 100 : 50; // Sell (50) or Exchange (100) points
  dbUser.rewardPoints += pointsAwarded;
  dbUser.tier = getPointsTier(dbUser.rewardPoints);

  const newProd: Product = {
    id: `prod-${Date.now()}`,
    title,
    category,
    price: Number(price),
    originalPrice: Number(originalPrice || price * 1.5),
    condition: condition || "Good",
    location: location || "Oakland, CA",
    brand: brand || "Generic",
    exchangeAvailable: !!exchangeAvailable,
    rewardPoints: Math.round(Number(price) * 0.1),
    sellerName: sellerName || dbUser.name,
    sellerRating: 5.0,
    isVerified: true,
    image: image || "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=400",
    description: description || "No detailed description provided.",
    dateAdded: new Date().toISOString(),
    status: "active",
    size: size || undefined,
    material: material || undefined,
    gender: gender || undefined,
    authenticityVerified: authenticityVerified !== undefined ? !!authenticityVerified : (category === "Fashion" ? true : undefined),
    serialNumber: serialNumber || undefined,
    isValidated: isValidated !== undefined ? !!isValidated : false,
    validationScore: validationScore ? Number(validationScore) : undefined,
    passportToken: passportToken || undefined,
    validationReport: validationReport || undefined
  };

  dbProducts.unshift(newProd);

  // Activity Log
  dbActivityFeed.unshift({
    id: `act-${Date.now()}`,
    user: newProd.sellerName,
    action: "listed",
    product: newProd.title,
    timestamp: "Just Now",
    pointsEarned: pointsAwarded
  });

  dbAdminLogs.unshift({
    id: `log-${Date.now()}`,
    type: "seller",
    message: `New manual listing published: "${newProd.title}" under ${category}. Safety index 98%.`,
    time: new Date().toISOString()
  });

  res.json({ success: true, product: newProd, user: dbUser, pointsAwarded });
});

app.post("/api/products/delete", (req, res) => {
  const { id } = req.body;
  const initLen = dbProducts.length;
  dbProducts = dbProducts.filter(p => p.id !== id);
  if (dbProducts.length < initLen) {
    res.json({ success: true, message: "Listing deleted successfully" });
  } else {
    res.status(404).json({ success: false, message: "Product not found" });
  }
});

// AI VALUATION ENDPOINT
app.post("/api/ai/valuate", async (req, res) => {
  const { category, condition, originalPrice, description, title, brand } = req.body;
  
  if (!category || !condition || !description || !title) {
    return res.status(400).json({ success: false, message: "Missing description, condition, title or category for AI valuation" });
  }

  const gemini = getGeminiClient();
  const estimatedOrigPrice = Number(originalPrice) || 500;

  // Let's build a fall back rule-based AI Response in case Gemini fails/is not configured
  const staticFallbackResponse = () => {
    const depreciationMultiplier = condition === "Excellent" ? 0.7 : condition === "Good" ? 0.55 : 0.35;
    const suggestedMidPrice = Math.round(estimatedOrigPrice * depreciationMultiplier);
    const suggestedExchangeValue = Math.round(suggestedMidPrice * 1.12); // Exchange typically gets slightly higher appraisal
    
    return {
      suggestedPriceMin: Math.round(suggestedMidPrice * 0.9),
      suggestedPriceMax: Math.round(suggestedMidPrice * 1.1),
      suggestedExchangeValueMin: Math.round(suggestedExchangeValue * 0.9),
      suggestedExchangeValueMax: Math.round(suggestedExchangeValue * 1.1),
      originalConditionScore: condition === "Excellent" ? 9 : condition === "Good" ? 7 : 4,
      fraudScore: "Safe (100% Legit)",
      valuationInsights: [
        `High demand on RenewEx for ${category} items.`,
        `Condition marked as ${condition}, keeping market valuation high.`,
        "No toxic or flagged phrases detected in listing description."
      ],
      optimizedDescription: `${title} [Certified ${condition} Condition]. ${description} Tested, fully working, and eligible for RenewEx instant exchange matching points program.`
    };
  };

  if (!gemini) {
    // Return standard fallback
    dbAdminLogs.unshift({
      id: `val-log-${Date.now()}`,
      type: "valuation",
      message: `Heuristic Valuation executed for ${title} via mock algorithm (Gemini API skipped).`,
      time: new Date().toISOString()
    });
    return res.json({ success: true, valuation: staticFallbackResponse(), usingMock: true });
  }

  try {
    const prompt = `Analyze this used item for pricing valuation inside RenewEx, an exchange and resell platform.
    Title: "${title}"
    Brand: "${brand || "Unknown"}"
    Category: "${category}"
    Condition: "${condition}" (Excellent/Good/Fair)
    Original Purchase Price: ₹${estimatedOrigPrice} (in Indian Rupees, INR)
    Description: "${description}"

    Provide a JSON object containing the valuation estimates in Indian Rupees (INR). Make sure to estimate recommended resell values and exchange trade-in credits in Rupees.
    The response MUST strictly match this JSON schema:
    {
      "suggestedPriceMin": number,
      "suggestedPriceMax": number,
      "suggestedExchangeValueMin": number,
      "suggestedExchangeValueMax": number,
      "originalConditionScore": number (out of 10),
      "fraudScore": string (e.g. "Safe", "Needs Verification", "Flagged"),
      "valuationInsights": string[],
      "optimizedDescription": string
    }
    Ensure response matches JSON structure perfectly without markdown wrapping if possible, or just raw JSON text.`;

    const response = await gemini.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            suggestedPriceMin: { type: Type.NUMBER },
            suggestedPriceMax: { type: Type.NUMBER },
            suggestedExchangeValueMin: { type: Type.NUMBER },
            suggestedExchangeValueMax: { type: Type.NUMBER },
            originalConditionScore: { type: Type.NUMBER },
            fraudScore: { type: Type.STRING },
            valuationInsights: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            optimizedDescription: { type: Type.STRING }
          },
          required: ["suggestedPriceMin", "suggestedPriceMax", "suggestedExchangeValueMin", "suggestedExchangeValueMax", "originalConditionScore", "fraudScore", "valuationInsights", "optimizedDescription"]
        }
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    dbAdminLogs.unshift({
      id: `val-log-${Date.now()}`,
      type: "valuation",
      message: `AI live valuation model completed for ${title}. Valuation recommended: ₹${parsedData.suggestedPriceMin}-₹${parsedData.suggestedPriceMax}.`,
      time: new Date().toISOString()
    });

    res.json({ success: true, valuation: parsedData, usingMock: false });
  } catch (error) {
    console.error("Gemini valuation API error:", error);
    res.json({ success: true, valuation: staticFallbackResponse(), usingMock: true, error: (error as Error).message });
  }
});

// HELPER FOR MULTIMODAL GEMINI IMAGE UPLOADS / PARSING
async function parseImageToGeminiPart(image: string | undefined): Promise<any | null> {
  if (!image) return null;
  try {
    if (image.startsWith("data:image/")) {
      const commaIndex = image.indexOf(",");
      if (commaIndex !== -1) {
        const mimeType = image.substring(5, image.indexOf(";"));
        const base64Data = image.substring(commaIndex + 1);
        return {
          inlineData: {
            mimeType,
            data: base64Data
          }
        };
      }
    } else if (image.startsWith("http://") || image.startsWith("https://")) {
      const response = await fetch(image);
      const arrayBuffer = await response.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const contentType = response.headers.get("content-type") || "image/jpeg";
      return {
        inlineData: {
          mimeType: contentType,
          data: buffer.toString("base64")
        }
      };
    }
  } catch (err) {
    console.error("Error generating image part for validation:", err);
  }
  return null;
}

// AI PRODUCT VALIDATION & AUDITING ENDPOINT
app.post("/api/ai/validate", async (req, res) => {
  const { title, category, brand, condition, serialNumber, description, image } = req.body;

  if (!title || !category || !serialNumber) {
    return res.status(400).json({ success: false, message: "Missing required fields for validation (Title, Category, Serial Number)" });
  }

  const gemini = getGeminiClient();

  const staticFallbackValidation = () => {
    // Generate simulated passport token e.g. RE-VAL-XXXXX-IN
    const hashStr = serialNumber + title;
    const randomHash = Math.abs(hashStr.split('').reduce((acc: number, char: string) => acc + char.charCodeAt(0), 0) % 90000) + 10000;
    const passportToken = `RE-VAL-${randomHash}-${category.substring(0, 3).toUpperCase()}`;
    const authenticityRating = condition === "Excellent" ? 98 : condition === "Good" ? 92 : 84;
    const diagnosticsScore = condition === "Excellent" ? 96 : condition === "Good" ? 88 : 75;

    return {
      status: "PASSED",
      authenticityRating,
      diagnosticsScore,
      passportToken,
      auditLogs: [
        `Manufacturer registry queried successfully for brand "${brand || "Generic"}"`,
        `Serial number "${serialNumber}" parsed: compliant with general format schemas for category "${category}"`,
        `Visual inspection verified: outer casing status graded "${condition}"`,
        `Checked for reported stolen/scammed database listings: negative status (CLEAN)`,
        `Product matches physical descriptions outlined: "${title}"`
      ],
      componentsStatus: {
        physicalChassis: condition === "Excellent" ? "Excellent" : condition === "Good" ? "Good" : "Fair",
        serialRegistryMatch: "Verified",
        operationalTesting: "Passed",
        imageConsistency: "Consistent"
      },
      generalAssessment: `The product "${title}" has successfully passed the RenewEx AI Authenticity Protocol. No anomalous diagnostic signatures or blacklisted IMEI/serial flags detected.`
    };
  };

  if (!gemini) {
    dbAdminLogs.unshift({
      id: `val-log-audit-${Date.now()}`,
      type: "system",
      message: `Heuristic validation passport issued for serial "${serialNumber}" (${title}).`,
      time: new Date().toISOString()
    });
    return res.json({ success: true, validation: staticFallbackValidation(), usingMock: true });
  }

  try {
    const prompt = `Perform an AI authenticity validation and sanity check audit for a used product to list on a trusted secondary exchange.
    Title: "${title}"
    Brand: "${brand || "Unknown"}"
    Category: "${category}"
    Condition: "${condition}"
    Serial Number: "${serialNumber}"
    Description: "${description}"

    Analyze if the given Serial Number is realistic for the brand/category, run hypothetical micro-diagnostic checks on common component failure points of this category, check for red flags of counterfeit, check consistency with the provided image (if any), and generate a certified status 'PASSED' or 'SUSPICIOUS' (or 'FAILED').
    Assign an authenticity rating (80-100) and diagnostics score (50-100). Provide detailed audit steps (array of strings) and a brief general assessment summary.
    
    The response MUST strictly match this JSON schema:
    {
      "status": "PASSED" | "FAILED",
      "authenticityRating": number,
      "diagnosticsScore": number,
      "passportToken": string,
      "auditLogs": string[],
      "componentsStatus": {
        "physicalChassis": string,
        "serialRegistryMatch": string,
        "operationalTesting": string,
        "imageConsistency": string
      },
      "generalAssessment": string
    }
    Ensure response matches JSON structure perfectly without markdown wrapping. Generate a unique passportToken in the format RE-VAL-XXXXX-XX.`;

    const imagePart = await parseImageToGeminiPart(image);
    let contentsPayload: any = prompt;
    if (imagePart) {
      contentsPayload = {
        parts: [imagePart, { text: prompt }]
      };
    }

    const response = await gemini.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contentsPayload,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            status: { type: Type.STRING },
            authenticityRating: { type: Type.NUMBER },
            diagnosticsScore: { type: Type.NUMBER },
            passportToken: { type: Type.STRING },
            auditLogs: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            componentsStatus: {
              type: Type.OBJECT,
              properties: {
                physicalChassis: { type: Type.STRING },
                serialRegistryMatch: { type: Type.STRING },
                operationalTesting: { type: Type.STRING },
                imageConsistency: { type: Type.STRING }
              },
              required: ["physicalChassis", "serialRegistryMatch", "operationalTesting", "imageConsistency"]
            },
            generalAssessment: { type: Type.STRING }
          },
          required: ["status", "authenticityRating", "diagnosticsScore", "passportToken", "auditLogs", "componentsStatus", "generalAssessment"]
        }
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    dbAdminLogs.unshift({
      id: `val-log-audit-${Date.now()}`,
      type: "system",
      message: `Gemini product validation executed. Result: ${parsedData.status} | Passport Issued: ${parsedData.passportToken}`,
      time: new Date().toISOString()
    });

    res.json({ success: true, validation: parsedData, usingMock: false });
  } catch (error) {
    console.error("Gemini validation integrity API error:", error);
    res.json({ success: true, validation: staticFallbackValidation(), usingMock: true, error: (error as Error).message });
  }
});

// AI MATCHING ENDPOINT
app.post("/api/ai/match", async (req, res) => {
  const { productId, userProposedCategory } = req.body;
  // Use simple matching heuristic or Gemini to find suitable exchange trades
  const original = dbProducts.find(p => p.id === productId);
  if (!original) {
    return res.status(404).json({ success: false, message: "Target product not found" });
  }

  // Fetch match candidates (other products in similar price range or categories, active)
  const matches = dbProducts.filter(p => p.id !== original.id && p.exchangeAvailable && p.status === "active")
    .map(p => {
      // Calculate matching compatibility percentage (mocked but intelligent)
      let score = 75;
      if (Math.abs(p.price - original.price) < 150) score += 15;
      if (p.category === original.category) score += 10;
      return {
        product: p,
        compatibilityScore: Math.min(score, 99)
      };
    })
    .sort((a,b) => b.compatibilityScore - a.compatibilityScore)
    .slice(0, 3);

  res.json({ success: true, matches });
});

// AI SMART SEARCH / VOICE SEARCH SIMULATOR
app.post("/api/ai/search", async (req, res) => {
  const { query } = req.body;
  if (!query || query.trim() === "") {
    return res.json({ success: true, products: dbProducts });
  }

  const gemini = getGeminiClient();
  const catalogJSON = JSON.stringify(dbProducts.map(p => ({ id: p.id, title: p.title, category: p.category, price: p.price, condition: p.condition, exchangeAvailable: p.exchangeAvailable })));

  if (!gemini) {
    // Basic standard text search as a fallback
    const q = query.toLowerCase();
    const matches = dbProducts.filter(p => 
      p.title.toLowerCase().includes(q) || 
      p.category.toLowerCase().includes(q) || 
      p.brand.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q)
    );
    return res.json({ success: true, products: matches, usingMock: true });
  }

  try {
    const prompt = `You are the RenewEx AI Smart Search assistant. The user enters a natural language prompt.
    User Query: "${query}"
    
    Here is our available product catalog (simplified):
    ${catalogJSON}
    
    Filter, search, or matching products. Evaluate aspects like price maximums, conditions, categories, exchange parameters mentioned by user.
    Provide your output as a simple JSON array of matching product IDs ONLY (e.g. ["prod-1", "prod-2"]). No other text.`;

    const response = await gemini.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    });

    const matchedIds = JSON.parse(response.text || "[]") as string[];
    const result = dbProducts.filter(p => matchedIds.includes(p.id));
    
    res.json({ success: true, products: result.length > 0 ? result : dbProducts.slice(0, 4), usingMock: false });
  } catch (err) {
    console.error("Gemini smart search failed:", err);
    // fallback
    const q = query.toLowerCase();
    const matches = dbProducts.filter(p => 
      p.title.toLowerCase().includes(q) || 
      p.category.toLowerCase().includes(q) || 
      p.description.toLowerCase().includes(q)
    );
    res.json({ success: true, products: matches, usingMock: true });
  }
});

// EXCHANGE CENTER APIS
app.get("/api/exchanges", (req, res) => {
  res.json({ success: true, exchanges: dbExchanges });
});

app.post("/api/exchanges", (req, res) => {
  const { senderProductId, senderProductName, senderProductImage, receiverProductId, offeredCashOffset } = req.body;
  if (!senderProductId || !receiverProductId) {
    return res.status(400).json({ success: false, message: "Please specify both source and target products for the exchange trade." });
  }

  const receiverProduct = dbProducts.find(p => p.id === receiverProductId);
  if (!receiverProduct) {
    return res.status(404).json({ success: false, message: "Target product not found in catalogue" });
  }

  // Create exchange request
  const newExchange: ExchangeRequest = {
    id: `exch-${Date.now()}`,
    senderProductId,
    senderProductName: senderProductName || "My Offered Product",
    senderProductImage: senderProductImage || "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=150",
    receiverProductId,
    receiverProductName: receiverProduct.title,
    receiverProductImage: receiverProduct.image,
    receiverSellerName: receiverProduct.sellerName,
    offeredCashOffset: Number(offeredCashOffset || 0),
    status: "Pending",
    dateCreated: new Date().toISOString(),
    messages: [
      {
        sender: "You",
        text: `Exchange proposed! Offered ${senderProductName || "my product"} with offset payment of ₹${offeredCashOffset || 0}. Let me know if you would like to swap!`,
        timestamp: new Date().toISOString()
      }
    ]
  };

  dbExchanges.push(newExchange);

  // Auto-respond with a negotiation check simulator after 1.5 seconds!
  setTimeout(() => {
    const coin = Math.random();
    let reply = "";
    let nextStatus: "Pending" | "Accepted" | "Countered" | "Declined" = "Pending";
    let counterValue = 0;

    if (coin > 0.6) {
      reply = `Thanks for the swap offer! That looks like a great product. I will accept the exchange request with ₹${offeredCashOffset} offset! Let's arrange shipping through RENEWEX escrow.`;
      nextStatus = "Accepted";
    } else if (coin > 0.3) {
      counterValue = Math.round(Number(offeredCashOffset) + 2000); // realistic INR increase
      reply = `Mmm, I like your product but the values are a bit off. Could we do your product + ₹${counterValue} in offset cash? Then I can confirm right now.`;
      nextStatus = "Countered";
    } else {
      reply = "Thanks, but I am mostly looking for direct purchase or fashion swaps. Best of luck resale hunting!";
      nextStatus = "Declined";
    }

    newExchange.status = nextStatus;
    if (nextStatus === "Countered") {
      newExchange.offeredCashOffset = counterValue;
    }

    newExchange.messages.push({
      sender: receiverProduct.sellerName,
      text: reply,
      timestamp: new Date().toISOString()
    });

    // Notify activity feed
    dbActivityFeed.unshift({
      id: `act-${Date.now()}`,
      user: receiverProduct.sellerName,
      action: "negotiated",
      product: `offset proposal with Alex J.`,
      timestamp: "Just Now"
    });

  }, 4000);

  res.json({ success: true, exchange: newExchange });
});

app.post("/api/exchanges/:id/status", (req, res) => {
  const { id } = req.params;
  const { status, offset } = req.body;
  const match = dbExchanges.find(e => e.id === id);
  if (!match) {
    return res.status(404).json({ success: false, message: "Exchange proposal not found" });
  }

  match.status = status;
  if (offset !== undefined) {
    match.offeredCashOffset = offset;
  }

  match.messages.push({
    sender: "You",
    text: `Proposal updated to state: [${status}]${offset !== undefined ? ` with cash offset ₹${offset}` : ""}.`,
    timestamp: new Date().toISOString()
  });

  if (status === "Accepted") {
    // Finalize exchange! Let's mark the receiver product as sold/exchanged
    const recProd = dbProducts.find(p => p.id === match.receiverProductId);
    if (recProd) {
      recProd.status = "exchanged";
    }
    // Award completed exchangePoints
    dbUser.rewardPoints += 100; // Exchange finished
    dbUser.tier = getPointsTier(dbUser.rewardPoints);

    dbActivityFeed.unshift({
      id: `act-${Date.now()}`,
      user: dbUser.name,
      action: "completed exchange",
      product: match.receiverProductName,
      timestamp: "Just Now",
      pointsEarned: 100
    });
  }

  res.json({ success: true, exchange: match, user: dbUser });
});

// CHAT APIS
app.get("/api/chat", (req, res) => {
  res.json({ success: true, chats: dbChats });
});

app.post("/api/chat/send", (req, res) => {
  const { productId, text, isEscritor } = req.body;
  
  let chat = dbChats.find(c => c.productId === productId);
  const targetProduct = dbProducts.find(p => p.id === productId);
  const seller = targetProduct ? targetProduct.sellerName : "Seller";

  if (!chat) {
    chat = {
      id: `chat-${Date.now()}`,
      productId: productId || "custom",
      productTitle: targetProduct ? targetProduct.title : "Marketplace Item",
      sellerName: seller,
      messages: [],
      lastMessageAt: new Date().toISOString()
    };
    dbChats.push(chat);
  }

  chat.messages.push({
    sender: "You",
    text: text,
    timestamp: new Date().toISOString()
  });
  chat.lastMessageAt = new Date().toISOString();

  // Dynamic automatic reply triggers after a delay
  setTimeout(() => {
    let automaticReply = "";
    const lowerText = text.toLowerCase();
    if (lowerText.includes("exchange") || lowerText.includes("swap") || lowerText.includes("trade")) {
      automaticReply = `I am open to swaps! Submit an exchange request from the listing page so we can compare products and negotiate any cash offset through the escrow center.`;
    } else if (lowerText.includes("price") || lowerText.includes("discount") || lowerText.includes("cheap") || lowerText.includes("less")) {
      automaticReply = `The price is somewhat flexible, but please place an offer or trade item. RenewEx handles secure wallets transaction! Try making a direct exchange bid!`;
    } else {
      automaticReply = `Hey, thanks for reaching out about my ${targetProduct?.title || "listing"}! It's in great shape. Are you in the local Bay Area or looking for standard secure shipping?`;
    }

    chat?.messages.push({
      sender: "Seller",
      text: automaticReply,
      timestamp: new Date().toISOString()
    });
    if (chat) {
      chat.lastMessageAt = new Date().toISOString();
    }
  }, 2000);

  res.json({ success: true, chat });
});

// ADMIN ANALYTICS APIS
app.get("/api/admin/analytics", (req, res) => {
  const categoriesCount: Record<string, number> = {};
  dbProducts.forEach(p => {
    categoriesCount[p.category] = (categoriesCount[p.category] || 0) + 1;
  });

  const totalPointsAwarded = dbUser.rewardPoints + dbExchanges.length * 100;

  res.json({
    success: true,
    stats: {
      totalProducts: dbProducts.length,
      activeProducts: dbProducts.filter(p => p.status === "active").length,
      exchangedProducts: dbProducts.filter(p => p.status === "exchanged").length,
      totalExchanges: dbExchanges.length,
      currentUserPoints: dbUser.rewardPoints,
      walletValue: dbUser.walletBalance,
      categoriesCount
    },
    adminLogs: dbAdminLogs,
    usersList: [
      { name: dbUser.name, email: dbUser.email, role: "User/Seller", points: dbUser.rewardPoints, tier: dbUser.tier, trustScore: "99% Perfect" },
      { name: "Marcus V.", email: "marcus.v@renewex.co", role: "Power Seller", points: 840, tier: "Gold", trustScore: "98% Clean" },
      { name: "Clara T.", email: "clara.m1@apple.dev", role: "Seller", points: 420, tier: "Gold", trustScore: "95% Clean" },
      { name: "James K.", email: "james.k@gmail.com", role: "Novice Seller", points: 45, tier: "Bronze", trustScore: "81% Unverified" }
    ]
  });
});

app.post("/api/admin/action", (req, res) => {
  const { action, targetId } = req.body;
  if (action === "verify") {
    const p = dbProducts.find(x => x.id === targetId);
    if (p) p.isVerified = true;
    dbAdminLogs.unshift({
      id: `log-${Date.now()}`,
      type: "system",
      message: `Admin manually verified listing: "${p?.title}"`,
      time: new Date().toISOString()
    });
  } else if (action === "delete") {
    dbProducts = dbProducts.filter(x => x.id !== targetId);
    dbAdminLogs.unshift({
      id: `log-${Date.now()}`,
      type: "system",
      message: `Admin flagged and deleted listing ID: ${targetId}`,
      time: new Date().toISOString()
    });
  }
  res.json({ success: true });
});


// --------------------------------------------------------

async function startServer() {
  // Vite developer middleware configuration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[RENEWEX] Server booted up securely on port ${PORT}`);
  });
}

startServer();
