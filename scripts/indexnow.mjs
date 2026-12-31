// Tells Bing (which ChatGPT search draws on), Yandex, Naver, Seznam and others that pages changed,
// so they recrawl in minutes instead of weeks. Google doesn't use IndexNow; it reads the sitemap.
//   node scripts/indexnow.mjs https://mivvi-tv.vercel.app   [optional list of paths]
const site = (process.argv[2] || process.env.SITE_URL || 'https://mivvi-tv.vercel.app').replace(/\/$/, '');
const key = 'b7e4c1f09a3d4e6f8c2a5b1d7e9f0a3c';

let urls = process.argv.slice(3).map(p => new URL(p, site).href);
if (!urls.length) {
  const xml = await (await fetch(`${site}/sitemap.xml`)).text();
  urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
}
const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(site).host, key, keyLocation: `${site}/${key}.txt`, urlList: urls }),
});
console.log(`IndexNow: sent ${urls.length} URLs for ${site}, response ${res.status}`);
// 200/202 = accepted. 403 = key file not reachable yet. Never fail the job over this.
