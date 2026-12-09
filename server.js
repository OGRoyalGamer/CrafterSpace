const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 5000;
const DB_FILE = path.join(__dirname, "crafterspace_db.json");

app.use(cors());
app.use(express.json({ limit: "15mb" }));

function loadDb() {
    if (!fs.existsSync(DB_FILE)) {
        const initial = {
            users: {},
            usernames: {},
            communityPosts: [],
            smpPosts: []
        };
        fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2));
        return initial;
    }
    try {
        const parsed = JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
        if (!parsed.usernames) parsed.usernames = {};
        if (!parsed.users) parsed.users = {};
        if (!Array.isArray(parsed.communityPosts)) parsed.communityPosts = [];
        if (!Array.isArray(parsed.smpPosts)) parsed.smpPosts = [];
        return parsed;
    } catch {
        return { users: {}, usernames: {}, communityPosts: [], smpPosts: [] };
    }
}

function saveDb(data) {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

function normalizeEmail(email) {
    return String(email || "").trim().toLowerCase();
}

function normalizeUsername(uname) {
    return String(uname || "").trim().toLowerCase().replace(/^@+/, "");
}

function ensureUserRecord(db, email, fallbackName = "Rehan", fallbackPhoto = "") {
    const cleanEmail = normalizeEmail(email);
    if (!cleanEmail) return null;

    if (!db.users[cleanEmail]) {
        db.users[cleanEmail] = {
            email: cleanEmail,
            profile: {
                name: fallbackName || "Rehan",
                username: "",
                photo: fallbackPhoto || ""
            },
            savedPngs: [],
            savedMods: [],
            updatedAt: Date.now()
        };
    }
    return db.users[cleanEmail];
}

// Health check
app.get("/", (req, res) => {
    res.json({ ok: true, service: "CrafterSpace Backend Running" });
});

// Check username availability
app.get("/api/username/check", (req, res) => {
    const cleanUsername = normalizeUsername(req.query.username);
    const cleanEmail = normalizeEmail(req.query.email);

    if (!cleanUsername || cleanUsername.length < 3) {
        return res.json({ available: false, message: "Minimum 3 characters required" });
    }

    const db = loadDb();
    const ownerEmail = db.usernames[cleanUsername];

    if (ownerEmail && ownerEmail !== cleanEmail) {
        return res.json({ available: false, message: "Username already taken" });
    }

    res.json({ available: true, username: cleanUsername });
});

// Save unique username for logged-in email
app.post("/api/username", (req, res) => {
    const { email, username } = req.body || {};
    const cleanEmail = normalizeEmail(email);
    const cleanUsername = normalizeUsername(username);

    if (!cleanEmail) {
        return res.status(400).json({ error: "Google ya Email se login karke username save karein" });
    }
    if (!/^[a-z0-9_]{3,20}$/.test(cleanUsername)) {
        return res.status(400).json({ error: "Sirf a-z, 0-9 aur _ use karein (3-20 chars)" });
    }

    const db = loadDb();
    const existingOwner = db.usernames[cleanUsername];

    if (existingOwner && existingOwner !== cleanEmail) {
        return res.status(409).json({ error: "Username already taken" });
    }

    const userRecord = ensureUserRecord(db, cleanEmail);
    const oldUsername = normalizeUsername(userRecord.profile.username);
    if (oldUsername && oldUsername !== cleanUsername && db.usernames[oldUsername] === cleanEmail) {
        delete db.usernames[oldUsername];
    }

    db.usernames[cleanUsername] = cleanEmail;
    userRecord.profile.username = cleanUsername;
    userRecord.updatedAt = Date.now();
    saveDb(db);

    res.json({ ok: true, username: cleanUsername, user: userRecord });
});

// Login / Sync user profile + saved data by email
app.post("/api/auth/session", (req, res) => {
    const { email, displayName, photoURL } = req.body || {};
    const cleanEmail = normalizeEmail(email);
    if (!cleanEmail) {
        return res.status(400).json({ error: "Valid email is required" });
    }

    const db = loadDb();
    const userRecord = ensureUserRecord(db, cleanEmail, displayName, photoURL);

    if (displayName && (!userRecord.profile.name || userRecord.profile.name === "Rehan")) {
        userRecord.profile.name = displayName;
    }
    if (photoURL && !userRecord.profile.photo) {
        userRecord.profile.photo = photoURL;
    }
    userRecord.updatedAt = Date.now();
    saveDb(db);

    res.json({
        user: userRecord,
        communityPosts: db.communityPosts,
        smpPosts: db.smpPosts
    });
});

// Get full user state + feeds
app.get("/api/user-data", (req, res) => {
    const cleanEmail = normalizeEmail(req.query.email);
    const db = loadDb();
    const userRecord = cleanEmail ? ensureUserRecord(db, cleanEmail) : null;
    if (userRecord) saveDb(db);

    res.json({
        user: userRecord,
        communityPosts: db.communityPosts,
        smpPosts: db.smpPosts
    });
});

// Save profile + saved PNGs + saved Mods under user's email
app.put("/api/user-data", (req, res) => {
    const { email, profile, savedPngs, savedMods } = req.body || {};
    const cleanEmail = normalizeEmail(email);
    if (!cleanEmail) {
        return res.status(400).json({ error: "Email is required to save user data" });
    }

    const db = loadDb();
    const userRecord = ensureUserRecord(db, cleanEmail);

    if (profile && typeof profile === "object") {
        userRecord.profile = {
            name: String(profile.name || userRecord.profile.name || "Rehan").trim() || "Rehan",
            username: normalizeUsername(profile.username || userRecord.profile.username || ""),
            photo: typeof profile.photo === "string" ? profile.photo : userRecord.profile.photo
        };
    }
    if (Array.isArray(savedPngs)) {
        userRecord.savedPngs = savedPngs;
    }
    if (Array.isArray(savedMods)) {
        userRecord.savedMods = savedMods;
    }
    userRecord.updatedAt = Date.now();
    saveDb(db);

    res.json({ ok: true, user: userRecord });
});

// Create post (Community or Royal SMP) tied to user's email
app.post("/api/posts/:feed", (req, res) => {
    const feedKey = req.params.feed === "smp" ? "smpPosts" : "communityPosts";
    const { post, userEmail } = req.body || {};
    if (!post || !post.title || !post.photo) {
        return res.status(400).json({ error: "Post title and photo are required" });
    }

    const db = loadDb();
    const cleanEmail = normalizeEmail(userEmail || post.authorEmail);
    if (cleanEmail) {
        ensureUserRecord(db, cleanEmail, post.authorName, post.authorPhoto);
    }

    const newPost = {
        ...post,
        id: Number(post.id) || Date.now(),
        authorEmail: cleanEmail || post.authorEmail || "",
        createdAt: Number(post.createdAt) || Date.now(),
        likesCount: Number(post.likesCount) || 0,
        likedByMe: Boolean(post.likedByMe),
        commentsOpen: Boolean(post.commentsOpen),
        comments: Array.isArray(post.comments) ? post.comments : []
    };

    db[feedKey].unshift(newPost);
    saveDb(db);

    res.status(201).json({ ok: true, post: newPost, posts: db[feedKey] });
});

// Update / Like / Comment / Edit post
app.patch("/api/posts/:feed/:postId", (req, res) => {
    const feedKey = req.params.feed === "smp" ? "smpPosts" : "communityPosts";
    const postId = Number(req.params.postId);
    const updates = req.body || {};

    const db = loadDb();
    const idx = db[feedKey].findIndex((p) => Number(p.id) === postId);
    if (idx === -1) {
        return res.status(404).json({ error: "Post not found" });
    }

    db[feedKey][idx] = {
        ...db[feedKey][idx],
        ...updates,
        id: postId
    };
    saveDb(db);

    res.json({ ok: true, post: db[feedKey][idx], posts: db[feedKey] });
});

// Delete post
app.delete("/api/posts/:feed/:postId", (req, res) => {
    const feedKey = req.params.feed === "smp" ? "smpPosts" : "communityPosts";
    const postId = Number(req.params.postId);

    const db = loadDb();
    db[feedKey] = db[feedKey].filter((p) => Number(p.id) !== postId);
    saveDb(db);

    res.json({ ok: true, posts: db[feedKey] });
});

app.listen(PORT, () => {
    console.log(`CrafterSpace backend running at http://localhost:${PORT}`);
});
