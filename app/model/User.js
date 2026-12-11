import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        email: { type: String, required: true, unique: true, lowercase: true, trim: true },
        password: { type: String, default: "" },
        phone: { type: String, default: "" },
        avatar: { type: String, default: "" },
        provider: { type: String, enum: ["credentials", "google", "facebook"], default: "credentials" },
        providerId: { type: String, default: "" },
        role: { type: String, enum: ["user", "admin"], default: "user" },
        isBlocked: { type: Boolean, default: false },
    },
    { timestamps: true }
);

export default mongoose.models.User || mongoose.model("User", UserSchema);