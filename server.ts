import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Persistent local store for user accounts & synced progress (when external SQL DB is opted out)
const DATA_DIR = path.resolve(__dirname, '.data');
const STORE_PATH = path.join(DATA_DIR, 'glowup_store.json');
const SECRET_PATH = path.join(DATA_DIR, '.session_secret');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function getSessionSecret(): string {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16) {
    return process.env.SESSION_SECRET;
  }
  const generated = crypto.randomBytes(32).toString('hex');
  try {
    ensureDataDir();
    if (fs.existsSync(SECRET_PATH)) {
      return fs.readFileSync(SECRET_PATH, 'utf-8').trim();
    }
    fs.writeFileSync(SECRET_PATH, generated, { mode: 0o600 });
  } catch {
    // Fall back to in-memory secret if filesystem is read-only
  }
  return generated;
}

const SESSION_SECRET = getSessionSecret();

interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  salt: string;
  createdAt: string;
  data: Record<string, unknown> | null;
}

interface StoreFile {
  users: Record<string, StoredUser>; // keyed by lowercased email
}

function readStore(): StoreFile {
  ensureDataDir();
  if (!fs.existsSync(STORE_PATH)) {
    return { users: {} };
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as StoreFile;
    if (parsed && typeof parsed.users === 'object') {
      return parsed;
    }
    return { users: {} };
  } catch {
    return { users: {} };
  }
}

