import React, { useState, useEffect } from 'react';

function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Object tracking review forms: { [productId]: { user, rating, comment } }
  const [forms, setForms] = useState({});

  // Fetch products from server (proxied through Vite to port 3000)
  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/products');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setProducts(data);
      setError(null);
    } catch (err) {
      console.error("Fetch error:", err);
      setError("Could not load products. Ensure the backend server (port 3000) is running!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Handle form field change
  const handleInputChange = (productId, field, value) => {
    setForms(prev => ({
      ...prev,
      [productId]: {
        ...prev[productId],
        [field]: value
      }
    }));
  };

  // Submit review via AJAX POST
  const handleSubmitReview = async (e, productId) => {
    e.preventDefault();
    const productForm = forms[productId] || {};
    const { user, rating = 5, comment } = productForm;

    if (!user || !comment) {
      alert("Please fill in all fields");
      return;
    }

    try {
      const response = await fetch(`/api/products/${productId}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          user,
          rating: parseInt(rating, 10),
          comment
        })
      });

      if (!response.ok) {
        throw new Error("Failed to submit review");
      }

      const result = await response.json();

      // OPTION 1: Re-fetch entire list from server (Simpler but network request)
      // fetchProducts();

      // OPTION 2: Optimistic update / update local state directly (True CSR power!)
      setProducts(prevProducts => 
        prevProducts.map(p => p.id === productId ? result.updatedProduct : p)
      );

      // Clear form
      setForms(prev => ({
        ...prev,
        [productId]: { user: '', rating: 5, comment: '' }
      }));

    } catch (err) {
      alert(`Error submitting review: ${err.message}`);
    }
  };

  return (
    <div class="csr-container">
      <header>
        <div className="nav-container">
          <a href="/" className="logo">DevSandbox</a>
          <nav>
            <a href="/">Home</a>
            <a href="/products-static.html">Static File</a>
            <a href="/ssr/products">SSR (EJS)</a>
            <a href="/products-ssg.html">SSG</a>
            <a href="/react" className="active">CSR (React)</a>
          </nav>
        </div>
      </header>

      <main className="container">
        <div className="rendering-badge badge-csr">CSR (Client-Side Rendered)</div>
        <h1>Client-Side Rendered React App</h1>
        <p className="subtitle">This interface is painted dynamically in your browser. All page loads, routing, and form actions run via JavaScript.</p>

        <div className="card" style={{ borderLeft: '4px solid var(--accent-color)', marginBottom: '2rem' }}>
          <h3 style={{ marginBottom: '0.5rem' }}>💡 Developer Insight</h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            Try adding a review to any product. Observe that the review list updates **instantly** without the browser flashing or reloading! 
            The React state merges the updated database response seamlessly, updating only the affected HTML nodes in the Virtual DOM.
          </p>
        </div>

        {loading && (
          <div className="loader">
            <div className="spinner"></div>
          </div>
        )}

        {error && (
          <div className="card" style={{ borderColor: 'var(--danger-color)', textAlign: 'center', padding: '2rem' }}>
            <h3 style={{ color: 'var(--danger-color)' }}>⚠️ Connection Error</h3>
            <p style={{ color: 'var(--text-secondary)', margin: '1rem 0' }}>{error}</p>
            <button className="btn btn-secondary" onClick={fetchProducts}>Retry Connection</button>
          </div>
        )}

        {!loading && !error && (
          <div className="grid">
            {products.map(product => {
              const productForm = forms[product.id] || { user: '', rating: 5, comment: '' };
              const filledStars = Math.round(product.rating);
              
              return (
                <div key={product.id} className="card product-card">
                  <div className="product-info">
                    <div className="product-category">{product.category}</div>
                    <h3>{product.name}</h3>
                    
                    <div className="rating-row">
                      <span className="stars">
                        {'★'.repeat(filledStars)}{'☆'.repeat(5 - filledStars)}
                      </span>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        ({product.rating})
                      </span>
                    </div>

                    <div className="product-price">${product.price}</div>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
                      {product.description}
                    </p>

                    {/* Reviews list */}
                    <div className="reviews-section">
                      <h4 style={{ fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                        Reviews ({product.reviews.length}):
                      </h4>
                      {product.reviews.length === 0 ? (
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                          No reviews yet. Be the first!
                        </p>
                      ) : (
                        product.reviews.map(review => (
                          <div key={review.id} className="review-item">
                            <div className="review-meta">
                              <strong>{review.user}</strong>
                              <span>{review.date}</span>
                            </div>
                            <div className="rating-row" style={{ marginBottom: '0.25rem' }}>
                              <span className="stars" style={{ fontSize: '0.75rem' }}>
                                {'★'.repeat(Math.round(review.rating))}{'☆'.repeat(5 - Math.round(review.rating))}
                              </span>
                            </div>
                            <p>{review.comment}</p>
                          </div>
                        ))
                      )}
                    </div>

                    {/* AJAX Submit Form */}
                    <div className="review-form-container">
                      <h4 style={{ fontSize: '0.95rem', marginTop: '1.5rem', marginBottom: '0.75rem', borderTop: '1px dashed var(--border-color)', paddingTop: '1rem' }}>
                        Add a Review (React AJAX)
                      </h4>
                      <form onSubmit={(e) => handleSubmitReview(e, product.id)}>
                        <div className="form-group">
                          <input 
                            type="text" 
                            className="form-input" 
                            placeholder="Your Name" 
                            value={productForm.user}
                            onChange={(e) => handleInputChange(product.id, 'user', e.target.value)}
                            required 
                          />
                        </div>
                        <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <label style={{ marginBottom: 0 }}>Rating:</label>
                          <select 
                            className="form-input" 
                            style={{ width: 'auto', padding: '0.25rem 0.5rem' }}
                            value={productForm.rating}
                            onChange={(e) => handleInputChange(product.id, 'rating', e.target.value)}
                            required
                          >
                            <option value="5">5 Stars</option>
                            <option value="4">4 Stars</option>
                            <option value="3">3 Stars</option>
                            <option value="2">2 Stars</option>
                            <option value="1">1 Star</option>
                          </select>
                        </div>
                        <div className="form-group">
                          <textarea 
                            className="form-textarea" 
                            placeholder="Write your review here..." 
                            rows="2" 
                            value={productForm.comment}
                            onChange={(e) => handleInputChange(product.id, 'comment', e.target.value)}
                            required
                          ></textarea>
                        </div>
                        <button type="submit" className="btn btn-secondary" style={{ width: '100%', padding: '0.5rem' }}>
                          Submit Review (No Reload)
                        </button>
                      </form>
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <footer style={{ marginTop: '5rem', padding: '2rem 0', borderTop: '1px solid var(--border-color)', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
        <div className="container">
          <p>&copy; 2026 Developer Training Sandbox. React SPA powered by Vite.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
