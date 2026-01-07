# Simple Shopify Post-Purchase App

This project was built to demonstrate a basic Shopify App with a Post-Purchase Checkout Extension.

## 📂 Project Structure

- `server/` - Node.js + Express backend (Handles Auth & Database)
- `client/` - React frontend (Admin Settings UI)
- `extensions/` - The Checkout Extension code
- `utils/` - Database helpers

## 🚀 How to Run

### 1. Prerequisites
- Node.js installed
- MongoDB running locally (`mongod` or Docker)
- A Shopify Partner Account

### 2. Setup
1.  **Install Dependencies**:
    ```bash
    npm install --force
    ```
2.  **Configure Environment**:
    Create a `.env` file with your keys:
    ```env
    SHOPIFY_API_KEY=your_api_key
    SHOPIFY_API_SECRET=your_api_secret
    SHOPIFY_APP_URL=https://your-tunnel-url.ngrok.io
    MONGO_URL=mongodb://127.0.0.1:27017/shopify-app
    PORT=8081
    ```

### 3. Start the App
1.  **Start your tunnel** (Ngrok or Cloudflare) pointing to port `8081`.
2.  **Start the server**:
    ```bash
    npm run dev
    ```

### 4. Install on Shopify
Visit the install URL in your browser:
`https://YOUR-STORE.myshopify.com/admin/oauth/install?client_id=YOUR_API_KEY`

### 5. Preview Extension
To see the post-purchase page without a real order:
```bash
npm run shopify app dev
```
(Select your app/store when prompted)

## 📝 Features Implemented
1.  **OAuth**: App installs and saves session to MongoDB.
2.  **Settings**: Merchant can save a custom message in the Admin.
3.  **Extension**: "Thank You" page shows after checkout.

## ⚠️ Notes
- The extension currently displays a static message locally required for the assignment demo.
- Ensure MongoDB is running before starting `npm run dev`.
