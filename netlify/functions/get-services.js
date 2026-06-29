const SHAMS_API_BASE = "https://api.shams4store.com/client/api";
const SHAMS_API_TOKEN = "cga0Dw9Zwhc25JfS_W61hwtT38jUJyZPo-JDjFsFCh9G8jTFMiWSzTZ6s_yGTxV-";

const DEFAULT_USD_TO_SYP = 14500;
const PROFIT_MARGIN = 1.03;

const CATEGORY_MAP = {
  "PUBG": "games", "PUBG Mobile": "games", "Free Fire": "games",
  "Call of Duty": "games", "COD": "games", "Fortnite": "games",
  "Instagram": "boost", "TikTok": "boost", "YouTube": "boost",
  "Telegram": "boost", "Twitter": "boost", "Facebook": "boost",
  "Virtual Numbers": "numbers", "Numbers": "numbers",
  "Exchange": "exchange", "Dollar": "exchange"
};

const ICON_MAP = {
  "PUBG": "fas fa-crosshairs", "PUBG Mobile": "fas fa-crosshairs",
  "Free Fire": "fas fa-fire", "Call of Duty": "fas fa-gamepad",
  "COD": "fas fa-gamepad", "Fortnite": "fas fa-rocket",
  "Instagram": "fab fa-instagram", "TikTok": "fab fa-tiktok",
  "YouTube": "fab fa-youtube", "Telegram": "fab fa-telegram",
  "Twitter": "fab fa-twitter", "Facebook": "fab fa-facebook",
  "Virtual Numbers": "fas fa-mobile-alt", "Numbers": "fas fa-mobile-alt",
  "Exchange": "fas fa-chart-line", "Dollar": "fas fa-hand-holding-usd"
};

const IMAGE_MAP = {
  "PUBG": "https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=400&h=200&fit=crop",
  "PUBG Mobile": "https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=400&h=200&fit=crop",
  "Free Fire": "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=400&h=200&fit=crop",
  "Call of Duty": "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=400&h=200&fit=crop",
  "COD": "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=400&h=200&fit=crop",
  "Fortnite": "https://images.unsplash.com/photo-1589241062272-c0a5cf3c5c3d?w=400&h=200&fit=crop",
  "Instagram": "https://images.unsplash.com/photo-1611162616305-c69b3fa7fbe0?w=400&h=200&fit=crop",
  "TikTok": "https://images.unsplash.com/photo-1611162616475-46b635cb6868?w=400&h=200&fit=crop",
  "YouTube": "https://images.unsplash.com/photo-1611162618076-b40cebb4c2fe?w=400&h=200&fit=crop",
  "Telegram": "https://images.unsplash.com/photo-1611746872915-64382b5c76da?w=400&h=200&fit=crop",
  "Twitter": "https://images.unsplash.com/photo-1611605698335-8b1569810432?w=400&h=200&fit=crop",
  "Facebook": "https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=400&h=200&fit=crop",
  "Virtual Numbers": "https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?w=400&h=200&fit=crop",
  "Numbers": "https://images.unsplash.com/photo-1585338107529-13afc5f02586?w=400&h=200&fit=crop",
  "Exchange": "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=400&h=200&fit=crop",
  "Dollar": "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=400&h=200&fit=crop"
};

async function getExchangeRate() {
  try {
    const stored = process.env.EXCHANGE_RATE_USD_SYP;
    if (stored) {
      const rate = parseFloat(stored);
      if (!isNaN(rate) && rate > 0) return rate;
    }
  } catch (e) {}
  return DEFAULT_USD_TO_SYP;
}

async function calculatePrice(usdPrice) {
  const rate = await getExchangeRate();
  return Math.ceil(usdPrice * rate * PROFIT_MARGIN);
}

function getCategory(name) {
  if (!name) return "other";
  const lower = name.toLowerCase();
  for (const [key, value] of Object.entries(CATEGORY_MAP)) {
    if (lower.includes(key.toLowerCase())) return value;
  }
  return "other";
}

function getIcon(name) {
  if (!name) return "fas fa-bolt";
  for (const [key, value] of Object.entries(ICON_MAP)) {
    if (name.toLowerCase().includes(key.toLowerCase())) return value;
  }
  return "fas fa-bolt";
}

function getImage(name) {
  if (!name) return "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=400&h=200&fit=crop";
  for (const [key, value] of Object.entries(IMAGE_MAP)) {
    if (name.toLowerCase().includes(key.toLowerCase())) return value;
  }
  return "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=400&h=200&fit=crop";
}

function getDeliveryTime(product) {
  if (product.product_type === "amount") return "فوري - 5 دقائق";
  if (product.product_type === "service") return "1-24 ساعة";
  return "فوري";
}

function getTags(product) {
  const tags = [];
  if (product.available) tags.push("متاح");
  if (product.product_type === "amount") tags.push("شحن فوري");
  if (product.product_type === "service") tags.push("خدمة سريعة");
  if (product.qty_values) tags.push(`الحد الأدنى: ${product.qty_values.min}`);
  return tags;
}

exports.handler = async (event, context) => {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Content-Type": "application/json"
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 200, headers, body: "" };
  }

  try {
    const response = await fetch(`${SHAMS_API_BASE}/products`, {
      method: "GET",
      headers: {
        "api-token": SHAMS_API_TOKEN,
        "Content-Type": "application/json"
      }
    });

    if (!response.ok) {
      const errorText = await response.text();
      return {
        statusCode: response.status,
        headers,
        body: JSON.stringify({ error: "فشل في الاتصال بـ API شمس ستور", details: errorText })
      };
    }

    const products = await response.json();

    if (!Array.isArray(products)) {
      return {
        statusCode: 500,
        headers,
        body: JSON.stringify({ error: "تنسيق البيانات غير صحيح" })
      };
    }

    const transformedServices = [];
    for (const p of products) {
      try {
        const usdPrice = parseFloat(p.price) || 0;
        const finalPriceSYP = await calculatePrice(usdPrice);
        const category = getCategory(p.category_name);

        transformedServices.push({
          id: p.id,
          name: p.name,
          category: category,
          icon: getIcon(p.category_name),
          image: getImage(p.category_name),
          desc: `خدمة ${p.name} - ${p.category_name || 'خدمة رقمية'}`,
          tags: getTags(p),
          price: finalPriceSYP,
          originalPriceUSD: usdPrice,
          delivery: getDeliveryTime(p),
          badge: p.available ? null : "غير متاح",
          productType: p.product_type,
          params: p.params || [],
          qtyMin: p.qty_values ? p.qty_values.min : 1,
          qtyMax: p.qty_values ? p.qty_values.max : 1,
          available: p.available
        });
      } catch (err) {
        console.error("Error transforming product:", p.id, err.message);
      }
    }

    transformedServices.sort((a, b) => {
      if (a.available !== b.available) return b.available ? 1 : -1;
      return a.category.localeCompare(b.category);
    });

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        success: true,
        count: transformedServices.length,
        exchangeRate: await getExchangeRate(),
        profitMargin: "3%",
        services: transformedServices,
        lastUpdated: new Date().toISOString()
      })
    };

  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: "خطأ في الخادم", message: error.message })
    };
  }
};
