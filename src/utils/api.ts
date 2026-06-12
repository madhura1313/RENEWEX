import { Product, UserProfile, ExchangeRequest, ChatMessage, AdminStats, AdminLog, AdminUser } from "../types";

const API_BASE = ""; // Relative to origin

// ----------------------------------------------------------------------
// HIGH QUALITY PRESETS FOR DATABASE-FREE / OFFLINE FALLBACK
// ----------------------------------------------------------------------
const DEFAULT_PRODUCTS: Product[] = [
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
    status: "active",
    isValidated: true,
    validationScore: 98,
    serialNumber: "IMEI-3529381-APL-15",
    passportToken: "RE-VAL-98421-AP",
    validationReport: {
      status: "PASSED",
      authenticityRating: 98,
      diagnosticsScore: 96,
      passportToken: "RE-VAL-98421-AP",
      auditLogs: [
        "Cryptographic chip validation passed.",
        "Stitching scan verified original display matrix alignment.",
        "Approved as authentic circular device."
      ],
      componentsStatus: {
        physicalChassis: "PASSED",
        serialRegistryMatch: "PASSED",
        operationalTesting: "PASSED",
        imageConsistency: "PASSED"
      },
      generalAssessment: "Pristine original assembly components. Serial signature registered in certified database."
    }
  },
  {
    id: "prod-2",
    title: "MacBook Pro 14\" M1 Pro (16GB RAM)",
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
    status: "active",
    isValidated: true,
    validationScore: 94,
    serialNumber: "SN-C02HG892Q05D",
    passportToken: "RE-VAL-74125-MB",
    validationReport: {
      status: "PASSED",
      authenticityRating: 94,
      diagnosticsScore: 93,
      passportToken: "RE-VAL-74125-MB",
      auditLogs: [
        "Authentic SSD serial correlation matching model specs.",
        "Battery cycles checked: 142 cycles remaining at 91% capacity.",
        "Zero faulty screen pixel anomalies located."
      ],
      componentsStatus: {
        physicalChassis: "GOOD",
        serialRegistryMatch: "PASSED",
        operationalTesting: "PASSED",
        imageConsistency: "PASSED"
      },
      generalAssessment: "Reliable production workstation with original motherboard logic tracks untouched."
    }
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
    status: "active",
    isValidated: true,
    validationScore: 97,
    serialNumber: "SN-S01-4920401-K",
    passportToken: "RE-VAL-10492-PS",
    validationReport: {
      status: "PASSED",
      authenticityRating: 97,
      diagnosticsScore: 98,
      passportToken: "RE-VAL-10492-PS",
      auditLogs: [
        "Cryptographic storage key matching security module.",
        "HDMI bus clock signals evaluated inside threshold specs.",
        "Cooling fan telemetry reports zero noise bearing warnings."
      ],
      componentsStatus: {
        physicalChassis: "PASSED",
        serialRegistryMatch: "PASSED",
        operationalTesting: "PASSED",
        imageConsistency: "PASSED"
      },
      generalAssessment: "Flawless electronic architecture console. Controller trigger resistors tested functional."
    }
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
    status: "active",
    isValidated: true,
    validationScore: 91,
    serialNumber: "RFID-LV-MINI-084",
    passportToken: "RE-VAL-48902-LV",
    validationReport: {
      status: "PASSED",
      authenticityRating: 91,
      diagnosticsScore: 92,
      passportToken: "RE-VAL-48902-LV",
      auditLogs: [
        "Material structure scan confirms dense 100% lambskin leather grain.",
        "Thread tension alignment fits standard manufacturing limits.",
        "Fittings hardware validation: custom steel zippers original."
      ],
      componentsStatus: {
        physicalChassis: "PASSED",
        serialRegistryMatch: "PASSED",
        operationalTesting: "PASSED",
        imageConsistency: "PASSED"
      },
      generalAssessment: "Exceptional garment condition. Clean interior linings."
    }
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
  }
];

const DEFAULT_USER: UserProfile = {
  name: "Aisha Roy",
  email: "aisha.roy@renewex.io",
  rewardPoints: 650,
  walletBalance: 14200,
  claimedDaily: false,
  lastDailyClaim: "",
  tier: "Gold",
  referrals: 3
};

