const http = require("http");
const fs = require("fs");
const path = require("path");

const API_KEY = process.env.GEMINI_API_KEY || "";
const MODELO = "gemini-3.5-flash-lite";
const SYSTEM = "Te llamas Nova🐐. Responde siempre en el idioma del usuario.";

http.createServer((req, res) => {
  if (req.method === "GET") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    return res.end(fs.readFileSync(path.join(__dirname, "public/index.html")));
  }
  let cuerpo = "";
  req.on("data", (c) => (cuerpo += c));
  req.on("end", async () => {
    try {
      const { historial } = JSON.parse(cuerpo || "{}");
      const host = ["generativelanguage", "googleapis", "com"].join(".");
      const ruta = ["", "v1beta", "models", ""].join("/");
      const url = "https://" + host + ruta + MODELO + ":generateContent";
      const r = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": API_KEY },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM }] },
          contents: historial || [],
        }),
      });
      const d = await r.json();
      const t =
        d.candidates?.[0]?.content?.parts?.[0]?.text ||
        "Error: " + (d.error?.message || "Sin respuesta");
      res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ respuesta: t }));
    } catch (e) {
      res.writeHead(500, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ respuesta: "Fallo: " + e.message }));
    }
  });
}).listen(process.env.PORT || 8080, "0.0.0.0", () => {
  console.log("Nova🐐 lista");
});
