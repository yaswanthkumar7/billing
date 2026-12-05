const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

const pdfPath = path.join(__dirname, 'Project_Documentation.pdf');
const htmlPath = path.join(__dirname, 'doc.html');

console.log('📝 Creating HTML documentation file...');

const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Accounts & Billing Manager - Project Documentation</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Fira+Code:wght@400;500&display=swap" rel="stylesheet">
  <style>
    @page {
      size: A4;
      margin: 20mm 18mm 20mm 18mm;
    }
    
    body {
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
      color: #1e293b; /* slate-800 */
      background-color: #ffffff;
      line-height: 1.6;
      margin: 0;
      padding: 0;
      font-size: 10pt;
    }

    h1, h2, h3, h4 {
      color: #0f172a; /* slate-900 */
      font-weight: 700;
      margin-top: 0;
    }

    h1 {
      font-size: 24pt;
      margin-bottom: 8px;
      letter-spacing: -0.5px;
    }

    h2 {
      font-size: 16pt;
      border-bottom: 2px solid #e2e8f0;
      padding-bottom: 6px;
      margin-top: 24pt;
      margin-bottom: 12pt;
      color: #4f46e5; /* indigo-600 */
    }

    h3 {
      font-size: 12pt;
      margin-top: 16pt;
      margin-bottom: 8px;
      color: #0f172a;
    }

    p {
      margin-top: 0;
      margin-bottom: 10pt;
      text-align: justify;
    }

    ul, ol {
      margin-top: 0;
      margin-bottom: 12pt;
      padding-left: 20px;
    }

    li {
      margin-bottom: 4pt;
    }

    /* Cover Page */
    .cover-page {
      height: 250mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 20mm 0;
      box-sizing: border-box;
      page-break-after: always;
    }

    .cover-header {
      margin-top: 40mm;
    }

    .cover-tag {
      background-color: #eeebff;
      color: #4f46e5;
      padding: 6px 14px;
      font-size: 9pt;
      font-weight: 700;
      border-radius: 50px;
      display: inline-block;
      text-transform: uppercase;
      letter-spacing: 1.5px;
      margin-bottom: 15px;
    }

    .cover-title {
      font-size: 32pt;
      line-height: 1.15;
      font-weight: 800;
      color: #0f172a;
      margin-bottom: 10px;
    }

    .cover-subtitle {
      font-size: 14pt;
      color: #475569; /* slate-600 */
      font-weight: 400;
      max-width: 600px;
      line-height: 1.5;
    }

    .cover-footer {
      border-top: 2px solid #e2e8f0;
      padding-top: 20px;
      display: flex;
      justify-content: space-between;
      font-size: 9pt;
      color: #64748b;
    }

    .meta-label {
      font-weight: 600;
      color: #334155;
      margin-bottom: 3px;
      text-transform: uppercase;
      font-size: 8pt;
      letter-spacing: 0.5px;
    }

    /* General Layout Utility Classes */
    .page-break {
      page-break-before: always;
    }

    .avoid-break {
      page-break-inside: avoid;
    }

    /* Tables */
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 16pt;
      font-size: 9pt;
    }

    th, td {
      border: 1px solid #cbd5e1;
      padding: 8px 10px;
      text-align: left;
    }

    th {
      background-color: #f1f5f9;
      font-weight: 600;
      color: #1e293b;
    }

    tr:nth-child(even) td {
      background-color: #f8fafc;
    }

    /* Code Block styling */
    pre, code {
      font-family: 'Fira Code', monospace;
      font-size: 8.5pt;
    }

    code {
      background-color: #f1f5f9;
      color: #b91c1c; /* red-700 */
      padding: 2px 5px;
      border-radius: 4px;
    }

    pre {
      background-color: #0f172a; /* dark slate */
      color: #f8fafc;
      padding: 12px 16px;
      border-radius: 6px;
      overflow-x: auto;
      margin-top: 0;
      margin-bottom: 14pt;
      border-left: 4px solid #4f46e5;
    }

    pre code {
      background-color: transparent;
      color: inherit;
      padding: 0;
      border-radius: 0;
    }

    /* Diagrams & boxes */
    .architecture-box {
      border: 1.5px dashed #cbd5e1;
      background-color: #fafafa;
      padding: 16px;
      border-radius: 8px;
      margin-bottom: 16pt;
    }

    .arch-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      margin-top: 10px;
    }

    .arch-card {
      background: white;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      padding: 12px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
    }

    .arch-title {
      font-weight: 700;
      color: #4f46e5;
      font-size: 9.5pt;
      margin-bottom: 5px;
      border-bottom: 1px solid #f1f5f9;
      padding-bottom: 4px;
    }

    .arch-list {
      margin: 0;
      padding-left: 15px;
      font-size: 8.5pt;
      color: #475569;
    }

    .badge {
      display: inline-block;
      padding: 2px 6px;
      font-size: 8pt;
      font-weight: 600;
      border-radius: 4px;
      margin-right: 4px;
      background-color: #f1f5f9;
      color: #475569;
    }

    .badge-primary {
      background-color: #eeebff;
      color: #4f46e5;
    }

    .badge-secondary {
      background-color: #e6f4ea;
      color: #137333;
    }

    /* Q&A section */
    .qa-block {
      margin-bottom: 18pt;
      border-left: 3px solid #e2e8f0;
      padding-left: 12px;
      page-break-inside: avoid;
    }

    .qa-question {
      font-weight: 700;
      color: #0f172a;
      margin-bottom: 6px;
      font-size: 10.5pt;
    }

    .qa-answer {
      color: #334155;
      font-size: 9.5pt;
      margin: 0;
    }
  </style>
