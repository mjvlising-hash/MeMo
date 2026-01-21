// src/services/ai.service.js
const crypto = require("crypto");
const OpenAI = require("openai");

const Chat = require("../models/Chat");
const Message = require("../models/Message");

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const OPENAI_MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";
const AI_CACHE_TTL_SECONDS = Number(process.env.AI_CACHE_TTL_SECONDS || 86400);

// -------------------- OpenAI client --------------------

const openai = new OpenAI({
  apiKey: OPENAI_API_KEY,
});

// -------------------- Guardrails --------------------

function redactPII(text) {
  if (!text) return "";
  return String(text)
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[REDACTED_EMAIL]")
    .replace(/(\+?\d[\d\s().-]{7,}\d)/g, "[REDACTED_PHONE]");
}

function clampText(text, maxChars) {
  if (!text) return "";
  const s = String(text);
  return s.length > maxChars ? s.slice(0, maxChars) + "…" : s;
}

function stableHash(obj) {
  return crypto.createHash("sha256").update(JSON.stringify(obj)).digest("hex");
}

function isCacheFresh(updatedAt) {
  if (!updatedAt) return false;
  const ageSeconds = (Date.now() - new Date(updatedAt).getTime()) / 1000;
  return ageSeconds <= AI_CACHE_TTL_SECONDS;
}

function validateBullets(bullets) {
  if (!Array.isArray(bullets)) return false;
  if (bullets.length < 3 || bullets.length > 8) return false;

  for (const b of bullets) {
    if (typeof b !== "string") return false;
    const s = b.trim();
    if (s.length < 10 || s.length > 160) return false;
    if (s.includes("http://") || s.includes("https://")) return false;
  }
  return true;
}

function fallbackStaticBullets() {
  return [
    "Ask a clarifying question about what they’re working on right now.",
    "Share your current goal and what kind of help you’re looking for.",
    "Identify one concrete next step you can take within 48 hours.",
    "Suggest a short follow-up call or message to keep momentum.",
  ];
}

// -------------------- Prompt helpers --------------------

function buildSynergyPrompt(payload) {
  return `
You generate "Synergy Bullets" for a conference networking chat.

Return ONLY valid JSON (no markdown, no extra text).
Schema: { "bullets": string[] }

Rules:
- 4 to 6 bullets
- Each bullet 10–160 characters
- No links
- No personal data (emails/phones)
- Each bullet MUST reference something from CHAT_CONTEXT
- If context is limited, generate clarifying or probing questions

CHAT_CONTEXT (sanitized):
${JSON.stringify(payload, null, 2)}
`.trim();
}

// -------------------- Payload builder --------------------

async function buildAiPayloadForChat(chatId) {
  const chat = await Chat.findById(chatId).lean();
  if (!chat) throw new Error("Chat not found");

  const messages = await Message.find({ chatId: String(chatId) })
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();

  const sanitizedMessages = messages
    .reverse()
    .map((m) => {
      const raw =
        m?.body?.text ??
        m?.body?.message ??
        m?.body?.content ??
        "";

      return {
        type: m.type,
        senderId: m.senderId || null,
        text: clampText(redactPII(raw), 420),
        createdAt: m.createdAt,
      };
    })
    .filter((x) => x.text);

  const payload = {
    chatId: String(chatId),
    memberIds: Array.isArray(chat.memberIds) ? chat.memberIds : [],
    connectionId: chat.connectionId || "",
    lastMessages: sanitizedMessages,
  };

  return {
    chat,
    payload,
    inputsHash: stableHash(payload),
  };
}

// -------------------- OpenAI call --------------------

async function callOpenAI({ prompt }) {
  if (!OPENAI_API_KEY) throw new Error("Missing OPENAI_API_KEY");

  const resp = await openai.responses.create({
    model: OPENAI_MODEL,
    input: prompt,
    temperature: 0.4,
    max_output_tokens: 300,
  });

  return (resp.output_text || "").trim();
}

function parseBulletsFromText(text) {
  try {
    const parsed = JSON.parse(text);
    if (Array.isArray(parsed?.bullets)) return parsed.bullets;
  } catch (_) {}

  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start >= 0 && end > start) {
    try {
      const parsed2 = JSON.parse(text.slice(start, end + 1));
      if (Array.isArray(parsed2?.bullets)) return parsed2.bullets;
    } catch (_) {}
  }

  return null;
}

// -------------------- Core: get synergy (cached) --------------------

async function getSynergyForChat({ chatId, force }) {
  const { chat, payload, inputsHash } = await buildAiPayloadForChat(chatId);

  if (!Array.isArray(payload.memberIds) || payload.memberIds.length !== 2) {
    return {
      cached: false,
      bullets: fallbackStaticBullets(),
      meta: { fallback: true, reason: "invalid_chat_members" },
    };
  }

  const cached = chat.aiSynergy || null;

  if (
    !force &&
    cached &&
    cached.inputsHash === inputsHash &&
    isCacheFresh(cached.updatedAt) &&
    Array.isArray(cached.bullets) &&
    cached.bullets.length
  ) {
    return {
      cached: true,
      bullets: cached.bullets,
      meta: {
        model: cached.model,
        updatedAt: cached.updatedAt,
        inputsHash: cached.inputsHash,
      },
    };
  }

  let bullets = null;

  try {
    const raw = await callOpenAI({
      prompt: buildSynergyPrompt(payload),
    });

    const parsed = parseBulletsFromText(raw);

    if (!parsed) {
      console.log("AI DEBUG: OpenAI returned non-JSON text:", raw);
    } else if (!validateBullets(parsed)) {
      console.log("AI DEBUG: OpenAI bullets failed validation:", parsed);
    } else {
      bullets = parsed;
    }
  } catch (err) {
    console.error("OpenAI synergy failed, fallback:", err.message);
  }

  if (!bullets) bullets = fallbackStaticBullets();

  const aiSynergy = {
    bullets,
    inputsHash,
    model: OPENAI_MODEL,
    updatedAt: new Date(),
  };

  await Chat.updateOne({ _id: chat._id }, { $set: { aiSynergy } });

  return {
    cached: false,
    bullets,
    meta: {
      model: OPENAI_MODEL,
      updatedAt: aiSynergy.updatedAt,
      inputsHash,
    },
  };
}

// -------------------- Core: send synergy into chat --------------------

async function sendSynergyToChat({ chatId, force }) {
  const result = await getSynergyForChat({ chatId, force });

  const msg = await Message.create({
    chatId: String(chatId),
    senderId: null,
    type: "aiSuggestion",
    body: {
      title: "Synergy Suggestions",
      bullets: result.bullets,
      text: result.bullets.map((b) => `• ${b}`).join("\n"),
      meta: result.meta,
    },
  });

  await Chat.updateOne(
    { _id: chatId },
    { $set: { lastMessageAt: new Date() } }
  );

  return {
    messageId: String(msg._id),
    bullets: result.bullets,
    cached: result.cached,
    meta: result.meta,
  };
}

module.exports = { getSynergyForChat, sendSynergyToChat };
console.log("OPENAI KEY LOADED:", !!process.env.OPENAI_API_KEY);
