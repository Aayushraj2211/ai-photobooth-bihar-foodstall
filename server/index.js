import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import OpenAI, { toFile } from 'openai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const DEFAULT_STALL_IMAGE_PATH = path.join(ROOT_DIR, 'public', 'images', 'bihar-food-stall.jpg');

const PORT = Number(process.env.PORT) || 3001;
const AI_PROVIDER = (process.env.AI_PROVIDER || 'gemini').toLowerCase().trim();
const GEMINI_MODEL = process.env.GEMINI_IMAGE_MODEL || 'gemini-2.5-flash-image';
const OPENAI_MODEL = process.env.OPENAI_IMAGE_MODEL || 'gpt-image-1';

const BASE_IDENTITY_DIRECTIVE = [
  'Create a high-resolution, photorealistic editorial Bihar cultural studio portrait using the person(s) from the first input photograph.',
  'STRICT IDENTITY PRESERVATION: Keep the exact face, facial structure, eyes, nose, lips, skin tone, glasses, beard, hair, and natural expression of every person in the input photo completely recognizable and realistic. Never alter, replace, or stylize their face.',
  'Subtly drape a natural-looking traditional handwoven Bhagalpuri tussar silk or Madhubani-embroidered cultural stole (angavastram) over their shoulders only if it blends seamlessly with their existing outfit, otherwise keep their original attire intact.',
].join(' ');

const BIHAR_THEME_PROMPTS = {
  stall: [
    BASE_IDENTITY_DIRECTIVE,
    'BIHAR FOOD STALL SETTING: Seamlessly place the visitor(s) from the first image right at the festive Bihar Food Fest stall shown in the second reference image (or a richly decorated traditional Bihar food stall if no second image is available).',
    'Include the stall’s authentic Madhubani art panels, marigold garlands, mango-leaf torans, glowing fairy lights, brass diyas, and Bihari delicacies (Litti Chokha, Thekua, clay kulhads) softly blurred in the warm background while keeping the visitor sharp and front-and-center as if photographed at the stall.',
    'LIGHTING & STYLE: Warm golden evening festival portrait lighting with natural rim highlights matching the stall ambiance, crisp DSLR shallow depth of field, photorealistic candid studio portrait. No text overlays, no watermarks.',
  ].join(' '),
  mithila: [
    BASE_IDENTITY_DIRECTIVE,
    'BIHAR CULTURAL SETTING (Mithila Mahal): Place the visitor(s) seamlessly inside a regal Mithila heritage photography studio in Bihar.',
    'Feature authentic hand-painted Mithila Madhubani folk art murals (intricate lotus ponds, peacocks, Surya sun, and double-line kachni patterns in vermilion red, turmeric yellow, indigo, and ochre) across warm sandstone and terracotta palace walls, a carved wooden jharokha arch, hanging fresh marigold garlands and mango-leaf torans, and glowing brass earthen diyas.',
    'LIGHTING & STYLE: Warm golden cinematic portrait lighting with soft rim light, crisp DSLR shallow depth of field, authentic royal Indian photo-studio finish. No text, no watermarks.',
  ].join(' '),
  nalanda: [
    BASE_IDENTITY_DIRECTIVE,
    'BIHAR CULTURAL SETTING (Nalanda Heritage): Place the visitor(s) seamlessly inside an architectural heritage courtyard inspired by ancient Nalanda University (Nalanda Mahavihara), Rajgir, and Bodh Gaya in Bihar.',
    'Feature iconic warm red-terracotta brick ruins and carved sandstone arches softly illuminated by golden hour sunlight and rows of flickering earthen diyas, subtle stone lotus carvings, rich Madhubani textile wall hangings, and warm marigold floral pillars.',
    'LIGHTING & STYLE: Regal golden-hour cinematic studio lighting, rich earthy terracotta, amber, and saffron palette, crisp DSLR bokeh, photorealistic editorial portrait. No text, no watermarks.',
  ].join(' '),
  chhath: [
    BASE_IDENTITY_DIRECTIVE,
    'BIHAR CULTURAL SETTING (Chhath Sandhya): Place the visitor(s) seamlessly in a serene, festive Bihar cultural celebration inspired by Chhath Sandhya.',
    'Feature a warm glowing sunset backdrop beside tranquil heritage stone ghat steps adorned with hundreds of shimmering earthen diyas, traditional woven bamboo soop baskets filled with marigold blossoms and sugarcane stalks, brass kalash lamps, and subtle Madhubani archway framing.',
    'LIGHTING & STYLE: Luminous golden twilight portrait lighting with warm candlelit rim highlights, festive bokeh sparks, rich vermilion, turmeric gold, and warm amber hues, crisp DSLR realism. No text, no watermarks.',
  ].join(' '),
};

