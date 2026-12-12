const fs = require('fs');
const path = require('path');

const domain = 'https://ui.unbrn.tech';
const componentsPath = path.resolve(__dirname, '../data/components.json');
const backgroundsPath = path.resolve(__dirname, '../data/backgrounds.json');
const distDocsDir = path.resolve(__dirname, '../../dist-docs');

console.log('=== STARTING SITEMAP AND ROBOTS.TXT GENERATOR ===');

if (!fs.existsSync(distDocsDir)) {
  fs.mkdirSync(distDocsDir, { recursive: true });
}

const components = JSON.parse(fs.readFileSync(componentsPath, 'utf-8'));
const backgrounds = JSON.parse(fs.readFileSync(backgroundsPath, 'utf-8'));

const urls = [
  { loc: `${domain}/`, changefreq: 'daily', priority: '1.0' },
  { loc: `${domain}/docs/quick-start`, changefreq: 'weekly', priority: '0.8' },
  { loc: `${domain}/docs/components`, changefreq: 'weekly', priority: '0.8' },
  { loc: `${domain}/docs/backgrounds`, changefreq: 'weekly', priority: '0.8' },
  { loc: `${domain}/docs/changelog`, changefreq: 'weekly', priority: '0.8' },
  ...components.map(item => ({
    loc: `${domain}/docs${item.path}`,
    changefreq: 'weekly',
    priority: '0.7'
  })),
  ...backgrounds.map(item => ({
    loc: `${domain}/docs${item.path}`,
    changefreq: 'weekly',
    priority: '0.7'
  }))
];

// Generate sitemap.xml
const lastmod = new Date().toISOString().split('T')[0];
let sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
sitemapXml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;

urls.forEach(url => {
  sitemapXml += `  <url>\n`;
  sitemapXml += `    <loc>${url.loc}</loc>\n`;
  sitemapXml += `    <lastmod>${lastmod}</lastmod>\n`;
  sitemapXml += `    <changefreq>${url.changefreq}</changefreq>\n`;
  sitemapXml += `    <priority>${url.priority}</priority>\n`;
  sitemapXml += `  </url>\n`;
});

sitemapXml += `</urlset>\n`;

fs.writeFileSync(path.join(distDocsDir, 'sitemap.xml'), sitemapXml, 'utf-8');
console.log(`- Generated sitemap.xml with ${urls.length} URLs in: ${path.join(distDocsDir, 'sitemap.xml')}`);

// Generate robots.txt
const robotsTxt = `# AI Crawler Instructions: See ${domain}/llms.txt for library details
User-agent: *
Allow: /

# Explicitly allow AI search & training bots to read our site info
User-agent: Google-Extended
Allow: /

User-agent: GPTBot
Allow: /

User-agent: Claude-Web
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: cohere-ai
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: PerplexityBot
Allow: /

Sitemap: ${domain}/sitemap.xml
`;

fs.writeFileSync(path.join(distDocsDir, 'robots.txt'), robotsTxt, 'utf-8');
console.log(`- Generated robots.txt in: ${path.join(distDocsDir, 'robots.txt')}`);

console.log('=== SITEMAP AND ROBOTS.TXT GENERATOR COMPLETE ===');
