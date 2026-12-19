const HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

exports.handler = async (event) => {
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers: HEADERS, body: "" };
  }
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers: HEADERS,
      body: JSON.stringify({ respuesta: "Método no permitido" }),
    };
  }
  try {
    const body = JSON.parse(event.body || "{}");
    const API_KEY = process.env.GEMINI_API_KEY || "";
    const MODELO = "gemini-3.5-flash-lite";
    const SYSTEM = "Te llamas Nova🐐. Responde siempre en el idioma del usuario.";
    const host = ["generativelanguage", "googleapis", "com"].join(".");
    const ruta = ["", "v1beta", "models", ""].join("/");
    const url = "https://" + host + ruta + MODELO + ":generateContent";

    const r = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": API_KEY },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM }] },
        contents: body.historial || [],
      }),
    });
    const d = await r.json();
    const t =
      d.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Error: " + (d.error?.message || "Sin respuesta");
    return {
      statusCode: 200,
      headers: HEADERS,
      body: JSON.stringify({ respuesta: t }),
    };
  } catch (e) {
    return {
      statusCode: 500,
      headers: HEADERS,
      body: JSON.stringify({ respuesta: "Fallo: " + e.message }),
    };
  }
};