</head>
<body>

  <!-- ================= COVER PAGE ================= -->
  <div class="cover-page">
    <div class="cover-header">
      <div class="cover-tag">Technical Report</div>
      <div class="cover-title">Accounts & Billing Manager</div>
      <div class="cover-subtitle">MERN Web Application with Gemini AI Financial Assistant and Seamless Local JSON Database Fallback</div>
    </div>
    
    <div class="cover-footer">
      <div>
        <div class="meta-label">Prepared For</div>
        <div style="font-weight: 600; color: #0f172a;">Developer Portfolio & Interviews</div>
      </div>
      <div>
        <div class="meta-label">Author / Companion</div>
        <div style="font-weight: 600; color: #0f172a;">Antigravity AI Coder</div>
      </div>
      <div>
        <div class="meta-label">Compiled Date</div>
        <div style="font-weight: 600; color: #0f172a;">June 2026</div>
      </div>
    </div>
  </div>

  <!-- ================= SECTION 1: OVERVIEW ================= -->
  <h2>1. Project Purpose & Core Problems Solved</h2>
  <p>
    The <strong>Accounts & Billing Manager</strong> is a modern web application designed specifically for independent merchants and small business owners. It provides a centralized console to manage customer profiles, create structured invoices, track collections, review financial charts, and query a conversational Artificial Intelligence financial assistant.
  </p>
  
  <h3>The Core Problems Solved:</h3>
  <ul>
    <li>
      <strong>Friction in Invoice Payments:</strong> Traditional invoicing relies on manual bank transfers, cash tracking, or complex gateway setups. This project generates instant UPI deep-links and QR codes on public checkout pages, allowing customers to scan-and-pay using any active mobile UPI client (e.g. PhonePe, Google Pay, Paytm) directly to the merchant's VPA.
    </li>
    <li>
      <strong>High Administrative Overhead:</strong> Reminding customers about outstanding debts is labor-intensive. The application solves this by simulating instant dispatches of invoices and transaction receipts via SMS and WhatsApp template protocols.
    </li>
    <li>
      <strong>Difficult Financial Analysis:</strong> Small business owners lack access to executive CFO summaries. The platform integrates Google's Gemini LLM to analyze invoice ledgers and generate immediate, actionable recommendations to improve collection ratios and cash reserves.
    </li>
    <li>
      <strong>Cloud Dependency and Connection Delays:</strong> Databases fail, internet connections drop, and MongoDB servers occasionally go offline. The backend incorporates a custom dual-mode data pipeline that detects MongoDB timeouts and immediately switches the application to a local JSON file database on the system disk.
    </li>
  </ul>

  <!-- ================= SECTION 2: ARCHITECTURE ================= -->
  <h2>2. System Architecture & Dual-Mode DB Pipeline</h2>
  <p>
    The application follows a decoupled client-server architecture. The frontend is a React Single Page Application (SPA) bundled with Vite, and the backend is a Node.js Express server acting as a RESTful API.
  </p>

  <div class="architecture-box">
    <strong style="font-size: 10pt; color: #0f172a;">Unified System Architecture</strong>
    <div class="arch-grid">
      <div class="arch-card">
        <div class="arch-title">Client (Vite + React 19)</div>
        <ul class="arch-list">
          <li><strong>Auth States:</strong> Managed globally by <code>AuthContext</code>.</li>
          <li><strong>Routing:</strong> Dynamic client router (React Router DOM v7).</li>
          <li><strong>Visual Analytics:</strong> Responsive charts (Chart.js / React-Chartjs-2).</li>
          <li><strong>Checkout System:</strong> Public page rendering scan-to-pay QR codes.</li>
        </ul>
      </div>
      <div class="arch-card">
        <div class="arch-title">Server (Node.js + Express)</div>
        <ul class="arch-list">
          <li><strong>REST Router:</strong> Decoupled routes for Auth, Clients, Invoices, AI.</li>
          <li><strong>Middlware:</strong> Authentication check using JWT Verification.</li>
          <li><strong>AI Layer:</strong> Google Gemini SDK client (gemini-1.5-flash).</li>
          <li><strong>Database Engine:</strong> Seamless Hybrid MongoDB / JSON DB Fallback.</li>
        </ul>
      </div>
    </div>
  </div>

  <h3>Dual-Mode Database Fallback Mechanism:</h3>
  <p>
    The database connection logic inside <code>server/config/db.js</code> represents a highly resilient software design pattern. Standard MongoDB schemas are declared using Mongoose. However, during initialization, the server sets a short selection timeout (2.5 seconds) for MongoDB:
  </p>
  <pre><code>await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 2500 });</code></pre>
  <p>
    If the connection to MongoDB fails (e.g. MongoDB service is stopped, local instance is missing, or network URI is blocked), the catch-block is triggered. Instead of crashing, the server prints a warning and instantiates a custom <code>LocalModel</code> class.
  </p>
  <p>
    This <code>LocalModel</code> interacts with a local filesystem file located at <code>server/data/local_db.json</code>. It reads and writes database collections dynamically using Node.js filesystem modules (<code>fs.readFileSync</code> and <code>fs.writeFileSync</code>). It implements the exact API signatures as standard Mongoose models, including <code>find()</code>, <code>findOne()</code>, <code>findById()</code>, <code>create()</code>, <code>findByIdAndUpdate()</code>, and <code>findByIdAndDelete()</code>.
  </p>
  <p>
    This seamless transition preserves complete REST API integrity. When MongoDB comes back online on next reboot, the database script automatically seeds MongoDB with any data accumulated in the local JSON files, synchronizing local-first modifications.
  </p>

  <div class="page-break"></div>

  <!-- ================= SECTION 3: TECHNOLOGIES ================= -->
  <h2>3. Languages, Technologies & Meaningful Use Cases</h2>
  <p>
    The stack is selected to prioritize fast load times, robust data management, ease of styling, and developer productivity.
  </p>

  <table>
    <thead>
      <tr>
        <th style="width: 25%;">Language / Tool</th>
        <th style="width: 15%;">Type</th>
        <th>Purpose and Meaningful Use Case in the Project</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>JavaScript (ES6+)</strong></td>
        <td>Language</td>
        <td>The primary programming language. Used in Node.js for asynchronous backend server-side operations, route handlers, DB simulations, and React controllers on the client side.</td>
      </tr>
      <tr>
        <td><strong>JSX</strong></td>
        <td>Language</td>
        <td>Syntax extension to write HTML layout templates directly within React components. Used to define UI components like invoices, assistant pages, and payment structures.</td>
      </tr>
      <tr>
        <td><strong>HTML5</strong></td>
        <td>Language</td>
        <td>Provides structural definitions for views. It forms the base template (<code>index.html</code>) for compiling DOM nodes dynamically inside Vite.</td>
      </tr>
      <tr>
        <td><strong>CSS3</strong></td>
        <td>Language</td>
        <td>Implements the core design style system. Employs advanced tokens, smooth gradients, animations, glassmorphic backdrop filters, and responsive layout styling.</td>
      </tr>
      <tr>
        <td><strong>JSON</strong></td>
        <td>Data Format</td>
        <td>Lightweight format for transferring client requests and server response objects. Also serves as the database file structure for the local JSON backup model.</td>
      </tr>
      <tr>
        <td><strong>Node.js</strong></td>
        <td>Runtime</td>
        <td>Asynchronous event-driven runtime environment that runs JavaScript code outside the browser, hosting the Express API server.</td>
      </tr>
      <tr>
        <td><strong>Express</strong></td>
        <td>Framework</td>
        <td>Robust routing framework that provides middle-tier HTTP endpoint creation and path routing parameters.</td>
      </tr>
      <tr>
        <td><strong>React 19</strong></td>
        <td>Library</td>
        <td>The component-driven UI framework used to construct interactive views. Features declarative states, automatic DOM reconciliation, and fast hooks (e.g. <code>useState</code>, <code>useEffect</code>).</td>
      </tr>
      <tr>
        <td><strong>Vite</strong></td>
        <td>Build Tool</td>
        <td>Frontend compiler using native browser ES modules to deliver fast Hot Module Replacement during development and optimized static assets for production.</td>
      </tr>
      <tr>
        <td><strong>Mongoose</strong></td>
        <td>ODM Library</td>
        <td>Object Data Modeling library mapping Mongo document formats into rigid schema frameworks for data validation.</td>
      </tr>
      <tr>
        <td><strong>Gemini API</strong></td>
        <td>AI SDK</td>
        <td>Google generative AI client (<code>@google/generative-ai</code>). Feeds ledger contexts to <code>gemini-1.5-flash</code> to produce financial summaries.</td>
      </tr>
      <tr>
        <td><strong>BcryptJS & JWT</strong></td>
        <td>Security</td>
        <td><code>bcryptjs</code> hashes merchant credentials using salt algorithms; <code>jsonwebtoken</code> signs tokens to authorize restricted REST endpoints.</td>
      </tr>
    </tbody>
  </table>

  <!-- ================= SECTION 4: FILE STRUCTURE ================= -->
  <h2>4. Repository Structure & Key Components Walkthrough</h2>
  <p>
    The project is split into two root folders: <code>client</code> (frontend panel) and <code>server</code> (backend engine).
  </p>

  <div class="avoid-break">
    <h3>Directory Tree Structure:</h3>
    <pre><code>accounts and billing pj1/