function resolveBiharPrompt(theme) {
  const key = typeof theme === 'string' ? theme.toLowerCase().trim() : 'stall';
  return {
    theme: Object.prototype.hasOwnProperty.call(BIHAR_THEME_PROMPTS, key) ? key : 'stall',
    prompt: BIHAR_THEME_PROMPTS[key] || BIHAR_THEME_PROMPTS.stall,
  };
}

function parseDataUrl(dataUrl, fieldName = 'imageDataUrl') {
  if (typeof dataUrl !== 'string') {
    const err = new Error(`Missing ${fieldName} string.`);
    err.statusCode = 400;
    throw err;
  }
  const match = /^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=]+)$/i.exec(
    dataUrl.trim()
  );
  if (!match) {
    const err = new Error(`Invalid ${fieldName} format. Expected base64 JPEG, PNG, or WebP data URL.`);
    err.statusCode = 400;
    throw err;
  }
  const mimeType = match[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : match[1].toLowerCase();
  const base64Data = match[2];
  return { mimeType, base64Data };
}

function resolveStallReference(stallImageDataUrl) {
  if (typeof stallImageDataUrl === 'string' && stallImageDataUrl.trim()) {
    return parseDataUrl(stallImageDataUrl, 'stallImageDataUrl');
  }
  if (fs.existsSync(DEFAULT_STALL_IMAGE_PATH)) {
    const buf = fs.readFileSync(DEFAULT_STALL_IMAGE_PATH);
    return { mimeType: 'image/jpeg', base64Data: buf.toString('base64') };
  }
  return null;
}

function getActiveProviderStatus() {
  if (AI_PROVIDER === 'openai') {
    return {
      provider: 'openai',
      model: OPENAI_MODEL,
      configured: Boolean(process.env.OPENAI_API_KEY?.trim()),
    };
  }
  return {
    provider: 'gemini',
    model: GEMINI_MODEL,
    configured: Boolean(process.env.GEMINI_API_KEY?.trim()),
  };
}

async function transformWithGemini(mimeType, base64Data, prompt, theme, stallRef) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    const err = new Error(
      'GEMINI_API_KEY is not configured on the server. Copy .env.example to .env and set your GEMINI_API_KEY.'
    );
    err.statusCode = 503;
    throw err;
  }

  const contents = [
    { text: prompt },
    {
      inlineData: {
        mimeType,
        data: base64Data,
      },
    },
  ];

  if (theme === 'stall' && stallRef) {
    contents.push({
      inlineData: {
        mimeType: stallRef.mimeType,
        data: stallRef.base64Data,
      },
    });
  }

  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents,
    config: {
      responseModalities: ['TEXT', 'IMAGE'],
    },
  });

  const parts = response?.candidates?.[0]?.content?.parts || [];
  for (const part of parts) {
    if (part.inlineData?.data) {
      const outMime = part.inlineData.mimeType || 'image/png';
      return {
        imageDataUrl: `data:${outMime};base64,${part.inlineData.data}`,
        mimeType: outMime,
        provider: 'gemini',
        model: GEMINI_MODEL,
        theme,
      };
    }
  }

  const textReason = parts.find((p) => p.text)?.text;
  const err = new Error(
    textReason
      ? `AI model returned text instead of an image: ${textReason}`
      : 'AI model did not return an image. Please try capturing again.'
  );
  err.statusCode = 502;
  throw err;
}