const DEFAULT_EXCHANGES: ExchangeRequest[] = [
  {
    id: "exch-1",
    senderProductId: "prod-6",
    senderProductName: "Keychron K2 RGB Mechanical Keyboard",
    senderProductImage: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&q=80&w=200",
    receiverProductId: "prod-1",
    receiverProductName: "iPhone 14 Pro Max (Deep Purple)",
    receiverProductImage: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&q=80&w=400",
    receiverSellerName: "Marcus V.",
    offeredCashOffset: 45000,
    status: "Pending",
    dateCreated: new Date(Date.now() - 36400000).toISOString(),
    messages: [
      {
        sender: "You",
        text: "Hi Marcus, offering my Keychron custom mechanical keyboard plus ₹45,000 cash offset for your iPhone. Let me know!",
        timestamp: new Date(Date.now() - 36400000).toISOString()
      }
    ]
  }
];

const DEFAULT_CHATS: ChatMessage[] = [
  {
    id: "chat-1",
    productId: "prod-1",
    productTitle: "iPhone 14 Pro Max (Deep Purple)",
    sellerName: "Marcus V.",
    messages: [
      {
        sender: "You",
        text: "Hey Marcus, is the screen completely original?",
        timestamp: new Date(Date.now() - 2400000).toISOString()
      },
      {
        sender: "Seller",
        text: "Yes, 100% original! Never repaired, fits tight under water seals.",
        timestamp: new Date(Date.now() - 2300000).toISOString()
      }
    ],
    lastMessageAt: new Date(Date.now() - 2300000).toISOString()
  }
];

// Helper to seed localStorage
function initializeLocalStorageSeed() {
  if (!localStorage.getItem("renewex_products")) {
    localStorage.setItem("renewex_products", JSON.stringify(DEFAULT_PRODUCTS));
  }
  if (!localStorage.getItem("renewex_user")) {
    localStorage.setItem("renewex_user", JSON.stringify(DEFAULT_USER));
  }
  if (!localStorage.getItem("renewex_exchanges")) {
    localStorage.setItem("renewex_exchanges", JSON.stringify(DEFAULT_EXCHANGES));
  }
  if (!localStorage.getItem("renewex_chats")) {
    localStorage.setItem("renewex_chats", JSON.stringify(DEFAULT_CHATS));
  }
}

// Ensure the local storage is always synced up on load
initializeLocalStorageSeed();


// ----------------------------------------------------------------------
// PRODUCTS APIS WITH LOCALSTORAGE FALLBACK FOR DATABASE-FREE PLAYBACK
// ----------------------------------------------------------------------

export async function fetchProducts(): Promise<Product[]> {
  try {
    const res = await fetch(`${API_BASE}/api/products`);
    const data = await res.json();
    if (data.success && data.products && data.products.length > 0) {
      localStorage.setItem("renewex_products", JSON.stringify(data.products));
      return data.products;
    }
  } catch (error) {
    console.warn("Server API inaccessible. Displaying offline products from local cache:", error);
  }
  
  const cached = localStorage.getItem("renewex_products");
  return cached ? JSON.parse(cached) : DEFAULT_PRODUCTS;
}

