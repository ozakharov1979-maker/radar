// Собирает news.json из Google News RSS. Запускается GitHub Action'ом раз в утро.
// Темы и запросы можно править здесь.
import { writeFile } from 'node:fs/promises';

const SECTIONS = [
  { id: 'ai',      title: 'AI и LLM',            q: 'искусственный интеллект OR нейросети OR LLM OR OpenAI OR Anthropic', hl: 'ru', gl: 'RU', ceid: 'RU:ru' },
  { id: 'fintech', title: 'Финтех и платежи',    q: 'fintech OR "Mercado Pago" OR "medios de pago" OR billeteras virtuales', hl: 'es-419', gl: 'AR', ceid: 'AR:es-419' },
  { id: 'arg',     title: 'Экономика Аргентины', q: 'economía argentina OR inflación OR BCRA OR dólar oficial', hl: 'es-419', gl: 'AR', ceid: 'AR:es-419' },
];
const PER_SECTION = 10;

const decode = s => s
  .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
  .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/&amp;/g, '&').trim();
const tag = (xml, name) => { const m = xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`)); return m ? decode(m[1]) : ''; };

async function fetchSection(s) {
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(s.q + ' when:2d')}&hl=${s.hl}&gl=${s.gl}&ceid=${s.ceid}`;
  const res = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 radar-dashboard' } });
  if (!res.ok) throw new Error(`${s.id}: HTTP ${res.status}`);
  const xml = await res.text();
  const seen = new Set();
  const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, it]) => {
    const source = tag(it, 'source');
    let title = tag(it, 'title');
    if (source && title.endsWith(' - ' + source)) title = title.slice(0, -(source.length + 3));
    const pub = tag(it, 'pubDate');
    return { title, url: tag(it, 'link'), source, date: pub ? new Date(pub).toISOString() : null };
  }).filter(i => {
    const k = i.title.toLowerCase().slice(0, 60);
    if (!i.title || seen.has(k)) return false;
    seen.add(k); return true;
  }).sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, PER_SECTION);
  return { id: s.id, title: s.title, items };
}

const sections = [];
for (const s of SECTIONS) {
  try { sections.push(await fetchSection(s)); }
  catch (e) { console.error(e.message); sections.push({ id: s.id, title: s.title, items: [] }); }
}
await writeFile('news.json', JSON.stringify({ generated: new Date().toISOString(), sections }, null, 2) + '\n');
console.log(sections.map(s => `${s.id}: ${s.items.length}`).join(', '));