├── client/                     # Frontend Codebase
│   ├── package.json            # React, React Router, ChartJS, Lucide React, Vite dependencies
│   ├── vite.config.js          # Config compiler options for React plugin
│   ├── index.html              # Shell HTML index template
│   └── src/
│       ├── main.jsx            # Entry JS file mounting the App element to DOM
│       ├── App.jsx             # Main Router configuring all public & protected paths
│       ├── App.css & index.css # Custom design system, styling variables, visual tokens
│       ├── context/
│       │   └── AuthContext.jsx # Context module providing auth states globally
│       └── pages/
│           ├── Login.jsx & Register.jsx    # Authentication forms
│           ├── Dashboard.jsx   # Main panel metrics overview, Chart.js trends, invoices list
│           ├── Invoices.jsx    # Create, update, delete, view, and dispatch invoices
│           ├── Customers.jsx   # Add, edit, remove customer profiles
│           ├── AIAssistant.jsx # Conversational finance auditor page & executive reports
│           ├── Reports.jsx     # Graphic distribution charts
│           ├── Settings.jsx    # Setup merchant name, address, default GST %, and UPI VPA ID
│           └── PayInvoice.jsx  # Public checkout QR scanner page (UPI deep link)
└── server/                     # Backend Codebase
    ├── package.json            # Express, Mongoose, Bcrypt, JWT, Google Gemini SDK dependencies
    ├── server.js               # Express app bootstrap, server startup, mount routes
    ├── config/
    │   └── db.js               # Database connection + local JSON CRUD fallback definition
    ├── middleware/
    │   └── auth.js             # Extraction & verification of JWT Bearer authentication headers
    ├── controllers/
    │   ├── aiController.js     # Gemini content generation prompts & local fallback simulator
    │   └── shareController.js  # SMS, WhatsApp, Email template simulated notification logger
    ├── routes/
    │   ├── auth.js             # Endpoint definitions for merchant login & profile update
    │   ├── customers.js        # Endpoint definitions for client profile operations
    │   ├── invoices.js         # REST endpoints for invoice CRUD & payment confirmations
    │   └── ai.js               # Enpoints for triggering AI summaries & interactive chatbot
    └── data/
        └── local_db.json       # File acting as local fallback database repository</code></pre>
  </div>

  <div class="page-break"></div>

  <!-- ================= SECTION 5: INSTALLATION GUIDE ================= -->
  <h2>5. Comprehensive Guide: Installation & Running the Project</h2>
  <p>Follow these setup commands step-by-step to start the backend server and frontend client local environments.</p>

  <h3>1. Setting Up the Backend Server</h3>
  <ol>
    <li>Navigate into the server folder:
      <pre><code>cd server</code></pre>
    </li>
    <li>Install dependencies:
      <pre><code>npm install</code></pre>
    </li>
    <li>Create a file named <code>.env</code> in the server root folder and define these configuration parameters:
      <pre><code>PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/accounts_billing