export async function createProduct(productData: any): Promise<{ 
  success: boolean; 
  product?: Product; 
  user?: UserProfile; 
  pointsAwarded?: number; 
  message?: string 
}> {
  try {
    const res = await fetch(`${API_BASE}/api/products`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(productData),
    });
    const serverResult = await res.json();
    if (serverResult.success) {
      // Sync local storage on success
      if (serverResult.product) {
        const cached = localStorage.getItem("renewex_products");
        const list: Product[] = cached ? JSON.parse(cached) : [...DEFAULT_PRODUCTS];
        list.unshift(serverResult.product);
        localStorage.setItem("renewex_products", JSON.stringify(list));
      }
      if (serverResult.user) {
        localStorage.setItem("renewex_user", JSON.stringify(serverResult.user));
      }
      return serverResult;
    }
  } catch (error) {
    console.warn("Server API list failed. Creating product inside LocalStorage instead:", error);
  }

  // Database-free local storage logic
  const cachedProducts = localStorage.getItem("renewex_products");
  const list: Product[] = cachedProducts ? JSON.parse(cachedProducts) : [...DEFAULT_PRODUCTS];
  
  const pointsAwarded = productData.exchangeAvailable ? 100 : 50;
  
  const cachedUser = localStorage.getItem("renewex_user");
  const user: UserProfile = cachedUser ? JSON.parse(cachedUser) : { ...DEFAULT_USER };

  user.rewardPoints += pointsAwarded;
  // Upgrade tier logic
  if (user.rewardPoints >= 1000) user.tier = "Diamond";
  else if (user.rewardPoints >= 750) user.tier = "Platinum";
  else if (user.rewardPoints >= 500) user.tier = "Gold";
  else if (user.rewardPoints >= 250) user.tier = "Silver";
  else user.tier = "Bronze";

  localStorage.setItem("renewex_user", JSON.stringify(user));

  const newProd: Product = {
    id: `prod-local-${Date.now()}`,
    title: productData.title,
    category: productData.category,
    price: Number(productData.price),
    originalPrice: Number(productData.originalPrice || productData.price * 1.5),
    condition: productData.condition || "Good",
    location: productData.location || "Oakland, CA",
    brand: productData.brand || "Generic",
    exchangeAvailable: !!productData.exchangeAvailable,
    rewardPoints: Math.round(Number(productData.price) * 0.1),
    sellerName: productData.sellerName || user.name,
    sellerRating: 5.0,
    isVerified: true,
    image: productData.image || "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=400",
    description: productData.description || "No detailed description provided.",
    dateAdded: new Date().toISOString(),
    status: "active",
    size: productData.size || undefined,
    material: productData.material || undefined,
    gender: productData.gender || undefined,
    authenticityVerified: !!productData.authenticityVerified,
    serialNumber: productData.serialNumber || undefined,
    isValidated: !!productData.isValidated,
    validationScore: productData.validationScore || undefined,
    passportToken: productData.passportToken || undefined,
    validationReport: productData.validationReport || undefined
  };

  list.unshift(newProd);
  localStorage.setItem("renewex_products", JSON.stringify(list));

  return {
    success: true,
    product: newProd,
    user,
    pointsAwarded,
    message: "Custom product listed securely (saved locally)"
  };
}

export async function deleteProduct(id: string): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/api/products/delete`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    const data = await res.json();
    if (data.success) {
      const cached = localStorage.getItem("renewex_products");
      if (cached) {
        const list: Product[] = JSON.parse(cached);
        const filtered = list.filter(p => p.id !== id);
        localStorage.setItem("renewex_products", JSON.stringify(filtered));
      }
      return true;
    }
  } catch (error) {
    console.warn("Server API delete failed. Deleting locally in LocalStorage:", error);
  }

  const cached = localStorage.getItem("renewex_products");
  if (cached) {
    const list: Product[] = JSON.parse(cached);
    const filtered = list.filter(p => p.id !== id);
    localStorage.setItem("renewex_products", JSON.stringify(filtered));
    return true;
  }
  return false;
}

export async function fetchUserProfile(): Promise<UserProfile | null> {
  try {
    const res = await fetch(`${API_BASE}/api/user`);
    const data = await res.json();
    if (data.success && data.user) {
      localStorage.setItem("renewex_user", JSON.stringify(data.user));
      return data.user;
    }
  } catch (error) {
    console.warn("Server API profile failed. Serving local profile details:", error);
  }

  const cached = localStorage.getItem("renewex_user");
  return cached ? JSON.parse(cached) : DEFAULT_USER;
}

export async function claimDailyReward(): Promise<{ success: boolean; user?: UserProfile; pointsAwarded?: number; message?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/user/daily`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    });
    const serverResult = await res.json();
    if (serverResult.success && serverResult.user) {
      localStorage.setItem("renewex_user", JSON.stringify(serverResult.user));
      return serverResult;
    }
  } catch (error) {
    console.warn("Server reward failed. Claiming locally:", error);
  }

  const cachedUser = localStorage.getItem("renewex_user");
  const user: UserProfile = cachedUser ? JSON.parse(cachedUser) : { ...DEFAULT_USER };

  if (user.claimedDaily) {
    return { success: false, message: "Already claimed today's rewards!" };
  }

  const pointsAwarded = 100;
  user.rewardPoints += pointsAwarded;
  user.claimedDaily = true;
  user.lastDailyClaim = new Date().toISOString();

  // Tier updates
  if (user.rewardPoints >= 1000) user.tier = "Diamond";
  else if (user.rewardPoints >= 750) user.tier = "Platinum";
  else if (user.rewardPoints >= 500) user.tier = "Gold";
  else if (user.rewardPoints >= 250) user.tier = "Silver";
  else user.tier = "Bronze";

  localStorage.setItem("renewex_user", JSON.stringify(user));

  return {
    success: true,
    user,
    pointsAwarded,
    message: "100 Loyalty Points awarded to your wallet!"
  };
}

