"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Upload, Settings, Users, Wrench, Package, Bell, Sparkles, Landmark } from "lucide-react";
import AdminPackagesTab from "../components/AdminPackagesTab";
import AdminRequestsTab from "../components/AdminRequestsTab";
import AdminOfferTab from "../components/AdminOfferTab";
import AdminTrustedBanksTab from "../components/AdminTrustedBanksTab";
import SafeImage from "../components/SafeImage";

const CATEGORIES = [
    "Money Counting Machine",
    "Printer Repair & Service",
    "Computer & Laptop",
    "CCTV Installation",
    "Photocopy Machine",
    "Office Equipment",
    "Wifi CCTV Camera"
    
];

const INPUT_CLASS =
    "w-full border border-slate-300 rounded-lg px-3 py-2 text-base sm:text-sm text-slate-900 bg-white placeholder:text-slate-400";

const EMPTY_SERVICE = {
    title: "",
    category: "Money Counting Machine",
    description: "",
    imageUrl: "",
    imagePublicId: "",
    priceNote: "Ask on WhatsApp",
    isFeatured: false,
};

const EMPTY_SETTINGS = {
    businessName: "",
    logoUrl: "",
    whatsappNumber: "",
    heroTitle: "",
    heroSubtitle: "",
    heroImageUrl: "",
    address: "",
};

async function fetchAdminData() {
    const [sRes, pRes, rRes, oRes, bRes, stRes, uRes] = await Promise.all([
        fetch("/api/services"),
        fetch("/api/packages"),
        fetch("/api/package-requests"),
        fetch("/api/offer?all=1"),
        fetch("/api/trusted-banks?all=1"),
        fetch("/api/settings"),
        fetch("/api/users"),
    ]);
    const sData = sRes.ok ? await sRes.json() : null;
    const pData = pRes.ok ? await pRes.json() : null;
    const rData = rRes.ok ? await rRes.json() : null;
    const oData = oRes.ok ? await oRes.json() : null;
    const bData = bRes.ok ? await bRes.json() : null;
    const stData = stRes.ok ? await stRes.json() : null;
    const uData = uRes.ok ? await uRes.json() : null;
    return {
        services: sData?.services || null,
        packages: pData?.packages || null,
        requests: rData?.requests || null,
        offer: oData?.offer ?? null,
        trustedBanks: bData?.banks || null,
        settings: stData?.settings || null,
        users: uData?.users || null,
    };
}

