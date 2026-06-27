const ejs = require('ejs');
const fs = require('fs');
const path = require('path');

const VIEWS_DIR = path.join(__dirname, '..', 'views');
const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const DATA_FILE = path.join(__dirname, '..', 'data', 'products.json');

const templatePath = path.join(VIEWS_DIR, 'products-ssr.ejs');
const outputPath = path.join(PUBLIC_DIR, 'products-ssg.html');

console.log('🏁 Starting SSG Build Process...');

// 1. Read product data
if (!fs.existsSync(DATA_FILE)) {
  console.error(`❌ Error: Data file not found at ${DATA_FILE}`);
  process.exit(1);
}
const productsData = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));

// 2. Setup rendering variables (EJS context)
const renderData = {
  products: productsData,
  pageTitle: 'SSG Pre-rendered Products Catalog',
  badgeClass: 'badge-ssg',
  badgeText: 'SSG (Static Site Generated)'
};

// 3. Render the file
ejs.renderFile(templatePath, renderData, {}, (err, html) => {
  if (err) {
    console.error('❌ EJS Compilation failed:', err);
    process.exit(1);
  }

  // Add a special developer banner explaining that this page is generated
  const developerBanner = `
    <!-- SSG DEVELOPER BANNER START -->
    <div class="card" style="border-left: 4px solid var(--success-color); margin-bottom: 2rem;">
      <h3 style="margin-bottom: 0.5rem; color: #34d399;">🛠️ SSG Built Page</h3>
      <p style="font-size: 0.9rem; color: var(--text-secondary);">
        This file was pre-rendered (SSG) at <strong>${new Date().toLocaleString()}</strong> by running <code>npm run build:ssg</code>.
        If you add a new review or edit the JSON database, this page will <strong>not</strong> change until you rebuild this file by running the script again!
      </p>
    </div>
  `;

  // Inject banner right before the <div class="grid"> or after the subtitle
  let finalHtml = html;
  const targetToken = '<div class="grid">';
  if (finalHtml.includes(targetToken)) {
    finalHtml = finalHtml.replace(targetToken, developerBanner + targetToken);
  }

  // 4. Write to public/products-ssg.html
  try {
    fs.writeFileSync(outputPath, finalHtml, 'utf8');
    console.log(`✅ SSG Compile Successful!`);
    console.log(`📂 Output saved to: ${path.relative(process.cwd(), outputPath)}`);
  } catch (writeErr) {
    console.error('❌ Failed to write static file:', writeErr);
    process.exit(1);
  }
});