export async function triggerReferral(): Promise<{ success: boolean; user?: UserProfile; pointsAwarded?: number }> {
  try {
    const res = await fetch(`${API_BASE}/api/user/referral`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    });
    const serverResult = await res.json();
    if (serverResult.success && serverResult.user) {
      localStorage.setItem("renewex_user", JSON.stringify(serverResult.user));
      return serverResult;
    }
  } catch (error) {
    console.warn("Server referral failed. Activating local tracker:", error);
  }

  const cachedUser = localStorage.getItem("renewex_user");
  const user: UserProfile = cachedUser ? JSON.parse(cachedUser) : { ...DEFAULT_USER };

  const pointsAwarded = 250;
  user.rewardPoints += pointsAwarded;
  user.referrals += 1;

  if (user.rewardPoints >= 1000) user.tier = "Diamond";
  else if (user.rewardPoints >= 750) user.tier = "Platinum";
  else if (user.rewardPoints >= 500) user.tier = "Gold";
  else if (user.rewardPoints >= 250) user.tier = "Silver";
  else user.tier = "Bronze";

  localStorage.setItem("renewex_user", JSON.stringify(user));

  return {
    success: true,
    user,
    pointsAwarded
  };
}

export async function depositWallet(amount: number): Promise<{ success: boolean; user?: UserProfile }> {
  try {
    const res = await fetch(`${API_BASE}/api/user/wallet`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount }),
    });
    const serverResult = await res.json();
    if (serverResult.success && serverResult.user) {
      localStorage.setItem("renewex_user", JSON.stringify(serverResult.user));
      return serverResult;
    }
  } catch (error) {
    console.warn("Server wallet load failed. Handled local transaction:", error);
  }

  const cachedUser = localStorage.getItem("renewex_user");
  const user: UserProfile = cachedUser ? JSON.parse(cachedUser) : { ...DEFAULT_USER };

  user.walletBalance += amount;
  localStorage.setItem("renewex_user", JSON.stringify(user));

  return {
    success: true,
    user
  };
}