JWT_SECRET=your_secret_passphrasephrasephrase
GEMINI_API_KEY=YOUR_LIVE_GEMINI_API_KEY_HERE
CLIENT_PORT=5173</code></pre>
      <em>Note: If you do not have MongoDB running locally, the server will log a warning and seamlessly switch to <code>local_db.json</code>. If no Gemini API Key is supplied, the server will switch to the integrated CFO simulator.</em>
    </li>
    <li>Run the backend server:
      <pre><code>npm run dev</code></pre>
    </li>
  </ol>

  <h3>2. Setting Up the Frontend Client</h3>
  <ol>
    <li>Open a separate terminal window and navigate into the client folder:
      <pre><code>cd client</code></pre>
    </li>
    <li>Install dependencies:
      <pre><code>npm install</code></pre>
    </li>
    <li>Launch the Vite developer client:
      <pre><code>npm run dev</code></pre>
    </li>
    <li>Open your browser and navigate to the local URL (usually <code>http://localhost:5173</code>).</li>
  </ol>

  <!-- ================= SECTION 6: INTERVIEW Q&A ================= -->
  <h2>6. Technical Interview Preparation & Q&A</h2>
  <p>
    This collection of highly technical interview questions covers every facet of the Accounts & Billing Manager project to prepare you for senior-level engineering assessments.
  </p>

  <div class="qa-block">
    <div class="qa-question">Q1: Explain the overall system architecture of the application.</div>
    <div class="qa-answer">
      The project is architected as a decoupled client-server application. The client is a React Single Page Application compiled with Vite, consuming REST API resources exposed by a Node.js Express server. Globally accessible authentication state is managed on the client using React's Context API. API routes are protected on the server through a JSON Web Token (JWT) verification middleware. Data storage is designed dynamically, using Mongoose for MongoDB connections with an active local JSON file database fallback when MongoDB is offline.
    </div>
  </div>

  <div class="qa-block">
    <div class="qa-question">Q2: How does the hybrid database connection and local JSON fallback in db.js operate under the hood?</div>
    <div class="qa-answer">
      Inside <code>db.js</code>, <code>mongoose.connect()</code> is invoked with a short <code>serverSelectionTimeoutMS</code> limit of 2500ms. If the connection fails, the catch-block binds the database interfaces (<code>db.User</code>, <code>db.Customer</code>, <code>db.Invoice</code>) to custom instances of a class named <code>LocalModel</code> instead of regular Mongoose models. <code>LocalModel</code> implements basic query functions matching Mongoose syntax (such as <code>find</code>, <code>findOne</code>, <code>findByIdAndUpdate</code>, <code>create</code>) and executes operations directly on <code>server/data/local_db.json</code> via synchronous filesystem reads and writes.
    </div>
  </div>

  <div class="qa-block">
    <div class="qa-question">Q3: How are passwords secured and how is token-based authentication designed in this project?</div>
    <div class="qa-answer">
      During customer registration, passwords undergo cryptographic hashing in the backend route via <code>bcryptjs</code> using a salt strength of 10. When users log in, the backend uses <code>bcryptjs.compare()</code> to cross-reference credentials. If valid, the server calls <code>jwt.sign()</code> to generate a signed JSON Web Token holding the user ID, encrypted with a server-only <code>JWT_SECRET</code>. This JWT is returned to the client and stored in local storage, enabling the React app to include it as a Bearer token in the request headers of protected REST endpoints.
    </div>
  </div>

  <div class="qa-block">
    <div class="qa-question">Q4: How does the AI Assistant interface function, and how is it protected against API key errors?</div>
    <div class="qa-answer">
      The AI module leverages the official <code>@google/generative-ai</code> SDK, initializing model queries using <code>gemini-1.5-flash</code>. The AI route controller fetches all invoice records associated with the logged-in user and serializes them into a prompt context. If the <code>GEMINI_API_KEY</code> variable is absent, the backend invokes a simulation helper function that computes collection ratios, health statuses, outstanding balances, and key target priorities using native array operations. This prevents API crashes and returns consistent, simulated CFO reports.
    </div>
  </div>

  <div class="qa-block">
    <div class="qa-question">Q5: Explain how the dynamic UPI payment QR codes and deep links work on the checkout page.</div>
    <div class="qa-answer">
      During invoice creation, the backend formats a standard UPI deep-link URL (<code>upi://pay?pa=...</code>) using the merchant's UPI VPA ID, payee name, calculated total, and invoice code. When the customer opens the public pay page (<code>/pay/:invoiceId</code>), the client checks the presence of this UPI string. It renders a mobile payment link and sends the UPI URI to a public QR code generation endpoint (QR Server API) to compile a scan-and-pay image. Once paid, the client confirms the payment by supplying a UTR number, updating the invoice status to Paid.
    </div>
  </div>

  <div class="qa-block">
    <div class="qa-question">Q6: What sharing notifications are supported, and how does the server simulate WhatsApp/SMS/Email gateways?</div>
    <div class="qa-answer">
      The server supports simulated invoice sharing and receipt confirmation dispatches via SMS, WhatsApp, and Email. The <code>shareController.js</code> acts as a simulated mock gatekeeper. Instead of calling expensive live APIs like Twilio or SMTP providers, it parses merchant, client, and invoice parameters, structures professional notifications, and logs the serialized payloads directly to the terminal. This prints simulated templates and payment checkout page links (e.g. <code>http://localhost:5173/pay/:invoiceId</code>) to allow debug validation.
    </div>
  </div>

  <div class="qa-block">
    <div class="qa-question">Q7: Why did the project use React Router DOM v7 instead of Next.js or React Router v5?</div>
    <div class="qa-answer">
      React Router DOM v7 is the unified upgrade path that integrates React Router v6 and Remix features, providing layouts, protective middleware, and loaders. It was chosen to build a clean Single Page Application client-side router without the overhead of Next.js server-side rendering (SSR), since the merchant dashboard is client-heavy, authenticated, and requires fast interactive updates.
    </div>
  </div>

  <div class="qa-block">
    <div class="qa-question">Q8: How does the React client verify protected page access and manage unauthorized users?</div>
    <div class="qa-answer">
      Protected routing is managed in <code>client/src/App.jsx</code> using a wrapper component called <code>ProtectedRoute</code>. This wrapper reads the authentication state (token availability) from <code>useAuth()</code>. If the token exists, it renders the protected component. If no token is set, it redirects the user to the login route: <code>&lt;Navigate to="/login" replace /&gt;</code>. Conversely, a <code>PublicRoute</code> wrapper prevents logged-in users from accessing credentials paths (like login/register) and routes them straight to the main panel dashboard.
    </div>
  </div>

  <div class="qa-block">
    <div class="qa-question">Q9: Explain the benefits of Vite over Create React App (CRA).</div>
    <div class="qa-answer">
      Vite utilizes native ES modules (ESM) in modern browsers, loading modules dynamically as requested rather than compiling the entire app into a massive bundle before starting the dev server. This provides near-instant server startup and rapid Hot Module Replacement (HMR). During production builds, Vite uses Rollup, which yields cleaner, smaller static bundles and superior tree-shaking performance compared to Webpack.
    </div>
  </div>

  <div class="qa-block">
    <div class="qa-question">Q10: Explain the significance of JSON in modern full-stack web applications.</div>
    <div class="qa-answer">
      JSON (JavaScript Object Notation) is the structural backbone of this project. It is standard for API network payloads, as Express parses request bodies using <code>express.json()</code>. It defines client and server packages, run scripts, and module dependencies in <code>package.json</code>. Finally, it serves as the mock database file structure in <code>local_db.json</code>, enabling schema-less, readable file storage that mirrors MongoDB database documents.
    </div>
  </div>

  <div class="qa-block">
    <div class="qa-question">Q11: What is Cross-Origin Resource Sharing (CORS), and how is it configured in this codebase?</div>
    <div class="qa-answer">
      CORS is a browser-level security restriction that blocks scripts from requesting resources from a domain origin different from the origin that served the HTML document. In this project, the React frontend runs on port 5173, while the backend API runs on port 5000. To prevent the browser from blocking API calls, the Express backend integrates the <code>cors</code> middleware in <code>server.js</code> to allow cross-origin requests.
    </div>
  </div>

  <div class="qa-block">
    <div class="qa-question">Q12: How are financial calculations (subtotal, tax, and final totals) computed securely?</div>
    <div class="qa-answer">
      Financial calculations are processed securely in the backend invoice controller (<code>server/routes/invoices.js</code>). The React client sends the raw array of billing items (quantity and unit price) and a tax rate. The backend maps through the items, converts quantities and prices to floating-point numbers, calculates subtotals on the server, calculates tax amounts, adds them to compile the total, and writes the results. Server-side calculation prevents users from intercepting and modifying final invoices.
    </div>
  </div>

  <div class="qa-block">
    <div class="qa-question">Q13: How does the dashboard page manage and render financial data charts?</div>
    <div class="qa-answer">
      In <code>Dashboard.jsx</code>, the client fetches the list of invoices from the backend using an authenticated GET request. It uses Javascript array functions (like <code>reduce</code> and <code>filter</code>) to calculate three dashboard indicators: total billed, total collected, and total outstanding. It compiles the dates and amounts into datasets for Chart.js, which are loaded via the <code>react-chartjs-2</code> wrappers to render interactive bar and pie charts of merchant cash flows.
    </div>
  </div>

  <div class="qa-block">
    <div class="qa-question">Q14: What is the purpose of React Context API (AuthContext) in this project?</div>
    <div class="qa-answer">
      React Context API provides global state management. Instead of passing authentication details (tokens, user credentials, login helper hooks) down through nested component props, the <code>AuthContext</code> wraps the router tree and exposes these variables. Any sub-component can consume login/logout methods and validation indicators using the <code>useAuth()</code> hook, maintaining state sync.
    </div>
  </div>

  <div class="qa-block">
    <div class="qa-question">Q15: How can a developer secure a JWT secret key in a production deployment?</div>
    <div class="qa-answer">
      In production, secret keys must never be hardcoded or checked into Git repositories. They are stored outside the codebase in environment variables (e.g. through hosting providers like Render, AWS, Heroku, or Vercel). The Node.js server reads these using the <code>dotenv</code> package: <code>process.env.JWT_SECRET</code>. Additionally, the JWT should implement short expiration intervals (e.g. '1h') and utilize HTTPS to prevent payload interception.
    </div>
  </div>

  <div class="qa-block">
    <div class="qa-question">Q16: How does the system handle fake UTR ID entry on checkout, and how would you resolve this in production?</div>
    <div class="qa-answer">
      In the current setup, the application operates in a simulated verification model where entering any transaction ID confirms checkout and marks the invoice as paid. In production, this would be reconciled by: (1) integrating automatic bank-feed API Webhooks (e.g. Razorpay, open bank APIs) to query live UPI settlements; or (2) updating the database status to a intermediate state (e.g. 'Verifying') and providing a merchant dashboard interface where the seller can manually confirm transaction matches.
    </div>
  </div>

</body>
</html>
`;

console.log('📝 Writing HTML file to disk...');
fs.writeFileSync(htmlPath, htmlContent, 'utf8');

console.log('🚀 Compiling HTML to PDF using Headless Microsoft Edge...');
const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const command = `"${edgePath}" --headless --disable-gpu --no-pdf-header-footer --print-to-pdf="${pdfPath}" "${htmlPath}"`;

exec(command, (error, stdout, stderr) => {
  if (error) {
    console.error('❌ Edge compilation failed:', error.message);
    process.exit(1);
  }
  
  if (fs.existsSync(pdfPath)) {
    const stats = fs.statSync(pdfPath);
    console.log(`\n🎉 PDF Compiled successfully!`);
    console.log(`📁 Saved to: ${pdfPath}`);
    console.log(`⚖️ Size: ${(stats.size / 1024).toFixed(2)} KB`);
    
    // Clean up html
    try {
      console.log('🧹 Cleaning up temporary HTML file...');
      fs.unlinkSync(htmlPath);
      console.log('✅ Temporary HTML cleaned.');
    } catch (e) {
      console.warn('⚠️ HTML cleanup failed:', e.message);
    }
    
    process.exit(0);
  } else {
    console.error('❌ PDF file was not created.');
    process.exit(1);
  }
});
