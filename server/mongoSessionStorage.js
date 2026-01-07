import { Session } from "@shopify/shopify-api";
import SessionModel from "./sessionModel.js";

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

export default new MongoDBSessionStorage();