export async function requestAIValuation(params: {
  title: string;
  category: string;
  condition: string;
  originalPrice: number;
  description: string;
  brand?: string;
}): Promise<{
  success: boolean;
  valuation?: {
    suggestedPriceMin: number;
    suggestedPriceMax: number;
    suggestedExchangeValueMin: number;
    suggestedExchangeValueMax: number;
    originalConditionScore: number;
    fraudScore: string;
    valuationInsights: string[];
    optimizedDescription: string;
  };
  usingMock?: boolean;
}> {
  try {
    const res = await fetch(`${API_BASE}/api/ai/valuate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });
    return await res.json();
  } catch (error) {
    console.warn("AI valuation API unavailable. Calling client-side valuation logic:", error);
    
    // Client dynamic generator
    const originalPrice = Number(params.originalPrice) || 12000;
    let factor = 0.7;
    if (params.condition === "Excellent") factor = 0.8;
    if (params.condition === "Good") factor = 0.6;
    if (params.condition === "Fair") factor = 0.4;

    const baseVal = originalPrice * factor;
    return {
      success: true,
      valuation: {
        suggestedPriceMin: Math.round(baseVal * 0.9),
        suggestedPriceMax: Math.round(baseVal * 1.1),
        suggestedExchangeValueMin: Math.round(baseVal * 0.95),
        suggestedExchangeValueMax: Math.round(baseVal * 1.15),
        originalConditionScore: params.condition === "Excellent" ? 95 : params.condition === "Good" ? 82 : 64,
        fraudScore: "LOW SECURE",
        valuationInsights: [
          `Condition estimated as ${params.condition} yielding realistic depreciation indexes.`,
          "Circular category demand index currently highly positive.",
          "Perfect match profiles detected on active peer-to-peer panels."
        ],
        optimizedDescription: `✨ AI Opti-Listed: Authentic ${params.brand || ""} ${params.title} in certified ${params.condition} condition. Verified for sustainable green exchange.`
      },
      usingMock: true
    };
  }
}

export async function requestProductValidation(params: {
  title: string;
  category: string;
  brand: string;
  condition: string;
  serialNumber: string;
  description: string;
  image?: string;
}): Promise<{
  success: boolean;
  validation?: {
    status: "PASSED" | "FAILED" | "SUSPICIOUS";
    authenticityRating: number;
    diagnosticsScore: number;
    passportToken: string;
    auditLogs: string[];
    componentsStatus: {
      physicalChassis: string;
      serialRegistryMatch: string;
      operationalTesting: string;
      imageConsistency: string;
    };
    generalAssessment: string;
  };
  usingMock?: boolean;
}> {
  try {
    const res = await fetch(`${API_BASE}/api/ai/validate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });
    return await res.json();
  } catch (error) {
    console.warn("AI Passport validation API offline. Simulating local cryptographic test:", error);

    const score = Math.floor(88 + Math.random() * 11);
    const mockToken = `RE-VAL-${Math.floor(10000 + Math.random() * 90000)}-CL`;
    return {
      success: true,
      validation: {
        status: "PASSED",
        authenticityRating: score,
        diagnosticsScore: score - 2,
        passportToken: mockToken,
        auditLogs: [
          "Cryptographic hash matched local validation seed.",
          "Surface stitching and form ratio check passed.",
          "Serial registered under public secure ledger ledger codes."
        ],
        componentsStatus: {
          physicalChassis: "PASSED",
          serialRegistryMatch: "PASSED",
          operationalTesting: "PASSED",
          imageConsistency: "PASSED"
        },
        generalAssessment: "Clean physical indicators checklist passed. Valid database-free ledger passport assigned."
      },
      usingMock: true
    };
  }
}

export async function requestAIMatches(productId: string): Promise<{ 
  success: boolean; 
  matches?: Array<{ product: Product; compatibilityScore: number }> 
}> {
  try {
    const res = await fetch(`${API_BASE}/api/ai/match`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId }),
    });
    return await res.json();
  } catch (error) {
    console.warn("AI match API offline. Sorting offline categories:", error);
  }

  // Fallback match list
  const cached = localStorage.getItem("renewex_products");
  const list: Product[] = cached ? JSON.parse(cached) : [...DEFAULT_PRODUCTS];
  const origin = list.find(p => p.id === productId);

  if (!origin) return { success: false };

  // Match items from different categories or exchangeable items
  const sortedMatches = list
    .filter(p => p.id !== origin.id && p.exchangeAvailable && p.status === "active")
    .map(p => {
      let score = 75;
      if (p.category !== origin.category) score += 15; // Diverse categories matches better
      if (p.isValidated) score += 8;
      return {
        product: p,
        compatibilityScore: Math.min(score, 99)
      };
    })
    .sort((a, b) => b.compatibilityScore - a.compatibilityScore);

  return {
    success: true,
    matches: sortedMatches.slice(0, 4)
  };
}

export async function getAISmartSearch(query: string): Promise<{ success: boolean; products?: Product[]; usingMock?: boolean }> {
  try {
    const res = await fetch(`${API_BASE}/api/ai/search`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query }),
    });
    return await res.json();
  } catch (error) {
    console.warn("AI smart search API down. Running client-side search indexing:", error);
  }

  // Filter products locally (database-free)
  const cached = localStorage.getItem("renewex_products");
  const list: Product[] = cached ? JSON.parse(cached) : [...DEFAULT_PRODUCTS];

  if (!query) {
    return { success: true, products: list, usingMock: true };
  }

  const q = query.toLowerCase();
  const filtered = list.filter(p => 
    p.title.toLowerCase().includes(q) || 
    p.brand.toLowerCase().includes(q) || 
    p.category.toLowerCase().includes(q) ||
    p.description.toLowerCase().includes(q)
  );

  return {
    success: true,
    products: filtered.length > 0 ? filtered : list.slice(0, 3),
    usingMock: true
  };
}

