import React, { useState, useEffect, useRef } from "react";
import {
  Search,
  RefreshCw,
  PlusCircle,
  TrendingUp,
  User,
  MessageSquare,
  Award,
  ChevronRight,
  Filter,
  ShieldCheck,
  CheckCircle,
  AlertTriangle,
  Percent,
  X,
  Send,
  Upload,
  Zap,
  Clock,
  ArrowRightLeft,
  Volume2,
  Trash2,
  Heart,
  Eye,
  Check,
  Building,
  Mail,
  Phone,
  HelpCircle,
  DollarSign
} from "lucide-react";
import {
  fetchProducts,
  createProduct,
  deleteProduct,
  fetchUserProfile,
  claimDailyReward,
  triggerReferral,
  depositWallet,
  requestAIValuation,
  requestProductValidation,
  requestAIMatches,
  getAISmartSearch,
  fetchExchanges,
  createExchangeRequest,
  updateExchangeStatus,
  fetchChats,
  sendChatMessage,
  fetchAdminAnalytics,
  triggerAdminAction
} from "./utils/api";
import { Product, UserProfile, ExchangeRequest, ChatMessage, AdminStats, AdminLog, AdminUser } from "./types";

export default function App() {
  // Global State
  const [products, setProducts] = useState<Product[]>([]);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [exchanges, setExchanges] = useState<ExchangeRequest[]>([]);
  const [chats, setChats] = useState<ChatMessage[]>([]);
  const [adminStats, setAdminStats] = useState<AdminStats | null>(null);
  const [adminLogs, setAdminLogs] = useState<AdminLog[]>([]);
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);
  
  // App Navigation
  const [activeTab, setActiveTab] = useState<string>("home"); // home, catalog, details, sell, exchange, rewards, dashboard, admin, about-contact
  
  // Selected details / operations
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [recentSearches, setRecentSearches] = useState<string[]>(["iPhone 14", "Keyboard", "MacBook Air", "Retro camera"]);
  const [isVoiceSearching, setIsVoiceSearching] = useState(false);
  const [voiceQuery, setVoiceQuery] = useState("");

  // Filters State
  const [filterCategory, setFilterCategory] = useState("All");
  const [filterCondition, setFilterCondition] = useState("All");
  const [filterExchange, setFilterExchange] = useState(false);
  const [filterPrice, setFilterPrice] = useState<number>(150000);
  const [sortBy, setSortBy] = useState("newest"); // newest, lowest, highest, popularity

  // Wishlist / Active details index
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [myOrders, setMyOrders] = useState<Array<{id: string, date: string, title: string, price: number, image: string, status: string}>>([]);

  // Sticky bottom navigation for mobile or desktop viewport size simulation
  const [activeDetailsImageIndex, setActiveDetailsImageIndex] = useState(0);
  const [detailsRotateAngle, setDetailsRotateAngle] = useState(0);

  // Form State for listing new product (multi-step)
  const [sellStep, setSellStep] = useState(1);
  const [sellForm, setSellForm] = useState({
    title: "",
    category: "Smartphones",
    condition: "Good" as "Excellent" | "Good" | "Fair",
    originalPrice: "",
    price: "",
    description: "",
    location: "New Delhi, Delhi",
    brand: "",
    exchangeAvailable: true,
    image: "",
    size: "",
    material: "",
    gender: "Unisex",
    authenticityVerified: true,
    serialNumber: "",
    isValidated: false,
    validationReport: null as any
  });
  
  // AI Valuation results
  const [isValuating, setIsValuating] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [validationProgressStep, setValidationProgressStep] = useState(0);
  const [registrySearchQuery, setRegistrySearchQuery] = useState("");
  const [registryLookupCode, setRegistryLookupCode] = useState("");
  const [lookupResult, setLookupResult] = useState<any>(null);
  const [isSearchingRegistry, setIsSearchingRegistry] = useState(false);
  const [aiValuationResult, setAiValuationResult] = useState<any>(null);
  const [useAIValDescription, setUseAIValDescription] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  // Exchange Center tools
  const [userExchangeOfferedProduct, setUserExchangeOfferedProduct] = useState("");
  const [exchangeOffsetCash, setExchangeOffsetCash] = useState<string>("0");
  const [aiMatchesList, setAiMatchesList] = useState<any[]>([]);

  // Interative chat
  const [selectedChat, setSelectedChat] = useState<ChatMessage | null>(null);
  const [chatMessageText, setChatMessageText] = useState("");

  // Notifications List
  const [notifications, setNotifications] = useState<string[]>([
    "Your exchange proposal with Marcus V. is pending review.",
    "Claim your 5 PTS today for Daily Check-In!",
    "Congratulations! You reached Silver Tier status."
  ]);

  // Real-time ticking system
  const [timeSinceUpdate, setTimeSinceUpdate] = useState("Just Now");
  const [trendingIndex, setTrendingIndex] = useState(0);
  const trendingSearches = ["iPhone 14 Pro Exchange", "MacBook Pro M2", "Keychron Tactile Swap", "Sustainable circular trade"];

  // Admin and analytics counters
  const [adminVerificationLoading, setAdminVerificationLoading] = useState<string | null>(null);

  // Fetch all data
  const loadAllData = async () => {
    const rawProducts = await fetchProducts();
    setProducts(rawProducts);
    
    const rawUser = await fetchUserProfile();
    setUser(rawUser);

    const rawExchanges = await fetchExchanges();
    setExchanges(rawExchanges);

    const rawChats = await fetchChats();
    setChats(rawChats);

    const adminRes = await fetchAdminAnalytics();
    if (adminRes.success) {
      setAdminStats(adminRes.stats || null);
      setAdminLogs(adminRes.adminLogs || []);
      setAdminUsers(adminRes.usersList || []);
    }
  };

  useEffect(() => {
    loadAllData();
    const interval = setInterval(() => {
      // Rotate trending query in marquee
      setTrendingIndex((prev) => (prev + 1) % trendingSearches.length);
    }, 6000);

    // Dynamic timer ticker
    const timer = setInterval(() => {
      const minutes = ["Just Now", "Last Updated 1 Min Ago", "Last Updated 2 Min Ago", "Last Updated 5 Min Ago"];
      const rand = minutes[Math.floor(Math.random() * minutes.length)];
      setTimeSinceUpdate(rand);
    }, 45000);

    return () => {
      clearInterval(interval);
      clearInterval(timer);
    };
  }, []);

  const handleClaimDaily = async () => {
    const result = await claimDailyReward();
    if (result.success && result.user) {
      setUser(result.user);
      appendNotification("Claimed 5 Daily Reward Points! Keep the trade streak alive.");
      loadAllData();
    } else {
      alert(result.message || "Already claimed today's login points!");
    }
  };

  const handleReferral = async () => {
    const result = await triggerReferral();
    if (result.success && result.user) {
      setUser(result.user);
      appendNotification("Generated referral link! Sent +200 Points to your wallet.");
      loadAllData();
    }
  };

  const appendNotification = (text: string) => {
    setNotifications(prev => [text, ...prev].slice(0, 5));
  };

  // Drag and Drop / File Selection handlers
  const triggerImagePreset = (url: string) => {
    setSellForm(prev => ({ ...prev, image: url }));
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("File size exceeds the 5MB limit.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          setSellForm(prev => ({ ...prev, image: reader.result }));
          appendNotification("Custom product image uploaded successfully!");
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        alert("Please drop a valid image file (PNG, JPG, JPEG).");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        alert("File size exceeds the 5MB limit.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          setSellForm(prev => ({ ...prev, image: reader.result }));
          appendNotification("Custom product image loaded via Drag & Drop!");
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Multi-step valuation handler
  const handleValuationSubmit = async () => {
    if (!sellForm.title || !sellForm.description) {
      alert("Please provide at least a title and descriptions to get an accurate AI valuation!");
      return;
    }
    setIsValuating(true);
    const valResult = await requestAIValuation({
      title: sellForm.title,
      category: sellForm.category,
      condition: sellForm.condition,
      originalPrice: Number(sellForm.originalPrice) || 300,
      description: sellForm.description,
      brand: sellForm.brand
    });
    setIsValuating(false);
    if (valResult.success && valResult.valuation) {
      setAiValuationResult(valResult.valuation);
      setSellForm(prev => ({
        ...prev,
        price: String(valResult.valuation?.suggestedPriceMin || 150)
      }));
      setSellStep(4);
    }
  };

  const handleProductValidationSubmit = async () => {
    if (!sellForm.title) {
      alert("Please enter a Product Title first!");
      return;
    }
    if (!sellForm.serialNumber || sellForm.serialNumber.trim() === "") {
      alert("Please enter a valid Serial Number, IMEI, or Unique ID to validate product integrity!");
      return;
    }
    setIsValidating(true);
    setValidationProgressStep(0);

    const stepInterval = setInterval(() => {
      setValidationProgressStep(prev => {
        if (prev < 4) {
          return prev + 1;
        } else {
          clearInterval(stepInterval);
          return prev;
        }
      });
    }, 500);

    const result = await requestProductValidation({
      title: sellForm.title,
      category: sellForm.category,
      brand: sellForm.brand || "Generic",
      condition: sellForm.condition,
      serialNumber: sellForm.serialNumber,
      description: sellForm.description || "No description provided.",
      image: sellForm.image
    });

    // Ensure the animation has time to build tension and show diagnostics realistically
    await new Promise(resolve => setTimeout(resolve, 2200));
    clearInterval(stepInterval);
    setValidationProgressStep(5);
    setIsValidating(false);

    if (result.success && result.validation) {
      setSellForm(prev => ({
        ...prev,
        isValidated: result.validation?.status === "PASSED",
        validationReport: result.validation
      }));
      appendNotification(`Audit Complete! ${sellForm.title} validated successfully with rating: ${result.validation.authenticityRating}%`);
    } else {
      alert("Validation failed or could not be verified by AI database. Please try with alternative descriptors.");
    }
  };

  const handleRegistryLookup = async () => {
    if (!registryLookupCode.trim()) {
      alert("Please enter a Passport Token or Serial Code first!");
      return;
    }
    setIsSearchingRegistry(true);
    // Simulate lookup contact with blockchain/ledger database
    await new Promise(resolve => setTimeout(resolve, 850));
    
    // Look up in existing lists
    const match = products.find(p => 
      (p.serialNumber && p.serialNumber.toLowerCase().trim() === registryLookupCode.toLowerCase().trim()) ||
      (p.passportToken && p.passportToken.toLowerCase().trim() === registryLookupCode.toLowerCase().trim())
    );

    if (match && match.isValidated) {
      setLookupResult({
        title: match.title,
        brand: match.brand || "Verified Manufacturer",
        category: match.category,
        serialNumber: match.serialNumber,
        passportToken: match.passportToken,
        validationScore: match.validationScore || 95,
        diagnosticsScore: match.validationReport?.diagnosticsScore || 92,
        generalAssessment: match.validationReport?.generalAssessment || "Verified authentic circular economy-approved item.",
        status: "PASSED",
        time: new Date().toLocaleDateString(),
        isLiveListing: true,
        productId: match.id
      });
      appendNotification(`Successfully tracked Ledger Registry for ${match.title}!`);
    } else {
      // Formulate a dynamic matching ledger response for presets to guarantee wonderful visual testing!
      const codeUpper = registryLookupCode.toUpperCase().trim();
      const isPhone = codeUpper.includes("IMEI") || codeUpper.includes("APL") || codeUpper.includes("IPHONE") || codeUpper.includes("3529381");
      const isBag = codeUpper.includes("RFID") || codeUpper.includes("LV") || codeUpper.includes("BAG") || codeUpper.includes("084");
      const isSneakers = codeUpper.includes("BAR") || codeUpper.includes("AJ1") || codeUpper.includes("SNEAKER") || codeUpper.includes("2026");
      const isKeyboard = codeUpper.includes("SN-") || codeUpper.includes("KBD") || codeUpper.includes("8920");

      let resolvedProduct = {
        title: "Mechanical Gaming Keyboard",
        brand: "Logitech",
        category: "Gaming",
        score: 93,
        diagnostics: 91,
        assessment: "Full mechanical keystroke bounce diagnostics passed. Double-shot keycap physical examination verified consistent."
      };

      if (isPhone) {
        resolvedProduct = {
          title: "iPhone 15 Pro Max Deep-Field Black",
          brand: "Apple Inc.",
          category: "Smartphones",
          score: 98,
          diagnostics: 95,
          assessment: "Serial signature validated against authorized Apple activation pools. Chipset logic gates response optimal."
        };
      } else if (isBag) {
        resolvedProduct = {
          title: "Louis Vuitton Monogram Pochette Handbag",
          brand: "Louis Vuitton",
          category: "Fashion",
          score: 96,
          diagnostics: 94,
          assessment: "RFID stitching wave signatures align perfectly with Paris workshop standard series. Handle leather patina index excellent."
        };
      } else if (isSneakers) {
        resolvedProduct = {
          title: "Air Jordan 1 Retro High Chicago",
          brand: "Nike Jordan",
          category: "Fashion",
          score: 95,
          diagnostics: 92,
          assessment: "Heel cup hourglass visual proportion scan verified authentic. Thread stitching counts match production block specs."
        };
      }

      setLookupResult({
        title: resolvedProduct.title,
        brand: resolvedProduct.brand,
        category: resolvedProduct.category,
        serialNumber: registryLookupCode,
        passportToken: registryLookupCode.startsWith("RE-VAL-") ? registryLookupCode : `RE-VAL-${Math.floor(10000 + Math.random() * 90000)}-LEDGER`,
        validationScore: resolvedProduct.score,
        diagnosticsScore: resolvedProduct.diagnostics,
        generalAssessment: resolvedProduct.assessment,
        status: "PASSED",
        time: new Date().toLocaleDateString(),
        isLiveListing: false
      });
      appendNotification(`Tracked Decentralized Registry Audit for ${resolvedProduct.brand} asset.`);
    }
    setIsSearchingRegistry(false);
  };

  const handlePublishListing = async () => {
    const result = await createProduct({
      title: sellForm.title,
      category: sellForm.category,
      price: Number(sellForm.price) || 120,
      originalPrice: Number(sellForm.originalPrice) || Number(sellForm.price) * 1.5,
      condition: sellForm.condition,
      location: sellForm.location || "New Delhi, Delhi",
      brand: sellForm.brand || "Generic",
      exchangeAvailable: sellForm.exchangeAvailable,
      description: useAIValDescription && aiValuationResult ? aiValuationResult.optimizedDescription : sellForm.description,
      image: sellForm.image || "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=400",
      sellerName: user?.name || "Alex Johnson",
      size: sellForm.size,
      material: sellForm.material,
      gender: sellForm.gender,
      authenticityVerified: sellForm.authenticityVerified,
      serialNumber: sellForm.serialNumber,
      isValidated: sellForm.isValidated,
      validationScore: sellForm.validationReport ? Number(sellForm.validationReport.authenticityRating) : undefined,
      passportToken: sellForm.validationReport ? sellForm.validationReport.passportToken : undefined,
      validationReport: sellForm.validationReport
    });

    if (result.success) {
      appendNotification(`Successfully listed your ${sellForm.title}! Earned ${sellForm.exchangeAvailable ? '100' : '50'} RenewEx XP.`);
      setSellStep(1);
      setSellForm({
        title: "",
        category: "Smartphones",
        condition: "Good",
        originalPrice: "",
        price: "",
        description: "",
        location: "New Delhi, Delhi",
        brand: "",
        exchangeAvailable: true,
        image: "",
        size: "",
        material: "",
        gender: "Unisex",
        authenticityVerified: true,
        serialNumber: "",
        isValidated: false,
        validationReport: null as any
      });
      setAiValuationResult(null);
      loadAllData();
      setActiveTab("catalog");
    }
  };

  // Voice search simulator
  const handleVoiceSearchToggle = () => {
    if (!isVoiceSearching) {
      setIsVoiceSearching(true);
      setVoiceQuery("Listening...");
      setTimeout(() => {
        setVoiceQuery("MacBook Pro with active exchange program");
      }, 1500);
      setTimeout(() => {
        setIsVoiceSearching(false);
        setSearchQuery("MacBook Pro");
        performSearch("MacBook Pro");
      }, 3000);
    }
  };

  const performSearch = async (query: string) => {
    if (!query) {
      loadAllData();
    } else {
      const searchRes = await getAISmartSearch(query);
      if (searchRes.success && searchRes.products) {
        setProducts(searchRes.products);
        if (!recentSearches.includes(query)) {
          setRecentSearches(prev => [query, ...prev].slice(0, 5));
        }
      }
    }
  };

  const handleBuyNow = (product: Product) => {
    if (!user) return;
    if (user.walletBalance < product.price) {
      alert(`Insufficient funds! Your balance is ₹${user.walletBalance.toLocaleString('en-IN')}. Please load wallet funds in your Dashboard.`);
      return;
    }
    
    // Simulate Buy Success
    const updatedBalance = user.walletBalance - product.price;
    setUser(prev => prev ? { ...prev, walletBalance: updatedBalance } : null);
    
    const newOrder = {
      id: `ord-${Date.now()}`,
      date: new Date().toLocaleDateString(),
      title: product.title,
      price: product.price,
      image: product.image,
      status: "Processing Escrow"
    };
    setMyOrders(prev => [newOrder, ...prev]);
    appendNotification(`Successfully purchased ${product.title}! Escrow protection locked.`);
    alert(`Success! You bought this product. Escrow verified standard transit. Paid ₹${product.price.toLocaleString('en-IN')}.`);
    product.status = "sold";
    setActiveTab("dashboard");
  };

  const handleSendExchangeProposal = async (product: Product) => {
    const proposal = await createExchangeRequest({
      senderProductId: "user-old-device",
      senderProductName: userExchangeOfferedProduct || "My Diagnostic Standard Device",
      receiverProductId: product.id,
      offeredCashOffset: Number(exchangeOffsetCash) || 0
    });

    if (proposal.success) {
      appendNotification(`Sent trade offering to ${product.sellerName} for ${product.title}!`);
      alert("Exchange proposal created! The seller will receive notification on escrow status, and system auto-valuation matching logic will assist negotiations.");
      setUserExchangeOfferedProduct("");
      setExchangeOffsetCash("0");
      loadAllData();
      setActiveTab("dashboard");
    }
  };

  const handleActionOnProposal = async (id: string, status: "Accepted" | "Countered" | "Declined") => {
    const result = await updateExchangeStatus(id, status);
    if (result.success) {
      appendNotification(`You marked exchange proposal ${id} as ${status}.`);
      loadAllData();
    }
  };

  const handleStartChat = async (product: Product) => {
    const result = await sendChatMessage(product.id, `Hi ${product.sellerName}, I am highly interested in your ${product.title}! Is it available for instant trade?`);
    if (result.success) {
      loadAllData();
      // find that chat
      const updatedChats = await fetchChats();
      const currentCh = updatedChats.find(c => c.productId === product.id);
      if (currentCh) {
        setSelectedChat(currentCh);
      }
      setActiveTab("dashboard");
    }
  };

  const handleSendMessage = async () => {
    if (!selectedChat || !chatMessageText) return;
    const txt = chatMessageText;
    setChatMessageText("");
    
    // Optimistically add
    setSelectedChat(prev => {
      if(!prev) return null;
      return {
        ...prev,
        messages: [...prev.messages, { sender: "You", text: txt, timestamp: new Date().toISOString() }]
      };
    });

    await sendChatMessage(selectedChat.productId, txt);
    setTimeout(async () => {
      const refreshed = await fetchChats();
      const match = refreshed.find(c => c.id === selectedChat.id);
      if (match) setSelectedChat(match);
    }, 1500);
  };

  const toggleWishlist = (productId: string) => {
    setWishlist(prev => 
      prev.includes(productId) ? prev.filter(id => id !== productId) : [...prev, productId]
    );
  };

  const selectProductDetail = async (product: Product) => {
    setSelectedProduct(product);
    setActiveDetailsImageIndex(0);
    setDetailsRotateAngle(0);
    setActiveTab("details");
    
    // Load AI exchange candidate matches
    const matchRes = await requestAIMatches(product.id);
    if (matchRes.success && matchRes.matches) {
      setAiMatchesList(matchRes.matches);
    }
  };

  const handleAdminVerify = async (prodId: string) => {
    setAdminVerificationLoading(prodId);
    const ok = await triggerAdminAction("verify", prodId);
    setAdminVerificationLoading(null);
    if (ok) {
      loadAllData();
      appendNotification(`Verified listing ID: ${prodId}`);
    }
  };

  const handleAdminFlagDelete = async (prodId: string) => {
    const ok = await triggerAdminAction("delete", prodId);
    if (ok) {
      loadAllData();
      appendNotification(`Flagged and deleted listing ID: ${prodId}`);
    }
  };

  // Filter & Sort Logic
  const filteredProducts = products.filter(p => {
    if (filterCategory !== "All" && p.category !== filterCategory) return false;
    if (filterCondition !== "All" && p.condition !== filterCondition) return false;
    if (filterExchange && !p.exchangeAvailable) return false;
    if (p.price > filterPrice) return false;
    return true;
  }).sort((a, b) => {
    if (sortBy === "lowest") return a.price - b.price;
    if (sortBy === "highest") return b.price - a.price;
    if (sortBy === "popularity") return b.sellerRating - a.sellerRating;
    return new Date(b.dateAdded).getTime() - new Date(a.dateAdded).getTime(); // newest first
  });

  return (
    <div className="min-h-screen bg-slate-50 font-sans flex flex-col text-slate-800">
      
      {/* 1. HEADER SECTION (Professional Polish Theme) */}
      <header className="sticky top-0 z-50 h-20 bg-white border-b border-slate-200 px-4 md:px-8 flex items-center justify-between shrink-0 shadow-sm">
        <div className="flex items-center gap-4 lg:gap-10">
          <div 
            onClick={() => setActiveTab("home")}
            className="text-2xl font-black tracking-tighter flex items-center gap-2 cursor-pointer"
          >
            <div className="w-10 h-10 bg-[#0F766E] rounded-xl flex items-center justify-center text-white text-xl font-display">R</div>
            <span className="text-[#0F766E] font-display hidden sm:inline">RENEWEX</span>
          </div>
          
          <nav className="hidden md:flex gap-6 lg:gap-8 text-sm font-semibold text-slate-600">
            <button 
              onClick={() => setActiveTab("home")} 
              className={`pb-1 transition-colors ${activeTab === "home" ? "text-[#0F766E] border-b-2 border-[#0F766E]" : "hover:text-[#0F766E]"}`}
            >
              Home
            </button>
            <button 
              onClick={() => { setActiveTab("catalog"); setFilterExchange(true); }} 
              className={`pb-1 transition-colors ${activeTab === "catalog" && filterExchange ? "text-[#0F766E] border-b-2 border-[#0F766E]" : "hover:text-[#0F766E]"}`}
            >
              Exchange Hub
            </button>
            <button 
              onClick={() => { setActiveTab("catalog"); setFilterExchange(false); }} 
              className={`pb-1 transition-colors ${activeTab === "catalog" && !filterExchange ? "text-[#0F766E] border-b-2 border-[#0F766E]" : "hover:text-[#0F766E]"}`}
            >
              Marketplace
            </button>
            <button 
              onClick={() => { setActiveTab("sell"); setSellStep(1); }} 
              className={`pb-1 transition-colors ${activeTab === "sell" ? "text-[#0F766E] border-b-2 border-[#0F766E]" : "hover:text-[#0F766E]"}`}
            >
              Sell & Appraise
            </button>
            <button 
              onClick={() => setActiveTab("rewards")} 
              className={`pb-1 transition-colors ${activeTab === "rewards" ? "text-[#0F766E] border-b-2 border-[#0F766E]" : "hover:text-[#0F766E]"}`}
            >
              Rewards Program
            </button>
            <button 
              onClick={() => setActiveTab("about-contact")} 
              className={`pb-1 transition-colors ${activeTab === "about-contact" ? "text-[#0F766E] border-b-2 border-[#0F766E]" : "hover:text-[#0F766E]"}`}
            >
              Support Center
            </button>
          </nav>
        </div>

        {/* Header Right Action Area */}
        <div className="flex items-center gap-3 md:gap-6">
          <div className="hidden lg:flex items-center gap-2 bg-slate-100 rounded-full px-4 py-2 w-64 border border-transparent focus-within:border-teal-400">
            <Search className="w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search products to exchange..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  performSearch(searchQuery);
                  setActiveTab("catalog");
                }
              }}
              className="bg-transparent text-xs outline-none w-full"
            />
            {searchQuery && (
              <X className="w-3.5 h-3.5 text-slate-400 cursor-pointer" onClick={() => { setSearchQuery(""); performSearch(""); }} />
            )}
          </div>

          <button 
            type="button"
            onClick={handleVoiceSearchToggle}
            title="AI Voice & Smart Search Simulation"
            className={`p-2 rounded-full transition-colors ${isVoiceSearching ? 'bg-[#EF4444] text-white animate-pulse' : 'bg-slate-100 hover:bg-slate-200 text-slate-600'}`}
          >
            <Volume2 className="w-4 h-4" />
          </button>

          {/* Sell Button CTA */}
          <button 
            onClick={() => { setActiveTab("sell"); setSellStep(1); }}
            className="flex items-center gap-1.5 bg-[#0F766E] hover:bg-[#0D625B] text-white px-3 py-1.5 rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Sell Now</span>
          </button>

          {/* User Score Badging */}
          {user && (
            <div 
              onClick={() => setActiveTab("rewards")}
              className="flex items-center gap-2 bg-[#F59E0B]/10 hover:bg-[#F59E0B]/15 cursor-pointer px-3 py-1.5 rounded-lg border border-[#F59E0B]/20 transition-all"
            >
              <span className="text-[#F59E0B] font-bold text-sm">{user.rewardPoints} XP</span>
              <div className="w-5 h-5 bg-[#F59E0B] rounded-full flex items-center justify-center text-white">
                <Award className="w-3.5 h-3.5" />
              </div>
            </div>
          )}

          {/* Dashboard Hub Trigger */}
          <button 
            onClick={() => setActiveTab("dashboard")}
            className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 p-2 md:px-3 md:py-1.5 rounded-xl transition-all"
          >
            <User className="w-4 h-4 text-slate-600" />
            <span className="text-xs font-bold text-slate-700 hidden sm:inline">My Hub</span>
          </button>

          {/* Admin Backstage Switch */}
          <button 
            onClick={() => setActiveTab("admin")}
            className="p-2 bg-[#0F766E]/10 hover:bg-[#0F766E]/20 text-[#0F766E] font-bold rounded-lg text-xs"
          >
            Admin Panel
          </button>
        </div>
      </header>

      {/* ACTIVE SCREEN / TAB DISPLAY */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8 flex flex-col gap-8">
        
        {/* VOICE SEARCH LISTENING BOX */}
        {isVoiceSearching && (
          <div className="bg-[#EF4444]/10 border border-[#EF4444]/20 rounded-2xl p-4 text-center animate-bounce flex items-center justify-center gap-3">
            <span className="w-2.5 h-2.5 bg-red-600 rounded-full animate-ping"></span>
            <span className="text-sm font-semibold text-red-700">AI Intelligent Search: "{voiceQuery}"</span>
          </div>
        )}

        {/* ==================== A. HOME PAGE ==================== */}
        {activeTab === "home" && (
          <div className="space-y-12 animate-fade-in">
            
            {/* HERO BANNER SECTION */}
            <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-gradient-to-br from-[#0F766E] to-[#14B8A6] rounded-[24px] p-8 md:p-12 flex flex-col justify-center text-white relative overflow-hidden shadow-xl">
                <div className="relative z-10 space-y-4 max-w-lg">
                  <span className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold tracking-wider uppercase font-mono">
                    🌳 Sustainable Circular Trade-in
                  </span>
                  <h1 className="text-4xl md:text-5xl font-black leading-tight tracking-tight font-poppins">
                    Exchange Old.<br />Upgrade Smart.
                  </h1>
                  <p className="text-white/80 text-base md:text-lg">
                    Sell, exchange, and discover incredible premium certified-refurbished products while racking up high-tier discount loyalty reward points.
                  </p>
                  <div className="flex gap-4 pt-4 flex-wrap">
                    <button 
                      onClick={() => { setSellStep(1); setActiveTab("sell"); }}
                      className="bg-white hover:bg-slate-50 text-[#0F766E] px-6 py-3 rounded-xl font-bold text-sm shadow-lg transition-transform active:scale-95"
                    >
                      Start Selling Pro
                    </button>
                    <button 
                      onClick={() => { setFilterExchange(false); setActiveTab("catalog"); }}
                      className="bg-transparent border border-white/40 hover:bg-white/10 px-6 py-3 rounded-xl font-bold text-sm transition-all"
                    >
                      Explore Products
                    </button>
                  </div>
                </div>
                {/* Visual Accent representation */}
                <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none">
                  <ArrowRightLeft className="w-80 h-80" />
                </div>
              </div>

              {/* Home Widget Panel */}
              <div className="bg-white border border-slate-200 rounded-[24px] p-6 shadow-sm flex flex-col justify-between">
                <div>
                  <h3 className="text-lg font-bold mb-2 flex items-center justify-between">
                    <span>AI Valuation Engine</span>
                    <span className="text-[10px] bg-emerald-100 text-[#0F766E] font-bold px-2 py-0.5 rounded-full uppercase">REAL TIME</span>
                  </h3>
                  <p className="text-slate-500 text-xs mb-4">
                    Drop some basic specs of your device and get a pricing matrix instant appraisal powered by Gemini 3.5.
                  </p>
                </div>
                
                <div className="space-y-4">
                  <div 
                    onClick={() => { setSellStep(1); setActiveTab("sell"); }}
                    className="p-4 bg-slate-50 rounded-xl border border-dashed border-slate-300 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-[#14B8A6]/5 transition-all group"
                  >
                    <Upload className="w-8 h-8 text-slate-400 mb-2 group-hover:text-[#14B8A6] transition-colors" />
                    <span className="text-xs font-semibold text-slate-700">Scan or Type Product Specifications</span>
                    <span className="text-[10px] text-slate-400">Get suggested market resell values</span>
                  </div>

                  <div className="space-y-2 border-t border-slate-100 pt-3">
                    <div className="flex justify-between text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                      <span>Live Activity Log</span>
                      <span className="text-[#14B8A6] cursor-pointer" onClick={() => setActiveTab("rewards")}>Levels</span>
                    </div>
                    {/* Live micro log */}
                    <div className="flex items-center gap-3 p-2 bg-slate-50 rounded-lg">
                      <div className="w-8 h-8 bg-white rounded-md border border-slate-200 flex items-center justify-center text-xs">📱</div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold truncate">iPhone 13 Pro 256GB</p>
                        <p className="text-[10px] text-slate-500">Suggested: ₹39,000 - ₹45,000</p>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-600">+100 XP</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* QUICK CATEGORIES SECTION */}
            <section className="space-y-4">
              <div className="flex justify-between items-baseline">
                <h3 className="text-xl font-bold text-slate-800">Browse Live Categories</h3>
                <span className="text-xs text-[#0F766E] font-semibold cursor-pointer hover:underline" onClick={() => setActiveTab("catalog")}>View All</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
                {["Smartphones", "Laptops", "Fashion", "Accessories", "Home Decor", "Lifestyle", "Gaming", "Electronics"].map((cat, idx) => (
                  <div 
                    key={cat}
                    onClick={() => { setFilterCategory(cat); setActiveTab("catalog"); }}
                    className="bg-white hover:bg-slate-50 border border-slate-200 rounded-2xl p-4 text-center cursor-pointer hover:shadow-md transition-all group"
                  >
                    <div className="text-2xl mb-2 group-hover:scale-110 transition-transform">
                      {cat === "Smartphones" ? "📱" : cat === "Laptops" ? "💻" : cat === "Fashion" ? "👕" : cat === "Accessories" ? "🎧" : cat === "Home Decor" ? "🛋️" : cat === "Lifestyle" ? "🕶️" : cat === "Gaming" ? "🎮" : "📺"}
                    </div>
                    <span className="text-xs font-bold text-slate-700 block">{cat}</span>
                    <span className="text-[10px] text-slate-400">Standard item pool</span>
                  </div>
                ))}
              </div>
            </section>

            {/* HOW IT WORKS SECTION (Interactive graphics) */}
            <section className="bg-white border border-slate-200 rounded-[24px] p-8 shadow-sm space-y-6">
              <div className="text-center max-w-xl mx-auto space-y-2">
                <h3 className="text-2xl font-bold">Circular Lifecycle in 4 Steps</h3>
                <p className="text-slate-500 text-sm">Our platform uses AI grading and verified instant escrow offset options to make exchanges effortless.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
                {[
                  { step: "01", title: "List Your Product", desc: "Upload snaps & let Gemini model auto-valuate standard values." },
                  { step: "02", title: "Choose Trade style", desc: "Select direct resell or browse matching swap opportunities." },
                  { step: "03", title: "Approve Offset Cash", desc: "Negotiated offset values are secured instantly inside escrow." },
                  { step: "04", title: "Claim Extra Rewards", desc: "Unlock premium membership tiers, rewards, & free shipping coupons!" }
                ].map((item, idx) => (
                  <div key={item.step} className="p-4 rounded-xl hover:bg-slate-50 transition-colors relative space-y-2 border border-slate-100">
                    <span className="text-3xl font-black text-[#14B8A6]/20 font-mono block">{item.step}</span>
                    <h4 className="font-bold text-sm text-slate-800">{item.title}</h4>
                    <p className="text-xs text-slate-500">{item.desc}</p>
                    {idx < 3 && <ChevronRight className="hidden md:block w-5 h-5 text-slate-300 absolute -right-3 top-1/2 -translate-y-1/2" />}
                  </div>
                ))}
              </div>
            </section>

            {/* FEATURED DYNAMIC PRODUCTS GRID */}
            <section className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-2xl font-bold tracking-tight text-slate-800">Popular Swaps & Listing Room</h3>
                  <p className="text-xs text-slate-500">Live updated just now. Click quick-view or trigger trade requests instantly.</p>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => { setFilterExchange(true); setActiveTab("catalog"); }}
                    className="bg-emerald-50 text-[#0F766E] border border-emerald-200 hover:bg-emerald-100 px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
                  >
                    Exchanges Only
                  </button>
                  <button 
                    onClick={() => { setFilterCategory("All"); setActiveTab("catalog"); }}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
                  >
                    View Full Catalog
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {products.slice(0, 4).map((p) => (
                  <div 
                    key={p.id}
                    onClick={() => selectProductDetail(p)}
                    className="bg-white rounded-[20px] p-4 border border-slate-200/60 hover:border-slate-300 shadow-sm hover:shadow-md flex flex-col group cursor-pointer transition-all"
                  >
                    <div className="aspect-square bg-slate-100 rounded-xl mb-4 overflow-hidden relative">
                      <img 
                        src={p.image} 
                        alt={p.title} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                      />
                      {p.exchangeAvailable && (
                        <span className="absolute top-2 left-2 bg-[#0F766E] text-white text-[9px] font-black uppercase tracking-wider px-2 py-1 rounded">
                          🔄 SWAP READY
                        </span>
                      )}
                      {p.isVerified && (
                        <span className="absolute top-2 right-2 bg-emerald-500 text-white p-1 rounded-full" title="RenewEx Gold Verified Product">
                          <ShieldCheck className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </div>

                    <div className="flex-1 flex flex-col justify-between">
                      <div className="space-y-1">
                        <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                          <span>{p.category}</span>
                          <span className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded text-[9px]">{p.condition}</span>
                        </div>
                        <h4 className="text-sm font-bold text-slate-800 line-clamp-1 group-hover:text-[#0F766E] transition-colors">{p.title}</h4>
                      </div>

                      <div className="mt-2 space-y-2">
                        <div className="flex items-baseline gap-2">
                          <span className="text-lg font-black text-[#0F766E]">₹{p.price.toLocaleString('en-IN')}</span>
                          <span className="text-xs text-slate-400 line-through">₹{p.originalPrice.toLocaleString('en-IN')}</span>
                        </div>

                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px]">
                          <span className="text-slate-500">📍 {p.location}</span>
                          <span className="text-[#F59E0B] font-bold">+{p.rewardPoints} PTS</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* REWARD LOYALTY SUMMARY BLOCK */}
            <section className="bg-gradient-to-r from-amber-500 to-orange-500 rounded-[24px] p-6 text-white flex flex-col md:flex-row justify-between items-center gap-6 shadow-lg">
              <div className="space-y-2 text-center md:text-left">
                <h4 className="text-2xl font-black font-poppins">Earn More With Every Cycle</h4>
                <p className="text-white/90 text-sm max-w-xl">
                  Daily Check-ins, listings publication, and verified swaps propel your status from Bronze up to Diamond tier to unlock zero-negotiation platform fees.
                </p>
              </div>
              <div className="flex gap-4">
                <button 
                  onClick={handleClaimDaily}
                  className="bg-white text-orange-600 font-bold px-5 py-2.5 rounded-xl text-xs shadow hover:bg-slate-50 transition-all"
                >
                  Daily Check-In (+5 PTS)
                </button>
                <button 
                  onClick={() => setActiveTab("rewards")}
                  className="bg-transparent border border-white/30 hover:bg-white/10 text-white font-bold px-5 py-2.5 rounded-xl text-xs transition-all"
                >
                  View Tier Benefits
                </button>
              </div>
            </section>

            {/* TESTIMONIALS */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { name: "Robert Davies", review: "Successfully traded my older iPad for a Nintendo Switch OLED in less than 3 days. Fast escrow and high-quality appraisal rating.", rating: 5, deal: "Samsung Tab 🔄 Switch" },
                { name: "Meera Patel", review: "The Gemini value estimator gave me the courage to trade. Plus, I earned 200 referral credits next day!", rating: 5, deal: "Fujifilm retro camera 🔄 accessories" },
                { name: "Darnell Jackson", review: "No lowballers or annoying spouts. The AI escrow rules and matching offset index keeps everything straightforward.", rating: 4, deal: "Keychron mechanical board sale" }
              ].map((t, idx) => (
                <div key={idx} className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-3">
                  <div className="flex items-center gap-1 text-[#F59E0B]">
                    {"★".repeat(t.rating)}
                  </div>
                  <p className="text-xs text-slate-600 italic">"{t.review}"</p>
                  <div className="flex justify-between items-center text-[10px] text-slate-400">
                    <span className="font-bold text-slate-700">{t.name}</span>
                    <span className="bg-slate-100 px-2 py-0.5 rounded text-slate-600">{t.deal}</span>
                  </div>
                </div>
              ))}
            </section>

            {/* NEWSLETTER */}
            <section className="bg-slate-900 text-white rounded-[24px] p-8 md:p-12 text-center max-w-3xl mx-auto space-y-4">
              <h4 className="text-xl md:text-2xl font-bold">Never Miss a Premium Drop</h4>
              <p className="text-slate-400 text-xs sm:text-sm">Get real-time updates when nearby users post exchange desires matching your profile interests.</p>
              <div className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto">
                <input 
                  type="email" 
                  placeholder="Enter your email" 
                  className="bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-teal-400 flex-1"
                />
                <button 
                  onClick={() => alert("Successfully subscribed to RenewEx alerts!")}
                  className="bg-[#14B8A6] hover:bg-[#0F766E] text-white font-bold px-6 py-2.5 rounded-xl text-xs transition-colors"
                >
                  Notify Me
                </button>
              </div>
            </section>

          </div>
        )}

        {/* ==================== B. PRODUCT CATALOG PAGE ==================== */}
        {activeTab === "catalog" && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold tracking-tight">Active Listings Room</h2>
                <p className="text-xs text-slate-500">Live peer-to-peer verified products. Try AI Smart Search for intelligent match filters.</p>
              </div>
              
              {/* Category selector pill bar */}
              <div className="flex gap-1.5 overflow-x-auto pb-1 max-w-full">
                {["All", "Smartphones", "Laptops", "Fashion", "Accessories", "Home Decor", "Lifestyle", "Gaming"].map(cat => (
                  <button
                    key={cat}
                    onClick={() => setFilterCategory(cat)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${filterCategory === cat ? "bg-[#0F766E] text-white" : "bg-white hover:bg-slate-100 text-slate-600 border border-slate-200"}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* ADVANCED MULTI-FILTERING GRID */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              
              {/* Left filter side rail */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6 h-fit sticky top-24">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <span className="text-xs font-bold text-slate-700 uppercase tracking-widest flex items-center gap-1">
                    <Filter className="w-3.5 h-3.5" /> Filters
                  </span>
                  <button 
                    onClick={() => {
                      setFilterCategory("All");
                      setFilterCondition("All");
                      setFilterExchange(false);
                      setFilterPrice(150000);
                      setSearchQuery("");
                    }}
                    className="text-[10px] text-slate-400 hover:text-red-500 font-bold"
                  >
                    Reset All
                  </button>
                </div>

                {/* Pricing constraint */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs font-bold text-slate-600">
                    <span>Max Price</span>
                    <span className="text-[#0F766E] font-mono font-bold bg-[#0F766E]/10 border border-[#0F766E]/20 px-2 py-0.5 rounded-md shadow-xs select-none transition-all hover:scale-105">₹{filterPrice.toLocaleString('en-IN')}</span>
                  </div>
                  <input 
                    type="range" 
                    min="1000" 
                    max="150000" 
                    step="1000"
                    value={filterPrice}
                    onChange={(e) => setFilterPrice(Number(e.target.value))}
                    className="w-full accent-[#0F766E]"
                  />
                </div>

                {/* Condition rating constraint */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-600 block">Required Condition</label>
                  <select 
                    value={filterCondition} 
                    onChange={(e) => setFilterCondition(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-700 outline-none"
                  >
                    <option value="All">All Grades</option>
                    <option value="Excellent">Excellent (Like New)</option>
                    <option value="Good">Good (Minor Marks)</option>
                    <option value="Fair">Fair (Slight Wear)</option>
                  </select>
                </div>

                {/* Instant Exchange Ready Indicator toggle */}
                <div className="flex items-center justify-between py-2 border-t border-b border-slate-100">
                  <span className="text-xs font-bold text-slate-600">Exchange Pool Available</span>
                  <input 
                    type="checkbox" 
                    checked={filterExchange}
                    onChange={(e) => setFilterExchange(e.target.checked)}
                    className="w-4 h-4 accent-[#0F766E] cursor-pointer"
                  />
                </div>

                {/* Sorting choices */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-600 block">Sort Parameters</label>
                  <select 
                    value={sortBy} 
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-700 outline-none"
                  >
                    <option value="newest">Newest First</option>
                    <option value="lowest">Price: Low to High</option>
                    <option value="highest">Price: High to Low</option>
                    <option value="popularity">Popularity / Rating</option>
                  </select>
                </div>

                {/* Recent smart searches tracker */}
                <div className="space-y-2 border-b border-slate-100 pb-3">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Recent Smart Searches</span>
                  <div className="flex flex-wrap gap-1">
                    {recentSearches.map((sq, i) => (
                      <span 
                        key={i} 
                        onClick={() => { setSearchQuery(sq); performSearch(sq); }}
                        className="text-[10px] bg-slate-100 hover:bg-slate-200 px-2 py-1 rounded-md cursor-pointer block"
                      >
                        {sq}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Secure AI Digital Passport & Serial Registry Lookup */}
                <div className="space-y-3 pt-1">
                  <div className="flex items-center gap-1.5 text-slate-700">
                    <ShieldCheck className="w-4 h-4 text-[#0F766E]" />
                    <span className="text-[10px] font-black uppercase tracking-wider block text-slate-700">Public Certified Registry</span>
                  </div>
                  
                  <p className="text-[10px] text-slate-500 leading-normal">
                    Enter any verified product Serial Code, RFID, or Digital Passport ID to audit live decentralized ledger logs.
                  </p>

                  <div className="space-y-2">
                    <div className="flex gap-1.5">
                      <input 
                        type="text" 
                        placeholder="e.g. SN-KBD-MX-8920..." 
                        value={registryLookupCode}
                        onChange={(e) => setRegistryLookupCode(e.target.value)}
                        className="flex-1 bg-slate-50 border border-slate-250 rounded-xl px-2.5 py-1.5 text-[11px] font-mono outline-none focus:ring-1 focus:ring-[#0F766E]"
                      />
                      <button 
                        onClick={handleRegistryLookup}
                        disabled={isSearchingRegistry}
                        className="bg-[#0F766E] text-white hover:bg-[#0D625B] px-3.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center shrink-0"
                      >
                        {isSearchingRegistry ? (
                          <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        ) : (
                          "Check"
                        )}
                      </button>
                    </div>

                    {/* Pre-made quick copy filters for checkout testing */}
                    <div className="space-y-1">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Quick Checks:</span>
                      <div className="flex flex-wrap gap-1">
                        {["IMEI-3529381-APL-15", "RFID-LV-MINI-084"].map(p => (
                          <button
                            key={p}
                            onClick={() => { setRegistryLookupCode(p); }}
                            className="bg-slate-100 font-mono hover:bg-slate-200 text-slate-600 text-[8px] px-1.5 py-0.5 rounded transition-all"
                          >
                            {p.substring(0, 10)}...
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Registry Certificate result display overlay popover */}
                    {lookupResult && (
                      <div className="p-3 bg-slate-900 border border-[#14B8A6] rounded-xl text-[10px] text-white font-mono space-y-2.5 animate-bounce-subtle mt-2 shadow-lg relative">
                        <button 
                          onClick={() => setLookupResult(null)}
                          className="absolute top-1 right-1 bg-white/10 hover:bg-white/20 text-white rounded-full p-0.5 transition-all text-[8px]"
                        >
                          ✕
                        </button>

                        <div className="flex items-center gap-1.5 border-b border-white/10 pb-1.5 pr-4">
                          <CheckCircle className="w-4 h-4 text-emerald-400" />
                          <div className="truncate">
                            <span className="text-[7.5px] block text-emerald-400 font-bold uppercase tracking-wider leading-none">RENEWEX DIGITAL PASSPORT FOUND</span>
                            <span className="font-extrabold text-[9px] text-[#14B8A6] truncate block">{lookupResult.passportToken}</span>
                          </div>
                        </div>

                        <div className="space-y-1 text-[9px] leading-relaxed">
                          <div>
                            <span className="text-slate-400 font-bold block">ASSET IDENTIFIER:</span>
                            <span className="text-white font-black">{lookupResult.title} ({lookupResult.brand})</span>
                          </div>
                          <div>
                            <span className="text-slate-400 font-bold block bg-black/10">AUTHENTICITY METRICS:</span>
                            <div className="flex gap-2">
                              <span>Score: <strong className="text-[#14B8A6]">{lookupResult.validationScore}%</strong></span>
                              <span>Diagnostics: <strong className="text-amber-300">{lookupResult.diagnosticsScore}%</strong></span>
                            </div>
                          </div>
                          <div>
                            <span className="text-slate-400 font-bold block">LEDGER AUDIT ASSESSMENT:</span>
                            <span className="text-slate-300 text-[8.5px] font-normal leading-normal">{lookupResult.generalAssessment}</span>
                          </div>
                        </div>

                        <div className="bg-black/35 p-1.5 rounded text-center text-[8.5px] leading-tight text-teal-300 border border-[#14B8A6]/20">
                          {lookupResult.isLiveListing ? (
                            <button 
                              onClick={() => {
                                const matchedEl = products.find(p => p.id === lookupResult.productId);
                                if (matchedEl) {
                                  setSelectedProduct(matchedEl);
                                  setActiveTab("details");
                                }
                              }}
                              className="font-bold underline hover:text-white"
                            >
                              👉 Continuous verification: VIEW LIVE EXCHANGE ITEM
                            </button>
                          ) : (
                            <span>🛡️ Cryptographically signed: PASSED REGULATION checks</span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Listings room catalog cards */}
              <div className="lg:col-span-3 space-y-6">
                
                {/* Search reminder banner */}
                <div className="p-4 bg-teal-50 border border-teal-100 text-teal-800 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="text-xs font-semibold">🔍 Filter count: {filteredProducts.length} items matched matching standard requirements.</span>
                  <span className="text-[10px] text-teal-600">Secure Escrow standard guaranteed.</span>
                </div>

                {filteredProducts.length === 0 ? (
                  <div className="text-center py-16 bg-white border border-slate-200 rounded-2xl space-y-4">
                    <Trash2 className="w-12 h-12 text-slate-300 mx-auto" />
                    <h4 className="text-lg font-bold">No Match found inside database.</h4>
                    <p className="text-slate-500 text-xs">Try clearing constraints, categories or trigger manual text resets.</p>
                    <button 
                      onClick={() => {
                        setFilterCategory("All");
                        setFilterCondition("All");
                        setFilterPrice(2000);
                        setFilterExchange(false);
                        performSearch("");
                      }}
                      className="bg-[#0F766E] text-white px-4 py-2 rounded-xl text-xs font-semibold"
                    >
                      Clear All Filter Parameters
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                    {filteredProducts.map((p) => (
                      <div 
                        key={p.id}
                        onClick={() => selectProductDetail(p)}
                        className="bg-white rounded-[20px] p-4 border border-slate-200/60 shadow-xs hover:shadow-md hover:border-slate-300 cursor-pointer transition-all group flex flex-col justify-between"
                      >
                        <div>
                          <div className="aspect-square bg-slate-50 rounded-xl overflow-hidden relative mb-3">
                            <img src={p.image} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                            <div className="absolute top-2 left-2 flex flex-col gap-1 z-10">
                              {p.exchangeAvailable && (
                                <span className="bg-emerald-700 text-white text-[8px] font-bold px-1.5 py-0.5 rounded uppercase font-mono shadow-xs w-fit">
                                  Exchange Active
                                </span>
                              )}
                              {p.isValidated && (
                                <span className="bg-slate-900 border border-[#14B8A6] text-[#14B8A6] text-[8px] font-black px-1.5 py-0.5 rounded uppercase font-mono shadow-sm flex items-center gap-0.5 w-fit animate-pulse">
                                  <ShieldCheck className="w-2.5 h-2.5" /> AI Verified
                                </span>
                              )}
                            </div>
                            {p.category === "Fashion" && (p.size || p.authenticityVerified) && (
                              <div className="absolute bottom-2 left-2 flex gap-1 z-10">
                                {p.size && (
                                  <span className="bg-white/90 backdrop-blur-xs text-slate-800 text-[8px] font-black px-1.5 py-0.5 rounded border border-slate-200">
                                    Size {p.size}
                                  </span>
                                )}
                                {p.authenticityVerified && (
                                  <span className="bg-teal-600/95 text-white text-[8px] font-black px-1.5 py-0.5 rounded shadow-xs uppercase tracking-wider">
                                    Authentic ✅
                                  </span>
                                )}
                              </div>
                            )}
                            <button 
                              onClick={(e) => { e.stopPropagation(); toggleWishlist(p.id); }}
                              className="absolute top-2 right-2 bg-white/80 hover:bg-white text-slate-700 p-1.5 rounded-full shadow-xs hover:text-red-500 transition-colors"
                            >
                              <Heart className={`w-3.5 h-3.5 ${wishlist.includes(p.id) ? 'fill-red-500 text-red-500' : ''}`} />
                            </button>
                          </div>

                          <div className="space-y-1">
                            <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                              <span>{p.brand} • {p.category}</span>
                              <span className="bg-[#14B8A6]/10 text-[#0F766E] px-1.5 py-0.5 rounded text-[9px] font-bold font-mono">{p.condition}</span>
                            </div>
                            <h4 className="text-sm font-bold text-slate-800 line-clamp-2 leading-tight group-hover:text-[#0F766E] transition-colors">{p.title}</h4>
                          </div>
                        </div>

                        <div className="pt-4 mt-3 border-t border-slate-100 space-y-2">
                          <div className="flex items-baseline justify-between">
                            <div className="flex items-baseline gap-1.5">
                              <span className="text-base font-black text-[#0F766E]">₹{p.price.toLocaleString('en-IN')}</span>
                              <span className="text-[10px] text-slate-400 line-through">₹{p.originalPrice.toLocaleString('en-IN')}</span>
                            </div>
                            <span className="text-[#F59E0B] text-[10px] font-bold">+{p.rewardPoints} PTS</span>
                          </div>

                          <div className="flex items-center justify-between text-[10px] text-slate-400">
                            <span>📍 {p.location}</span>
                            <span className="bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100 flex items-center gap-0.5" title="Seller Star credibility rating">
                              ★ {p.sellerRating} • {p.sellerName.split(' ')[0]}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ==================== C. PRODUCT DETAILS PAGE ==================== */}
        {activeTab === "details" && selectedProduct && (
          <div className="bg-white border border-slate-200 rounded-[24px] p-6 md:p-8 shadow-sm space-y-8 animate-fade-in">
            <button 
              onClick={() => setActiveTab("catalog")} 
              className="text-xs text-slate-500 hover:text-[#0F766E] font-bold flex items-center gap-1"
            >
              ← Back to Catalog
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              {/* Product Gallery Section */}
              <div className="space-y-4">
                <div className="aspect-square bg-slate-50 rounded-[20px] overflow-hidden border border-slate-100 relative shadow-sm flex items-center justify-center">
                  <img 
                    src={selectedProduct.image} 
                    alt={selectedProduct.title} 
                    style={{ transform: `rotate(${detailsRotateAngle}deg)` }}
                    className="w-full h-full object-cover transition-transform duration-300"
                  />
                  {selectedProduct.exchangeAvailable && (
                    <span className="absolute top-4 left-4 bg-[#0F766E] text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest shadow">
                      Instant Exchange Option Included
                    </span>
                  )}
                  {detailsRotateAngle !== 0 && (
                    <div className="absolute bottom-4 left-4 bg-slate-900/80 text-white text-[10px] px-2 py-1 rounded">
                      Rotated {detailsRotateAngle}° View
                    </div>
                  )}
                </div>

                {/* Multiple image views zoom simulator & 360° interactive selector */}
                <div className="flex items-center justify-between py-1 bg-slate-50 rounded-xl px-3 border border-slate-100">
                  <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Asset Angle Inspector</span>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setDetailsRotateAngle(0)}
                      className="bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 px-3 py-1 rounded text-xs font-bold"
                    >
                      Front Angle
                    </button>
                    <button 
                      onClick={() => setDetailsRotateAngle(180)}
                      className="bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 px-3 py-1 rounded text-xs font-bold"
                    >
                      360° Reverse
                    </button>
                    <button 
                      onClick={() => setDetailsRotateAngle(prev => (prev + 90) % 360)}
                      className="bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 px-3 py-1 rounded text-xs font-bold"
                    >
                      Rotate Right
                    </button>
                  </div>
                </div>
              </div>

              {/* Product Description details */}
              <div className="space-y-6">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="bg-[#14B8A6]/10 text-[#0F766E] px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider font-mono">
                      Category: {selectedProduct.category}
                    </span>
                    <span className="bg-amber-100 text-amber-800 px-2.5 py-1 rounded-md text-xs font-bold uppercase">
                      Grade: {selectedProduct.condition}
                    </span>
                  </div>
                  <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-850 leading-tight">
                    {selectedProduct.title}
                  </h3>
                  <div className="flex items-center gap-1 text-slate-400 text-xs">
                    <span>📍 Bay Area ESCROW verified location</span>
                    <span>•</span>
                    <span className="text-emerald-600 font-bold">In Stock</span>
                  </div>
                </div>

                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-2">
                  <div className="flex items-baseline gap-3">
                    <span className="text-3xl font-black text-[#0F766E]">₹{selectedProduct.price.toLocaleString('en-IN')}</span>
                    <span className="text-slate-400 line-through font-mono">₹{selectedProduct.originalPrice.toLocaleString('en-IN')}</span>
                    <span className="text-[#F59E0B] text-xs font-bold tracking-tight bg-amber-50 px-2 py-1 rounded-full uppercase">
                      +{selectedProduct.rewardPoints} Loyalty Points eligible
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">Escrow verification holds offset funds completely secure until item arrives verified.</p>
                </div>

                {/* Seller Bio and rating feedback */}
                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full font-bold bg-[#14B8A6]/10 text-[#0F766E] flex items-center justify-center border border-[#14B8A6]/20">
                      {selectedProduct.sellerName.charAt(0)}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800">{selectedProduct.sellerName} (Verified Partner)</p>
                      <p className="text-[10px] text-slate-400">Response standard time: instant within 30 min</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center text-[#F59E0B] text-xs font-bold">
                      ★ {selectedProduct.sellerRating} / 5.0
                    </div>
                    <span className="text-[9px] bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded-full font-bold uppercase">Escrow Trusted</span>
                  </div>
                </div>

                {/* Main Product Specs information */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Description & Specifications</h4>
                  <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                    {selectedProduct.description}
                  </p>
                </div>

                {/* Fashion specific attributes */}
                {(selectedProduct.size || selectedProduct.material || selectedProduct.gender || selectedProduct.authenticityVerified) && (
                  <div className="p-4 bg-[#0F766E]/5 border border-[#0F766E]/10 rounded-xl space-y-2">
                    <h5 className="text-[10px] font-bold text-[#0F766E] uppercase tracking-wider block">✨ Fashion & Material Audit Metadata</h5>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {selectedProduct.size && (
                        <div className="bg-white p-2 border border-slate-105 rounded-lg text-center">
                          <span className="text-[9px] text-slate-400 font-bold block uppercase">Size</span>
                          <span className="text-xs font-semibold text-slate-800">{selectedProduct.size}</span>
                        </div>
                      )}
                      {selectedProduct.material && (
                        <div className="bg-white p-2 border border-slate-105 rounded-lg text-center">
                          <span className="text-[9px] text-slate-400 font-bold block uppercase">Material</span>
                          <span className="text-xs font-semibold text-slate-800">{selectedProduct.material}</span>
                        </div>
                      )}
                      {selectedProduct.gender && (
                        <div className="bg-white p-2 border border-slate-105 rounded-lg text-center">
                          <span className="text-[9px] text-slate-400 font-bold block uppercase">Segment</span>
                          <span className="text-xs font-semibold text-slate-800">{selectedProduct.gender}</span>
                        </div>
                      )}
                      {selectedProduct.authenticityVerified !== undefined && (
                        <div className="bg-white p-2 border border-slate-105 rounded-lg text-center col-span-1">
                          <span className="text-[9px] text-slate-400 font-bold block uppercase">Authenticity</span>
                          <span className={`text-[9px] font-black uppercase inline-block px-1.5 py-0.5 rounded ${selectedProduct.authenticityVerified ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-500"}`}>
                            {selectedProduct.authenticityVerified ? "Verified ✅" : "Self-declared"}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Certified Digital Passport Display for Buyers */}
                {selectedProduct.isValidated && (
                  <div className="p-4 bg-slate-900 text-white rounded-2xl border border-teal-500/50 space-y-3.5 shadow-sm">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <div className="bg-[#14B8A6]/20 p-1.5 rounded-lg border border-[#14B8A6]/30 text-[#14B8A6]">
                          <ShieldCheck className="w-5 h-5 animate-pulse" />
                        </div>
                        <div>
                          <span className="text-[9px] text-[#14B8A6] font-extrabold uppercase tracking-widest block font-mono">RENEWEX AI VERIFIED DIGITAL PASSPORT</span>
                          <span className="text-xs font-black font-mono tracking-wide text-teal-300">{selectedProduct.passportToken || "RE-VAL-SECURED"}</span>
                        </div>
                      </div>
                      <span className="bg-emerald-500/15 text-emerald-300 border border-emerald-500/20 text-[8px] font-black uppercase font-mono px-2 py-0.5 rounded">
                        GENUINE VALIDATED
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-center text-xs">
                      <div className="bg-white/5 p-2 rounded-xl flex flex-col justify-center">
                        <span className="text-[8px] text-slate-400 block font-bold uppercase tracking-wide">Authenticity Score</span>
                        <span className="text-sm font-black font-mono text-[#14B8A6]">{selectedProduct.validationScore || 95}%</span>
                      </div>
                      <div className="bg-white/5 p-2 rounded-xl flex flex-col justify-center">
                        <span className="text-[8px] text-slate-400 block font-bold uppercase tracking-wide">Diagnostics Score</span>
                        <span className="text-sm font-black font-mono text-amber-300">
                          {selectedProduct.validationReport?.diagnosticsScore || 92}%
                        </span>
                      </div>
                      <div className="bg-white/5 p-2 rounded-xl flex flex-col justify-center font-mono">
                        <span className="text-[8px] text-slate-400 block font-bold uppercase tracking-wide">Device Status</span>
                        <span className="text-[10px] font-black text-emerald-300 uppercase">PASSED APPROVED</span>
                      </div>
                    </div>

                    {selectedProduct.serialNumber && (
                      <div className="bg-black/30 px-3 py-1.5 rounded-xl flex justify-between items-center text-[10px] font-mono text-slate-350">
                        <span className="font-bold">REGISTERED SERIAL / IMEI ID:</span>
                        <span className="font-black text-white">{selectedProduct.serialNumber}</span>
                      </div>
                    )}

                    {selectedProduct.validationReport?.auditLogs && selectedProduct.validationReport.auditLogs.length > 0 && (
                      <div className="space-y-1.5 bg-black/40 p-3 rounded-xl text-[9px] font-mono leading-normal text-slate-350">
                        <span className="text-slate-400 font-bold uppercase block tracking-wider mb-1 line-clamp-1 border-b border-white/5 pb-1">🤖 AI Validation Audit Trails:</span>
                        {selectedProduct.validationReport.auditLogs.map((logStr: string, idx: number) => (
                          <div key={idx} className="flex gap-1.5 items-start">
                            <span className="text-teal-400 font-bold">✔</span>
                            <span className="flex-1">{logStr}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Action panel triggers */}
                <div className="pt-4 border-t border-slate-100 space-y-4">
                  {selectedProduct.exchangeAvailable ? (
                    <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl space-y-3">
                      <h4 className="text-xs font-bold text-emerald-800 uppercase tracking-wider flex items-center gap-1.5">
                        <ArrowRightLeft className="w-4 h-4" /> Propose Trade & Cash Offset Option
                      </h4>
                      <p className="text-[11px] text-emerald-600 leading-tight">
                        Offer your own product in partial-exchange for this unit! Specify any dynamic offset cash amount you want to pay or receive.
                      </p>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input 
                          type="text" 
                          placeholder="Your available offer item eg. Logitech MX Mouse" 
                          value={userExchangeOfferedProduct}
                          onChange={(e) => setUserExchangeOfferedProduct(e.target.value)}
                          className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700 outline-none flex-1"
                        />
                        <div className="flex items-center bg-white border border-slate-200 rounded-xl px-3 py-2 shrink-0">
                          <span className="text-[10px] font-bold text-slate-400 mr-1">₹</span>
                          <input 
                            type="number" 
                            placeholder="Cash offset" 
                            value={exchangeOffsetCash}
                            onChange={(e) => setExchangeOffsetCash(e.target.value)}
                            className="bg-transparent text-xs text-slate-700 outline-none w-16 font-mono"
                          />
                        </div>
                        <button 
                          onClick={() => handleSendExchangeProposal(selectedProduct)}
                          className="bg-[#0F766E] hover:bg-[#0F766E]/90 text-white font-bold px-4 py-2 rounded-xl text-xs whitespace-nowrap active:scale-95 transition-transform"
                        >
                          Submit Exchange
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="text-[11px] text-slate-500 bg-amber-50 p-3.5 rounded-lg border border-amber-100 italic">
                      Note: Seller specified direct-resell only for this commodity. Standard escrow safety policy applies.
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2.5">
                    <button 
                      onClick={() => handleBuyNow(selectedProduct)}
                      className="bg-[#14B8A6] hover:bg-[#0F766E] text-white font-bold px-8 py-3 rounded-xl text-xs flex-1 transition-all flex items-center justify-center gap-2"
                    >
                      <DollarSign className="w-4 h-4" /> Direct Buy Now for ₹{selectedProduct.price.toLocaleString('en-IN')}
                    </button>
                    <button 
                      onClick={() => handleStartChat(selectedProduct)}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-4 py-3 rounded-xl text-xs flex items-center justify-center gap-1.5"
                    >
                      <MessageSquare className="w-4 h-4 text-slate-500" /> Chat With {selectedProduct.sellerName.split(' ')[0]}
                    </button>
                    <button 
                      onClick={() => toggleWishlist(selectedProduct.id)}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-700 p-3 rounded-xl text-xs"
                    >
                      <Heart className={`w-4 h-4 ${wishlist.includes(selectedProduct.id) ? 'fill-red-500 text-red-500' : ''}`} />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* AI Recommendation System */}
            {aiMatchesList.length > 0 && (
              <div className="border-t border-slate-100 pt-6 space-y-4">
                <h4 className="text-sm font-bold text-slate-700 uppercase tracking-widest flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-amber-500" /> AI Suggested Platform Exchange Matches
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {aiMatchesList.map(({ product, compatibilityScore }) => (
                    <div 
                      key={product.id}
                      onClick={() => selectProductDetail(product)}
                      className="bg-slate-50 hover:bg-white hover:shadow border border-slate-200 rounded-xl p-3.5 cursor-pointer transition-all flex gap-3"
                    >
                      <img src={product.image} alt={product.title} className="w-12 h-12 object-cover rounded-lg shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-slate-800 truncate">{product.title}</p>
                        <p className="text-[10px] text-slate-500">₹{product.price.toLocaleString('en-IN')} • {product.condition}</p>
                        <span className="text-[9px] bg-emerald-100 text-emerald-800 font-bold font-mono px-1.5 py-0.5 rounded block w-fit mt-1">
                          Compatibility: {compatibilityScore}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ==================== D. SELL PRODUCT PAGE (Multi-Step Form) ==================== */}
        {activeTab === "sell" && (
          <div className="bg-white border border-slate-200 rounded-[24px] p-6 md:p-8 shadow-sm max-w-2xl mx-auto space-y-6 animate-fade-in">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold tracking-tight">Create Listing & Get AI Appraisal</h2>
              <p className="text-xs text-slate-500">Provide product specifications. Gemini 3.5 will estimate the fair appraisal values instantly.</p>
            </div>

            {/* Form Step Status Indicator bar */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              {[1, 2, 3, 4, 5].map((st) => (
                <div key={st} className="flex items-center gap-1">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs ${sellStep >= st ? "bg-[#0F766E] text-white" : "bg-slate-100 text-slate-400"}`}>
                    {st}
                  </div>
                  <span className="text-[10px] font-bold text-slate-400 hidden sm:inline">
                    {st === 1 ? "Images" : st === 2 ? "Specs" : st === 3 ? "Trade Option" : st === 4 ? "Appraisal" : "Publish"}
                  </span>
                </div>
              ))}
            </div>

            {/* STEP 1: Upload Images */}
            {sellStep === 1 && (
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest text-center">Step 1: Upload Product Images</h4>
                
                <div 
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => document.getElementById("productImageUploadInput")?.click()}
                  className={`p-8 border-2 border-dashed rounded-2xl text-center cursor-pointer transition-all space-y-4 ${
                    isDragging ? "border-[#0F766E] bg-teal-50" : "border-slate-350 bg-slate-50 hover:bg-slate-100"
                  }`}
                >
                  <input 
                    type="file" 
                    id="productImageUploadInput" 
                    accept="image/*" 
                    onChange={handleImageFileChange} 
                    className="hidden" 
                  />
                  {sellForm.image ? (
                    <div className="space-y-3" onClick={(e) => e.stopPropagation()}>
                      <div className="relative max-h-48 w-fit mx-auto rounded-xl overflow-hidden shadow-sm border border-slate-200 bg-slate-100 flex items-center justify-center">
                        <img src={sellForm.image} alt="Preview" className="max-h-48 object-contain" />
                        {isValidating && (
                          <div className="absolute inset-x-0 top-0 h-1 bg-[#14B8A6] shadow-[0_0_12px_#14B8A6] animate-scanner-pan z-20"></div>
                        )}
                        {isValidating && (
                          <div className="absolute inset-0 bg-[#14B8A6]/5 pointer-events-none z-10"></div>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 font-medium">
                        ✨ Image Selected & Loaded Successfully! Drag a new file or click here to replace.
                      </div>
                    </div>
                  ) : (
                    <div className="py-4">
                      <Upload className="w-12 h-12 text-slate-400 mx-auto mb-2" />
                      <span className="text-xs font-bold text-slate-700 block transition-all">
                        Drag & Drop product image or Click to browse files
                      </span>
                      <span className="text-[10px] text-slate-400 block font-mono mt-1">
                        Supports PNG, JPG, JPEG. Max file size 5MB.
                      </span>
                    </div>
                  )}
                  
                  <div className="pt-3 border-t border-slate-200" onClick={(e) => e.stopPropagation()}>
                    <span className="text-slate-400 text-[9px] uppercase font-bold tracking-wider block mb-2">
                      — OR QUICK SELECT A PRE-MADE TEST CATEGORY ASSET —
                    </span>
                    <div className="flex gap-1.5 justify-center flex-wrap">
                      {[
                        { l: "Air Jordan Retro", u: "https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&q=80&w=200" },
                        { l: "Heritage Silk Saree", u: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=200" },
                        { l: "Tiger Designer Belt", u: "https://images.unsplash.com/photo-1624222247344-550fb8ecf782?auto=format&fit=crop&q=80&w=200" },
                        { l: "Pochette Handbag", u: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&q=80&w=200" },
                        { l: "Indigo Block Kurta", u: "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&q=80&w=200" },
                        { l: "Leather Zara Jacket", u: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&q=80&w=200" },
                        { l: "iPhone Pink Preset", u: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&q=80&w=200" },
                        { l: "Keyboard SN", u: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&q=80&w=200" }
                      ].map((pre) => (
                        <button 
                          key={pre.l}
                          type="button"
                          onClick={() => triggerImagePreset(pre.u)}
                          className={`text-[9px] font-semibold border px-2.5 py-1 rounded-md transition-all ${
                            sellForm.image === pre.u 
                              ? 'bg-[#0F766E] text-white border-transparent' 
                              : 'bg-white hover:bg-slate-105 text-slate-700 border-slate-200'
                          }`}
                        >
                          {pre.l}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {sellForm.image && (
                  <div className="p-3 bg-teal-50 text-teal-800 rounded-xl text-center text-xs font-semibold flex items-center justify-between">
                    <span>Selected Asset Image: Ready</span>
                    <X className="w-4 h-4 cursor-pointer" onClick={() => triggerImagePreset("")} />
                  </div>
                )}

                <div className="flex justify-end pt-4">
                  <button 
                    disabled={!sellForm.image}
                    onClick={() => setSellStep(2)}
                    className="bg-[#0F766E] disabled:bg-slate-200 hover:bg-[#0F766E]/90 text-white font-bold px-6 py-2.5 rounded-xl text-xs"
                  >
                    Next: Product Details →
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: Product Details */}
            {sellStep === 2 && (
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest text-center">Step 2: Product Specifications</h4>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-600 block">Product Core Title *</label>
                    <input 
                      type="text" 
                      placeholder="eg. Sony WH-1000XM4"
                      value={sellForm.title}
                      onChange={(e) => setSellForm(prev => ({ ...prev, title: e.target.value }))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-700 outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-600 block">Category *</label>
                    <select 
                      value={sellForm.category}
                      onChange={(e) => setSellForm(prev => ({ ...prev, category: e.target.value }))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-700 outline-none"
                    >
                      {["Smartphones", "Laptops", "Fashion", "Accessories", "Home Decor", "Lifestyle", "Gaming", "Electronics"].map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-600 block">Brand / Maker</label>
                    <input 
                      type="text" 
                      placeholder="Apple, Sony, Zara, West Elm etc."
                      value={sellForm.brand}
                      onChange={(e) => setSellForm(prev => ({ ...prev, brand: e.target.value }))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-700 outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-600 block">Condition Specification</label>
                    <select 
                      value={sellForm.condition}
                      onChange={(e) => setSellForm(prev => ({ ...prev, condition: e.target.value as any }))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-700 outline-none"
                    >
                      <option value="Excellent">Excellent (No defects, feels pristine)</option>
                      <option value="Good">Good (Minor cosmetic defects)</option>
                      <option value="Fair">Fair (Noticeable usage wear)</option>
                    </select>
                  </div>
                </div>

                {sellForm.category === "Fashion" && (
                  <div className="p-4 bg-[#0F766E]/5 border border-[#0F766E]/10 rounded-2xl space-y-3 animate-fade-in">
                    <span className="text-[10px] font-bold text-[#0F766E] uppercase tracking-wider block flex items-center gap-1">
                      👕 Used Fashion & Luxury Audit Parameters
                    </span>
                    <div className="grid grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 block">Garment Size</label>
                        <input 
                          type="text"
                          placeholder="e.g. Medium, US 10, One Size"
                          value={sellForm.size}
                          onChange={(e) => setSellForm(prev => ({ ...prev, size: e.target.value }))}
                          className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs text-slate-700 outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 block">Material Fabric</label>
                        <input 
                          type="text"
                          placeholder="e.g. 100% Cotton, Silk"
                          value={sellForm.material}
                          onChange={(e) => setSellForm(prev => ({ ...prev, material: e.target.value }))}
                          className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs text-slate-700 outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 block">Segment</label>
                        <select 
                          value={sellForm.gender}
                          onChange={(e) => setSellForm(prev => ({ ...prev, gender: e.target.value }))}
                          className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs text-slate-700 outline-none"
                        >
                          <option value="Unisex">Unisex</option>
                          <option value="Men">Men</option>
                          <option value="Women">Women</option>
                          <option value="Kids">Kids</option>
                        </select>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <input 
                        type="checkbox" 
                        id="authCheck"
                        checked={sellForm.authenticityVerified}
                        onChange={(e) => setSellForm(prev => ({ ...prev, authenticityVerified: e.target.checked }))}
                        className="w-3.5 h-3.5 accent-[#0F766E]"
                      />
                      <label htmlFor="authCheck" className="text-[10px] font-bold text-slate-600 cursor-pointer select-none">
                        Lock 100% Genuine Escrow Authenticity Guarantee (Protects Buyer & Pays Seller on verification)
                      </label>
                    </div>
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 block">Estimated Original Purchase Value (₹)</label>
                  <input 
                    type="number" 
                    placeholder="e.g. 500"
                    value={sellForm.originalPrice}
                    onChange={(e) => setSellForm(prev => ({ ...prev, originalPrice: e.target.value }))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-700 outline-none"
                  />
                  <span className="text-[10px] text-slate-400 block">Our AI system uses this to grade the depreciation index.</span>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 block">Description & Specs *</label>
                  <textarea 
                    rows={3}
                    placeholder="Battery condition, physical condition, missing accessories details etc..."
                    value={sellForm.description}
                    onChange={(e) => setSellForm(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-700 outline-none resize-none"
                  ></textarea>
                </div>

                {/* --- PRODUCT VALIDATION FIELD SECTION --- */}
                <div className="p-5 bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl border border-slate-200 mt-4 space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-black text-[#0F766E] uppercase tracking-wider flex items-center gap-1.5">
                      🛡️ AI Product Authenticity Validation
                    </span>
                    <span className="text-[9px] bg-teal-100 text-[#0F766E] px-2 py-0.5 rounded-full font-bold uppercase tracking-widest font-mono">
                      Gate Required
                    </span>
                  </div>

                  <p className="text-slate-500 text-[11px] leading-relaxed">
                    To maintain RenewEx's trusted circular trade-in standards, every listing must undergo an initial automated serial and physical registry validation.
                  </p>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider block">Serial Number / Unique ID / IMEI CODE *</label>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        placeholder="e.g. DX3Y78MLKP01, IMEI 3589201..."
                        value={sellForm.serialNumber}
                        onChange={(e) => setSellForm(prev => ({ ...prev, serialNumber: e.target.value, isValidated: false, validationReport: null }))}
                        className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 font-mono outline-none focus:ring-1 focus:ring-[#0F766E]"
                      />
                      <button 
                        type="button"
                        disabled={isValidating || !sellForm.serialNumber}
                        onClick={handleProductValidationSubmit}
                        className="bg-[#0F766E] text-white hover:bg-[#0D625B] disabled:bg-slate-350 px-4 rounded-xl text-xs font-bold shrink-0 transition-all flex items-center gap-1"
                      >
                        {isValidating ? (
                          <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        ) : (
                          <ShieldCheck className="w-4 h-4" />
                        )}
                        <span>{isValidating ? "Scanning..." : "Validate Item"}</span>
                      </button>
                    </div>

                    {/* Real-time AI scanning progress terminal */}
                    {isValidating && (
                      <div className="p-4 bg-slate-900 border border-[#14B8A6]/40 rounded-xl text-left space-y-3 font-mono shadow-inner animate-fade-in mt-2">
                        <div className="flex justify-between items-center border-b border-white/10 pb-2">
                          <span className="text-[9px] text-[#14B8A6] font-bold block uppercase tracking-wider">⚡ AI DIAGNOSTICS ACTIVE ENGINE</span>
                          <span className="text-[8px] font-bold text-amber-400 font-mono flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping"></span> LOGGING LIVE SCAN
                          </span>
                        </div>
                        
                        <div className="space-y-1.5 text-[9px] leading-relaxed">
                          {[
                            "📡 Connecting to global manufacturer registration keys...",
                            "🔍 Examining serial compliance patterns & counterfeit criteria...",
                            "📸 Aligning camera snaps for computer vision surface checks...",
                            "🛑 Checking interpol & cellular carrier stolen device registry...",
                            "🔒 Generating cryptographic RenewEx authenticity passport..."
                          ].map((log, idx) => {
                            const isDone = validationProgressStep > idx;
                            const isActive = validationProgressStep === idx;
                            return (
                              <div key={idx} className={`flex items-start gap-1.5 transition-all duration-300 ${isDone ? "text-emerald-400" : isActive ? "text-amber-300 font-bold" : "text-slate-500"}`}>
                                {isDone ? (
                                  <span className="text-emerald-500 font-bold text-[10px]">✔</span>
                                ) : isActive ? (
                                  <span className="text-amber-400 font-bold inline-block animate-spin">⟳</span>
                                ) : (
                                  <span className="opacity-40">○</span>
                                )}
                                <span>{log}</span>
                              </div>
                            );
                          })}
                        </div>

                        {/* Moving glowing progress bar */}
                        <div className="relative pt-1">
                          <div className="overflow-hidden h-1.5 text-xs flex rounded bg-slate-850">
                            <div 
                              style={{ width: `${(validationProgressStep + 1) * 20}%` }}
                              className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-gradient-to-r from-[#0F766E] to-[#14B8A6] transition-all duration-505"
                            ></div>
                          </div>
                          <div className="flex justify-between text-[7px] text-slate-400 pt-1">
                            <span>SYSTEM RATIO: STABLE</span>
                            <span className="font-bold text-[#14B8A6] font-mono">{(validationProgressStep + 1) * 20}% COMPLETION</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* One-click testers to facilitate testing */}
                  <div className="space-y-1">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Quick-Insert Serial Code Presets:</span>
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {[
                        { label: "Phone IMEI", serial: "IMEI-3529381-APL-15" },
                        { label: "Luxury Bag RFID", serial: "RFID-LV-MINI-084" },
                        { label: "Sneaker Barcode", serial: "BAR-AJ1-RED-2026" },
                        { label: "Keyboard SN", serial: "SN-KBD-MX-8920" }
                      ].map((item) => (
                        <button
                          key={item.label}
                          type="button"
                          onClick={() => {
                            setSellForm(prev => ({ ...prev, serialNumber: item.serial, isValidated: false, validationReport: null }));
                            appendNotification(`Loaded test sequence: ${item.serial}`);
                          }}
                          className="bg-white hover:bg-slate-200 text-slate-600 border border-slate-250 text-[9px] px-2 py-1 rounded-md font-semibold transition-all font-mono"
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Stamped Certified Digital Passport */}
                  {sellForm.isValidated && sellForm.validationReport && (
                    <div className="p-4 bg-teal-900 text-white rounded-2xl border-2 border-[#14B8A6] space-y-3 animate-bounce-subtle shadow-md">
                      <div className="flex items-start justify-between border-b border-white/10 pb-2.5">
                        <div className="flex items-center gap-2">
                          <CheckCircle className="w-6 h-6 text-[#14B8A6]" />
                          <div>
                            <span className="text-[9px] text-[#14B8A6] font-bold tracking-widest block uppercase font-mono">RENEWEX ID PASSPORT ISSUED</span>
                            <span className="text-xs font-black tracking-wide font-mono text-[#14B8A6]">{sellForm.validationReport.passportToken}</span>
                          </div>
                        </div>
                        <div className="bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-[9px] font-black uppercase font-mono px-2 py-0.5 rounded shadow-xs">
                          {sellForm.validationReport.status} GENUINE
                        </div>
                      </div>

                      {/* Score metrics */}
                      <div className="grid grid-cols-2 gap-2 text-center py-0.5">
                        <div className="bg-white/5 p-2 rounded-xl border border-white/5 flex flex-col justify-center">
                          <span className="text-[8px] text-slate-350 block uppercase font-bold tracking-wider">Authenticity Score</span>
                          <span className="text-lg font-black font-mono text-[#14B8A6]">{sellForm.validationReport.authenticityRating}%</span>
                        </div>
                        <div className="bg-white/5 p-2 rounded-xl border border-white/5 flex flex-col justify-center font-mono">
                          <span className="text-[8px] text-slate-350 block uppercase font-bold tracking-wider">Diagnostics Index</span>
                          <span className="text-lg font-black text-amber-300">{sellForm.validationReport.diagnosticsScore}%</span>
                        </div>
                      </div>

                      {/* Technical checklist logs */}
                      <div className="space-y-1 bg-black/25 p-2.5 rounded-xl border border-white/5 text-[9px] font-mono text-slate-300">
                        <div className="flex justify-between border-b border-white/5 pb-1 mb-1.5 font-bold uppercase tracking-wider text-slate-400">
                          <span>Verified Diagnostics Ledger</span>
                          <span>Outcome</span>
                        </div>
                        <div className="flex justify-between">
                          <span>📦 Physical Shell Integrity Check</span>
                          <span className="text-emerald-400">{sellForm.validationReport.componentsStatus?.physicalChassis || "Passed"}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>🔍 Manufacturer Registry Lockup</span>
                          <span className="text-emerald-400">{sellForm.validationReport.componentsStatus?.serialRegistryMatch || "Verified"}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>⚡ Component System Testing</span>
                          <span className="text-emerald-400">{sellForm.validationReport.componentsStatus?.operationalTesting || "Passed"}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>🖼️ Camera Snapshot Analysis</span>
                          <span className="text-emerald-400">{sellForm.validationReport.componentsStatus?.imageConsistency || "Consistent"}</span>
                        </div>
                      </div>

                      {/* AI brief summary */}
                      <div className="bg-white/5 p-2.5 rounded-xl text-[10px] text-slate-200 leading-relaxed italic border border-white/5">
                        "{sellForm.validationReport.generalAssessment}"
                      </div>
                    </div>
                  )}

                  {!sellForm.isValidated && (
                    <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 flex items-start gap-2 text-amber-800 text-[10px]">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                      <div>
                        <strong>Verification Mandatory:</strong> To proceed, enter your unique serial number and click "Validate Item" so our AI auditor can stamp compliance certification.
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex justify-between pt-4">
                  <button onClick={() => setSellStep(1)} className="text-xs text-slate-500 font-bold hover:underline">← Back</button>
                  <button 
                    disabled={!sellForm.title || !sellForm.description || !sellForm.isValidated}
                    onClick={() => setSellStep(3)}
                    className="bg-[#0F766E] disabled:bg-slate-200 hover:bg-[#0F766E]/90 text-white font-bold px-6 py-2.5 rounded-xl text-xs disabled:cursor-not-allowed transition-all"
                  >
                    {!sellForm.isValidated ? "Please AI-Validate Product To Proceed" : "Next: Choose Trading Method →"}
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: Choose Listing Mode (Sell / Exchange / Both) */}
            {sellStep === 3 && (
              <div className="space-y-6">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest text-center">Step 3: Choose Trade Format</h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  
                  <div 
                    onClick={() => setSellForm(prev => ({ ...prev, exchangeAvailable: false }))}
                    className={`p-5 rounded-2xl border cursor-pointer transitioning hover:shadow-md ${!sellForm.exchangeAvailable ? 'border-amber-500 bg-amber-50/25' : 'border-slate-200 bg-white'}`}
                  >
                    <DollarSign className="w-8 h-8 text-amber-500 mb-2" />
                    <h5 className="font-bold text-sm text-slate-800">Direct Resell Standard</h5>
                    <p className="text-slate-500 text-[11px] mt-1">Get direct cash payouts from buyers. Earn +50 Platform Loyalty Points upon listing verification.</p>
                  </div>

                  <div 
                    onClick={() => setSellForm(prev => ({ ...prev, exchangeAvailable: true }))}
                    className={`p-5 rounded-2xl border cursor-pointer transitioning hover:shadow-md ${sellForm.exchangeAvailable ? 'border-[#0F766E] bg-[#0F766E]/5' : 'border-slate-200 bg-white'}`}
                  >
                    <ArrowRightLeft className="w-8 h-8 text-[#0F766E] mb-2" />
                    <h5 className="font-bold text-sm text-slate-800">Dynamic Swap / Exchange Enabled</h5>
                    <p className="text-slate-500 text-[11px] mt-1">Enable peer-to-peer exchange offers or direct trade requests. Earn +100 Platform Points!</p>
                  </div>

                </div>

                <div className="flex justify-between pt-4">
                  <button onClick={() => setSellStep(2)} className="text-xs text-slate-500 font-bold hover:underline">← Back</button>
                  <button 
                    onClick={handleValuationSubmit}
                    disabled={isValuating}
                    className="bg-[#0F766E] text-white font-bold px-8 py-3 rounded-xl text-xs flex items-center gap-1.5"
                  >
                    {isValuating ? "Generative AI Valuating..." : "Evaluate via Gemini AI"} <Zap className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4: AI Valuation Pricing Estimation */}
            {sellStep === 4 && aiValuationResult && (
              <div className="space-y-6">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest text-center">Step 4: AI Appraisal Insights Result</h4>
                
                <div className="p-5 bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl space-y-6">
                  
                  <div className="flex justify-between items-start border-b border-white/10 pb-4">
                    <div>
                      <span className="text-[10px] text-teal-400 font-bold font-mono uppercase block">Estimated Condition grade</span>
                      <span className="text-lg font-bold">Grade Metric: {sellForm.condition}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-teal-400 font-bold font-mono uppercase block">Confidence index</span>
                      <span className="text-lg font-black">{aiValuationResult.originalConditionScore * 10}%</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                      <span className="text-[10px] text-slate-400 block font-bold uppercase">Estimated Selling price range</span>
                      <p className="text-xl font-mono text-emerald-400 font-black">₹{aiValuationResult.suggestedPriceMin.toLocaleString('en-IN')} - ₹{aiValuationResult.suggestedPriceMax.toLocaleString('en-IN')}</p>
                    </div>
                    <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                      <span className="text-[10px] text-slate-400 block font-bold uppercase">Estimated Exchange margin</span>
                      <p className="text-xl font-mono text-amber-400 font-black">₹{aiValuationResult.suggestedExchangeValueMin.toLocaleString('en-IN')} - ₹{aiValuationResult.suggestedExchangeValueMax.toLocaleString('en-IN')}</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="text-[10px] text-teal-400 font-bold uppercase tracking-widest block">Valuation Market Insights</span>
                    <ul className="text-xs text-slate-350 space-y-1 list-disc list-inside">
                      {aiValuationResult.valuationInsights.map((ins: string, idx: number) => (
                        <li key={idx}>{ins}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-3 bg-white/5 border border-white/10 rounded-xl space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-teal-400 font-bold uppercase">AI Optimized description copy</span>
                      <input 
                        type="checkbox" 
                        checked={useAIValDescription}
                        onChange={(e) => setUseAIValDescription(e.target.checked)}
                        className="w-3.5 h-3.5 accent-[#14B8A6] cursor-pointer"
                      />
                    </div>
                    <p className="text-[11px] text-slate-300 italic">"{aiValuationResult.optimizedDescription}"</p>
                    <span className="text-[9px] text-slate-400 block">Toggle to automatically apply this description tag before publishing.</span>
                  </div>

                </div>

                {/* Final Listing Price Input Choice */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-600 block">Your Desired Listing Price (₹)</label>
                  <input 
                    type="number" 
                    value={sellForm.price}
                    onChange={(e) => setSellForm(prev => ({ ...prev, price: e.target.value }))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-700 font-mono outline-none"
                  />
                  <span className="text-[10px] text-slate-450 block">Adjustable pricing index standard. Platform escrows do not charge hidden premium percentages.</span>
                </div>

                <div className="flex justify-between pt-4">
                  <button onClick={() => setSellStep(3)} className="text-xs text-slate-500 font-bold hover:underline">← Back</button>
                  <button 
                    onClick={() => setSellStep(5)}
                    className="bg-[#0F766E] hover:bg-[#0F766E]/90 text-white font-bold px-6 py-2.5 rounded-xl text-xs"
                  >
                    Review Final Listing →
                  </button>
                </div>
              </div>
            )}

            {/* STEP 5: Final Review & Publish */}
            {sellStep === 5 && (
              <div className="space-y-6">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest text-center font-mono">Step 5: Verify Details & Escrow Terms</h4>
                
                <div className="border border-slate-200 rounded-xl p-4 space-y-4">
                  <div className="flex gap-4">
                    <img src={sellForm.image} className="w-20 h-20 object-cover rounded-lg shrink-0 border border-slate-100" />
                    <div className="min-w-0 flex-1">
                      <h5 className="font-bold text-sm text-slate-800">{sellForm.title}</h5>
                      <p className="text-xs text-slate-500 uppercase font-bold">{sellForm.category} • Grade {sellForm.condition}</p>
                      <p className="text-xs text-[#0F766E] font-bold mt-1">Listed Value: ₹{Number(sellForm.price || 0).toLocaleString('en-IN')}</p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded">
                    <strong>Item Bio:</strong> {useAIValDescription && aiValuationResult ? aiValuationResult.optimizedDescription : sellForm.description}
                  </p>

                  <div className="bg-amber-50 rounded-lg p-3 text-amber-800 text-[10px] leading-tight space-y-1">
                    <p className="font-bold">⚠️ RenewEx Anti-Fraud Escrow Conditions:</p>
                    <p>I verify that this product has been honestly declared. Any misrepresentations found during our automated anti-fraud platform validation holds payouts instantly in escrow.</p>
                  </div>
                </div>

                <div className="flex justify-between pt-4">
                  <button onClick={() => setSellStep(4)} className="text-xs text-slate-500 font-bold hover:underline">← Back</button>
                  <button 
                    onClick={handlePublishListing}
                    className="bg-[#14B8A6] hover:bg-[#0F766E] text-white font-bold px-8 py-3 rounded-xl text-xs transition-colors"
                  >
                    Confirm & Publish Listing
                  </button>
                </div>
              </div>
            )}

          </div>
        )}

        {/* ==================== E. EXCHANGE CENTER ==================== */}
        {activeTab === "exchange" && (
          <div className="space-y-6 animate-fade-in">
            <div className="text-center max-w-xl mx-auto space-y-2">
              <h2 className="text-2xl font-bold tracking-tight">Escrow Trade Negotiations</h2>
              <p className="text-xs text-slate-500">Track and respond to incoming and outgoing product swap agreements. Negotiate offset payouts with absolute safety.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Proposals index list */}
              <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                <span className="text-xs font-bold text-slate-705 uppercase tracking-widest block font-mono">Active Proposals ({exchanges.length})</span>
                
                {exchanges.map((ex) => (
                  <div key={ex.id} className="border border-slate-200 rounded-xl p-4 space-y-4 shadow-xs">
                    
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded font-mono text-slate-600">ID: {ex.id}</span>
                      <span className={`text-xs font-bold px-2.5 py-1 rounded ${
                        ex.status === 'Accepted' ? 'bg-emerald-100 text-emerald-800' : 
                        ex.status === 'Declined' ? 'bg-red-100 text-red-800' : 
                        'bg-amber-100 text-amber-800'
                      }`}>
                        {ex.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-5 items-center gap-3">
                      <div className="col-span-2 text-center space-y-1">
                        <img src={ex.senderProductImage} className="w-12 h-12 object-cover rounded-lg mx-auto" />
                        <p className="text-[11px] font-bold text-slate-800 truncate">{ex.senderProductName}</p>
                        <span className="text-[9px] text-[#0F766E] font-bold">Your offering</span>
                      </div>
                      
                      <div className="col-span-1 text-center font-bold text-slate-400 text-lg flex flex-col items-center">
                        <ArrowRightLeft className="w-5 h-5 text-[#0F766E] animate-pulse" />
                        <span className="text-[10px] text-slate-400 mt-1">Offset: ₹{ex.offeredCashOffset.toLocaleString('en-IN')}</span>
                      </div>

                      <div className="col-span-2 text-center space-y-1">
                        <img src={ex.receiverProductImage} className="w-12 h-12 object-cover rounded-lg mx-auto" />
                        <p className="text-[11px] font-bold text-slate-800 truncate">{ex.receiverProductName}</p>
                        <span className="text-[9px] text-slate-400 block">Seller: {ex.receiverSellerName}</span>
                      </div>
                    </div>

                    <div className="space-y-2 border-t border-slate-100 pt-3">
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Chat Negotiation Activity:</span>
                      {ex.messages.map((m, i) => (
                        <div key={i} className={`p-2.5 rounded-lg text-xs ${m.sender === "You" ? 'bg-slate-100 text-slate-700 ml-4' : 'bg-[#14B8A6]/5 text-slate-800 mr-4'}`}>
                          <p className="font-bold text-[10px]">{m.sender}:</p>
                          <p>{m.text}</p>
                        </div>
                      ))}
                    </div>

                    {ex.status === "Pending" && (
                      <div className="flex gap-2 justify-end pt-2">
                        <button 
                          onClick={() => handleActionOnProposal(ex.id, "Accepted")}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs"
                        >
                          Accept Swaps
                        </button>
                        <button 
                          onClick={() => handleActionOnProposal(ex.id, "Declined")}
                          className="bg-transparent text-slate-500 hover:text-red-500 font-bold px-3 py-1.5 rounded-lg text-xs"
                        >
                          Decline Trade
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Right system informational sidebar */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-widest block font-mono">Platform Trade Matching</span>
                <p className="text-xs text-slate-500">
                  Our system evaluates listings automatically. When other peers list accessories or laptops that compatible with physical listings you have, they are immediately connected via the escrow marketplace logs.
                </p>
                <div className="p-4 bg-teal-50 border border-teal-100 text-[#0F766E] rounded-xl text-xs space-y-1">
                  <p className="font-bold">💡 Tip for Quick Swaps:</p>
                  <p>Offers adding moderate offset cash (+₹1,000 to +₹4,000) have a certified 84% higher chance of receiving instant acceptance.</p>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* ==================== F. REWARDS LOYALTY SYSTEM ==================== */}
        {activeTab === "rewards" && (
          <div className="space-y-8 animate-fade-in">
            {/* Core Loyalty tier levels status display */}
            <div className="bg-gradient-to-br from-[#0F766E] to-[#14B8A6] p-8 rounded-[24px] text-white shadow-xl flex flex-col md:flex-row justify-between items-center gap-8 text-center md:text-left">
              <div className="space-y-3">
                <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-mono font-bold tracking-wider uppercase">Active Loyalty Status Card</span>
                <h2 className="text-3xl font-black font-poppins">{user?.tier} Tier Member</h2>
                <p className="text-white/80 text-sm max-w-md">
                  Active points: <strong className="text-white font-mono">{user?.rewardPoints} XP</strong>. You are only {(300 - (user?.rewardPoints || 0))} XP away from Gold Tier qualification!
                </p>
              </div>

              <div className="bg-white/5 backdrop-blur-md p-6 rounded-2xl border border-white/10 text-center space-y-2">
                <span className="text-xs font-bold font-mono tracking-wider text-teal-200 block uppercase">Level Tier Benefits</span>
                <p className="text-slate-100 text-xs font-semibold">Priority verified tags enabled</p>
                <p className="text-slate-100 text-xs font-semibold">10% lower platform service fees</p>
                <span className="text-[10px] text-teal-300 block font-mono">Unlock Free shipping next tier!</span>
              </div>
            </div>

            {/* Matrix of benefits per tier level */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              {[
                { name: "Bronze", points: "0-149 XP", perk: "Standard circular trades" },
                { name: "Silver", points: "150-299 XP", perk: "Verified checkmarks available", active: user?.tier === 'Silver' },
                { name: "Gold", points: "300-499 XP", perk: "Free circular returns label" },
                { name: "Platinum", points: "500-999 XP", perk: "Appraisal score protection" },
                { name: "Diamond", points: "1000+ XP", perk: "Zero fee escrow listings" }
              ].map((tier) => (
                <div 
                  key={tier.name}
                  className={`bg-white border p-5 rounded-2xl text-center space-y-3 relative overflow-hidden ${tier.active ? 'border-amber-500 shadow-md ring-2 ring-amber-500/20' : 'border-slate-200'}`}
                >
                  {tier.active && <span className="absolute top-0 left-0 right-0 bg-amber-500 text-white text-[9px] font-bold py-1 uppercase tracking-widest font-mono">Your Status</span>}
                  <span className="text-lg block">🏷️</span>
                  <p className="font-bold text-sm text-slate-800">{tier.name}</p>
                  <p className="text-[#0F766E] font-bold text-xs">{tier.points}</p>
                  <p className="text-[10px] text-slate-500 border-t border-slate-100 pt-2 block">{tier.perk}</p>
                </div>
              ))}
            </div>

            {/* Refer and earn invite code panel */}
            <div className="bg-slate-900 text-white p-8 rounded-3xl grid grid-cols-1 md:grid-cols-2 gap-8 items-center shadow">
              <div className="space-y-3">
                <span className="bg-teal-500/15 text-teal-400 px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase font-mono">Invite Friends & Family</span>
                <h3 className="text-2xl font-bold tracking-tight">Earn +200 Reward Points instantly</h3>
                <p className="text-slate-400 text-xs sm:text-sm">
                  Each verified buddy who registers using your links secures high-tier initial welcome bonuses. No limitations on referral payout.
                </p>
                <div className="flex gap-2">
                  <span className="text-xs bg-slate-800 border border-slate-700 font-mono text-emerald-400 p-2 rounded-xl block shrink-0 select-all">
                    http://renewex.com/invite_code=alex24
                  </span>
                  <button 
                    onClick={handleReferral}
                    className="bg-[#14B8A6] hover:bg-[#0F766E] text-white font-bold text-xs px-4 py-2 rounded-xl transition-all"
                  >
                    Quick Refer Payout (+200 XP)
                  </button>
                </div>
              </div>

              <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700 space-y-4">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Earn Points Metric Checklist:</span>
                <div className="grid grid-cols-2 gap-3 text-xs text-slate-350">
                  <div className="border border-slate-700 p-2 rounded">
                    <strong>Daily Login:</strong> +5 XP
                  </div>
                  <div className="border border-slate-700 p-2 rounded">
                    <strong>Listing:</strong> +50 XP
                  </div>
                  <div className="border border-slate-700 p-2 rounded">
                    <strong>P2P Exchange:</strong> +100 XP
                  </div>
                  <div className="border border-slate-700 p-2 rounded">
                    <strong>Member Refer:</strong> +200 XP
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== G. USER DASHBOARD HUB ==================== */}
        {activeTab === "dashboard" && (
          <div className="space-y-8 animate-fade-in">
            
            {/* Core Stats overview row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-xs">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Wallet Balance</span>
                <p className="text-2xl font-black font-mono text-slate-800">₹{user?.walletBalance.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                <span className="text-[9px] text-emerald-600 font-bold">Secure escrow active</span>
              </div>
              <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-xs">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Total Swap Points</span>
                <p className="text-2xl font-black font-mono text-amber-500">+{user?.rewardPoints} XP</p>
                <span className="text-[9px] text-slate-400">Bronze status active</span>
              </div>
              <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-xs">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Completed exchanges</span>
                <p className="text-2xl font-black text-slate-800">{myOrders.length}</p>
                <span className="text-[9px] text-slate-400">Updated just now</span>
              </div>
              <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-xs">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Notifications total</span>
                <p className="text-2xl font-black text-slate-800">{notifications.length}</p>
                <span className="text-[9px] text-slate-400">Live indicators</span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Left Column: Messages negotiation simulator and lists */}
              <div className="lg:col-span-2 bg-white border border-slate-200 rounded-[20px] p-6 shadow-sm space-y-6">
                
                {/* Chat header chooser */}
                <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                  <span className="text-xs font-bold text-slate-705 uppercase tracking-widest block font-mono">Negotiation Chats Inbox</span>
                  {selectedChat && (
                    <button onClick={() => setSelectedChat(null)} className="text-[10px] text-slate-400 hover:text-[#0F766E]">
                      Back to list
                    </button>
                  )}
                </div>

                {selectedChat ? (
                  <div className="space-y-4">
                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold text-slate-800">{selectedChat.productTitle}</p>
                        <p className="text-[10px] text-slate-550">Seller conversation: {selectedChat.sellerName}</p>
                      </div>
                      <span className="text-[9px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-bold font-mono">Secured Connection</span>
                    </div>

                    <div className="h-48 overflow-y-auto border border-slate-100 rounded-lg p-3 space-y-3 bg-slate-50 flex flex-col">
                      {selectedChat.messages.map((m, idx) => (
                        <div 
                          key={idx}
                          className={`max-w-[80%] p-2 rounded-lg text-xs leading-relaxed ${m.sender === "You" ? 'self-end bg-[#0F766E] text-white' : 'self-start bg-slate-200 text-slate-850'}`}
                        >
                          <p className="font-bold text-[9px] opacity-75">{m.sender}</p>
                          <p>{m.text}</p>
                        </div>
                      ))}
                    </div>

                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        placeholder="Negotiate prices or propose accessories swap options..."
                        value={chatMessageText}
                        onChange={(e) => setChatMessageText(e.target.value)}
                        onKeyDown={(e) => { if (e.key === "Enter") handleSendMessage(); }}
                        className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-755 outline-none flex-1"
                      />
                      <button 
                        onClick={handleSendMessage}
                        className="bg-[#14B8A6] hover:bg-[#0F766E] p-2.5 text-white rounded-xl active:scale-95 transition-all"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </div>

                  </div>
                ) : (
                  <div className="space-y-3">
                    {chats.length === 0 ? (
                      <p className="text-slate-400 text-xs text-center py-6">No negotiations chat logs found. Visit are listing detail page to kickstart conversations!</p>
                    ) : (
                      chats.map((ch) => (
                        <div 
                          key={ch.id}
                          onClick={() => setSelectedChat(ch)}
                          className="bg-slate-50 hover:bg-[#14B8A6]/5 border border-slate-200 rounded-xl p-3 cursor-pointer transition-all flex justify-between items-center"
                        >
                          <div>
                            <p className="text-xs font-bold text-slate-800">{ch.productTitle}</p>
                            <p className="text-[10px] text-slate-500">Participant: {ch.sellerName}</p>
                            <p className="text-[11px] text-slate-600 truncate mt-1 max-w-sm">"{ch.messages[ch.messages.length - 1]?.text}"</p>
                          </div>
                          <span className="text-[10px] text-[#0F766E] font-bold">Open Chat →</span>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* Dashboard orders tab list */}
                <div className="space-y-3 pt-4 border-t border-slate-100">
                  <span className="text-xs font-bold text-slate-705 uppercase tracking-widest block font-mono">My Active Escrow Orders</span>
                  {myOrders.length === 0 ? (
                    <p className="text-slate-400 text-xs text-center py-6">No purchased products in standard transit. All items you buy now display tracking statistics status here.</p>
                  ) : (
                    myOrders.map((ord) => (
                      <div key={ord.id} className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex justify-between items-center gap-4">
                        <img src={ord.image} className="w-10 h-10 object-cover rounded-lg shrink-0" />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-slate-800 truncate">{ord.title}</p>
                          <p className="text-[10px] text-slate-550">Order Date: {ord.date} • Paid ₹{ord.price.toLocaleString('en-IN')}</p>
                        </div>
                        <span className="text-[10px] bg-amber-100 text-amber-805 px-2 py-0.5 rounded font-bold">{ord.status}</span>
                      </div>
                    ))
                  )}
                </div>

              </div>

              {/* Right column: Wallet manager & Notifications marquee feed */}
              <div className="bg-white border border-slate-200 rounded-[20px] p-6 shadow-sm space-y-6">
                
                {/* Wallet Balance loader */}
                <div className="space-y-3">
                  <span className="text-xs font-bold text-slate-705 uppercase tracking-widest block font-mono">Credit Wallet</span>
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-center space-y-3">
                    <p className="text-[10px] text-slate-450 uppercase font-bold">Instant Top up available</p>
                    <div className="flex justify-center items-baseline gap-2">
                      <button 
                        onClick={() => { depositWallet(5000); appendNotification("Deposited ₹5,000.00 to platform wallet!"); loadAllData(); }}
                        className="bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 px-3 py-1.5 rounded-lg text-xs font-bold"
                      >
                        +₹5,000
                      </button>
                      <button 
                        onClick={() => { depositWallet(10000); appendNotification("Deposited ₹10,000.00 to platform wallet!"); loadAllData(); }}
                        className="bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 px-3 py-1.5 rounded-lg text-xs font-bold"
                      >
                        +₹10,000
                      </button>
                      <button 
                        onClick={() => { depositWallet(25000); appendNotification("Deposited ₹25,000.00 to platform wallet!"); loadAllData(); }}
                        className="bg-[#0F766E] hover:bg-[#0F766E]/90 text-white px-3 py-1.5 rounded-lg text-xs font-bold"
                      >
                        +₹25,000
                      </button>
                    </div>
                  </div>
                </div>

                {/* Live notifications block */}
                <div className="space-y-3">
                  <span className="text-xs font-bold text-slate-705 uppercase tracking-widest block font-mono">Live Activity Marquee Notifications</span>
                  <div className="space-y-2">
                    {notifications.map((not, idx) => (
                      <div key={idx} className="bg-slate-50 border border-slate-100 p-2.5 rounded-lg text-xs text-slate-650 flex gap-2 items-start">
                        <span className="text-emerald-500">●</span>
                        <p>{not}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-4 bg-teal-50 border border-teal-100 rounded-xl text-xs text-[#0F766E] space-y-1">
                  <p className="font-bold">🛡️ RenewEx Escrow Assurance Policy:</p>
                  <p>All listings published under your profile Alex Johnson are stored on active platforms. Transactions are protected completely by standard 30 day validation warranties.</p>
                </div>

              </div>

            </div>
          </div>
        )}

        {/* ==================== H. ADMIN BACKSTAGE CONTROL PANEL ==================== */}
        {activeTab === "admin" && (
          <div className="space-y-6 animate-fade-in">
            <div className="text-center max-w-xl mx-auto space-y-2">
              <h2 className="text-2xl font-bold tracking-tight">Executive Live Analytics</h2>
              <p className="text-xs text-[#0F766E] font-bold">Fraud indexing, active listings management & real-time analytics verification.</p>
            </div>

            {adminStats && (
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="bg-white border border-slate-200 p-4 rounded-xl text-center shadow-xs">
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Total platform items</span>
                  <span className="text-2xl font-black font-mono text-[#0F766E]">{adminStats.totalProducts}</span>
                </div>
                <div className="bg-white border border-slate-200 p-4 rounded-xl text-center shadow-xs">
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Active products</span>
                  <span className="text-2xl font-black font-mono text-slate-800">{adminStats.activeProducts}</span>
                </div>
                <div className="bg-white border border-slate-200 p-4 rounded-xl text-center shadow-xs">
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Exchanged pool</span>
                  <span className="text-2xl font-black font-mono text-slate-800">{adminStats.exchangedProducts}</span>
                </div>
                <div className="bg-white border border-slate-200 p-4 rounded-xl text-center shadow-xs">
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Exchange requests</span>
                  <span className="text-2xl font-black font-mono text-slate-800">{adminStats.totalExchanges}</span>
                </div>
                <div className="bg-white border border-slate-200 p-4 rounded-xl text-center shadow-xs">
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Global Escrow total</span>
                  <span className="text-2xl font-black font-mono text-amber-500">₹{adminStats.walletValue.toLocaleString('en-IN')}</span>
                </div>
              </div>
            )}

            {/* Platform audit and management tables */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                <span className="text-xs font-bold text-slate-705 uppercase tracking-widest block font-mono">Platform Listings Audit & Verification</span>
                
                <div className="space-y-4">
                  {products.map((p) => (
                    <div key={p.id} className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl flex items-center justify-between gap-3 flex-wrap">
                      <div className="flex gap-2 items-center">
                        <img src={p.image} className="w-10 h-10 object-cover rounded-lg shrink-0" />
                        <div>
                          <p className="text-xs font-bold text-slate-800 truncate max-w-sm">{p.title}</p>
                          <p className="text-[9px] text-slate-450 uppercase font-bold">Seller: {p.sellerName} • Listed for ₹{p.price.toLocaleString('en-IN')}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {p.isVerified ? (
                          <span className="text-[9px] bg-emerald-100 text-emerald-800 px-2 py-1 rounded-full font-bold uppercase flex items-center gap-0.5">
                            <CheckCircle className="w-3 h-3" /> Gold Verified
                          </span>
                        ) : (
                          <button 
                            disabled={adminVerificationLoading === p.id}
                            onClick={() => handleAdminVerify(p.id)}
                            className="bg-[#0f766e]/10 hover:bg-[#0f766e]/20 text-[#0F766E] border border-transparent font-bold text-[10px] px-2.5 py-1 rounded"
                          >
                            {adminVerificationLoading === p.id ? "Processing..." : "Verify Product"}
                          </button>
                        )}
                        <button 
                          onClick={() => handleAdminFlagDelete(p.id)}
                          className="bg-transparent text-slate-400 hover:text-red-500 p-1 rounded"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Backstage logs system */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                <span className="text-xs font-bold text-slate-707 uppercase tracking-widest block font-mono">Fraud Shield real time logs</span>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {adminLogs.map((log) => (
                    <div key={log.id} className="bg-slate-50 border border-slate-100 p-3 rounded-lg text-xs text-slate-700 space-y-1">
                      <div className="flex justify-between text-[9px] font-bold text-slate-400">
                        <span className="uppercase text-red-500 font-mono tracking-wider">{log.type} filter</span>
                        <span>{new Date(log.time).toLocaleTimeString()}</span>
                      </div>
                      <p className="leading-tight text-slate-650">{log.message}</p>
                    </div>
                  ))}
                </div>

                <div className="space-y-2 border-t border-slate-100 pt-4">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Credentials Users audit list</span>
                  <div className="space-y-1.5">
                    {adminUsers.map((u, idx) => (
                      <div key={idx} className="bg-slate-50 p-2 rounded flex justify-between items-center text-[11px]">
                        <div>
                          <p className="font-bold text-slate-800">{u.name}</p>
                          <p className="text-[9px] text-slate-400">{u.email}</p>
                        </div>
                        <span className="font-mono text-emerald-600 font-bold text-[10px]" title="Credibility matrix score percentage">{u.trustScore}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* ==================== I. ABOUT US & CONTACT PAGE ==================== */}
        {activeTab === "about-contact" && (
          <div className="space-y-8 animate-fade-in">
            {/* Sustainability block */}
            <div className="bg-slate-900 text-white rounded-3xl p-8 md:p-12 text-center text-slate-200 max-w-4xl mx-auto space-y-6">
              <span className="bg-teal-500/15 text-teal-400 px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase font-mono">🌳 Circulatory Sustainability Report</span>
              <h2 className="text-3xl font-bold tracking-tight text-white font-poppins">Carbon Offset via Product Exchange loops</h2>
              <p className="text-slate-400 text-xs sm:text-base leading-relaxed">
                RenewEx keeps premium gadgets completely in circulatory status to prevent mining pressure and heavy electronic material landfill waste patterns. Over the last calendar cycle, our users avoided approximately:
              </p>
              
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 max-w-xl mx-auto pt-4">
                <div className="space-y-1">
                  <span className="text-3xl font-black font-mono text-teal-400">14.2 M</span>
                  <p className="text-[10px] text-slate-400">Carbon offset metrics saved</p>
                </div>
                <div className="space-y-1">
                  <span className="text-3xl font-black font-mono text-emerald-400">1,245 Kg</span>
                  <p className="text-[10px] text-slate-400">E-waste land avoidance</p>
                </div>
                <div className="space-y-1">
                  <span className="text-3xl font-black font-mono text-amber-400">22.4 %</span>
                  <p className="text-[10px] text-slate-400">Circulation repeat score</p>
                </div>
                <div className="space-y-1">
                  <span className="text-3xl font-black font-mono text-teal-400">99.8 %</span>
                  <p className="text-[10px] text-slate-400">Accurate appraisal metric</p>
                </div>
              </div>
            </div>

            {/* FAQ, contact, map grids */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              
              {/* FAQ accordions */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                <span className="text-xs font-bold text-slate-705 uppercase tracking-widest block font-mono">Platform Safety FAQ</span>
                
                <div className="space-y-3">
                  {[
                    { q: "How is appraisal offset cash held safe?", a: "We hold your requested cash offset inside secure Escrow. Funds are released completely only after the recipient partner receives the asset matching declares conditions." },
                    { q: "What matches algorithms are used?", a: "RenewEx queries real-time categories compatibility matches dynamically, analyzing brands, price matrices, levels criteria, and physical conditions." },
                    { q: "And if my item has slight wear?", a: "Select either 'Good' or 'Fair' and declarations in detailed specifications text field on listing publication form to ensure compliance transparency." }
                  ].map((faq, i) => (
                    <div key={i} className="space-y-1 border-b border-slate-100 pb-2">
                      <p className="text-xs font-bold text-slate-800 flex items-center gap-1">
                        <HelpCircle className="w-3.5 h-3.5 text-[#0F766E]" /> {faq.q}
                      </p>
                      <p className="text-xs text-slate-550 pl-4">{faq.a}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Support submit tickets form */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                <span className="text-xs font-bold text-slate-705 uppercase tracking-widest block font-mono">Submit Help desk Ticket</span>
                
                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500">Contact Message Body</label>
                    <textarea 
                      rows={3} 
                      placeholder="Declares details on dispute resolution or platform technical help standard tickets..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-700 outline-none resize-none"
                    ></textarea>
                  </div>
                  <button 
                    onClick={() => { alert("Message received successfully! One of our Escrow officers will respond within standard 6 hours."); }}
                    className="bg-[#0F766E] hover:bg-[#0F766E]/90 text-white font-bold py-2 rounded-xl text-xs w-full transition-all"
                  >
                    Send Ticket
                  </button>
                </div>
              </div>

            </div>
          </div>
        )}

      </main>

      {/* 8. FOOTER ticker system & trending counters */}
      <footer className="sticky bottom-0 z-40 bg-white border-t border-slate-200 px-4 md:px-8 py-3 flex flex-col sm:flex-row items-center justify-between text-[11px] font-medium shrink-0 shadow-md">
        <div className="flex items-center gap-4 flex-wrap justify-center">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping"></span>
            <span className="text-slate-500">Inventory Sync: {timeSinceUpdate}</span>
          </div>
          <div className="text-slate-300 hidden sm:inline">|</div>
          <div className="flex gap-4">
            <span className="text-slate-600">Trending: <span className="font-bold underline">{trendingSearches[trendingIndex]}</span></span>
            <span className="text-slate-600">Rewards Status: <span className="font-bold uppercase tracking-wider font-mono text-[#0F766E]">Diamond Tier Early Access</span></span>
          </div>
        </div>
        <div className="flex gap-4 text-slate-400 mt-2 sm:mt-0 text-[10px]">
          <span>RenewEx Circular Ltd • Liability Reserved 2026</span>
          <span className="hidden sm:inline">•</span>
          <span>Sustainability Report 2025</span>
        </div>
      </footer>

    </div>
  );
}
