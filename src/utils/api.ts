import { Product, UserProfile, ExchangeRequest, ChatMessage, AdminStats, AdminLog, AdminUser } from "../types";

const API_BASE = ""; // Relative to origin

export async function fetchProducts(): Promise<Product[]> {
  try {
    const res = await fetch(`${API_BASE}/api/products`);
    const data = await res.json();
    return data.success ? data.products : [];
  } catch (error) {
    console.error("Error in fetchProducts:", error);
    return [];
  }
}

export async function createProduct(productData: any): Promise<{ success: boolean; product?: Product; user?: UserProfile; pointsAwarded?: number; message?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/products`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(productData),
    });
    return await res.json();
  } catch (error) {
    console.error("Error in createProduct:", error);
    return { success: false, message: "Network connection error" };
  }
}

export async function deleteProduct(id: string): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/api/products/delete`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    const data = await res.json();
    return data.success;
  } catch (error) {
    console.error("Error deleting product:", error);
    return false;
  }
}

export async function fetchUserProfile(): Promise<UserProfile | null> {
  try {
    const res = await fetch(`${API_BASE}/api/user`);
    const data = await res.json();
    return data.success ? data.user : null;
  } catch (error) {
    console.error("Error in fetchUserProfile:", error);
    return null;
  }
}

export async function claimDailyReward(): Promise<{ success: boolean; user?: UserProfile; pointsAwarded?: number; message?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/user/daily`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    });
    return await res.json();
  } catch (error) {
    console.error("Error claiming daily reward:", error);
    return { success: false, message: "Network error" };
  }
}

export async function triggerReferral(): Promise<{ success: boolean; user?: UserProfile; pointsAwarded?: number }> {
  try {
    const res = await fetch(`${API_BASE}/api/user/referral`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    });
    return await res.json();
  } catch (error) {
    console.error("Error triggering referral:", error);
    return { success: false };
  }
}

export async function depositWallet(amount: number): Promise<{ success: boolean; user?: UserProfile }> {
  try {
    const res = await fetch(`${API_BASE}/api/user/wallet`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount }),
    });
    return await res.json();
  } catch (error) {
    console.error("Error in depositWallet:", error);
    return { success: false };
  }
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
    console.error("Error in requestAIValuation:", error);
    return { success: false };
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
    status: "PASSED" | "FAILED";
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
    console.error("Error in requestProductValidation:", error);
    return { success: false };
  }
}

export async function requestAIMatches(productId: string): Promise<{ success: boolean; matches?: Array<{ product: Product; compatibilityScore: number }> }> {
  try {
    const res = await fetch(`${API_BASE}/api/ai/match`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId }),
    });
    return await res.json();
  } catch (error) {
    console.error("Error requesting matches:", error);
    return { success: false };
  }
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
    console.error("Error in smart search:", error);
    return { success: false };
  }
}

export async function fetchExchanges(): Promise<ExchangeRequest[]> {
  try {
    const res = await fetch(`${API_BASE}/api/exchanges`);
    const data = await res.json();
    return data.success ? data.exchanges : [];
  } catch (error) {
    console.error("Error in fetchExchanges:", error);
    return [];
  }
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
    return await res.json();
  } catch (error) {
    console.error("Error proposed exchange:", error);
    return { success: false };
  }
}

export async function updateExchangeStatus(id: string, status: string, offset?: number): Promise<{ success: boolean; exchange?: ExchangeRequest; user?: UserProfile }> {
  try {
    const res = await fetch(`${API_BASE}/api/exchanges/${id}/status`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, offset }),
    });
    return await res.json();
  } catch (error) {
    console.error("Error updating exchange:", error);
    return { success: false };
  }
}

export async function fetchChats(): Promise<ChatMessage[]> {
  try {
    const res = await fetch(`${API_BASE}/api/chat`);
    const data = await res.json();
    return data.success ? data.chats : [];
  } catch (error) {
    console.error("Error in fetchChats:", error);
    return [];
  }
}

export async function sendChatMessage(productId: string, text: string): Promise<{ success: boolean; chat?: ChatMessage }> {
  try {
    const res = await fetch(`${API_BASE}/api/chat/send`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, text }),
    });
    return await res.json();
  } catch (error) {
    console.error("Error sending chat message:", error);
    return { success: false };
  }
}

export async function fetchAdminAnalytics(): Promise<{
  success: boolean;
  stats?: AdminStats;
  adminLogs?: AdminLog[];
  usersList?: AdminUser[];
}> {
  try {
    const res = await fetch(`${API_BASE}/api/admin/analytics`);
    return await res.json();
  } catch (error) {
    console.error("Error fetching admin stats:", error);
    return { success: false };
  }
}

export async function triggerAdminAction(action: "verify" | "delete", targetId: string): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/api/admin/action`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, targetId }),
    });
    const data = await res.json();
    return data.success;
  } catch (error) {
    console.error("Error submitting admin action:", error);
    return false;
  }
}