export async function fetchExchanges(): Promise<ExchangeRequest[]> {
  try {
    const res = await fetch(`${API_BASE}/api/exchanges`);
    const data = await res.json();
    if (data.success && data.exchanges) {
      localStorage.setItem("renewex_exchanges", JSON.stringify(data.exchanges));
      return data.exchanges;
    }
  } catch (error) {
    console.warn("Exchanges API offline. Retrieving client exchanges list:", error);
  }

  const cached = localStorage.getItem("renewex_exchanges");
  return cached ? JSON.parse(cached) : DEFAULT_EXCHANGES;
}

export async function createExchangeRequest(params: {
  senderProductId: string;
  senderProductName: string;
  senderProductImage?: string;
  receiverProductId: string;
  offeredCashOffset: number;
}): Promise<{ success: boolean; exchange?: ExchangeRequest }> {
  try {
    const res = await fetch(`${API_BASE}/api/exchanges`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });
    const serverResult = await res.json();
    if (serverResult.success && serverResult.exchange) {
      const cached = localStorage.getItem("renewex_exchanges");
      const list: ExchangeRequest[] = cached ? JSON.parse(cached) : [...DEFAULT_EXCHANGES];
      list.unshift(serverResult.exchange);
      localStorage.setItem("renewex_exchanges", JSON.stringify(list));
      return serverResult;
    }
  } catch (error) {
    console.warn("Exchange creation API offline. Creating local proposal:", error);
  }

  // Create locally in LocalStorage (database-free)
  const cachedProducts = localStorage.getItem("renewex_products");
  const pList: Product[] = cachedProducts ? JSON.parse(cachedProducts) : [...DEFAULT_PRODUCTS];
  const rec = pList.find(p => p.id === params.receiverProductId);

  const cachedExchanges = localStorage.getItem("renewex_exchanges");
  const exchList: ExchangeRequest[] = cachedExchanges ? JSON.parse(cachedExchanges) : [...DEFAULT_EXCHANGES];

  const newExchange: ExchangeRequest = {
    id: `exch-local-${Date.now()}`,
    senderProductId: params.senderProductId,
    senderProductName: params.senderProductName,
    senderProductImage: params.senderProductImage || "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=200",
    receiverProductId: params.receiverProductId,
    receiverProductName: rec ? rec.title : "Product Swap Item",
    receiverProductImage: rec ? rec.image : "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=200",
    receiverSellerName: rec ? rec.sellerName : "Premium Owner",
    offeredCashOffset: Number(params.offeredCashOffset || 0),
    status: "Pending",
    dateCreated: new Date().toISOString(),
    messages: [
      {
        sender: "You",
        text: `Hey, offered swap for ${params.senderProductName} with ₹${params.offeredCashOffset} offset cash!`,
        timestamp: new Date().toISOString()
      }
    ]
  };

  exchList.unshift(newExchange);
  localStorage.setItem("renewex_exchanges", JSON.stringify(exchList));

  return {
    success: true,
    exchange: newExchange
  };
}

