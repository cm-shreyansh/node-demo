# Practical Training Exercises

These exercises are designed to test your understanding of Web rendering strategies and Client-Server architecture. Complete them in order.

---

## 🧪 Exercise 1: Mutating the Database
In this exercise, you will edit the JSON "database" file and observe which rendering strategies update automatically and which ones require developer action.

### Steps:
1. Open `data/products.json`.
2. Locate the first product: **"Aether Sound Wave - Wireless Headphones"**.
3. Change its price from `189.99` to `150.00`.
4. Save the file.
5. Visit the following URLs and inspect the price:
   - **Static File**: [http://localhost:3000/products-static.html](http://localhost:3000/products-static.html)
   - **SSR (EJS)**: [http://localhost:3000/ssr/products](http://localhost:3000/ssr/products)
   - **CSR (React)**: [http://localhost:5173](http://localhost:5173)
   - **SSG (Static Gen)**: [http://localhost:3000/products-ssg.html](http://localhost:3000/products-ssg.html)

### Questions to answer:
- Why did the price update **immediately** on the SSR page and CSR React App, but **not** on the Static File and the SSG page?
- What do you need to run to make the SSG page show the new price of `$150.00`? Run it and verify.
- What would you need to do to update the Static File page?

---

## ⚡ Exercise 2: Add a Brand New Product
Practice editing JSON schemas and check how the server reads and templates dynamic items.

### Steps:
1. Open `data/products.json`.
2. Add a new product object to the array. Ensure you follow the correct format:
   ```json
   {
     "id": 5,
     "name": "Nebula Ergonomic Mouse",
     "price": 65.00,
     "description": "Ergonomic vertical mouse with adjustable DPI, quiet clicks, and multi-device connection.",
     "category": "Accessories",
     "rating": 4.5,
     "image": "/images/mouse.jpg",
     "reviews": []
   }
   ```
3. Save the file.
4. Verify that the Nebula Ergonomic Mouse appears on:
   - The SSR (EJS) page.
   - The CSR React app.
5. Recompile your SSG website so it appears there too.

---

## 🚀 Exercise 3: Add a backend Stats API and display it in React
This exercise will simulate a real-world task: creating a new backend endpoint and consuming it on the frontend client.

### Part A: Create the API Endpoint
1. Open `server.js` and locate the API Endpoints section.
2. Add a new endpoint `GET /api/stats`.
3. The endpoint should read `data/products.json` and calculate:
   - The total number of products.
   - The average price of all products.
   - The total number of reviews across all products.
4. Return these stats as a JSON object:
   ```json
   {
     "totalProducts": 5,
     "averagePrice": 141.89,
     "totalReviews": 4
   }
   ```
5. Test the endpoint in your browser: [http://localhost:3000/api/stats](http://localhost:3000/api/stats)

### Part B: Render the Stats in React
1. Open `csr-react/src/App.jsx`.
2. Create a new state hook to hold the stats: `const [stats, setStats] = useState(null);`
3. Fetch the stats from `/api/stats` inside `useEffect` or in a helper function and update the state.
4. Render a small "Dashboard Stats" banner at the top of the product catalog:
   ```jsx
   {stats && (
     <div className="card" style={{ display: 'flex', gap: '2rem', marginBottom: '2rem', background: 'rgba(99, 102, 241, 0.1)' }}>
       <div>📈 <strong>Total Products:</strong> {stats.totalProducts}</div>
       <div>💰 <strong>Avg Price:</strong> ${stats.averagePrice}</div>
       <div>💬 <strong>Total Reviews:</strong> {stats.totalReviews}</div>
     </div>
   )}
   ```
5. Verify that editing or adding reviews updates the dashboard statistics when the React page loads or triggers a state sync.

---

## 🔑 Exercise Solutions Cheat Sheet (For Reference)

### Exercise 3 Solution code (Server-side)
Place this block inside `server.js` (e.g., after the `/api/products` route):
```javascript
app.get('/api/stats', (req, res) => {
  const products = readDatabase();
  const totalProducts = products.length;
  
  const totalPrice = products.reduce((sum, p) => sum + p.price, 0);
  const averagePrice = totalProducts > 0 ? parseFloat((totalPrice / totalProducts).toFixed(2)) : 0;
  
  let totalReviews = 0;
  products.forEach(p => {
    totalReviews += p.reviews.length;
  });

  res.json({
    totalProducts,
    averagePrice,
    totalReviews
  });
});
```

### Exercise 3 Solution code (React Frontend)
Modify `App.jsx` like so:
```javascript
// 1. Add state variable
const [stats, setStats] = useState(null);

// 2. Fetch inside helper
const fetchStats = async () => {
  try {
    const res = await fetch('/api/stats');
    const data = await res.json();
    setStats(data);
  } catch (err) {
    console.error(err);
  }
};

// 3. Trigger inside useEffect AND after a review is successfully submitted
useEffect(() => {
  fetchProducts();
  fetchStats(); // load stats on mount
}, []);

// In handleSubmitReview, call fetchStats() after setting products state:
// fetchStats();
```