async function transformWithOpenAI(mimeType, base64Data, prompt, theme, stallRef) {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) {
    const err = new Error(
      'OPENAI_API_KEY is not configured on the server. Copy .env.example to .env and set your OPENAI_API_KEY.'
    );
    err.statusCode = 503;
    throw err;
  }

  const client = new OpenAI({ apiKey });
  const ext = mimeType === 'image/png' ? 'png' : mimeType === 'image/webp' ? 'webp' : 'jpg';
  const buffer = Buffer.from(base64Data, 'base64');
  const visitorFile = await toFile(buffer, `visitor.${ext}`, { type: mimeType });

  let imageParam = visitorFile;
  if (theme === 'stall' && stallRef) {
    const stallExt =
      stallRef.mimeType === 'image/png' ? 'png' : stallRef.mimeType === 'image/webp' ? 'webp' : 'jpg';
    const stallBuffer = Buffer.from(stallRef.base64Data, 'base64');
    const stallFile = await toFile(stallBuffer, `stall.${stallExt}`, { type: stallRef.mimeType });
    imageParam = [visitorFile, stallFile];
  }

  const response = await client.images.edit({
    model: OPENAI_MODEL,
    image: imageParam,
    prompt,
    n: 1,
    size: '1024x1024',
    quality: 'high',
  });

  const b64 = response?.data?.[0]?.b64_json;
  if (!b64) {
    const err = new Error('OpenAI did not return a transformed image.');
    err.statusCode = 502;
    throw err;
  }

  return {
    imageDataUrl: `data:image/png;base64,${b64}`,
    mimeType: 'image/png',
    provider: 'openai',
    model: OPENAI_MODEL,
    theme,
  };
}

const app = express();
app.use(cors());
app.use(express.json({ limit: '24mb' }));

app.get('/api/health', (_req, res) => {
  const status = getActiveProviderStatus();
  res.json({ ok: true, ...status, themes: Object.keys(BIHAR_THEME_PROMPTS) });
});

app.post('/api/transform', async (req, res) => {
  try {
    const { imageDataUrl, theme: rawTheme, stallImageDataUrl } = req.body || {};
    const { mimeType, base64Data } = parseDataUrl(imageDataUrl, 'imageDataUrl');
    const { theme, prompt } = resolveBiharPrompt(rawTheme);
    const stallRef = theme === 'stall' ? resolveStallReference(stallImageDataUrl) : null;

    const approxBytes = Math.floor((base64Data.length * 3) / 4);
    if (approxBytes > 12 * 1024 * 1024) {
      return res.status(413).json({ error: 'Captured image is too large. Maximum size is 12MB.' });
    }

    const result =
      AI_PROVIDER === 'openai'
        ? await transformWithOpenAI(mimeType, base64Data, prompt, theme, stallRef)
        : await transformWithGemini(mimeType, base64Data, prompt, theme, stallRef);

    return res.json(result);
  } catch (err) {
    console.error('[api/transform error]', err);

    const status =
      typeof err?.statusCode === 'number'
        ? err.statusCode
        : typeof err?.status === 'number'
        ? err.status
        : 500;

    if (status === 400 && !err?.statusCode) {
      return res.status(400).json({ error: err.message || 'Invalid image request.' });
    }
    if (status === 429) {
      const rawMsg = String(err?.message || '');
      const isZeroQuota = rawMsg.includes('limit: 0') || rawMsg.includes('FreeTier');
      return res.status(429).json({
        error: isZeroQuota
          ? 'Gemini image generation has 0 free-tier quota on this API key. Enable Pay-as-you-go billing in Google AI Studio (aistudio.google.com) for this project, or configure OPENAI_API_KEY in .env.'
          : 'AI service rate limit reached. Please wait a moment and tap Try Again.',
      });
    }

    return res.status(status >= 400 && status < 600 ? status : 500).json({
      error: err?.message || 'An unexpected error occurred while generating your Bihar portrait.',
    });
  }
});

if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    return res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

app.listen(PORT, () => {
  const status = getActiveProviderStatus();
  console.log(
    `[Bihar Photobooth Server] Running on http://localhost:${PORT} (provider=${status.provider}, model=${status.model}, configured=${status.configured})`
  );
});