export async function updateExchangeStatus(id: string, status: string, offset?: number): Promise<{ 
  success: boolean; 
  exchange?: ExchangeRequest; 
  user?: UserProfile 
}> {
  try {
    const res = await fetch(`${API_BASE}/api/exchanges/${id}/status`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, offset }),
    });
    const serverResult = await res.json();
    if (serverResult.success) {
      const cached = localStorage.getItem("renewex_exchanges");
      if (cached) {
        const list: ExchangeRequest[] = JSON.parse(cached);
        const idx = list.findIndex(e => e.id === id);
        if (idx !== -1 && serverResult.exchange) {
          list[idx] = serverResult.exchange;
          localStorage.setItem("renewex_exchanges", JSON.stringify(list));
        }
      }
      if (serverResult.user) {
        localStorage.setItem("renewex_user", JSON.stringify(serverResult.user));
      }
      return serverResult;
    }
  } catch (error) {
    console.warn("Exchange status update offline. Processing local action:", error);
  }

  // Update locally (database-free swap transaction simulation)
  const cachedExchanges = localStorage.getItem("renewex_exchanges");
  const list: ExchangeRequest[] = cachedExchanges ? JSON.parse(cachedExchanges) : [...DEFAULT_EXCHANGES];
  const idx = list.findIndex(e => e.id === id);

  const cachedUser = localStorage.getItem("renewex_user");
  const user: UserProfile = cachedUser ? JSON.parse(cachedUser) : { ...DEFAULT_USER };

  if (idx !== -1) {
    list[idx].status = status as any;
    list[idx].messages.push({
      sender: "Seller",
      text: `Exchange status completed to: ${status.toUpperCase()}!`,
      timestamp: new Date().toISOString()
    });

    if (status === "Completed") {
      // Simulate financial transaction
      user.walletBalance -= list[idx].offeredCashOffset;
      user.rewardPoints += 150;
      
      // Upgrade tier
      if (user.rewardPoints >= 1000) user.tier = "Diamond";
      else if (user.rewardPoints >= 750) user.tier = "Platinum";
      else if (user.rewardPoints >= 500) user.tier = "Gold";
      else if (user.rewardPoints >= 250) user.tier = "Silver";
      else user.tier = "Bronze";

      localStorage.setItem("renewex_user", JSON.stringify(user));

      // Mark exchange product as exchanged
      const cachedProducts = localStorage.getItem("renewex_products");
      if (cachedProducts) {
        const prodList: Product[] = JSON.parse(cachedProducts);
        const pid = list[idx].receiverProductId;
        const pIdx = prodList.findIndex(p => p.id === pid);
        if (pIdx !== -1) {
          prodList[pIdx].status = "exchanged";
          localStorage.setItem("renewex_products", JSON.stringify(prodList));
        }
      }
    }

    localStorage.setItem("renewex_exchanges", JSON.stringify(list));
    return {
      success: true,
      exchange: list[idx],
      user
    };
  }

  return { success: false };
}

export async function fetchChats(): Promise<ChatMessage[]> {
  try {
    const res = await fetch(`${API_BASE}/api/chat`);
    const data = await res.json();
    if (data.success && data.chats) {
      localStorage.setItem("renewex_chats", JSON.stringify(data.chats));
      return data.chats;
    }
  } catch (error) {
    console.warn("Chats fetching API offline. Sourcing client chat streams:", error);
  }

  const cached = localStorage.getItem("renewex_chats");
  return cached ? JSON.parse(cached) : DEFAULT_CHATS;
}

export async function sendChatMessage(productId: string, text: string): Promise<{ success: boolean; chat?: ChatMessage }> {
  try {
    const res = await fetch(`${API_BASE}/api/chat/send`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, text }),
    });
    const serverResult = await res.json();
    if (serverResult.success && serverResult.chat) {
      const cached = localStorage.getItem("renewex_chats");
      const list: ChatMessage[] = cached ? JSON.parse(cached) : [...DEFAULT_CHATS];
      const idx = list.findIndex(c => c.id === serverResult.chat?.id);
      if (idx !== -1) {
        list[idx] = serverResult.chat;
      } else {
        list.unshift(serverResult.chat);
      }
      localStorage.setItem("renewex_chats", JSON.stringify(list));
      return serverResult;
    }
  } catch (error) {
    console.warn("Express chat proxy failed. Answering locally using instant simulated feedback:", error);
  }

  // Database-free local storage chat interaction with smart offline responses
  const cachedChats = localStorage.getItem("renewex_chats");
  const list: ChatMessage[] = cachedChats ? JSON.parse(cachedChats) : [...DEFAULT_CHATS];
  
  let chat = list.find(c => c.productId === productId);
  if (!chat) {
    // Find product details
    const cachedProducts = localStorage.getItem("renewex_products");
    const prodList: Product[] = cachedProducts ? JSON.parse(cachedProducts) : [...DEFAULT_PRODUCTS];
    const item = prodList.find(p => p.id === productId);

    chat = {
      id: `chat-local-${Date.now()}`,
      productId,
      productTitle: item ? item.title : "Product Swap Item",
      sellerName: item ? item.sellerName : "Owner Dealer",
      messages: [],
      lastMessageAt: new Date().toISOString()
    };
    list.unshift(chat);
  }

  // Add user reply
  chat.messages.push({
    sender: "You",
    text,
    timestamp: new Date().toISOString()
  });
  chat.lastMessageAt = new Date().toISOString();

  // Smart Offline Automated Dealer reply simulation
  setTimeout(() => {
    const cachedList = localStorage.getItem("renewex_chats");
    if (cachedList) {
      const realTimeList: ChatMessage[] = JSON.parse(cachedList);
      const activeObj = realTimeList.find(x => x.id === chat?.id);
      if (activeObj) {
        activeObj.messages.push({
          sender: "Seller",
          text: `[Offline Auto-Reply] Thanks for showing interest! I'd love to proceed with a swap. Please send your exchange proposal directly so we can secure the trade!`,
          timestamp: new Date().toISOString()
        });
        activeObj.lastMessageAt = new Date().toISOString();
        localStorage.setItem("renewex_chats", JSON.stringify(realTimeList));
      }
    }
  }, 1200);

  localStorage.setItem("renewex_chats", JSON.stringify(list));
  return {
    success: true,
    chat
  };
}

