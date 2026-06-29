const SHAMS_API_BASE = "https://api.shams4store.com/client/api";
const SHAMS_API_TOKEN = "cga0Dw9Zwhc25JfS_W61hwtT38jUJyZPo-JDjFsFCh9G8jTFMiWSzTZ6s_yGTxV-";

function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

exports.handler = async (event, context) => {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Content-Type": "application/json"
  };

  if (event.httpMethod === "OPTIONS") return { statusCode: 200, headers, body: "" };
  if (event.httpMethod !== "POST") return { statusCode: 405, headers, body: JSON.stringify({ error: "Method not allowed" }) };

  try {
    const body = JSON.parse(event.body);
    const { productId, qty, playerId, orderUuid, customerEmail, customerName, notes } = body;

    if (!productId || !qty || !playerId) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: "بيانات ناقصة", message: "productId, qty, و playerId مطلوبة" }) };
    }

    const quantity = parseInt(qty);
    if (isNaN(quantity) || quantity < 1) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: "الكمية غير صحيحة" }) };
    }

    const uuid = orderUuid || generateUUID();
    const params = new URLSearchParams();
    params.append("qty", quantity);
    params.append("playerId", playerId);
    params.append("order_uuid", uuid);
    if (notes) params.append("notes", notes);

    const orderUrl = `${SHAMS_API_BASE}/newOrder/${productId}/params?${params.toString()}`;

    const response = await fetch(orderUrl, {
      method: "POST",
      headers: {
        "api-token": SHAMS_API_TOKEN,
        "Content-Type": "application/json"
      }
    });

    const responseData = await response.json();

    if (!response.ok || responseData.status !== "OK") {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: "فشل في تنفيذ الطلب", details: responseData })
      };
    }

    const orderResult = {
      success: true,
      orderId: responseData.data?.order_id || uuid,
      status: responseData.data?.status || "processing",
      price: responseData.data?.price,
      playerId: playerId,
      quantity: quantity,
      productId: productId,
      uuid: uuid,
      shamsData: responseData.data,
      timestamp: new Date().toISOString()
    };

    return { statusCode: 200, headers, body: JSON.stringify(orderResult) };

  } catch (error) {
    return { statusCode: 500, headers, body: JSON.stringify({ error: "خطأ في تنفيذ الطلب", message: error.message }) };
  }
};
