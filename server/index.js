import express from "express";
import { shopifyApp } from "@shopify/shopify-app-express";
import mongoose from "mongoose";
import "dotenv/config";
import { Session } from "@shopify/shopify-api";

// Inline SessionModel
const SessionSchema = new mongoose.Schema({
    id: { type: String, required: true },
    content: { type: String, required: true },
    shop: { type: String, required: true },
});
const SessionModel = mongoose.models.Session || mongoose.model("Session", SessionSchema);

// Inline MongoDBSessionStorage
class MongoDBSessionStorage {
    async storeSession(session) {
        await SessionModel.findOneAndUpdate(
            { id: session.id },
            {
                id: session.id,
                content: JSON.stringify(session),
                shop: session.shop,
            },
            { upsert: true }
        );
        return true;
    }

    async loadSession(id) {
        const sessionResult = await SessionModel.findOne({ id });
        if (sessionResult) {
            const sessionObj = JSON.parse(sessionResult.content);
            return new Session(sessionObj);
        }
        return undefined;
    }

    async deleteSession(id) {
        await SessionModel.deleteOne({ id });
        return true;
    }

    async deleteSessions(ids) {
        await SessionModel.deleteMany({ id: { $in: ids } });
        return true;
    }

    async findSessionsByShop(shop) {
        const sessions = await SessionModel.find({ shop });
        return sessions.map((session) => new Session(JSON.parse(session.content)));
    }
}
const mongoSessionStorage = new MongoDBSessionStorage();
import SettingsModel from "./settingsModel.js";
import { readFileSync } from "fs";
import { join } from "path";

console.log("Starting server...");

const app = express();
const PORT = process.env.PORT || 8081;

app.use(express.json());

// 1. Connect to MongoDB
mongoose.connect(process.env.MONGO_URL || "mongodb://127.0.0.1:27017/shopify-app")
    .then(() => console.log("Connected to MongoDB"))
    .catch(err => console.error("MongoDB error:", err));

// 2. Initialize Shopify App
const shopify = shopifyApp({
    api: {
        apiKey: process.env.SHOPIFY_API_KEY,
        apiSecretKey: process.env.SHOPIFY_API_SECRET,
        scopes: process.env.SHOPIFY_API_SCOPES?.split(","),
        hostName: process.env.SHOPIFY_APP_URL?.replace("https://", ""),
        apiVersion: "2025-01",
        sessionStorage: mongoSessionStorage,
    },
    auth: {
        path: "/api/auth",
        callbackPath: "/api/auth/callback",
    },
    webhooks: {
        path: "/api/webhooks",
    },
    hooks: {
        afterAuth: async ({ session }) => {
            try {
                await SettingsModel.findOneAndUpdate(
                    { shop: session.shop },
                    { shop: session.shop, installedAt: new Date() },
                    { upsert: true, setDefaultsOnInsert: true }
                );
                console.log(`Settings initialized for ${session.shop}`);
                shopify.registerWebhooks({ session });
            } catch (e) {
                console.error("Error in afterAuth:", e);
            }
        },
    },
});

// 3. Define Routes
app.get("/api/health", (req, res) => res.send("OK"));

// AUTH routes
app.get(shopify.config.auth.path, shopify.auth.begin());
app.get(
    shopify.config.auth.callbackPath,
    shopify.auth.callback(),
    shopify.redirectToShopifyOrAppRoot()
);

app.post(
    shopify.config.webhooks.path,
    shopify.processWebhooks({ webhookHandlers: {} })
);

// API routes (Protected)
app.use("/api", shopify.validateAuthenticatedSession());

app.get("/api/settings", async (req, res) => {
    try {
        const session = res.locals.shopify.session;
        let settings = await SettingsModel.findOne({ shop: session.shop });
        if (!settings) {
            settings = await SettingsModel.create({ shop: session.shop });
        }
        res.status(200).send(settings);
    } catch (error) {
        console.error("Error fetching settings:", error);
        res.status(500).send({ error: "Failed to fetch settings" });
    }
});

app.post("/api/settings", async (req, res) => {
    try {
        const session = res.locals.shopify.session;
        const { postPurchaseMessage } = req.body;

        await SettingsModel.findOneAndUpdate(
            { shop: session.shop },
            { postPurchaseMessage },
            { upsert: true }
        );
        res.status(200).send({ success: true });
    } catch (error) {
        console.error("Error saving settings:", error);
        res.status(500).send({ error: "Failed to save settings" });
    }
});

app.use(shopify.cspHeaders());

app.use("/", shopify.ensureInstalledOnShop(), async (_req, res, _next) => {
    return res
        .status(200)
        .set("Content-Type", "text/html")
        .send(readFileSync(join(process.cwd(), "client/index.html")));
});
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
