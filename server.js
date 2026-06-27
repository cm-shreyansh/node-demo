const express = require('express');
const path = require('path');
const fs = require('fs');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 4000;
const DATA_FILE = path.join(__dirname, 'data', 'products.json');

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from the 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

// Set EJS as the templating engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Helper function to read database
function readDatabase() {
  try {
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading database file:', err);
    return [];
  }
}

// Helper function to write to database
function writeDatabase(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error('Error writing to database file:', err);
  }
}

/* ==========================================
   1. CLIENT-SERVER / REST API ENDPOINTS
   ========================================== */

// Get all products (JSON response for CSR / API clients)
app.get('/api/products', (req, res) => {
  const products = readDatabase();
  res.json(products);
});

// Submit a review via JSON API (CSR way)
app.post('/api/products/:id/reviews', (req, res) => {
  const productId = parseInt(req.params.id, 10);
  const { user, rating, comment } = req.body;

  if (!user || !rating || !comment) {
    return res.status(400).json({ error: 'Missing review fields: user, rating, or comment' });
  }

  const products = readDatabase();
  const productIndex = products.findIndex(p => p.id === productId);

  if (productIndex === -1) {
    return res.status(404).json({ error: 'Product not found' });
  }

  const newReview = {
    id: Date.now(),
    user,
    rating: parseFloat(rating),
    comment,
    date: new Date().toISOString().split('T')[0]
  };

  products[productIndex].reviews.push(newReview);

  // Re-calculate average product rating
  const reviews = products[productIndex].reviews;
  const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  products[productIndex].rating = parseFloat(avgRating.toFixed(1));

  writeDatabase(products);

  res.status(201).json({ message: 'Review added successfully', review: newReview, updatedProduct: products[productIndex] });
});


/* ==========================================
   2. SERVER-SIDE RENDERING (SSR) WITH EJS
   ========================================== */

// Renders the EJS products template dynamically
app.get('/ssr/products', (req, res) => {
  const products = readDatabase();
  res.render('products-ssr', {
    products,
    pageTitle: 'SSR Dynamic Products Catalog',
    badgeClass: 'badge-ssr',
    badgeText: 'SSR (Server-Side Rendered)'
  });
});

// Traditional Form POST for EJS (SSR way)
// After submitting, the server processes, saves, and redirects back (Standard multi-page application flow)
app.post('/ssr/products/:id/reviews', (req, res) => {
  const productId = parseInt(req.params.id, 10);
  const { user, rating, comment } = req.body;

  if (!user || !rating || !comment) {
    // Basic server-side error handling
    return res.send('Error: All form fields are required. <a href="/ssr/products">Go Back</a>');
  }

  const products = readDatabase();
  const productIndex = products.findIndex(p => p.id === productId);

  if (productIndex !== -1) {
    const newReview = {
      id: Date.now(),
      user,
      rating: parseFloat(rating),
      comment,
      date: new Date().toISOString().split('T')[0]
    };

    products[productIndex].reviews.push(newReview);

    // Re-calculate average product rating
    const reviews = products[productIndex].reviews;
    const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    products[productIndex].rating = parseFloat(avgRating.toFixed(1));

    writeDatabase(products);
  }

  // Redirect back to page to force server-side re-fetch & redraw
  res.redirect('/ssr/products');
});


/* ==========================================
   3. FALLBACK FOR SSG
   ========================================== */
// If products-ssg.html doesn't exist, tell the developer to run the build script
app.get('/products-ssg.html', (req, res, next) => {
  const ssgPath = path.join(__dirname, 'public', 'products-ssg.html');
  if (!fs.existsSync(ssgPath)) {
    return res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>SSG Page Not Found</title>
        <link rel="stylesheet" href="/css/theme.css">
      </head>
      <body>
        <div class="container" style="text-align: center; margin-top: 5rem;">
          <div class="rendering-badge badge-ssg">SSG Error</div>
          <h1>SSG Page Not Yet Built!</h1>
          <p class="subtitle">This page represents Static Site Generation, which requires a pre-compile step.</p>
          <div class="card" style="max-width: 600px; margin: 0 auto; text-align: left;">
            <p style="margin-bottom: 1rem;">To compile this EJS template into static HTML, run the SSG builder script:</p>
            <div class="code-block">npm run build:ssg</div>
            <p style="margin-top: 1rem;">This runs the script <code>scripts/ssg-build.js</code> which creates the file <code>public/products-ssg.html</code>.</p>
          </div>
          <br>
          <a href="/" class="btn btn-secondary">Go Home</a>
        </div>
      </body>
      </html>
    `);
  }
  next(); // Serves the static file via express.static middleware
});


// Start server
app.listen(PORT, () => {
  console.log(`\n🚀 Developer Training Server running at: http://localhost:${PORT}`);
  console.log(`   - Home:     http://localhost:${PORT}`);
  console.log(`   - Static:   http://localhost:${PORT}/products-static.html`);
  console.log(`   - SSR:      http://localhost:${PORT}/ssr/products`);
  console.log(`   - SSG:      http://localhost:${PORT}/products-ssg.html`);
  console.log(`   - REST API: http://localhost:${PORT}/api/products\n`);
});
