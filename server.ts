import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini client lazily to avoid crashing on startup if key is missing
let aiClient: GoogleGenAI | null = null;

function getAiClient() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("GEMINI_API_KEY is not defined. AI functionality will be disabled.");
      return null;
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// AI Question Bank Generator
app.post("/api/gemini/generate-questions", async (req, res) => {
  const { subject, topic, grade, difficulty, count = 5 } = req.body;
  const client = getAiClient();
  
  if (!client) {
    return res.status(503).json({
      error: "Yapay zeka servis anahtarı (GEMINI_API_KEY) tanımlı değil."
    });
  }

  try {
    const prompt = `Lütfen ${grade}. sınıf ${subject} dersinin "${topic}" konusu ile ilgili ${difficulty} zorluk seviyesinde ${count} adet çoktan seçmeli test sorusu üret.
Lütfen yanıtı SADECE aşağıdaki yapıda geçerli bir JSON dizisi (Array) olarak döndür. Başka hiçbir açıklama, markdown işareti veya ek metin ekleme. Sadece saf JSON döndür.

Soru Formatı:
[
  {
    "question": "Soru metni buraya",
    "options": ["A seçeneği", "B seçeneği", "C seçeneği", "D seçeneği"],
    "correctAnswer": "A seçeneği veya B/C/D seçeneği (tam olarak eşleşen metin)",
    "explanation": "Sorunun çözüm açıklaması"
  }
]`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text || "[]";
    // Parse response
    const questions = JSON.parse(text.trim());
    res.json({ success: true, questions });
  } catch (error: any) {
    console.error("Gemini Error:", error);
    res.status(500).json({
      error: "Yapay zeka sorusu üretilirken bir hata oluştu.",
      details: error.message
    });
  }
});

// AI Performance & Feedback Generator
app.post("/api/gemini/analyze-performance", async (req, res) => {
  const { type, data } = req.body;
  const client = getAiClient();

  if (!client) {
    return res.status(503).json({
      error: "Yapay zeka servis anahtarı (GEMINI_API_KEY) tanımlı değil."
    });
  }

  try {
    let prompt = "";
    if (type === "absenteeism") {
      prompt = `Aşağıdaki öğrenci devamsızlık verilerini incele ve okul yönetimi için akıllı bir analiz ve müdahale planı önerisi oluştur.
Kısa, profesyonel, yapıcı ve Türkçe olsun. Markdown formatında başlıklar ve maddeler halinde yaz.

Veri:
${JSON.stringify(data)}`;
    } else if (type === "ledger") {
      prompt = `Aşağıdaki eğitim kurumu gelir-gider verilerini incele. Kurum müdürü için bütçe verimlilik analizi, tasarruf önerileri ve finansal durum değerlendirmesi yap.
Kısa, profesyonel ve Türkçe olsun. Önerilerini net ve uygulanabilir maddeler halinde yaz. Markdown formatında döndür.

Veri:
${JSON.stringify(data)}`;
    } else if (type === "schedule") {
      prompt = `Aşağıdaki ders programı ve verimlilik (efficiency) verilerini incele. Hangi sınıfların veya derslerin daha verimli veya düşük verimli olduğunu belirle, program verimliliğini artırmak için müdüre öneriler sun.
Kısa, profesyonel ve Türkçe olsun. Markdown formatında döndür.

Veri:
${JSON.stringify(data)}`;
    } else {
      prompt = `Aşağıdaki verileri incele ve Türkçe olarak profesyonel bir yapay zeka analizi ve öneri raporu oluştur.
Veri:
${JSON.stringify(data)}`;
    }

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt
    });

    res.json({ success: true, analysis: response.text });
  } catch (error: any) {
    console.error("Gemini Analyze Error:", error);
    res.status(500).json({
      error: "Yapay zeka analizi oluşturulurken bir hata oluştu.",
      details: error.message
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
