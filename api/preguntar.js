module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({ respuesta: "Método no permitido" });
  }
  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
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
    res.status(200).json({ respuesta: t });
  } catch (e) {
    res.status(500).json({ respuesta: "Fallo: " + e.message });
  }
};