function writeStore(store: StoreFile) {
  ensureDataDir();
  const tmpPath = `${STORE_PATH}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(store), { mode: 0o600 });
  fs.renameSync(tmpPath, STORE_PATH);
}

function hashPassword(password: string, salt?: string) {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, actualSalt, 64).toString('hex');
  return { salt: actualSalt, hash };
}

function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  try {
    const { hash } = hashPassword(password, salt);
    const a = Buffer.from(hash, 'hex');
    const b = Buffer.from(expectedHash, 'hex');
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

function signToken(payload: { userId: string; email: string }): string {
  const exp = Date.now() + 1000 * 60 * 60 * 24 * 30; // 30 days
  const body = Buffer.from(JSON.stringify({ ...payload, exp })).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function verifyToken(token: string): { userId: string; email: string } | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [body, sig] = parts;
    const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const decoded = JSON.parse(Buffer.from(body, 'base64url').toString('utf-8'));
    if (!decoded.exp || decoded.exp < Date.now()) return null;
    if (!decoded.userId || !decoded.email) return null;
    return { userId: String(decoded.userId), email: String(decoded.email) };
  } catch {
    return null;
  }
}

function parseCookies(header?: string): Record<string, string> {
  const result: Record<string, string> = {};
  if (!header) return result;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    result[k] = decodeURIComponent(v);
  }
  return result;
}

function getAuthenticatedEmail(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const verified = verifyToken(authHeader.slice(7).trim());
    if (verified) return verified.email;
  }
  const cookies = parseCookies(req.headers.cookie);
  if (cookies.glowup_session) {
    const verified = verifyToken(cookies.glowup_session);
    if (verified) return verified.email;
  }
  return null;
}

function setSessionCookie(req: Request, res: Response, token: string) {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  const attrs = [
    `glowup_session=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${60 * 60 * 24 * 30}`,
    isHttps ? 'SameSite=None' : 'SameSite=Lax',
  ];
  if (isHttps) attrs.push('Secure');
  res.setHeader('Set-Cookie', attrs.join('; '));
}

function clearSessionCookie(req: Request, res: Response) {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  const attrs = [
    'glowup_session=',
    'Path=/',
    'HttpOnly',
    'Max-Age=0',
    isHttps ? 'SameSite=None' : 'SameSite=Lax',
  ];
  if (isHttps) attrs.push('Secure');
  res.setHeader('Set-Cookie', attrs.join('; '));
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY_MISSING');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes('GEMINI_API_KEY_MISSING')) {
    return {
      status: 503,
      message: 'خدمة الذكاء الاصطناعي غير مفعّلة حالياً. يرجى التحقق من مفتاح API في لوحة Secrets.',
    };
  }
  if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED') || msg.includes('403')) {
    return {
      status: 403,
      message: 'تعذّر التحقق من صلاحية مفتاح الذكاء الاصطناعي في إعدادات Secrets.',
    };
  }
  if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
    return {
      status: 429,
      message: 'تم تجاوز حد الطلبات المؤقت للذكاء الاصطناعي. حاول مجدداً بعد قليل.',
    };
  }
  return {
    status: 502,
    message: 'تعذّر إكمال التحليل عبر الذكاء الاصطناعي حالياً. يرجى المحاولة مرة أخرى.',
  };
}

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '15mb' }));

// Security headers
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// ========================
// AUTH & SYNC ROUTES
// ========================

app.get('/api/auth/me', (req: Request, res: Response) => {
  const email = getAuthenticatedEmail(req);
  if (!email) {
    res.json({ authenticated: false, user: null, data: null });
    return;
  }
  const store = readStore();
  const user = store.users[email];
  if (!user) {
    clearSessionCookie(req, res);
    res.json({ authenticated: false, user: null, data: null });
    return;
  }
  res.json({
    authenticated: true,
    user: { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt },
    data: user.data,
  });
});

app.post('/api/auth/register', (req: Request, res: Response) => {
  try {
    const rawName = String(req.body?.name ?? '').trim();
    const rawEmail = String(req.body?.email ?? '').trim().toLowerCase();
    const password = String(req.body?.password ?? '');
    const initialData = req.body?.initialData ?? null;

    if (rawName.length < 2 || rawName.length > 60) {
      res.status(400).json({ error: 'يرجى إدخال اسم صحيح (من 2 إلى 60 حرفاً).' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
      res.status(400).json({ error: 'يرجى إدخال بريد إلكتروني صحيح.' });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ error: 'كلمة المرور يجب أن تتكون من 6 أحرف على الأقل.' });
      return;
    }

    const store = readStore();
    if (store.users[rawEmail]) {
      res.status(409).json({ error: 'هذا البريد الإلكتروني مسجل مسبقاً.' });
      return;
    }

    const { salt, hash } = hashPassword(password);
    const id = `usr_${crypto.randomBytes(10).toString('hex')}`;
    const createdAt = new Date().toISOString();

    const newUser: StoredUser = {
      id,
      name: rawName,
      email: rawEmail,
      passwordHash: hash,
      salt,
      createdAt,
      data: initialData && typeof initialData === 'object' ? initialData : null,
    };

    store.users[rawEmail] = newUser;
    writeStore(store);

    const token = signToken({ userId: id, email: rawEmail });
    setSessionCookie(req, res, token);

    res.status(201).json({
      authenticated: true,
      token,
      user: { id, name: rawName, email: rawEmail, createdAt },
      data: newUser.data,
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'حدث خطأ أثناء إنشاء الحساب.' });
  }
});

app.post('/api/auth/login', (req: Request, res: Response) => {
  try {
    const rawEmail = String(req.body?.email ?? '').trim().toLowerCase();
    const password = String(req.body?.password ?? '');
    if (!rawEmail || !password) {
      res.status(400).json({ error: 'أدخل البريد الإلكتروني وكلمة المرور.' });
      return;
    }

    const store = readStore();
    const user = store.users[rawEmail];
    if (!user || !verifyPassword(password, user.salt, user.passwordHash)) {
      res.status(401).json({ error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.' });
      return;
    }

    const token = signToken({ userId: user.id, email: user.email });
    setSessionCookie(req, res, token);

    res.json({
      authenticated: true,
      token,
      user: { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt },
      data: user.data,
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'حدث خطأ أثناء تسجيل الدخول.' });
  }
});

app.post('/api/auth/logout', (req: Request, res: Response) => {
  clearSessionCookie(req, res);
  res.json({ ok: true });
});

app.put('/api/sync', (req: Request, res: Response) => {
  try {
    const email = getAuthenticatedEmail(req);
    if (!email) {
      res.status(401).json({ error: 'يلزم تسجيل الدخول للمزامنة.' });
      return;
    }
    const incomingData = req.body?.data;
    if (!incomingData || typeof incomingData !== 'object') {
      res.status(400).json({ error: 'بيانات غير صالحة.' });
      return;
    }

    const store = readStore();
    const user = store.users[email];
    if (!user) {
      res.status(404).json({ error: 'الحساب غير موجود.' });
      return;
    }

    // Ensure profile stays bound to user id/email
    if (incomingData.profile && typeof incomingData.profile === 'object') {
      user.name = String(incomingData.profile.name || user.name).slice(0, 60);
      incomingData.profile.id = user.id;
      incomingData.profile.email = user.email;
    }

    user.data = incomingData;
    writeStore(store);

    res.json({ ok: true, syncedAt: new Date().toISOString() });
  } catch (err) {
    console.error('Sync error:', err);
    res.status(500).json({ error: 'تعذرت مزامنة البيانات.' });
  }
});

app.delete('/api/auth/account', (req: Request, res: Response) => {
  try {
    const email = getAuthenticatedEmail(req);
    if (!email) {
      res.status(401).json({ error: 'يلزم تسجيل الدخول.' });
      return;
    }
    const store = readStore();
    if (store.users[email]) {
      delete store.users[email];
      writeStore(store);
    }
    clearSessionCookie(req, res);
    res.json({ ok: true, deleted: true });
  } catch (err) {
    console.error('Delete account error:', err);
    res.status(500).json({ error: 'تعذر حذف الحساب.' });
  }
});

// ========================
// FACE SCANNER (GEMINI AI)
// ========================

app.post('/api/face-scan', async (req: Request, res: Response) => {
  try {
    const imageBase64 = String(req.body?.imageBase64 ?? '').trim();
    const mimeType = String(req.body?.mimeType ?? 'image/jpeg').trim();
    const skinType = String(req.body?.skinType ?? 'combination').trim();
    const age = Number(req.body?.age) || 24;
    const lastScanAt = req.body?.lastScanAt ? String(req.body.lastScanAt) : null;

    if (!imageBase64 || imageBase64.length < 100) {
      res.status(400).json({ error: 'لم يتم استلام صورة صالحة للتحليل.' });
      return;
    }

    // Server-side 24-hour cooldown check for authenticated accounts
    const email = getAuthenticatedEmail(req);
    const COOLDOWN_MS = 24 * 60 * 60 * 1000;
    let effectiveLastScan = lastScanAt;
    if (email) {
      const store = readStore();
      const userData = store.users[email]?.data as { faceScans?: Array<{ createdAt?: string }> } | null;
      if (userData?.faceScans?.length) {
        const sorted = [...userData.faceScans].sort(
          (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
        );
        if (sorted[0]?.createdAt) {
          effectiveLastScan = sorted[0].createdAt;
        }
      }
    }
    if (effectiveLastScan) {
      const elapsed = Date.now() - new Date(effectiveLastScan).getTime();
      if (elapsed >= 0 && elapsed < COOLDOWN_MS) {
        const remainingMs = COOLDOWN_MS - elapsed;
        res.status(429).json({
          error: 'يمكن إجراء مسح وجه واحد فقط كل 24 ساعة لضمان مقارنة دقيقة للتطور.',
          remainingMs,
        });
        return;
      }
    }

    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
    const safeMime = allowedMimes.includes(mimeType) ? mimeType : 'image/jpeg';

    const cleanBase64 = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
    const ai = getGeminiClient();

    const promptText = `أنت خبير تحليل ملامح وعناية رجالية (Grooming & Facial Harmony Coach) محترف ومحترم وداعم.
حلّل صورة الوجه المرفقة للرجل (العمر التقريبي: ${age} سنة، نوع البشرة المصرّح به: ${skinType}) بشكل واقعي وبنّاء دون مبالغة أو تجريح.
مهم جداً:
1. إذا لم تكن الصورة تحتوي على وجه بشري واضح (أو كانت مظلمة جداً أو بعيدة أو لغرض آخر)، اضبط isValidFace على false واشرح السبب في invalidReason.
2. إذا كان الوجه واضحاً، اضبط isValidFace على true، وقدّم تقييماً دقيقاً من 100 لـ:
   - overallScore (المعدل الموزون)
   - skin (صفاء البشرة، اللمعان/الجفاف، آثار الإرهاق، الهالات)
   - jawline (وضوح خط الفك، نسبة دهون الوجه الظاهرة، زاوية الذقن)
   - eyes (حيوية العينين، الانتفاخ/الهالات، الحواجب)
   - symmetry (التناسق العام بين الجانبين وتوازن الملامح)
   - hairBeard (تنسيق الشعر واللحية وملاءمتهما لشكل الوجه)
3. اجعل جميع النصوص بالعربية الفصحى السلسة والعملية مع نصائح قابلة للتنفيذ الفوري في المنزل.`;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: [
        {
          type: 'image',
          mime_type: safeMime,
          data: cleanBase64,
        },
        {
          type: 'text',
          text: promptText,
        },
      ],
      system_instruction:
        'تحدث كخبير عناية ومظهر رجالي محترف وموضوعي. التزم بصيغة JSON المطلوبة تماماً. ركّز على النصائح العملية والصحية والآمنة (نوم، ماء، غسول، ترطيب، واقي شمس، تهذيب شعر ولحية، تمارين فك ووضعية جسم صحية) ولا تقدم أي تشخيص طبي.',
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            isValidFace: { type: 'boolean' },
            invalidReason: { type: 'string' },
            overallScore: { type: 'integer' },
            faceShape: { type: 'string' },
            features: {
              type: 'object',
              properties: {
                skin: {
                  type: 'object',
                  properties: {
                    score: { type: 'integer' },
                    summary: { type: 'string' },
                    tip: { type: 'string' },
                  },
                  required: ['score', 'summary', 'tip'],
                },
                jawline: {
                  type: 'object',
                  properties: {
                    score: { type: 'integer' },
                    summary: { type: 'string' },
                    tip: { type: 'string' },
                  },
                  required: ['score', 'summary', 'tip'],
                },
                eyes: {
                  type: 'object',
                  properties: {
                    score: { type: 'integer' },
                    summary: { type: 'string' },
                    tip: { type: 'string' },
                  },
                  required: ['score', 'summary', 'tip'],
                },
                symmetry: {
                  type: 'object',
                  properties: {
                    score: { type: 'integer' },
                    summary: { type: 'string' },
                    tip: { type: 'string' },
                  },
                  required: ['score', 'summary', 'tip'],
                },
                hairBeard: {
                  type: 'object',
                  properties: {
                    score: { type: 'integer' },
                    summary: { type: 'string' },
                    tip: { type: 'string' },
                  },
                  required: ['score', 'summary', 'tip'],
                },
              },
              required: ['skin', 'jawline', 'eyes', 'symmetry', 'hairBeard'],
            },
            strengths: { type: 'array', items: { type: 'string' } },
            topPriorities: { type: 'array', items: { type: 'string' } },
            weeklyActionPlan: { type: 'array', items: { type: 'string' } },
          },
          required: [
            'isValidFace',
            'overallScore',
            'faceShape',
            'features',
            'strengths',
            'topPriorities',
            'weeklyActionPlan',
          ],
        },
      },
      store: false,
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      throw new Error('EMPTY_AI_RESPONSE');
    }
    const parsed = JSON.parse(rawText);

    if (!parsed.isValidFace) {
      res.status(422).json({
        error: parsed.invalidReason || 'لم نتمكن من رصد وجه واضح في الصورة. تأكد من الإضاءة الجيدة ومواجهة الكاميرا.',
        isValidFace: false,
      });
      return;
    }

    const clamp = (n: unknown) => Math.max(0, Math.min(100, Math.round(Number(n) || 70)));
    const sanitizeFeature = (f: { score?: unknown; summary?: unknown; tip?: unknown }) => ({
      score: clamp(f?.score),
      summary: String(f?.summary || '').slice(0, 300),
      tip: String(f?.tip || '').slice(0, 300),
    });

    const result = {
      overallScore: clamp(parsed.overallScore),
      faceShape: String(parsed.faceShape || 'بيضاوي متوازن').slice(0, 80),
      features: {
        skin: sanitizeFeature(parsed.features?.skin),
        jawline: sanitizeFeature(parsed.features?.jawline),
        eyes: sanitizeFeature(parsed.features?.eyes),
        symmetry: sanitizeFeature(parsed.features?.symmetry),
        hairBeard: sanitizeFeature(parsed.features?.hairBeard),
      },
      strengths: Array.isArray(parsed.strengths) ? parsed.strengths.slice(0, 4).map(String) : [],
      topPriorities: Array.isArray(parsed.topPriorities) ? parsed.topPriorities.slice(0, 4).map(String) : [],
      weeklyActionPlan: Array.isArray(parsed.weeklyActionPlan) ? parsed.weeklyActionPlan.slice(0, 5).map(String) : [],
      disclaimer: 'تحليل جمالي وإرشادي بالذكاء الاصطناعي لمتابعة روتينك اليومي، وليس تشخيصاً طبياً.',
    };

    res.json(result);
  } catch (err) {
    console.error('Face scan error:', err);
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// ========================
// PERSONAL AI COACH
// ========================

app.post('/api/ai-coach', async (req: Request, res: Response) => {
  try {
    const messages = Array.isArray(req.body?.messages) ? req.body.messages.slice(-10) : [];
    const context = req.body?.context ?? {};

    if (!messages.length) {
      res.status(400).json({ error: 'يرجى إرسال رسالة صالحة.' });
      return;
    }

    const ai = getGeminiClient();

    const systemInstruction = `أنت مدرب ومساعد Glow Up شخصي للرجال داخل تطبيق GLOWUP PRO – Improve Yourself.
تخصصك: خطط تحسين المظهر الرجالي المتكاملة، تمارين منزلية بوزن الجسم فقط دون جيم أو معدات، تغذية عالية البروتين وحساب السعرات، روتين العناية بالبشرة والشعر واللحية والأسنان، الأناقة الرجالية، جودة النوم، الثقة بالنفس والانضباط اليومي.
بيانات المستخدم الحالية:
- الاسم: ${String(context.name || 'البطل')}
- العمر: ${Number(context.age) || 24} سنة
- الوزن: ${Number(context.weightKg) || 75} كجم | الطول: ${Number(context.heightCm) || 178} سم
- الهدف: ${String(context.goal || 'تناسق وحرق دهون وبناء عضل')}
- نوع البشرة: ${String(context.skinType || 'مختلطة')}
- المستوى: ${Number(context.level) || 1} | نقاط XP: ${Number(context.xp) || 0} | السلسلة: ${Number(context.streakDays) || 0} أيام
- آخر تقييم للوجه: ${context.lastScanScore ? `${context.lastScanScore}/100 (${context.lastScanSummary || ''})` : 'لم يُجرَ مسح بعد'}
- إنجاز اليوم: ${String(context.todaySummary || 'بداية اليوم')}

قواعد الرد:
- أجب بالعربية الواضحة، الودودة، والحازمة دون مجاملات مبالغ فيها.
- قدّم خطوات عملية منظمة ومحددة بأرقام وخطط واضحة (مجموعات، تكرارات، أوقات، منتجات بسيطة متاحة).
- ركّز على تمارين منزلية فقط بدون أي معدات.
- تجنب أي تشخيص طبي أو وصفات دوائية.
- اجعل الرد مختصراً ومنسّقاً بفقرات واضحة وقوائم سريعة القراءة.`;

    const inputSteps = messages.map((m: { role?: string; content?: string }) => ({
      type: m.role === 'assistant' ? 'model_output' : 'user_input',
      content: [{ type: 'text', text: String(m.content || '').slice(0, 2000) }],
    }));

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: inputSteps,
      system_instruction: systemInstruction,
      generation_config: {
        thinking_level: 'low',
      },
      store: false,
    });

    const reply = interaction.output_text?.trim();
    if (!reply) {
      throw new Error('EMPTY_AI_RESPONSE');
    }

    res.json({ reply });
  } catch (err) {
    console.error('AI coach error:', err);
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// ========================
// AI NUTRITION MEAL PLAN
// ========================

app.post('/api/nutrition/plan', async (req: Request, res: Response) => {
  try {
    const targetCalories = Math.max(1300, Math.min(4800, Math.round(Number(req.body?.targetCalories) || 2200)));
    const targetProtein = Math.max(70, Math.min(280, Math.round(Number(req.body?.targetProtein) || 150)));
    const goal = String(req.body?.goal || 'recomp');
    const dietaryNote = String(req.body?.dietaryNote || '').slice(0, 250);

    const goalArabic: Record<string, string> = {
      fat_loss: 'حرق الدهون مع الحفاظ على العضل',
      muscle_gain: 'بناء الكتلة العضلية الصافية',
      recomp: 'بناء العضل وحرق الدهون معاً',
      maintenance: 'تثبيت الوزن وتحسين النشاط والوجه',
    };

    const ai = getGeminiClient();

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: `أنشئ خطة وجبات يومية عملية ومنزلية لرجل بهدف: ${goalArabic[goal] || goal}.
السعرات المستهدفة يومياً: ${targetCalories} سعرة حرارية.
البروتين المستهدف يومياً: ${targetProtein} جرام بروتين.
ملاحظة غذائية إضافية: ${dietaryNote || 'أطعمة عربية ومكونات يومية اقتصادية سهلة التحضير'}.
قسّم الخطة إلى 4 وجبات (فطور، غداء، سناك غني بالبروتين، عشاء) بحيث يقترب مجموع السعرات والبروتين من الهدف، مع ذكر المكونات بالمقادير الدقيقة ووقت الوجبة ونصيحة ترطيب للوجه والعضلات.`,
      system_instruction: 'أنت أخصائي تغذية رياضية للرجال. أخرج البيانات بصيغة JSON مطابقة للمخطط تماماً وباللغة العربية الواضحة.',
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            meals: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  timing: { type: 'string' },
                  calories: { type: 'integer' },
                  protein: { type: 'integer' },
                  carbs: { type: 'integer' },
                  fats: { type: 'integer' },
                  ingredients: { type: 'array', items: { type: 'string' } },
                },
                required: ['name', 'timing', 'calories', 'protein', 'carbs', 'fats', 'ingredients'],
              },
            },
            hydrationTip: { type: 'string' },
          },
          required: ['meals', 'hydrationTip'],
        },
      },
      store: false,
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) throw new Error('EMPTY_AI_RESPONSE');
    const parsed = JSON.parse(rawText);

    res.json({
      generatedAt: new Date().toISOString(),
      targetCalories,
      targetProtein,
      meals: Array.isArray(parsed.meals) ? parsed.meals : [],
      hydrationTip: String(parsed.hydrationTip || 'اشرب 3 لترات ماء يومياً موزعة على فترات لدعم نضارة البشرة والأداء.'),
    });
  } catch (err) {
    console.error('Meal plan error:', err);
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.get('/api/health', (_req: Request, res: Response) => {
  res.status(200).json({ status: 'ok' });
});

// ========================
// VITE DEV / PROD STATIC
// ========================

async function startServer() {
  const distDir = path.resolve(__dirname, 'dist');
  const serveDist = () => {
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  };

  if (IS_PROD) {
    serveDist();
  } else {
    try {
      const { createServer } = await import('vite');
      const vite = await createServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
      app.use(vite.middlewares);
    } catch {
      serveDist();
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GLOWUP PRO server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