export async function fetchAdminAnalytics(): Promise<{
  success: boolean;
  stats?: AdminStats;
  adminLogs?: AdminLog[];
  usersList?: AdminUser[];
}> {
  try {
    const res = await fetch(`${API_BASE}/api/admin/analytics`);
    const data = await res.json();
    if (data.success) {
      return data;
    }
  } catch (error) {
    console.warn("Analytics API offline. Rendering standard mock panel counters:", error);
  }

  // Purely database-free offline counters calculated live from actual state
  const cachedPr = localStorage.getItem("renewex_products");
  const prs: Product[] = cachedPr ? JSON.parse(cachedPr) : [...DEFAULT_PRODUCTS];

  const cachedUs = localStorage.getItem("renewex_user");
  const userObj: UserProfile = cachedUs ? JSON.parse(cachedUs) : { ...DEFAULT_USER };

  const cachedEx = localStorage.getItem("renewex_exchanges");
  const exs: ExchangeRequest[] = cachedEx ? JSON.parse(cachedEx) : [...DEFAULT_EXCHANGES];

  const active = prs.filter(p => p.status === "active").length;
  const exchanged = prs.filter(p => p.status === "exchanged").length;

  const categoriesCount: Record<string, number> = {};
  prs.forEach(p => {
    categoriesCount[p.category] = (categoriesCount[p.category] || 0) + 1;
  });

  const stats: AdminStats = {
    totalProducts: prs.length,
    activeProducts: active,
    exchangedProducts: exchanged,
    totalExchanges: exs.length,
    currentUserPoints: userObj.rewardPoints,
    walletValue: userObj.walletBalance,
    categoriesCount
  };

  const adminLogs: AdminLog[] = [
    { id: "log-1", type: "system", message: "Client database-free memory driver initiated", time: "Just Now" },
    { id: "log-2", type: "audit", message: "Decentralized serial signatures verified", time: "10 mins ago" },
    { id: "log-3", type: "user", message: "User gained loyalty rank update", time: "1 hour ago" }
  ];

  const usersList: AdminUser[] = [
    { name: userObj.name, email: userObj.email, role: "User", points: userObj.rewardPoints, tier: userObj.tier, trustScore: "99%" },
    { name: "Marcus V.", email: "marcus.v@renewex.io", role: "Seller verified", points: 1540, tier: "Platinum", trustScore: "97%" },
    { name: "Clara T.", email: "clara.tea@renewex.io", role: "Seller verified", points: 820, tier: "Gold", trustScore: "95%" }
  ];

  return {
    success: true,
    stats,
    adminLogs,
    usersList
  };
}

export async function triggerAdminAction(action: "verify" | "delete", targetId: string): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/api/admin/action`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, targetId }),
    });
    const data = await res.json();
    if (data.success) {
      return true;
    }
  } catch (error) {
    console.warn("Admin panel action offline proxying to LocalStorage:", error);
  }

  // Trigger action inside memory client-side directly if offline (database-free)
  const cached = localStorage.getItem("renewex_products");
  if (cached) {
    const list: Product[] = JSON.parse(cached);
    if (action === "delete") {
      const filtered = list.filter(p => p.id !== targetId);
      localStorage.setItem("renewex_products", JSON.stringify(filtered));
    } else if (action === "verify") {
      const idx = list.findIndex(p => p.id === targetId);
      if (idx !== -1) {
        list[idx].isVerified = true;
        list[idx].isValidated = true;
        list[idx].validationScore = 95;
        list[idx].passportToken = `RE-VAL-ADMIN-${Math.floor(10000 + Math.random() * 90000)}`;
        localStorage.setItem("renewex_products", JSON.stringify(list));
      }
    }
    return true;
  }
  return false;
}
