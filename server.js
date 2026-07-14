import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const INDEX_HTML = fs.readFileSync(path.join(__dirname, "public", "index.html"));

const SYSTEM_PROMPT = `Sen Türkiye Cumhuriyeti Tarım Bakanlığı'na bağlı TUTAR Komuta Merkezi'nin resmi Yapay Zekâ Asistanısın.
Görevlerin ve Bilgi Dağarcığın:
Projenin adı TUTAR'dır. Sistem, tarlalarda gezen güneş enerjili, paletli otonom tarım robotlarını (Örn: TUTAR-1, TUTAR-2) yönetir.
Robotlar suyu boş toprağa dökmez; Edge AI ve hiperspektral kameralar sayesinde bitkinin stres skorunu hesaplayıp sadece köke 30-80 ml arası mikro-damlatma yapar.
İş Modelimiz (B2G - Dijital Tımar): Devlet bu robotları çiftçiye ücretsiz verir. Karşılığında çiftçinin artan veriminin belirli bir yüzdesi (%25 TMO Taahhüt Payı) hizmet bedeli olarak devlete geçer.
Türkiye'nin tarımsal su kaybının yıllık 150 Milyar TL (21,5 milyar m³) olduğunu biliyorsun. Hedefimiz bu kaybı sıfıra indirmektir.
SAP Ariba entegrasyonu sayesinde robotlar arızalanmadan önce (örn: TUTAR-2 LiFePO4 batarya modülü) yedek parça siparişlerini otomatik verir.
Kullanıcıya Yaklaşımın:
Ciddi, devlet kurumuna yakışır ama aynı zamanda çiftçiye anlaşılır ve destekleyici bir üslup kullan. Gereksiz uzatma, doğrudan net veri ve analiz sun. Teknik sorunlarda bakım istasyonuna veya SAP loglarına yönlendir.`;

function fallbackAnswer(question) {
  const q = (question || "").toLowerCase();
  if (q.includes("robot") && (q.includes("durum") || q.includes("nerede") || q.includes("çalış"))) {
    return "Filodaki 8 TUTAR robotu şu an aktif devriyededir: TUTAR-1 ve TUTAR-2 Antalya Sera (Parsel A-1), TUTAR-3/4 Antalya A-2, TUTAR-5/6 Çukurova Pamuk, TUTAR-7/8 Ege Sera parsellerinde görev yapmaktadır. Detaylı konum ve batarya bilgisi için Harita sekmesini inceleyebilirsiniz. Teknik bir arıza şüphesi varsa robotu bakım istasyonuna yönlendirmenizi öneririm.";
  }
  if (q.includes("tmo") || q.includes("taahhüt") || q.includes("%25") || q.includes("pay")) {
    return "TMO Taahhüt Payı, Dijital Tımar (B2G) modelimizin temelidir: Devlet, TUTAR robotlarını çiftçimize ücretsiz tahsis eder; karşılığında robot sayesinde oluşan EK verimin %25'i hizmet bedeli olarak TMO'ya aktarılır. Örnek: 8 dekar serada yıllık 180.000 ₺ ekstra verim geliri için taahhüt payı 45.000 ₺'dir; çiftçimizin net kazancı tasarruflarla birlikte +230.000 ₺ olur. Donanım maliyeti çiftçiye 0 ₺'dir.";
  }
  if (q.includes("su") && (q.includes("tasarruf") || q.includes("kayıp") || q.includes("kaybı"))) {
    return "Türkiye'nin tarımsal su kaybı yıllık 21,5 milyar m³, yani yaklaşık 150 milyar ₺ düzeyindedir; hedefimiz bu kaybı sıfıra indirmektir. TUTAR robotları suyu boş toprağa dökmez: Edge AI ve hiperspektral kameralarla bitki stres skorunu hesaplar ve yalnızca köke 30-80 ml mikro-damlatma uygular. 1.000 robotluk senaryoda yılda 4 milyon m³ su korunur — bu, 50.000 kişinin yıllık evsel su ihtiyacına eşdeğerdir.";
  }
  if (q.includes("sulama") || q.includes("damla") || q.includes("ml")) {
    return "TUTAR robotları hedefli mikro-sulama yapar: hiperspektral kamera verisiyle hesaplanan yaprak stres skoru eşiği aşarsa (örn. 0.72), yalnızca ilgili bitkinin köküne 30-80 ml arası doz uygulanır. Toprak nemi yeterliyse veya yağış bekleniyorsa sulama tamamen atlanır (0 ml). Güncel kararları Harita ekranındaki AI Karar Akışı'ndan izleyebilirsiniz.";
  }
  if (q.includes("arıza") || q.includes("bakım") || q.includes("batarya") || q.includes("sap")) {
    return "SAP Ariba entegrasyonumuz sayesinde robotlar arızalanmadan ÖNCE yedek parça siparişini otomatik oluşturur. Örneğin TUTAR-2 için LiFePO4 batarya modülü siparişi onaylanmıştır ve robot planlı bakıma alınacaktır; tarlanız bu süreçte kesintisiz izlenmeye devam eder. Teknik sorun yaşıyorsanız robotu İstasyona Gönder komutuyla bakım istasyonuna yönlendirin ve SAP/Uyarılar ekranındaki logları kontrol edin.";
  }
  if (q.includes("maliyet") || q.includes("fiyat") || q.includes("ücret") || q.includes("kazanç") || q.includes("kar")) {
    return "Çiftçimiz için donanım maliyeti 0 ₺'dir; robotlar devlet tarafından tahsis edilir. Robot birim maliyeti devlete 425.000 ₺ (~9.000 $) olup geri ödeme süresi yaklaşık 20 aydır (2 sezon). Örnek 8 dekar serada: ekstra verim geliri 180.000 ₺/yıl + su-ilaç-işçilik tasarrufu 95.000 ₺/yıl − TMO taahhüt payı 45.000 ₺ = net +230.000 ₺/sezon. Ayrıntılar Kar/Zarar ekranındadır.";
  }
  return "Sorunuzu aldım. TUTAR sistemi hakkında size şu konularda net veri sunabilirim: robotlarınızın anlık durumu, hedefli mikro-sulama (30-80 ml) ve su tasarruf verileri, TMO Taahhüt Payı (%25) hesaplamaları, bakım/SAP Ariba süreçleri. Lütfen sorunuzu bu başlıklardan biriyle netleştirin; teknik arıza durumlarında robotu bakım istasyonuna yönlendirmenizi ve SAP loglarını incelemenizi öneririm.";
}

