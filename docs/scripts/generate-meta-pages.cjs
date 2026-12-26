const ts = require('typescript');
const fs = require('fs');
const path = require('path');

const domain = 'https://ui.unbrn.tech';
const distDocsDir = path.resolve(__dirname, '../../dist-docs');
const componentsPath = path.resolve(__dirname, '../data/components.json');
const backgroundsPath = path.resolve(__dirname, '../data/backgrounds.json');
const componentsPagesDir = path.resolve(__dirname, '../pages/components');
const backgroundsPagesDir = path.resolve(__dirname, '../pages/backgrounds');

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function toKebabCase(str) {
  return str.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}

function findSourceFile(dir, slug) {
  if (!fs.existsSync(dir)) return null;
  const files = fs.readdirSync(dir);
  for (const file of files) {
    if (!file.endsWith('Page.tsx')) continue;
    const base = file.replace('Page.tsx', '');
    if (toKebabCase(base) === slug) {
      return path.join(dir, file);
    }
  }
  return null;
}

function extractPageDetails(sourcePath) {
  if (!sourcePath || !fs.existsSync(sourcePath)) return '';
  const src = fs.readFileSync(sourcePath, 'utf-8');
  const sections = [];

  // Extract first usage code block
  const usageMatch = src.match(/<CodeBlock[\s\S]*?code=\{`([\s\S]*?)`\}/);
  if (usageMatch && usageMatch[1]) {
    const code = usageMatch[1].replace(/\\`/g, '`').replace(/\\\$/g, '$').trim();
    sections.push(`<section><h2>Usage</h2><pre style="overflow-x:auto"><code>${escapeHtml(code)}</code></pre></section>`);
  }

  // Extract Showcase titles & descriptions
  const showcaseMatches = [...src.matchAll(/<Showcase\s+[^>]*title="([^"]+)"(?:\s+description="([^"]+)")?/g)];
  if (showcaseMatches.length > 0) {
    const items = showcaseMatches
      .map(m => `<li><strong>${escapeHtml(m[1])}</strong>${m[2] ? `: ${escapeHtml(m[2])}` : ''}</li>`)
      .join('');
    sections.push(`<section><h2>Examples</h2><ul>${items}</ul></section>`);
  }

  // Extract Props rows
  const propRows = [];
  // Parse static prop descriptions without evaluating the page or its imports.
  const file = ts.createSourceFile('page.tsx', src, ts.ScriptTarget.Latest, false, ts.ScriptKind.TSX);
  function visit(node) {
    if (ts.isObjectLiteralExpression(node)) {
      const fields = Object.create(null);
      for (const field of node.properties) {
        if (!ts.isPropertyAssignment(field)) continue;
        const value = field.initializer;
        if (ts.isStringLiteralLike(value) || ts.isNumericLiteral(value)) {
          fields[field.name.text] = value.text;
        } else if (value.kind === ts.SyntaxKind.TrueKeyword || value.kind === ts.SyntaxKind.FalseKeyword) {
          fields[field.name.text] = value.getText(file);
        }
      }
      if (fields.name && fields.type && fields.description) {
        const cells = [fields.name, fields.type, fields.defaultValue ?? fields.default ?? '-']
          .map(text => '<td><code>' + escapeHtml(text) + '</code></td>').join('');
        propRows.push('<tr>' + cells + '<td>' + escapeHtml(fields.description) + '</td></tr>');
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(file);
  if (propRows.length > 0) {
    sections.push(
      `<section><h2>Props</h2><div style="overflow-x:auto"><table><thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead><tbody>${propRows.join('')}</tbody></table></div></section>`
    );
  }

  return sections.join('\n');
}

console.log('=== STARTING SEO META TAG INJECTION AND PRE-RENDERING ===');

if (!fs.existsSync(distDocsDir)) {
  console.error(`Build output directory not found: ${distDocsDir}`);
  process.exit(1);
}

const baseHtmlPath = path.join(distDocsDir, 'index.html');
if (!fs.existsSync(baseHtmlPath)) {
  console.error(`Base index.html not found: ${baseHtmlPath}`);
  process.exit(1);
}

const baseHtml = fs.readFileSync(baseHtmlPath, 'utf-8');

const components = JSON.parse(fs.readFileSync(componentsPath, 'utf-8'));
const backgrounds = JSON.parse(fs.readFileSync(backgroundsPath, 'utf-8'));

const pages = [
  {
    route: '/',
    name: 'Unbrn UI',
    title: 'Unbrn UI · React Components, Refined',
    description: 'A clean, modern React component library built with vanilla CSS. Get beautiful, highly-customizable components and WebGL backgrounds that look great out of the box.',
    isHome: true,
    breadcrumbs: [{ name: 'Home', url: `${domain}/` }],
    extraHtml: `
      <section>
        <h2>Why Unbrn UI?</h2>
        <ul>
          <li><strong>Zero CSS Framework Lock-in:</strong> Pure vanilla CSS with CSS custom properties and light/dark themes.</li>
          <li><strong>20+ React Components:</strong> Accordions, Modals, Toasts, Selects, Inputs, Dock, Dropzone, and more.</li>
          <li><strong>Interactive WebGL Backgrounds:</strong> Arcade, Lumen Beam, Satin Flow, and Liquid Chrome shaders.</li>
        </ul>
      </section>`
  },
  {
    route: '/docs/quick-start',
    name: 'Quick Start',
    title: 'Quick Start - Unbrn UI',
    description: 'Get started with Unbrn UI. Install @unbrn/ui and set up styling in your React and Next.js projects in minutes.',
    breadcrumbs: [
      { name: 'Home', url: `${domain}/` },
      { name: 'Quick Start', url: `${domain}/docs/quick-start` }
    ],
    extraHtml: `<section><h2>Installation</h2><pre style="overflow-x:auto"><code>npm install @unbrn/ui</code></pre><p>Import <code>@unbrn/ui/styles.css</code> at your application root and start importing tree-shakable components like <code>@unbrn/ui/Button</code> or <code>@unbrn/ui/Accordion</code>.</p></section>`
  },
  {
    route: '/docs/components',
    name: 'Components',
    title: 'React UI Components - Unbrn UI',
    description: 'Browse the full collection of accessible, vanilla-CSS React components in Unbrn UI — buttons, accordions, inputs, modals, selects, and more.',
    breadcrumbs: [
      { name: 'Home', url: `${domain}/` },
      { name: 'Components', url: `${domain}/docs/components` }
    ],
    extraHtml: `<section><h2>All Components</h2><ul>${components.map(c => `<li><a href="/docs${escapeHtml(c.path)}">${escapeHtml(c.name)}</a> — ${escapeHtml(c.description)}</li>`).join('')}</ul></section>`
  },
  {
    route: '/docs/backgrounds',
    name: 'Backgrounds',
    title: 'WebGL Shader Backgrounds for React - Unbrn UI',
    description: 'Interactive background WebGL shaders for React and Next.js to elevate your website aesthetics with minimal setup.',
    breadcrumbs: [
      { name: 'Home', url: `${domain}/` },
      { name: 'Backgrounds', url: `${domain}/docs/backgrounds` }
    ],
    extraHtml: `<section><h2>All Backgrounds</h2><ul>${backgrounds.map(b => `<li><a href="/docs${escapeHtml(b.path)}">${escapeHtml(b.name)}</a> — ${escapeHtml(b.description)}</li>`).join('')}</ul></section>`
  },
  {
    route: '/docs/changelog',
    name: 'Changelog',
    title: 'Changelog - Unbrn UI',
    description: 'See all recent releases, new components, improvements, and bug fixes for Unbrn UI (@unbrn/ui).',
    breadcrumbs: [
      { name: 'Home', url: `${domain}/` },
      { name: 'Changelog', url: `${domain}/docs/changelog` }
    ]
  }
];

components.forEach(item => {
  const route = `/docs${item.path}`;
  const slug = item.path.split('/').pop();
  const srcFile = findSourceFile(componentsPagesDir, slug);
  pages.push({
    route,
    name: item.name,
    title: `${item.name} React Component - Unbrn UI`,
    description: item.description,
    section: 'Components',
    extraHtml: extractPageDetails(srcFile),
    breadcrumbs: [
      { name: 'Home', url: `${domain}/` },
      { name: 'Components', url: `${domain}/docs/components` },
      { name: item.name, url: `${domain}${route}` }
    ]
  });
});

backgrounds.forEach(item => {
  const route = `/docs${item.path}`;
  const slug = item.path.split('/').pop();
  const srcFile = findSourceFile(backgroundsPagesDir, slug);
  pages.push({
    route,
    name: item.name,
    title: `${item.name} WebGL Background - Unbrn UI`,
    description: item.description,
    section: 'Backgrounds',
    extraHtml: extractPageDetails(srcFile),
    breadcrumbs: [
      { name: 'Home', url: `${domain}/` },
      { name: 'Backgrounds', url: `${domain}/docs/backgrounds` },
      { name: item.name, url: `${domain}${route}` }
    ]
  });
});

const navLinksHtml = [
  '<a href="/">Home</a>',
  '<a href="/docs/quick-start">Quick Start</a>',
  '<a href="/docs/components">Components</a>',
  '<a href="/docs/backgrounds">Backgrounds</a>',
  '<a href="/docs/changelog">Changelog</a>',
  ...components.map(c => `<a href="/docs${escapeHtml(c.path)}">${escapeHtml(c.name)}</a>`),
  ...backgrounds.map(b => `<a href="/docs${escapeHtml(b.path)}">${escapeHtml(b.name)}</a>`)
].join(' · ');

pages.forEach(p => {
  const imageUrl = `${domain}/og?title=${encodeURIComponent(p.title)}&description=${encodeURIComponent(p.description)}`;
  const pageUrl = `${domain}${p.route}`;
  const safeTitle = escapeHtml(p.title);
  const safeDesc = escapeHtml(p.description);
  const safeUrl = escapeHtml(pageUrl);
  const safeImage = escapeHtml(imageUrl);

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: p.breadcrumbs.map((b, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: b.name,
      item: b.url
    }))
  };

  const pageSchema = p.isHome
    ? {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'Unbrn UI',
        url: `${domain}/`,
        description: p.description
      }
    : {
        '@context': 'https://schema.org',
        '@type': 'TechArticle',
        headline: p.title,
        description: p.description,
        url: pageUrl,
        author: {
          '@type': 'Organization',
          name: 'Unbrn',
          url: domain
        },
        publisher: {
          '@type': 'Organization',
          name: 'Unbrn',
          url: domain
        }
      };

  const schemas = [breadcrumbSchema, pageSchema];
  if (p.isHome) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'How do I install Unbrn UI in React or Next.js?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Install @unbrn/ui with npm, import @unbrn/ui/styles.css once at your app root, and import individual tree-shakable components such as @unbrn/ui/Button or @unbrn/ui/Accordion.'
          }
        },
        {
          '@type': 'Question',
          name: 'Does Unbrn UI require Tailwind CSS?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'No. Unbrn UI is built with pure vanilla CSS and CSS custom properties, so it works with any React or Next.js setup without Tailwind or runtime CSS-in-JS.'
          }
        }
      ]
    });
  }

  const metaHtml = `
  <title>${safeTitle}</title>
  <meta name="description" content="${safeDesc}" />
  <link rel="canonical" href="${safeUrl}" />
  <meta property="og:site_name" content="Unbrn UI" />
  <meta property="og:locale" content="en_US" />
  <meta property="og:title" content="${safeTitle}" />
  <meta property="og:description" content="${safeDesc}" />
  <meta property="og:image" content="${safeImage}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:type" content="${p.isHome ? 'website' : 'article'}" />
  <meta property="og:url" content="${safeUrl}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${safeTitle}" />
  <meta name="twitter:description" content="${safeDesc}" />
  <meta name="twitter:image" content="${safeImage}" />
  <script type="application/ld+json">${JSON.stringify(schemas)}</script>`;

  let customHtml = baseHtml.replace('<title>Unbrn UI</title>', metaHtml);

  const fallbackBody = `
  <div id="root">
    <main style="overflow-wrap:anywhere; padding: 24px; font-family: system-ui, -apple-system, sans-serif; max-width: 720px; margin: 40px auto; line-height: 1.6;">
      <h1 style="font-size: 2rem; margin-bottom: 1rem;">${safeTitle}</h1>
      <p style="font-size: 1.1rem; margin-bottom: 1.5rem;">${safeDesc}</p>
      ${p.extraHtml || ''}
      <nav aria-label="Unbrn UI Documentation" style="font-size: 0.9rem; line-height: 1.9; margin-top: 2rem;">
        ${navLinksHtml}
      </nav>
      <p>Unbrn UI is an open-source React library by <a href="https://unbrn.tech/">Unbrn</a>.</p>
    </main>
  </div>`;
  customHtml = customHtml.replace('<div id="root"></div>', () => fallbackBody);

  if (p.isHome) {
    fs.writeFileSync(baseHtmlPath, customHtml, 'utf-8');
    console.log(`- Injected meta tags for Homepage in: ${baseHtmlPath}`);
  } else {
    const relativeFolder = p.route.startsWith('/') ? p.route.substring(1) : p.route;
    const targetFolder = path.join(distDocsDir, relativeFolder);
    fs.mkdirSync(targetFolder, { recursive: true });

    const targetHtmlPath = path.join(targetFolder, 'index.html');
    fs.writeFileSync(targetHtmlPath, customHtml, 'utf-8');
    console.log(`- Created pre-rendered HTML page for: ${p.route} in: ${targetHtmlPath}`);
  }
});

console.log('=== SEO META TAG INJECTION COMPLETE ===');
