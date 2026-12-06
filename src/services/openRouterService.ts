/**
 * OpenRouter AI Service for LPH UIN Sunan Gunung Djati Bandung
 *
 * Calls the same-origin `/api/chat` backend proxy (Vercel serverless function in production,
 * Vite dev middleware locally). Zero API keys are ever bundled into browser JS.
 */

export interface SuggestedAction {
  label: string;
  href?: string;
  to?: string;
}

export interface AiChatResult {
  answer: string;
  suggestedAction?: SuggestedAction;
  waUrl?: string;
  waText?: string;
  isAiGenerated: boolean;
  modelUsed: string;
}

export interface TranslatedNewsResult {
  titleEn: string;
  excerptEn: string;
  contentEn: string;
}

const CHAT_PROXY_URL = '/api/chat';
const CLIENT_GUARD_HEADER = 'halal-web-v1';

interface AdminKbItem {
  question?: string;
  answer?: string;
}

function getLocalAdminKbItems(): Array<{ question: string; answer: string }> {
  try {
    const rawKb = localStorage.getItem('lph_kb_list');
    if (!rawKb) return [];
    const parsed = JSON.parse(rawKb);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .slice(0, 15)
      .map((item: AdminKbItem) => ({
        question: typeof item?.question === 'string' ? item.question.trim() : '',
        answer: typeof item?.answer === 'string' ? item.answer.trim() : '',
      }))
      .filter((item) => item.question && item.answer);
  } catch {
    return [];
  }
}

export function detectSuggestedAction(userQuery: string, language: string): SuggestedAction | undefined {
  const qLower = userQuery.toLowerCase();

  if (
    qLower.includes('biaya') ||
    qLower.includes('tarif') ||
    qLower.includes('kalkulator') ||
    qLower.includes('fee') ||
    qLower.includes('price') ||
    qLower.includes('cost')
  ) {
    return {
      label: language === 'en' ? 'Simulate Fee on Calculator' : 'Hitung Estimasi di Kalkulator Tarif',
      to: '/layanan/kalkulator',
    };
  }
  if (
    qLower.includes('lab') ||
    qLower.includes('uji') ||
    qLower.includes('pcr') ||
    qLower.includes('babi') ||
    qLower.includes('alkohol')
  ) {
    return {
      label: language === 'en' ? 'Halal Lab Info' : 'Pelajari Fasilitas Lab Terpadu',
      href: 'https://halal.uinsgd.ac.id/laboratorium-pengujian-halal/',
    };
  }
  if (
    qLower.includes('sihalal') ||
    qLower.includes('daftar') ||
    qLower.includes('ptsp') ||
    qLower.includes('register')
  ) {
    return {
      label: language === 'en' ? 'Open SIHALAL BPJPH' : 'Buka Portal SIHALAL BPJPH',
      href: 'https://ptsp.halal.go.id/',
    };
  }
  if (
    qLower.includes('wa') ||
    qLower.includes('kontak') ||
    qLower.includes('cs') ||
    qLower.includes('telepon') ||
    qLower.includes('contact')
  ) {
    return {
      label: language === 'en' ? 'Chat WhatsApp Officer' : 'Chat WhatsApp Petugas LPH',
      href: `https://wa.me/6282126493700?text=${encodeURIComponent(`Halo Admin LPH UIN SGD, saya ingin berkonsultasi mengenai: "${userQuery}"`)}`,
    };
  }
  return undefined;
}

/**
 * Sends chat message through the secured `/api/chat` proxy
 */
export async function askOpenRouterAI(
  userQuery: string,
  history: Array<{ sender: 'USER' | 'BOT'; text: string }> = [],
  language: string = 'id'
): Promise<AiChatResult> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 22000);

  try {
    const response = await fetch(CHAT_PROXY_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-LPH-Client': CLIENT_GUARD_HEADER,
      },
      body: JSON.stringify({
        mode: 'chat',
        query: userQuery.trim().slice(0, 500),
        history: history.slice(-6),
        language: language === 'en' ? 'en' : 'id',
        kbItems: getLocalAdminKbItems(),
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    const payload = (await response.json().catch(() => ({}))) as {
      content?: string;
      modelUsed?: string;
      error?: string;
    };

    if (!response.ok) {
      throw new Error(payload.error || `AI proxy returned status ${response.status}`);
    }

    const replyText =
      payload.content?.trim() ||
      (language === 'en'
        ? 'Thank you for your inquiry. Please consult our official WhatsApp verifier for technical assistance.'
        : 'Terima kasih atas pertanyaan Anda. Silakan hubungi tim verifikator WhatsApp resmi kami untuk konsultasi teknis lebih lanjut.');

    const waUrl =
      `https://wa.me/6282126493700?text=` +
      encodeURIComponent(`Halo Petugas LPH UIN SGD, saya berkonsultasi via AI Chatbot tentang: "${userQuery}"`);

    return {
      answer: replyText,
      suggestedAction: detectSuggestedAction(userQuery, language),
      waUrl,
      waText: language === 'en' ? 'Consult Officer via WhatsApp' : 'Lanjutkan Diskusi via WhatsApp',
      isAiGenerated: true,
      modelUsed: payload.modelUsed || 'google/gemini-2.5-flash-lite',
    };
  } catch (err) {
    clearTimeout(timeoutId);
    console.error('Failed to communicate with AI proxy:', err);
    throw err;
  }
}

/**
 * Translates news article (Title, Excerpt, HTML Content) from Indonesian to English
 * using the secured `/api/chat` proxy.
 */
export async function translateNewsToEnglish(
  title: string,
  excerpt: string,
  contentHtml: string
): Promise<TranslatedNewsResult> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 46000);

  try {
    const response = await fetch(CHAT_PROXY_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-LPH-Client': CLIENT_GUARD_HEADER,
      },
      body: JSON.stringify({
        mode: 'translate_news',
        title,
        excerpt,
        contentHtml,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    const payload = (await response.json().catch(() => ({}))) as {
      content?: string;
      error?: string;
    };

    if (!response.ok) {
      throw new Error(payload.error || `Translation proxy error ${response.status}`);
    }

    let rawOutput = (payload.content || '').trim();
    if (rawOutput.startsWith('```json')) {
      rawOutput = rawOutput.replace(/^```json\s*/i, '').replace(/\s*```$/, '');
    } else if (rawOutput.startsWith('```')) {
      rawOutput = rawOutput.replace(/^```\s*/, '').replace(/\s*```$/, '');
    }

    try {
      const parsed = JSON.parse(rawOutput.trim());
      return {
        titleEn: parsed.titleEn || title,
        excerptEn: parsed.excerptEn || excerpt,
        contentEn: parsed.contentEn || contentHtml,
      };
    } catch {
      const titleMatch = rawOutput.match(/"titleEn"\s*:\s*"([\s\S]*?)(?<!\\)",/);
      const excerptMatch = rawOutput.match(/"excerptEn"\s*:\s*"([\s\S]*?)(?<!\\)",/);
      const contentMatch = rawOutput.match(/"contentEn"\s*:\s*"([\s\S]*?)(?<!\\)"\s*\}/);

      return {
        titleEn: titleMatch ? titleMatch[1].replace(/\\"/g, '"') : title,
        excerptEn: excerptMatch ? excerptMatch[1].replace(/\\"/g, '"') : excerpt,
        contentEn: contentMatch ? contentMatch[1].replace(/\\"/g, '"').replace(/\\n/g, '\n') : contentHtml,
      };
    }
  } catch (err) {
    clearTimeout(timeoutId);
    console.error('Failed to translate news via AI proxy:', err);
    throw err;
  }
}
