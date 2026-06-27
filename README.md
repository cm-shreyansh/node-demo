# Developer Training Sandbox

Welcome to the **Developer Training Sandbox**! This project is an interactive, hands-on playground designed to teach you the core rendering paradigms of modern web development, client-server API architectures, and Git workflows.

Rather than looking at abstract diagrams, you will play with the exact same feature—a **Product Catalog & Review System**—implemented in four distinct ways.

---

## 🎨 Rendering Paradigms Explained

| Paradigm | How it Works | Pros | Cons | Best Used For |
| :--- | :--- | :--- | :--- | :--- |
| **Static Delivery** | The server returns a pre-written, raw HTML file. No database query occurs. | Sub-millisecond loading, low server cost. | Cannot display dynamic data natively on page load. | Landing pages, documentation, marketing sites. |
| **SSR (Server-Side)** | The server queries the database, compiles templates (EJS) with data, and sends the final HTML on every request. | Good SEO, immediate live database data, works without client JS. | Higher server load, slower Time-to-First-Byte (TTFB). | E-commerce, user dashboards, forums. |
| **SSG (Static Gen)** | Pages are compiled into static HTML files during a "build step" (using EJS templates + data). | Extremely fast, great SEO, secure, cheap hosting. | Rebuilding is required whenever data changes. | Blogs, product catalogs (low updates), brochures. |
| **CSR (Client-Side)** | Server sends blank HTML shell. Client-side Javascript (React) runs in the browser and fetches JSON data from the API to draw the UI. | Fluid transitions, rich animations, micro-updates (no full reload). | Poor initial SEO (sometimes), larger JS bundle, loading spinners. | SaaS apps, admin consoles, interactive dashboards. |

---

## 📂 Repository Structure

- `data/products.json` — Our mock JSON database containing products and user reviews.
- `public/` — Contains static assets, shared CSS theme, and the pre-rendered static HTML files.
- `views/` — EJS templates used by both **SSR** and **SSG** compilations.
- `server.js` — Express backend managing the REST API and rendering EJS templates.
- `csr-react/` — Self-contained Vite + React client-side application.
- `scripts/ssg-build.js` — Build script that compiles EJS templates into static HTML.
- `scripts/setup-git-conflict.js` — Script that automatically sets up a git conflict in a sandbox folder.

---

## 🚀 Setup & Execution Instructions

### 1. Backend Server & SSR (Port 3000)
To install dependencies and start the backend Express server, run:
```bash
# Install dependencies (if not already done)
npm install

# Start the Express server
npm run dev
```
Once started, open your browser and visit:
- **Home Portal**: [http://localhost:3000](http://localhost:3000)
- **Plain Static Page**: [http://localhost:3000/products-static.html](http://localhost:3000/products-static.html)
- **SSR (EJS) Page**: [http://localhost:3000/ssr/products](http://localhost:3000/ssr/products)
- **REST API Endpoint**: [http://localhost:3000/api/products](http://localhost:3000/api/products)

### 2. Static Site Generation (SSG Build)
To compile EJS templates into static HTML, run:
```bash
npm run build:ssg
```
This reads from `data/products.json` and outputs a pre-built static page at `public/products-ssg.html`. You can then visit:
- **SSG Page**: [http://localhost:3000/products-ssg.html](http://localhost:3000/products-ssg.html)

### 3. CSR Client-Side App (Port 5173)
To run the React Vite application:
1. Open a **new terminal** window.
2. Navigate to the client directory and start the dev server:
```bash
cd csr-react
npm run dev
```
3. Open your browser and visit:
- **React Frontend**: [http://localhost:5173](http://localhost:5173)

### 4. Unified Nginx Routing (Port 80)
To serve all pages of this project under a single domain (e.g. `http://localhost`), we've included an `nginx.conf` file at the root.

1. Symlink or copy the `nginx.conf` file to your Nginx sites-enabled directory:
   ```bash
   sudo cp nginx.conf /etc/nginx/sites-available/dev-sandbox
   sudo ln -s /etc/nginx/sites-available/dev-sandbox /etc/nginx/sites-enabled/
   ```
2. Restart Nginx:
   ```bash
   sudo systemctl restart nginx
   ```
3. Ensure both **Express Server** (`npm run dev` on port 3000) and **React Vite Server** (`npm run dev` inside `csr-react/` on port 5173) are running.
4. Visit the unified URLs:
   - **Main Home Page**: [http://localhost](http://localhost)
   - **Static Products**: [http://localhost/products-static.html](http://localhost/products-static.html)
   - **SSR Products (EJS)**: [http://localhost/ssr/products](http://localhost/ssr/products)
   - **SSG Products**: [http://localhost/products-ssg.html](http://localhost/products-ssg.html)
   - **CSR Products (React)**: [http://localhost/react/](http://localhost/react/)

---

## 🎓 Next Steps
Now that the application is running, open the files:
- [EXERCISES.md](file:///home/shreyansh/Desktop/Projects/ms/EXERCISES.md) — To start making changes and exploring how code adjustments react under different rendering modes.
- [GIT_GUIDE.md](file:///home/shreyansh/Desktop/Projects/ms/GIT_GUIDE.md) — To learn how to execute git commands and trigger/merge conflicts in the Git sandbox.