export default function AdminPage() {
    const [tab, setTab] = useState("services");
    const [services, setServices] = useState([]);
    const [packages, setPackages] = useState([]);
    const [requests, setRequests] = useState([]);
    const [offer, setOffer] = useState(null);
    const [trustedBanks, setTrustedBanks] = useState([]);
    const [users, setUsers] = useState([]);
    const [settings, setSettings] = useState(EMPTY_SETTINGS);

    const [serviceForm, setServiceForm] = useState(EMPTY_SERVICE);
    const [editingId, setEditingId] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    async function refreshData() {
        try {
            const data = await fetchAdminData();
            if (data.services) setServices(data.services);
            if (data.packages) setPackages(data.packages);
            if (data.requests) setRequests(data.requests);
            setOffer(data.offer);
            if (data.trustedBanks) setTrustedBanks(data.trustedBanks);
            if (data.settings) setSettings({ ...EMPTY_SETTINGS, ...data.settings });
            if (data.users) setUsers(data.users);
        } catch {
            setError("Failed to load admin data.");
        }
    }

    useEffect(() => {
        let active = true;
        fetchAdminData()
            .then((data) => {
                if (!active) return;
                if (data.services) setServices(data.services);
                if (data.packages) setPackages(data.packages);
                if (data.requests) setRequests(data.requests);
                setOffer(data.offer);
                if (data.trustedBanks) setTrustedBanks(data.trustedBanks);
                if (data.settings) setSettings({ ...EMPTY_SETTINGS, ...data.settings });
                if (data.users) setUsers(data.users);
            })
            .catch(() => {
                if (active) setError("Failed to load admin data.");
            });
        return () => {
            active = false;
        };
    }, []);

    function notify(msg, isError = false) {
        setMessage(isError ? "" : msg);
        setError(isError ? msg : "");
    }

    async function uploadImage(file) {
        const formData = new FormData();
        formData.append("file", file);
        setUploading(true);
        notify("");
        try {
            const res = await fetch("/api/upload", { method: "POST", body: formData });
            const data = await res.json();
            if (!res.ok) {
                notify(data.error || "Image upload failed", true);
                return null;
            }
            return data;
        } catch {
            notify("Image upload failed", true);
            return null;
        } finally {
            setUploading(false);
        }
    }

    async function handleServiceImage(e) {
        const file = e.target.files?.[0];
        if (!file) return;
        const uploaded = await uploadImage(file);
        if (uploaded) {
            setServiceForm((prev) => ({
                ...prev,
                imageUrl: uploaded.imageUrl,
                imagePublicId: uploaded.imagePublicId,
            }));
            notify("Service image uploaded.");
        }
    }

    async function handleHeroImage(e) {
        const file = e.target.files?.[0];
        if (!file) return;
        const uploaded = await uploadImage(file);
        if (uploaded) {
            setSettings((prev) => ({ ...prev, heroImageUrl: uploaded.imageUrl }));
            notify("Hero image uploaded. Click Save Settings to apply.");
        }
    }

    async function handleLogoImage(e) {
        const file = e.target.files?.[0];
        if (!file) return;
        const uploaded = await uploadImage(file);
        if (uploaded) {
            setSettings((prev) => ({ ...prev, logoUrl: uploaded.imageUrl }));
            notify("Business logo uploaded. Click Save Settings to apply.");
        }
    }

    async function handleServiceSubmit(e) {
        e.preventDefault();
        setSaving(true);
        notify("");
        try {
            const url = editingId ? `/api/service/${editingId}` : "/api/services";
            const method = editingId ? "PUT" : "POST";
            const payload = {
                ...serviceForm,
                title: serviceForm.title.trim(),
                description: serviceForm.description.trim(),
                imageUrl: serviceForm.imageUrl.trim(),
            };
            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            const data = await res.json();
            if (!res.ok) {
                notify(data.error || "Failed to save service", true);
                return;
            }
            setServiceForm(EMPTY_SERVICE);
            setEditingId(null);
            await refreshData();
            notify(editingId ? "Service updated." : "Service added.");
        } finally {
            setSaving(false);
        }
    }

    async function handleDeleteService(id) {
        if (!confirm("Delete this service?")) return;
        const res = await fetch(`/api/service/${id}`, { method: "DELETE" });
        if (res.ok) {
            await refreshData();
            notify("Service deleted.");
        } else {
            const data = await res.json();
            notify(data.error || "Failed to delete service", true);
        }
    }

    async function handleSaveSettings(e) {
        e.preventDefault();
        setSaving(true);
        notify("");
        try {
            const res = await fetch("/api/settings", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(settings),
            });
            const data = await res.json();
            if (!res.ok) {
                notify(data.error || "Failed to save settings", true);
                return;
            }
            window.dispatchEvent(new Event("site-settings-updated"));
            notify("Site settings saved.");
        } finally {
            setSaving(false);
        }
    }

    async function handleUserUpdate(id, updates) {
        const res = await fetch(`/api/user/${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(updates),
        });
        const data = await res.json();
        if (!res.ok) {
            notify(data.error || "Failed to update user", true);
            return;
        }
        await refreshData();
        notify("User updated.");
    }

    async function handleDeleteUser(id) {
        if (!confirm("Delete this user?")) return;
        const res = await fetch(`/api/user/${id}`, { method: "DELETE" });
        const data = await res.json();
        if (!res.ok) {
            notify(data.error || "Failed to delete user", true);
            return;
        }
        await refreshData();
        notify("User deleted.");
    }

    return (
        <div className="max-w-6xl mx-auto px-4 py-6 sm:py-8">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mb-5 sm:mb-6">Admin Dashboard</h1>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 mb-6">
                <button
                    onClick={() => setTab("services")}
                    className={`flex items-center justify-center sm:justify-start gap-2 px-3 sm:px-4 py-2.5 sm:py-2 rounded-lg text-xs sm:text-sm font-semibold min-h-[42px] ${tab === "services" ? "bg-slate-900 text-white" : "bg-white border border-slate-300"
                        }`}
                >
                    <Wrench className="w-4 h-4 shrink-0" /> Services ({services.length})
                </button>
                <button
                    onClick={() => setTab("packages")}
                    className={`flex items-center justify-center sm:justify-start gap-2 px-3 sm:px-4 py-2.5 sm:py-2 rounded-lg text-xs sm:text-sm font-semibold min-h-[42px] ${tab === "packages" ? "bg-slate-900 text-white" : "bg-white border border-slate-300"
                        }`}
                >
                    <Package className="w-4 h-4 shrink-0" /> Packages ({packages.length})
                </button>
                <button
                    onClick={() => setTab("requests")}
                    className={`flex items-center justify-center sm:justify-start gap-2 px-3 sm:px-4 py-2.5 sm:py-2 rounded-lg text-xs sm:text-sm font-semibold min-h-[42px] ${tab === "requests" ? "bg-slate-900 text-white" : "bg-white border border-slate-300"
                        }`}
                >
                    <Bell className="w-4 h-4 shrink-0" /> Requests ({requests.length})
                    {requests.some((r) => r.status === "pending") && (
                        <span className="bg-amber-500 text-slate-950 text-xs font-bold px-1.5 py-0.5 rounded-full">
                            {requests.filter((r) => r.status === "pending").length}
                        </span>
                    )}
                </button>
                <button
                    onClick={() => setTab("offer")}
                    className={`flex items-center justify-center sm:justify-start gap-2 px-3 sm:px-4 py-2.5 sm:py-2 rounded-lg text-xs sm:text-sm font-semibold min-h-[42px] ${tab === "offer" ? "bg-slate-900 text-white" : "bg-white border border-slate-300"
                        }`}
                >
                    <Sparkles className="w-4 h-4 shrink-0" /> Offer Banner
                </button>
                <button
                    onClick={() => setTab("banks")}
                    className={`flex items-center justify-center sm:justify-start gap-2 px-3 sm:px-4 py-2.5 sm:py-2 rounded-lg text-xs sm:text-sm font-semibold min-h-[42px] ${tab === "banks" ? "bg-slate-900 text-white" : "bg-white border border-slate-300"
                        }`}
                >
                    <Landmark className="w-4 h-4 shrink-0" /> Trusted Banks ({trustedBanks.length})
                </button>
                <button
                    onClick={() => setTab("settings")}
                    className={`flex items-center justify-center sm:justify-start gap-2 px-3 sm:px-4 py-2.5 sm:py-2 rounded-lg text-xs sm:text-sm font-semibold min-h-[42px] ${tab === "settings" ? "bg-slate-900 text-white" : "bg-white border border-slate-300"
                        }`}
                >
                    <Settings className="w-4 h-4 shrink-0" /> Site Settings
                </button>
                <button
                    onClick={() => setTab("users")}
                    className={`flex items-center justify-center sm:justify-start gap-2 px-3 sm:px-4 py-2.5 sm:py-2 rounded-lg text-xs sm:text-sm font-semibold min-h-[42px] ${tab === "users" ? "bg-slate-900 text-white" : "bg-white border border-slate-300"
                        }`}
                >
                    <Users className="w-4 h-4 shrink-0" /> Users ({users.length})
                </button>
            </div>

            {message && <div className="bg-emerald-50 text-emerald-700 p-3 rounded-lg text-sm mb-4">{message}</div>}
            {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-4">{error}</div>}

            {tab === "services" && (
                <div className="grid lg:grid-cols-3 gap-6">
                    <form
                        onSubmit={handleServiceSubmit}
                        className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 space-y-4 h-fit"
                    >
                        <h2 className="font-bold text-lg flex items-center gap-2">
                            <Plus className="w-4 h-4" />
                            {editingId ? "Edit Service" : "Add Service"}
                        </h2>
                        <input
                            type="text"
                            placeholder="Service Title"
                            required
                            className={INPUT_CLASS}
                            value={serviceForm.title}
                            onChange={(e) => setServiceForm({ ...serviceForm, title: e.target.value })}
                        />
                        <select
                            className={INPUT_CLASS}
                            value={serviceForm.category}
                            onChange={(e) => setServiceForm({ ...serviceForm, category: e.target.value })}
                        >
                            {CATEGORIES.map((cat) => (
                                <option key={cat} value={cat}>
                                    {cat}
                                </option>
                            ))}
                        </select>
                        <textarea
                            placeholder="Description"
                            required
                            rows={3}
                            className={INPUT_CLASS}
                            value={serviceForm.description}
                            onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })}
                        />
                        <input
                            type="text"
                            placeholder="Price note (e.g. Starting Rs. 1500)"
                            className={INPUT_CLASS}
                            value={serviceForm.priceNote}
                            onChange={(e) => setServiceForm({ ...serviceForm, priceNote: e.target.value })}
                        />
                        <div className="space-y-2">
                            <label className="flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                                <Upload className="w-4 h-4" />
                                {uploading ? "Uploading..." : "Upload Image"}
                                <input type="file" accept="image/*" className="hidden" onChange={handleServiceImage} />
                            </label>
                            <input
                                type="text"
                                placeholder="Or paste Image URL (https://...)"
                                required
                                className={INPUT_CLASS}
                                value={serviceForm.imageUrl}
                                onChange={(e) =>
                                    setServiceForm({
                                        ...serviceForm,
                                        imageUrl: e.target.value,
                                        imagePublicId: "",
                                    })
                                }
                            />
                        </div>
                        <label className="flex items-center gap-2 text-sm text-slate-700">
                            <input
                                type="checkbox"
                                checked={serviceForm.isFeatured}
                                onChange={(e) => setServiceForm({ ...serviceForm, isFeatured: e.target.checked })}
                            />
                            Featured service
                        </label>
                        <div className="flex gap-2">
                            <button
                                disabled={saving || uploading}
                                className="flex-1 bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2 rounded-lg text-sm"
                            >
                                {saving ? "Saving..." : editingId ? "Update" : "Add Service"}
                            </button>
                            {editingId && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setEditingId(null);
                                        setServiceForm(EMPTY_SERVICE);
                                    }}
                                    className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                                >
                                    Cancel
                                </button>
                            )}
                        </div>
                    </form>

                    <div className="lg:col-span-2 space-y-3">
                        {services.length === 0 ? (
                            <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-slate-500 text-sm">
                                No services yet. Add your first service using the form.
                            </div>
                        ) : (
                            services.map((s) => (
                                <div
                                    key={s._id}
                                    className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4"
                                >
                                    <div className="min-w-0">
                                        <span className="text-xs font-semibold text-amber-600">{s.category}</span>
                                        <h3 className="font-bold text-slate-900 break-words">{s.title}</h3>
                                        <p className="text-sm text-slate-600 break-words">{s.description}</p>
                                        <p className="text-xs text-slate-400 mt-1">{s.priceNote}</p>
                                    </div>
                                    <div className="flex gap-2 shrink-0">
                                        <button
                                            onClick={() => {
                                                setEditingId(s._id);
                                                setServiceForm({
                                                    title: s.title,
                                                    category: s.category,
                                                    description: s.description,
                                                    imageUrl: s.imageUrl,
                                                    imagePublicId: s.imagePublicId || "",
                                                    priceNote: s.priceNote || "Ask on WhatsApp",
                                                    isFeatured: Boolean(s.isFeatured),
                                                });
                                            }}
                                            className="p-2.5 sm:p-2 border border-slate-300 rounded-lg hover:bg-slate-100"
                                            title="Edit"
                                        >
                                            <Pencil className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => handleDeleteService(s._id)}
                                            className="p-2.5 sm:p-2 border border-red-200 text-red-600 rounded-lg hover:bg-red-50"
                                            title="Delete"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}

            {tab === "packages" && (
                <AdminPackagesTab
                    services={services}
                    packages={packages}
                    onRefresh={refreshData}
                    onNotify={notify}
                />
            )}

            {tab === "requests" && (
                <AdminRequestsTab
                    requests={requests}
                    defaultWhatsApp={settings.whatsappNumber}
                    onRefresh={refreshData}
                    onNotify={notify}
                />
            )}

            {tab === "offer" && (
                <AdminOfferTab
                    key={offer?._id || "new-offer"}
                    initialOffer={offer}
                    defaultWhatsApp={settings.whatsappNumber}
                    onRefresh={refreshData}
                    onNotify={notify}
                />
            )}

            {tab === "banks" && (
                <AdminTrustedBanksTab
                    banks={trustedBanks}
                    onRefresh={refreshData}
                    onNotify={notify}
                />
            )}

            {tab === "settings" && (
                <form
                    onSubmit={handleSaveSettings}
                    className="max-w-2xl bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 space-y-4"
                >
                    <input
                        type="text"
                        placeholder="Business Name"
                        className={INPUT_CLASS}
                        value={settings.businessName}
                        onChange={(e) => setSettings({ ...settings, businessName: e.target.value })}
                    />
                    <div className="space-y-2 border border-slate-200 rounded-xl p-3 bg-slate-50/50">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <label className="flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                                <Upload className="w-4 h-4" />
                                {uploading ? "Uploading..." : "Upload Business Logo (Navbar)"}
                                <input type="file" accept="image/*" className="hidden" onChange={handleLogoImage} />
                            </label>
                            {settings.logoUrl && (
                                <button
                                    type="button"
                                    onClick={() => setSettings({ ...settings, logoUrl: "" })}
                                    className="text-xs text-red-600 hover:underline"
                                >
                                    Clear Logo
                                </button>
                            )}
                        </div>
                        <input
                            type="text"
                            placeholder="Business Logo URL (blank = default logo)"
                            className={INPUT_CLASS}
                            value={settings.logoUrl}
                            onChange={(e) => setSettings({ ...settings, logoUrl: e.target.value })}
                        />
                        {settings.logoUrl && (
                            <div className="relative w-14 h-14 rounded-lg border border-slate-200 bg-slate-900 overflow-hidden">
                                <SafeImage
                                    src={settings.logoUrl}
                                    alt="Business Logo Preview"
                                    fill
                                    sizes="56px"
                                    className="object-contain p-1"
                                />
                            </div>
                        )}
                    </div>
                    <input
                        type="text"
                        placeholder="WhatsApp Number (e.g. 9779800000000)"
                        className={INPUT_CLASS}
                        value={settings.whatsappNumber}
                        onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
                    />
                    <input
                        type="text"
                        placeholder="Hero Title"
                        className={INPUT_CLASS}
                        value={settings.heroTitle}
                        onChange={(e) => setSettings({ ...settings, heroTitle: e.target.value })}
                    />
                    <textarea
                        placeholder="Hero Subtitle"
                        rows={2}
                        className={INPUT_CLASS}
                        value={settings.heroSubtitle}
                        onChange={(e) => setSettings({ ...settings, heroSubtitle: e.target.value })}
                    />
                    <input
                        type="text"
                        placeholder="Shop Address"
                        className={INPUT_CLASS}
                        value={settings.address}
                        onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                    />
                    <div className="space-y-2">
                        <label className="flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                            <Upload className="w-4 h-4" />
                            {uploading ? "Uploading..." : "Upload Hero Image"}
                            <input type="file" accept="image/*" className="hidden" onChange={handleHeroImage} />
                        </label>
                        <input
                            type="text"
                            placeholder="Hero Image URL (https://...)"
                            className={INPUT_CLASS}
                            value={settings.heroImageUrl}
                            onChange={(e) => setSettings({ ...settings, heroImageUrl: e.target.value })}
                        />
                    </div>
                    <button
                        disabled={saving || uploading}
                        className="w-full sm:w-auto bg-slate-900 hover:bg-slate-800 text-white font-semibold px-6 py-2.5 rounded-lg text-sm min-h-[44px]"
                    >
                        {saving ? "Saving..." : "Save Settings"}
                    </button>
                </form>
            )}

            {tab === "users" && (
                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                    {/* Mobile Card List (Android / Small Screens) */}
                    <div className="md:hidden divide-y divide-slate-100">
                        {users.map((u) => (
                            <div key={u._id} className="p-4 space-y-2.5">
                                <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                        <p className="font-bold text-slate-900 truncate">{u.name}</p>
                                        <p className="text-xs text-slate-600 break-all">{u.email}</p>
                                    </div>
                                    <span
                                        className={`text-xs font-semibold px-2 py-0.5 rounded-full shrink-0 ${
                                            u.isBlocked
                                                ? "bg-red-100 text-red-700"
                                                : "bg-emerald-100 text-emerald-700"
                                        }`}
                                    >
                                        {u.isBlocked ? "Blocked" : "Active"}
                                    </span>
                                </div>

                                <div className="flex flex-wrap gap-2 text-xs text-slate-500">
                                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium capitalize">
                                        {u.role}
                                    </span>
                                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 capitalize">
                                        {u.provider || "credentials"}
                                    </span>
                                    {u.createdAt && (
                                        <span className="py-0.5">
                                            Joined {new Date(u.createdAt).toLocaleDateString()}
                                        </span>
                                    )}
                                </div>

                                <div className="flex flex-wrap gap-2 pt-1">
                                    <button
                                        onClick={() =>
                                            handleUserUpdate(u._id, { role: u.role === "admin" ? "user" : "admin" })
                                        }
                                        className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-xs font-medium hover:bg-slate-50 min-h-[38px]"
                                    >
                                        {u.role === "admin" ? "Make User" : "Make Admin"}
                                    </button>
                                    <button
                                        onClick={() => handleUserUpdate(u._id, { isBlocked: !u.isBlocked })}
                                        className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-xs font-medium hover:bg-slate-50 min-h-[38px]"
                                    >
                                        {u.isBlocked ? "Unblock" : "Block"}
                                    </button>
                                    <button
                                        onClick={() => handleDeleteUser(u._id)}
                                        className="px-3 py-2 border border-red-200 text-red-600 rounded-lg text-xs font-medium hover:bg-red-50 min-h-[38px]"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Desktop Table (Windows / Tablet Landscape) */}
                    <div className="hidden md:block overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                                <tr>
                                    <th className="p-3">Name</th>
                                    <th className="p-3">Email</th>
                                    <th className="p-3">Provider</th>
                                    <th className="p-3">Role</th>
                                    <th className="p-3">Status</th>
                                    <th className="p-3">Created</th>
                                    <th className="p-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map((u) => (
                                    <tr key={u._id} className="border-b border-slate-100">
                                        <td className="p-3 font-medium">{u.name}</td>
                                        <td className="p-3 text-slate-600">{u.email}</td>
                                        <td className="p-3 capitalize text-slate-500">{u.provider || "credentials"}</td>
                                        <td className="p-3 capitalize">{u.role}</td>
                                        <td className="p-3">{u.isBlocked ? "Blocked" : "Active"}</td>
                                        <td className="p-3 whitespace-nowrap">
                                            {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "-"}
                                        </td>
                                        <td className="p-3 text-right space-x-2 whitespace-nowrap">
                                            <button
                                                onClick={() =>
                                                    handleUserUpdate(u._id, { role: u.role === "admin" ? "user" : "admin" })
                                                }
                                                className="px-2.5 py-1 border border-slate-300 rounded text-xs hover:bg-slate-50"
                                            >
                                                {u.role === "admin" ? "Make User" : "Make Admin"}
                                            </button>
                                            <button
                                                onClick={() => handleUserUpdate(u._id, { isBlocked: !u.isBlocked })}
                                                className="px-2.5 py-1 border border-slate-300 rounded text-xs hover:bg-slate-50"
                                            >
                                                {u.isBlocked ? "Unblock" : "Block"}
                                            </button>
                                            <button
                                                onClick={() => handleDeleteUser(u._id)}
                                                className="px-2.5 py-1 border border-red-200 text-red-600 rounded text-xs hover:bg-red-50"
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
