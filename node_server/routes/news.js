import express from "express";
import axios from "axios";

const router = express.Router();

const cache = {};
const TTL_MS = 90 * 1000;

const get = k => (cache[k] && (Date.now() - cache[k].t < TTL_MS) ? cache[k].data : null);
const set = (k, data) => (cache[k] = { t: Date.now(), data });

const http = axios.create({ baseURL: "https://newsapi.org/v2", timeout: 12000 });

router.get("/top-headlines", async (req, res) => {
    try {
        const country = String(req.query.country || "in").toLowerCase();
        const category = String(req.query.category || "general").toLowerCase();
        const page = Number(req.query.page || 1);
        const pageSize = Math.min(Number(req.query.pageSize || 20), 50);
        const q = req.query.q ? String(req.query.q) : undefined;

        const key = `th:${country}:${category}:${page}:${pageSize}:${q || ""}`;
        const hit = get(key);
        if (hit) return res.json(hit);

        const r = await http.get("/top-headlines", {
            params: {
                apiKey: process.env.NEWSAPI_KEY, // <-- must be set
                country,
                category,
                page,
                pageSize,
                q,
            },
        });

        const items = (r.data.articles || []).map((a, idx) => ({
            id: a.url || String(idx),
            title: a.title || "Untitled",
            source: a.source?.name || "Unknown",
            timestamp: a.publishedAt || new Date().toISOString(), // ISO string
            category: category.charAt(0).toUpperCase() + category.slice(1),
            image: a.urlToImage || undefined,
            url: a.url || undefined,
        }));

        const payload = { totalResults: r.data.totalResults || items.length, items };
        set(key, payload);
        res.json(payload);
    } catch (err) {
        const status = err?.response?.status || 502;
        console.error("NewsAPI error:", status, err?.response?.data || err.message);
        res.status(status).json({ message: "Failed to load news" });
    }
});

export default router;
