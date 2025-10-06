const fs = require("fs");
const path = require("path");
const fetch = require("node-fetch"); // ⬅️ нужен пакет `node-fetch`

const sitemapPath = path.join(process.cwd(), "public/sitemap.xml");
const slugMapPath = path.join(process.cwd(), "public/search_item/slug_map.json");

// slugify для URL
function slugify(str) {
  if (!str || typeof str !== "string") return "unknown-item";
  return str
    .toLowerCase()
    .replace(/[|()★™®]/g, "")
    .replace(/[^a-z0-9а-яё\s-]/gi, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function generateSitemap() {
  try {
    console.log("🌐 Загружаем список предметов через API...");

    const res = await fetch(
      "https://api.skinfol.io/skins_search?platform=STEAM%20MARKET&limit=1000"
    );
    if (!res.ok) throw new Error(`Ошибка API: ${res.status}`);
    const data = await res.json();

    // 🔑 Достаём market_hash_name из обоих массивов
    const items = [
      ...(data.initial_items || []),
      ...(data.delayed_items || []),
    ];
    console.log(`🔍 Получено предметов: ${items.length}`);

    // строим slug → market_hash_name
    const slugMap = {};
    for (const item of items) {
      const name = item.market_hash_name;
      if (!name) continue;
      const slug = slugify(name);
      slugMap[slug] = name;
    }

    fs.writeFileSync(slugMapPath, JSON.stringify(slugMap, null, 2), "utf-8");
    console.log(`📦 slug_map.json сохранён (${Object.keys(slugMap).length} элементов)`);

    // sitemap
    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
    xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;

    const staticPages = [
      { loc: "https://skinfol.io/", priority: 1.0 },
      { loc: "https://skinfol.io/portfolio", priority: 0.9 },
      { loc: "https://skinfol.io/inventory", priority: 0.7 },
      { loc: "https://skinfol.io/profile", priority: 0.6 },
      { loc: "https://skinfol.io/faq", priority: 0.5 },
    ];

    staticPages.forEach(({ loc, priority }) => {
      xml += `  <url>\n`;
      xml += `    <loc>${loc}</loc>\n`;
      xml += `    <lastmod>${new Date().toISOString().split("T")[0]}</lastmod>\n`;
      xml += `    <changefreq>weekly</changefreq>\n`;
      xml += `    <priority>${priority}</priority>\n`;
      xml += `  </url>\n`;
    });

    for (const slug of Object.keys(slugMap)) {
      xml += `  <url>\n`;
      xml += `    <loc>https://skinfol.io/item/${slug}</loc>\n`;
      xml += `    <lastmod>${new Date().toISOString().split("T")[0]}</lastmod>\n`;
      xml += `    <changefreq>weekly</changefreq>\n`;
      xml += `    <priority>0.6</priority>\n`;
      xml += `  </url>\n`;
    }

    xml += `</urlset>\n`;

    fs.writeFileSync(sitemapPath, xml, "utf-8");
    console.log("✅ sitemap.xml успешно создан!");
  } catch (e) {
    console.error("❌ Ошибка генерации sitemap:", e);
  }
}

generateSitemap();