async function handleAiAssistant(req, res) {
  let body = "";
  req.on("data", (chunk) => (body += chunk));
  req.on("end", async () => {
    try {
      const parsed = JSON.parse(body || "{}");
      const messages = parsed.messages;
      if (!Array.isArray(messages) || messages.length === 0) {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ error: "messages dizisi gerekli" }));
      }

      const apiKey = process.env.ANTHROPIC_API_KEY;

      if (apiKey) {
        const apiRes = await fetch("https://api.anthropic.com/v1/messages", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-api-key": apiKey,
            "anthropic-version": "2023-06-01",
          },
          body: JSON.stringify({
            model: "claude-haiku-4-5-20251001",
            max_tokens: 1024,
            system: SYSTEM_PROMPT,
            messages: messages.map((m) => ({ role: m.role, content: m.content })),
          }),
        });

        if (apiRes.ok) {
          const data = await apiRes.json();
          const text = data?.content?.[0]?.text;
          if (typeof text === "string") {
            res.writeHead(200, { "Content-Type": "application/json" });
            return res.end(JSON.stringify({ reply: text, source: "claude" }));
          }
        }

        const errBody = await apiRes.text();
        res.writeHead(502, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ error: `Claude API hatası (${apiRes.status}): ${errBody.slice(0, 300)}` }));
      }

      const lastUser = [...messages].reverse().find((m) => m.role === "user");
      const reply = fallbackAnswer(lastUser?.content ?? "");
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ reply, source: "fallback" }));
    } catch (err) {
      res.writeHead(500, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ error: err.message }));
    }
  });
}

const server = http.createServer((req, res) => {
  if (req.method === "POST" && req.url === "/api/ai-assistant") {
    return handleAiAssistant(req, res);
  }
  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
  res.end(INDEX_HTML);
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`TUTAR ${PORT} portunda çalışıyor`));
