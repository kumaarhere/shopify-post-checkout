import mongoose from "mongoose";

const SettingsSchema = new mongoose.Schema({
    shop: {
        type: String,
        required: true,
        unique: true,
    },
    postPurchaseMessage: {
        type: String,
        default: "Thank you for your order! Here is a special deal for you.",
    },
    installedAt: {
        type: Date,
        default: Date.now,
    },
});

const SettingsModel = mongoose.model("Settings", SettingsSchema);

export default SettingsModel;
