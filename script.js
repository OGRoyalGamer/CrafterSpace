// <---- Ye yaha se aap edit karke mods ke links aur photos daal sakte hai ---->
const MINECRAFT_MODS_LIST = [
    {
        id: "sodium",
        title: "Sodium",
        description: "Fast rendering engine for Minecraft with higher FPS.",
        category: "Fabric",
        versions: ["1.21.4", "1.21.1", "1.20.1"],
        photo: "crafting-table.png",
        modrinthUrl: "https://modrinth.com/mod/sodium"
    },
    {
        id: "iris-shaders",
        title: "Iris Shaders",
        description: "Shader pack loader compatible with Minecraft shaders.",
        category: "Shader",
        versions: ["1.21.4", "1.21.1", "1.20.1"],
        photo: "trial_key.png",
        modrinthUrl: "https://modrinth.com/mod/iris"
    },
    {
        id: "jei-forge",
        title: "Just Enough Items (Example)",
        description: "Recipe and item viewer for Forge modpacks.",
        category: "Forge",
        versions: ["1.20.1", "1.19.2"],
        photo: "anvil.png",
        modrinthUrl: "https://modrinth.com/mods?f=categories:forge"
    },
    {
        id: "vanilla-tweaks-pack",
        title: "Clean UI Resource Pack",
        description: "Minimalist visual tweaks and clean item textures.",
        category: "Resource Pack",
        versions: ["1.21.4", "1.21.1", "1.20.1", "1.19.2"],
        photo: "chest.png",
        modrinthUrl: "https://modrinth.com/resourcepacks"
    },
    {
        id: "datapack-example",
        title: "Multiplayer Sleep Data Pack",
        description: "Lightweight survival data pack for multiplayer servers.",
        category: "Data Pack",
        versions: ["1.21.4", "1.21.1"],
        photo: "furnace.png",
        modrinthUrl: "https://modrinth.com/datapacks"
    }
];

const BACKEND_URL = "http://localhost:5000";

const firebaseConfig = {
    apiKey: "AIzaSyBnJjoIqvSA_FdJ9PeTHY3kQCRPDaUJOhw",
    authDomain: "crafterspace-41a41.firebaseapp.com",
    projectId: "crafterspace-41a41",
    storageBucket: "crafterspace-41a41.firebasestorage.app",
    messagingSenderId: "173170761662",
    appId: "1:173170761662:web:5249c33a3aee0e943ba3ef",
    measurementId: "G-25F7HMV589"
};

const PROFILE_KEY = "crafterspace_profile_v1";
const SAVED_PNGS_KEY = "crafterspace_saved_pngs_v1";
const SAVED_MODS_KEY = "crafterspace_saved_mods_v1";
const COMMUNITY_POSTS_KEY = "crafterspace_community_posts_v1";
const SMP_POSTS_KEY = "crafterspace_royalsmp_posts_v1";

function loadData(key, fallback) {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
        return fallback;
    }
}

function saveData(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch (err) {
        return false;
    }
}

function escText(str) {
    return String(str || "")
        .split("&").join("&")
        .split("<").join("<")
        .split(">").join(">")
        .split('"').join("");
}

function initialsOf(name) {
    const clean = String(name || "CS").trim();
    return (clean.slice(0, 2) || "CS").toUpperCase();
}

// Theme Controls
function updateThemeUI(isLight) {
    const lightBtn = document.getElementById("lightModeBtn");
    const darkBtn = document.getElementById("darkModeBtn");
    if (lightBtn) lightBtn.classList.toggle("active", Boolean(isLight));
    if (darkBtn) darkBtn.classList.toggle("active", !isLight);
}

function setLightMode() {
    document.body.classList.add("light-mode");
    updateThemeUI(true);
}

function setDarkMode() {
    document.body.classList.remove("light-mode");
    updateThemeUI(false);
}

function toggleDarkMode() {
    const isLight = document.body.classList.toggle("light-mode");
    updateThemeUI(isLight);
}

// Login Modal Structure Controls
let isRegisterMode = false;

function toggleAuthMode() {
    isRegisterMode = !isRegisterMode;
    const submitBtn = document.getElementById("emailSubmitBtn");
    const toggleBtn = document.getElementById("toggleAuthModeBtn");
    const errEl = document.getElementById("authErrorMsg");
    if (errEl) errEl.textContent = "";
    if (submitBtn) submitBtn.textContent = isRegisterMode ? "Create Account with Email" : "Sign In with Email";
    if (toggleBtn) toggleBtn.textContent = isRegisterMode ? "Already have an account? Sign In" : "New user? Create Account";
}

function openLoginModal() {
    const modal = document.getElementById("loginModal");
    if (!modal) return;
    const errEl = document.getElementById("authErrorMsg");
    if (errEl) errEl.textContent = "";
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
}

function closeLoginModal() {
    const modal = document.getElementById("loginModal");
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
}

// Sidebar Controls
function syncMenuState() {
    const menu = document.getElementById("sideMenu");
    const main = document.getElementById("mainContent");
    const openBtn = document.getElementById("openBarBtn");
    const isOpen = Boolean(menu && menu.classList.contains("open"));

    if (main) main.classList.toggle("menu-open", isOpen);
    if (openBtn) openBtn.classList.toggle("visible", !isOpen);
}

function openMenu() {
    const menu = document.getElementById("sideMenu");
    if (!menu) return;
    menu.classList.add("open");
    syncMenuState();
}

function closeMenu() {
    const menu = document.getElementById("sideMenu");
    if (!menu) return;
    menu.classList.remove("open");
    syncMenuState();
}

function toggleMenu() {
    const menu = document.getElementById("sideMenu");
    if (!menu) return;
    if (menu.classList.contains("open")) {
        closeMenu();
    } else {
        openMenu();
    }
}

// Profile State
const savedProfile = loadData(PROFILE_KEY, null);
let profile = {
    name: (savedProfile && savedProfile.name) || "Rehan",
    username: (savedProfile && savedProfile.username) || "",
    photo: (savedProfile && savedProfile.photo) || ""
};

function renderAuthorHeaders() {
    const displayName = profile.name || "Rehan";
    const avatarMarkup = profile.photo
        ? `<img src="${profile.photo}" alt="${escText(displayName)}">`
        : initialsOf(displayName);

    const cAvatar = document.getElementById("communityHeaderAvatar");
    const cName = document.getElementById("communityHeaderName");
    const sAvatar = document.getElementById("smpHeaderAvatar");
    const sName = document.getElementById("smpHeaderName");

    if (cAvatar) cAvatar.innerHTML = avatarMarkup;
    if (cName) cName.textContent = displayName;
    if (sAvatar) sAvatar.innerHTML = avatarMarkup;
    if (sName) sName.textContent = displayName;
}

function renderProfile() {
    const displayName = profile.name || "Rehan";
    const avatarMarkup = profile.photo
        ? `<img src="${profile.photo}" alt="Profile Photo">`
        : initialsOf(displayName);

    const menuAvatar = document.getElementById("menuProfileAvatar");
    const menuName = document.getElementById("menuProfileName");
    const previewBox = document.getElementById("profilePreviewBox");
    const nameInput = document.getElementById("profileNameInput");
    const usernameInput = document.getElementById("profileUsernameInput");

    if (menuAvatar) menuAvatar.innerHTML = avatarMarkup;
    if (menuName) menuName.textContent = displayName;
    if (previewBox) previewBox.innerHTML = avatarMarkup;
    if (nameInput && document.activeElement !== nameInput) {
        nameInput.value = displayName;
    }
    if (usernameInput && document.activeElement !== usernameInput) {
        usernameInput.value = profile.username || "";
    }

    renderAuthorHeaders();
}

// Unique Username Check & Save
let usernameCheckTimer = null;

function cleanUsernameInput(val) {
    return String(val || "").trim().toLowerCase().replace(/^@+/, "").replace(/[^a-z0-9_]/g, "");
}

function setUsernameStatus(text, type) {
    const el = document.getElementById("usernameStatusMsg");
    if (!el) return;
    el.textContent = text || "";
    el.classList.remove("taken", "available");
    if (type) el.classList.add(type);
}

function handleUsernameInput(rawVal) {
    const cleaned = cleanUsernameInput(rawVal);
    const input = document.getElementById("profileUsernameInput");
    if (input && input.value !== cleaned) input.value = cleaned;

    clearTimeout(usernameCheckTimer);
    if (!cleaned) {
        setUsernameStatus("", "");
        return;
    }
    if (cleaned.length < 3) {
        setUsernameStatus("Kam se kam 3 characters likhein.", "");
        return;
    }

    usernameCheckTimer = setTimeout(async () => {
        const email = getActiveUserEmail();
        try {
            const res = await fetch(`${BACKEND_URL}/api/username/check?username=${encodeURIComponent(cleaned)}&email=${encodeURIComponent(email)}`);
            const data = await res.json();
            if (!data.available) {
                setUsernameStatus("Username already taken", "taken");
            } else {
                setUsernameStatus(`@${cleaned} available hai`, "available");
            }
        } catch {
            const map = loadData("crafterspace_taken_usernames_v1", {});
            const key = email || "guest_local";
            const takenLocally = Object.entries(map).some(([k, u]) => u === cleaned && k !== key);
            setUsernameStatus(takenLocally ? "Username already taken" : `@${cleaned} available hai`, takenLocally ? "taken" : "available");
        }
    }, 250);
}

async function saveProfileUsername() {
    const input = document.getElementById("profileUsernameInput");
    const cleaned = cleanUsernameInput(input ? input.value : "");
    const email = getActiveUserEmail();

    if (cleaned.length < 3) {
        setUsernameStatus("Username kam se kam 3 characters ka hona chahiye.", "taken");
        return;
    }

    try {
        const res = await fetch(`${BACKEND_URL}/api/username`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, username: cleaned })
        });
        const data = await res.json();
        if (!res.ok) {
            setUsernameStatus(data.error || "Username already taken", "taken");
            return;
        }
        profile.username = cleaned;
        saveData(PROFILE_KEY, profile);
        setUsernameStatus(`Saved: @${cleaned}`, "available");
    } catch {
        const map = loadData("crafterspace_taken_usernames_v1", {});
        const key = email || "guest_local";
        const alreadyUsedByOther = Object.entries(map).some(([k, u]) => u === cleaned && k !== key);
        if (alreadyUsedByOther) {
            setUsernameStatus("Username already taken", "taken");
            return;
        }
        map[key] = cleaned;
        saveData("crafterspace_taken_usernames_v1", map);
        profile.username = cleaned;
        saveData(PROFILE_KEY, profile);
        setUsernameStatus(`Saved locally: @${cleaned}`, "available");
    }
}

// Saved PNGs & Saved Mods State
let savedPngs = Array.isArray(loadData(SAVED_PNGS_KEY, [])) ? loadData(SAVED_PNGS_KEY, []) : [];
let savedMods = Array.isArray(loadData(SAVED_MODS_KEY, [])) ? loadData(SAVED_MODS_KEY, []) : [];

let authInstance = null;
let currentAuthUser = null;

function getActiveUserEmail() {
    return (currentAuthUser && currentAuthUser.email) ? currentAuthUser.email.trim().toLowerCase() : "";
}

async function syncUserDataToBackend() {
    saveData(PROFILE_KEY, profile);
    saveData(SAVED_PNGS_KEY, savedPngs);
    saveData(SAVED_MODS_KEY, savedMods);

    const email = getActiveUserEmail();
    if (!email) return;

    try {
        await fetch(`${BACKEND_URL}/api/user-data`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email,
                profile,
                savedPngs,
                savedMods
            })
        });
    } catch {
        // Offline fallback
    }
}

async function loadSessionFromBackend(user) {
    const email = (user && user.email) ? user.email.trim().toLowerCase() : "";
    try {
        const res = await fetch(`${BACKEND_URL}/api/auth/session`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email,
                displayName: (user && user.displayName) || profile.name || "Rehan",
                photoURL: (user && user.photoURL) || ""
            })
        });
        if (!res.ok) return;
        const data = await res.json();

        if (data.user) {
            if (data.user.profile) {
                profile = {
                    name: data.user.profile.name || (user && user.displayName) || "Rehan",
                    username: data.user.profile.username || "",
                    photo: data.user.profile.photo || (user && user.photoURL) || ""
                };
                saveData(PROFILE_KEY, profile);
            }
            if (Array.isArray(data.user.savedPngs)) {
                savedPngs = data.user.savedPngs;
                saveData(SAVED_PNGS_KEY, savedPngs);
            }
            if (Array.isArray(data.user.savedMods)) {
                savedMods = data.user.savedMods;
                saveData(SAVED_MODS_KEY, savedMods);
            }
        }

        if (Array.isArray(data.communityPosts)) {
            feeds.community.posts = data.communityPosts.map(normalizePost);
            saveData(COMMUNITY_POSTS_KEY, feeds.community.posts);
        }
        if (Array.isArray(data.smpPosts)) {
            feeds.smp.posts = data.smpPosts.map(normalizePost);
            saveData(SMP_POSTS_KEY, feeds.smp.posts);
        }

        renderProfile();
        syncPngButtons();
        syncModButtons();
        renderSavedPngs();
        renderSavedMods();
        renderMods();
        renderFeed("community");
        renderFeed("smp");
    } catch {
        // Offline fallback
    }
}

function updateProfileName(value) {
    profile.name = String(value || "").trim() || "Rehan";
    renderProfile();
    syncUserDataToBackend();
}

function triggerProfileUpload() {
    const input = document.getElementById("profilePhotoInput");
    if (input) input.click();
}

function handleProfilePhotoUpload(event) {
    const file = event && event.target && event.target.files && event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function () {
        const img = new Image();
        img.onload = function () {
            const canvas = document.createElement("canvas");
            const size = 160;
            canvas.width = size;
            canvas.height = size;
            const side = Math.min(img.width, img.height);
            canvas.getContext("2d").drawImage(
                img,
                (img.width - side) / 2,
                (img.height - side) / 2,
                side,
                side,
                0,
                0,
                size,
                size
            );
            profile.photo = canvas.toDataURL("image/jpeg", 0.85);
            renderProfile();
            syncUserDataToBackend();
        };
        img.src = reader.result;
    };
    reader.readAsDataURL(file);
    event.target.value = "";
}

function removeProfilePhoto() {
    profile.photo = "";
    renderProfile();
    syncUserDataToBackend();
}

function renderGoogleStatus() {
    const pill = document.getElementById("profileGoogleStatus");
    const emailEl = document.getElementById("profileGoogleEmail");
    const logoutBtn = document.getElementById("profileGoogleLogoutBtn");
    const loginTopBtn = document.getElementById("loginOpenBtn");

    if (currentAuthUser && currentAuthUser.email) {
        const providerLabel = currentAuthUser.providerData &&
            currentAuthUser.providerData[0] &&
            currentAuthUser.providerData[0].providerId === "google.com"
            ? "Google Connected"
            : "Email Account Connected";

        if (pill) {
            pill.textContent = providerLabel;
            pill.classList.add("connected");
        }
        if (emailEl) {
            emailEl.textContent = "Email: " + currentAuthUser.email;
        }
        if (logoutBtn) logoutBtn.hidden = false;
        if (loginTopBtn) loginTopBtn.textContent = currentAuthUser.email.split("@")[0];
    } else {
        if (pill) {
            pill.textContent = "Not Signed In";
            pill.classList.remove("connected");
        }
        if (emailEl) {
            emailEl.textContent = "Email: Not signed in";
        }
        if (logoutBtn) logoutBtn.hidden = true;
        if (loginTopBtn) loginTopBtn.textContent = "Login";
    }
}

function initFirebaseAuth() {
    if (typeof window.firebase === "undefined") return;
    if (!firebase.apps.length) {
        firebase.initializeApp(firebaseConfig);
    }
    authInstance = firebase.auth();

    authInstance.onAuthStateChanged(function (user) {
        currentAuthUser = user || null;
        if (user) {
            loadSessionFromBackend(user);
        } else {
            loadSessionFromBackend(null);
        }
        renderGoogleStatus();
    });
}

function signInWithGoogle() {
    if (!authInstance) initFirebaseAuth();
    if (!authInstance) {
        alert("Firebase SDK load nahi hua.");
        return;
    }

    const provider = new firebase.auth.GoogleAuthProvider();
    authInstance
        .signInWithPopup(provider)
        .then(function (result) {
            currentAuthUser = result.user || null;
            renderGoogleStatus();
            closeLoginModal();
        })
        .catch(function (err) {
            if (err && err.code !== "auth/popup-closed-by-user") {
                const errEl = document.getElementById("authErrorMsg");
                if (errEl) errEl.textContent = err.message || "Google sign-in failed";
            }
        });
}

function handleEmailAuthSubmit(event) {
    event.preventDefault();
    if (!authInstance) initFirebaseAuth();

    const emailInput = document.getElementById("loginEmail");
    const passInput = document.getElementById("loginPassword");
    const errEl = document.getElementById("authErrorMsg");

    const email = emailInput ? emailInput.value.trim() : "";
    const password = passInput ? passInput.value : "";

    if (!email || password.length < 6) {
        if (errEl) errEl.textContent = "Valid email aur kam se kam 6 characters ka password daalein.";
        return;
    }

    if (errEl) errEl.textContent = "";

    const actionPromise = isRegisterMode
        ? authInstance.createUserWithEmailAndPassword(email, password)
        : authInstance.signInWithEmailAndPassword(email, password);

    actionPromise
        .then(function (cred) {
            currentAuthUser = cred.user || null;
            if (!profile.name || profile.name === "Rehan") {
                profile.name = email.split("@")[0];
            }
            renderGoogleStatus();
            closeLoginModal();
            if (emailInput) emailInput.value = "";
            if (passInput) passInput.value = "";
        })
        .catch(function (err) {
            if (errEl) errEl.textContent = err.message || "Authentication failed";
        });
}

function signOutGoogle() {
    if (!authInstance) return;
    authInstance.signOut().then(function () {
        currentAuthUser = null;
        renderGoogleStatus();
    });
}

function updateCounts() {
    const pngBadge = document.getElementById("savedCountBadge");
    const modBadge = document.getElementById("savedModsCountBadge");
    const menuSub = document.getElementById("menuSavedCount");

    if (pngBadge) pngBadge.textContent = `${savedPngs.length} items`;
    if (modBadge) modBadge.textContent = `${savedMods.length} mods`;
    if (menuSub) menuSub.textContent = `${savedPngs.length} saved PNGs • ${savedMods.length} mods`;
}

function syncPngButtons() {
    const ids = new Set(savedPngs.map((x) => x.id));
    document.querySelectorAll("#pngGrid .card").forEach((card) => {
        const btn = card.querySelector(".save-png-btn");
        if (!btn) return;
        const isSaved = ids.has(card.dataset.id);
        btn.classList.toggle("saved", isSaved);
        btn.textContent = isSaved ? "♥" : "♡";
    });
}

function syncModButtons() {
    const ids = new Set(savedMods.map((x) => x.id));
    document.querySelectorAll(".save-mod-btn").forEach((btn) => {
        const isSaved = ids.has(btn.dataset.modId);
        btn.classList.toggle("saved", isSaved);
        btn.textContent = isSaved ? "♥" : "♡";
    });
}

function openPngPopup(imgSrc, titleText) {
    const popup = document.getElementById("popup");
    const popupImg = document.getElementById("popupImg");
    const popupTitle = document.getElementById("popupTitle");
    const downloadBtn = document.getElementById("downloadBtn");
    if (!popup || !popupImg || !popupTitle || !downloadBtn) return;

    popup.style.display = "flex";
    popupImg.src = imgSrc;
    popupTitle.textContent = titleText;
    downloadBtn.href = imgSrc;
    downloadBtn.setAttribute("download", `${titleText}.png`);
}

function renderSavedPngs() {
    const grid = document.getElementById("savedPngsGrid");
    updateCounts();
    if (!grid) return;

    if (savedPngs.length === 0) {
        grid.innerHTML = `<p class="empty-saved">Abhi koi PNG save nahi hui. Minecraft PNGs section mein kisi bhi card ke Save symbol par click karein.</p>`;
        return;
    }

    grid.innerHTML = savedPngs
        .map((item) => {
            const id = escText(item.id);
            const title = escText(item.title);
            const img = escText(item.img);
            return `
                <div class="saved-card">
                    <img src="${img}" alt="${title}" data-popup-img="${img}" data-popup-title="${title}">
                    <span>${title}</span>
                    <button type="button" class="remove-saved-btn" data-remove-png="${id}">Remove</button>
                </div>
            `;
        })
        .join("");

    grid.querySelectorAll("[data-popup-img]").forEach((el) => {
        el.addEventListener("click", () => openPngPopup(el.dataset.popupImg, el.dataset.popupTitle));
    });

    grid.querySelectorAll("[data-remove-png]").forEach((btn) => {
        btn.addEventListener("click", () => toggleSavePngById(btn.dataset.removePng));
    });
}

function renderSavedMods() {
    const grid = document.getElementById("savedModsGrid");
    updateCounts();
    if (!grid) return;

    if (savedMods.length === 0) {
        grid.innerHTML = `<p class="empty-saved">Abhi koi Mod save nahi hua. Minecraft Mods section mein kisi bhi mod ke Save symbol par click karein.</p>`;
        return;
    }

    grid.innerHTML = savedMods
        .map((mod) => {
            const id = escText(mod.id);
            const title = escText(mod.title);
            const photo = escText(mod.photo);
            const url = escText(mod.modrinthUrl);
            return `
                <div class="saved-card">
                    <img src="${photo}" alt="${title}">
                    <span>${title}</span>
                    <div class="saved-mod-actions">
                        <a href="${url}" target="_blank" rel="noopener noreferrer" class="saved-open-link">Modrinth</a>
                        <button type="button" class="remove-saved-btn" data-remove-mod="${id}">Remove</button>
                    </div>
                </div>
            `;
        })
        .join("");

    grid.querySelectorAll("[data-remove-mod]").forEach((btn) => {
        btn.addEventListener("click", () => toggleSaveModById(btn.dataset.removeMod));
    });
}

function toggleSavePngById(id) {
    const idx = savedPngs.findIndex((item) => item.id === id);
    if (idx > -1) {
        savedPngs.splice(idx, 1);
    } else {
        const card = document.querySelector(`#pngGrid .card[data-id="${id}"]`);
        if (!card) return;
        const pEl = card.querySelector("p");
        const imgEl = card.querySelector("img");
        const title = card.dataset.title || (pEl ? pEl.textContent.trim() : id);
        const img = card.dataset.img || (imgEl ? imgEl.getAttribute("src") : "");
        savedPngs.push({ id, title, img });
    }
    syncPngButtons();
    renderSavedPngs();
    syncUserDataToBackend();
}

function toggleSaveModById(modId) {
    const idx = savedMods.findIndex((item) => item.id === modId);
    if (idx > -1) {
        savedMods.splice(idx, 1);
    } else {
        const found = MINECRAFT_MODS_LIST.find((m) => m.id === modId);
        if (!found) return;
        savedMods.push({
            id: found.id,
            title: found.title,
            photo: found.photo,
            modrinthUrl: found.modrinthUrl
        });
    }
    syncModButtons();
    renderSavedMods();
    syncUserDataToBackend();
}

// Mods Filter & Grid
let selectedCategory = "All";
let selectedVersion = "All";
let modFilterText = "";

function renderMods() {
    const grid = document.getElementById("modsGrid");
    if (!grid) return;

    const list = MINECRAFT_MODS_LIST.filter((mod) => {
        const catOk = selectedCategory === "All" || mod.category === selectedCategory;
        const verOk = selectedVersion === "All" || (Array.isArray(mod.versions) && mod.versions.includes(selectedVersion));
        const q = modFilterText.trim().toLowerCase();
        const searchOk = !q ||
            mod.title.toLowerCase().includes(q) ||
            mod.description.toLowerCase().includes(q) ||
            mod.category.toLowerCase().includes(q);
        return catOk && verOk && searchOk;
    });

    if (list.length === 0) {
        grid.innerHTML = `<p class="empty-mods">Is filter ke hisab se koi mod nahi mila.</p>`;
        return;
    }

    const savedSet = new Set(savedMods.map((m) => m.id));

    grid.innerHTML = list
        .map((mod) => {
            const isSaved = savedSet.has(mod.id);
            const versionsText = Array.isArray(mod.versions) ? mod.versions.join(", ") : "";
            return `
                <article class="mod-card">
                    <div>
                        <div class="mod-card-top">
                            <img src="${escText(mod.photo)}" alt="${escText(mod.title)}" class="mod-thumb">
                            <button type="button" class="save-mod-btn ${isSaved ? "saved" : ""}" data-mod-id="${escText(mod.id)}" title="Save Mod" aria-label="Save Mod">${isSaved ? "♥" : "♡"}</button>
                        </div>
                        <h3 class="mod-title" style="margin-top: 10px;">${escText(mod.title)}</h3>
                        <p class="mod-desc">${escText(mod.description)}</p>
                        <div class="mod-meta-tags" style="margin-top: 10px;">
                            <span class="mod-badge">${escText(mod.category)}</span>
                            ${versionsText ? `<span class="mod-badge">${escText(versionsText)}</span>` : ""}
                        </div>
                    </div>
                    <a href="${escText(mod.modrinthUrl)}" target="_blank" rel="noopener noreferrer" class="mod-download-btn">Download on Modrinth</a>
                </article>
            `;
        })
        .join("");

    grid.querySelectorAll(".save-mod-btn").forEach((btn) => {
        btn.addEventListener("click", () => toggleSaveModById(btn.dataset.modId));
    });
}

// Feeds State
function normalizePost(post) {
    return {
        id: Number(post.id) || Date.now(),
        authorName: post.authorName || "Rehan",
        authorPhoto: post.authorPhoto || "",
        authorEmail: post.authorEmail || "",
        title: post.title || "",
        photo: post.photo || "",
        createdAt: Number(post.createdAt) || Date.now(),
        likesCount: Number(post.likesCount) || 0,
        likedByMe: Boolean(post.likedByMe),
        commentsOpen: Boolean(post.commentsOpen),
        comments: Array.isArray(post.comments) ? post.comments : []
    };
}

const feeds = {
    community: {
        storageKey: COMMUNITY_POSTS_KEY,
        formId: "communityPostForm",
        titleInputId: "communityTitleInput",
        photoInputId: "communityPhotoInput",
        previewWrapId: "communityPhotoPreviewWrap",
        previewImgId: "communityPhotoPreviewImg",
        msgId: "communityFormMsg",
        listId: "communityPostsList",
        draftPhoto: "",
        editingPostId: null,
        editingComment: null,
        posts: (Array.isArray(loadData(COMMUNITY_POSTS_KEY, [])) ? loadData(COMMUNITY_POSTS_KEY, []) : []).map(normalizePost)
    },
    smp: {
        storageKey: SMP_POSTS_KEY,
        formId: "smpPostForm",
        titleInputId: "smpTitleInput",
        photoInputId: "smpPhotoInput",
        previewWrapId: "smpPhotoPreviewWrap",
        previewImgId: "smpPhotoPreviewImg",
        msgId: "smpFormMsg",
        listId: "smpPostsList",
        draftPhoto: "",
        editingPostId: null,
        editingComment: null,
        posts: (Array.isArray(loadData(SMP_POSTS_KEY, [])) ? loadData(SMP_POSTS_KEY, []) : []).map(normalizePost)
    }
};

async function patchPostOnBackend(feedKey, postId, updates) {
    saveData(feeds[feedKey].storageKey, feeds[feedKey].posts);
    try {
        await fetch(`${BACKEND_URL}/api/posts/${feedKey}/${Number(postId)}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(updates)
        });
    } catch {
        // Offline fallback
    }
}

let pendingDeleteTarget = null;

function ensureDeleteConfirmModal() {
    if (document.getElementById("deletePostConfirmModal")) return;

    const modal = document.createElement("div");
    modal.id = "deletePostConfirmModal";
    modal.className = "delete-confirm-modal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.innerHTML = `
        <div class="delete-confirm-card">
            <h3>Delete Post?</h3>
            <p>Kya aap waqai is post ko delete karna chahte hain? Galti se click ho gaya ho to Cancel dabayein.</p>
            <div class="delete-confirm-actions">
                <button type="button" id="cancelDeletePostBtn" class="confirm-cancel-btn">Cancel</button>
                <button type="button" id="confirmDeletePostBtn" class="confirm-delete-red-btn">Delete</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);

    document.getElementById("cancelDeletePostBtn").addEventListener("click", closeDeleteConfirmModal);
    document.getElementById("confirmDeletePostBtn").addEventListener("click", confirmDeletePost);
    modal.addEventListener("click", (e) => {
        if (e.target === modal) closeDeleteConfirmModal();
    });
}

function openDeleteConfirmModal(feedKey, postId) {
    ensureDeleteConfirmModal();
    pendingDeleteTarget = { feedKey, postId: Number(postId) };
    const modal = document.getElementById("deletePostConfirmModal");
    if (modal) modal.classList.add("open");
}

function closeDeleteConfirmModal() {
    pendingDeleteTarget = null;
    const modal = document.getElementById("deletePostConfirmModal");
    if (modal) modal.classList.remove("open");
}

async function confirmDeletePost() {
    if (!pendingDeleteTarget) return;
    const { feedKey, postId } = pendingDeleteTarget;
    const feed = feeds[feedKey];
    if (!feed) return;

    feed.posts = feed.posts.filter((p) => Number(p.id) !== postId);
    saveData(feed.storageKey, feed.posts);
    if (feed.editingPostId === postId) feed.editingPostId = null;
    closeDeleteConfirmModal();
    renderFeed(feedKey);

    try {
        await fetch(`${BACKEND_URL}/api/posts/${feedKey}/${postId}`, { method: "DELETE" });
    } catch {
        // Offline fallback
    }
}

function startEditPost(feedKey, postId) {
    const feed = feeds[feedKey];
    if (!feed) return;
    feed.editingPostId = Number(postId);
    renderFeed(feedKey);
    const input = document.getElementById(`editPostInput_${feedKey}_${feed.editingPostId}`);
    if (input) input.focus();
}

function cancelEditPost(feedKey) {
    const feed = feeds[feedKey];
    if (!feed) return;
    feed.editingPostId = null;
    renderFeed(feedKey);
}

function saveEditedPost(feedKey, postId) {
    const feed = feeds[feedKey];
    if (!feed) return;
    const input = document.getElementById(`editPostInput_${feedKey}_${Number(postId)}`);
    if (!input) return;
    const updatedTitle = input.value.trim();
    if (!updatedTitle) return;

    feed.posts = feed.posts.map((p) =>
        Number(p.id) === Number(postId) ? { ...p, title: updatedTitle } : p
    );
    feed.editingPostId = null;
    renderFeed(feedKey);
    patchPostOnBackend(feedKey, postId, { title: updatedTitle });
}

function togglePostLike(feedKey, postId) {
    const feed = feeds[feedKey];
    if (!feed) return;

    let updatedPost = null;
    feed.posts = feed.posts.map((p) => {
        if (Number(p.id) !== Number(postId)) return p;
        const nextLiked = !p.likedByMe;
        const nextCount = nextLiked ? p.likesCount + 1 : Math.max(0, p.likesCount - 1);
        updatedPost = { ...p, likedByMe: nextLiked, likesCount: nextCount };
        return updatedPost;
    });

    renderFeed(feedKey);
    if (updatedPost) {
        patchPostOnBackend(feedKey, postId, {
            likedByMe: updatedPost.likedByMe,
            likesCount: updatedPost.likesCount
        });
    }
}

function toggleCommentsBox(feedKey, postId) {
    const feed = feeds[feedKey];
    if (!feed) return;

    let nextOpen = false;
    feed.posts = feed.posts.map((p) => {
        if (Number(p.id) !== Number(postId)) return p;
        nextOpen = !p.commentsOpen;
        return { ...p, commentsOpen: nextOpen };
    });

    renderFeed(feedKey);
    patchPostOnBackend(feedKey, postId, { commentsOpen: nextOpen });
}

function addCommentToPost(feedKey, postId, event) {
    event.preventDefault();
    const feed = feeds[feedKey];
    if (!feed) return;

    const input = document.getElementById(`commentInput_${feedKey}_${Number(postId)}`);
    if (!input) return;
    const text = input.value.trim();
    if (!text) return;

    let nextComments = [];
    feed.posts = feed.posts.map((p) => {
        if (Number(p.id) !== Number(postId)) return p;
        nextComments = [
            ...(Array.isArray(p.comments) ? p.comments : []),
            {
                id: Date.now() + Math.floor(Math.random() * 1000),
                authorName: profile.name || "Rehan",
                authorEmail: getActiveUserEmail(),
                text: text,
                createdAt: Date.now()
            }
        ];
        return { ...p, commentsOpen: true, comments: nextComments };
    });

    renderFeed(feedKey);
    patchPostOnBackend(feedKey, postId, { commentsOpen: true, comments: nextComments });
}

function startEditComment(feedKey, postId, commentId) {
    const feed = feeds[feedKey];
    if (!feed) return;
    feed.editingComment = { postId: Number(postId), commentId: Number(commentId) };
    renderFeed(feedKey);
    const input = document.getElementById(`editCommentInput_${feedKey}_${Number(commentId)}`);
    if (input) input.focus();
}

function cancelEditComment(feedKey) {
    const feed = feeds[feedKey];
    if (!feed) return;
    feed.editingComment = null;
    renderFeed(feedKey);
}

function saveEditedComment(feedKey, postId, commentId) {
    const feed = feeds[feedKey];
    if (!feed) return;
    const input = document.getElementById(`editCommentInput_${feedKey}_${Number(commentId)}`);
    if (!input) return;
    const updatedText = input.value.trim();
    if (!updatedText) return;

    let nextComments = [];
    feed.posts = feed.posts.map((p) => {
        if (Number(p.id) !== Number(postId)) return p;
        nextComments = (p.comments || []).map((c) =>
            Number(c.id) === Number(commentId) ? { ...c, text: updatedText } : c
        );
        return { ...p, comments: nextComments };
    });

    feed.editingComment = null;
    renderFeed(feedKey);
    patchPostOnBackend(feedKey, postId, { comments: nextComments });
}

function deleteCommentFromPost(feedKey, postId, commentId) {
    const feed = feeds[feedKey];
    if (!feed) return;

    let nextComments = [];
    feed.posts = feed.posts.map((p) => {
        if (Number(p.id) !== Number(postId)) return p;
        nextComments = (p.comments || []).filter((c) => Number(c.id) !== Number(commentId));
        return { ...p, comments: nextComments };
    });

    if (
        feed.editingComment &&
        feed.editingComment.postId === Number(postId) &&
        feed.editingComment.commentId === Number(commentId)
    ) {
        feed.editingComment = null;
    }

    renderFeed(feedKey);
    patchPostOnBackend(feedKey, postId, { comments: nextComments });
}

function closeAllPostMenus() {
    document.querySelectorAll(".post-more-menu.open").forEach((menu) => {
        menu.classList.remove("open");
    });
}

function timeAgo(ts) {
    const sec = Math.max(0, Math.floor((Date.now() - Number(ts || Date.now())) / 1000));
    if (sec < 10) return "Just now";
    if (sec < 60) return `${sec}s ago`;
    const min = Math.floor(sec / 60);
    if (min < 60) return `${min}m ago`;
    const hr = Math.floor(min / 60);
    if (hr < 24) return `${hr}h ago`;
    const day = Math.floor(hr / 24);
    if (day < 7) return `${day}d ago`;
    return new Date(Number(ts)).toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
}

function toggleComposer(feedKey) {
    const feed = feeds[feedKey];
    if (!feed) return;
    const form = document.getElementById(feed.formId);
    const titleInput = document.getElementById(feed.titleInputId);
    if (!form) return;
    form.classList.toggle("collapsed");
    if (!form.classList.contains("collapsed") && titleInput) {
        titleInput.focus();
    }
}

function handlePhotoPreview(event, feedKey) {
    const feed = feeds[feedKey];
    if (!feed) return;

    const file = event && event.target && event.target.files && event.target.files[0];
    const wrap = document.getElementById(feed.previewWrapId);
    const imgEl = document.getElementById(feed.previewImgId);
    const msgEl = document.getElementById(feed.msgId);

    if (!file) {
        feed.draftPhoto = "";
        if (wrap) wrap.hidden = true;
        return;
    }

    const reader = new FileReader();
    reader.onload = function () {
        const img = new Image();
        img.onload = function () {
            const maxW = 800;
            const scale = img.width > maxW ? maxW / img.width : 1;
            const canvas = document.createElement("canvas");
            canvas.width = Math.max(1, Math.round(img.width * scale));
            canvas.height = Math.max(1, Math.round(img.height * scale));
            canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);

            feed.draftPhoto = canvas.toDataURL("image/jpeg", 0.82);
            if (imgEl) imgEl.src = feed.draftPhoto;
            if (wrap) wrap.hidden = false;
            if (msgEl) msgEl.textContent = "";
        };
        img.src = reader.result;
    };
    reader.readAsDataURL(file);
}

function renderCommentsMarkup(feedKey, post) {
    const postId = Number(post.id);
    const comments = Array.isArray(post.comments) ? post.comments : [];

    const itemsHtml = comments.length
        ? comments
            .map((c) => {
                const cId = Number(c.id);
                const isEditingThis =
                    feed.editingComment &&
                    feed.editingComment.postId === postId &&
                    feed.editingComment.commentId === cId;

                const bodyHtml = isEditingThis
                    ? `
                        <div class="comment-edit-row">
                            <input type="text" id="editCommentInput_${feedKey}_${cId}" class="comment-edit-input" value="${escText(c.text)}">
                            <button type="button" class="comment-mini-btn" data-save-comment="${cId}" data-post-id="${postId}">Save</button>
                            <button type="button" class="comment-mini-btn" data-cancel-comment="1">Cancel</button>
                        </div>
                    `
                    : `<div class="comment-text">${escText(c.text)}</div>`;

                return `
                    <div class="comment-item" data-comment-id="${cId}">
                        <div class="comment-top">
                            <span class="comment-author">${escText(c.authorName || "Rehan")}</span>
                            <span>${escText(timeAgo(c.createdAt))}</span>
                        </div>
                        ${bodyHtml}
                        <div class="comment-btns">
                            <button type="button" class="comment-mini-btn" data-edit-comment="${cId}" data-post-id="${postId}">Edit</button>
                            <button type="button" class="comment-mini-btn del-comment" data-del-comment="${cId}" data-post-id="${postId}">Delete</button>
                        </div>
                    </div>
                `;
            })
            .join("")
        : `<p class="empty-saved" style="padding: 6px 0;">Abhi koi comment nahi hai.</p>`;

    return `
        <div class="comments-box" ${post.commentsOpen ? "" : "hidden"}>
            <form class="comment-add-form" data-comment-form="${postId}">
                <input type="text" id="commentInput_${feedKey}_${postId}" class="comment-add-input" placeholder="Comment likho..." required>
                <button type="submit" class="comment-send-btn">Post</button>
            </form>
            <div class="comments-list">${itemsHtml}</div>
        </div>
    `;
}

function renderFeed(feedKey) {
    ensureDeleteConfirmModal();
    const feed = feeds[feedKey];
    if (!feed) return;
    const listEl = document.getElementById(feed.listId);
    if (!listEl) return;

    if (feed.posts.length === 0) {
        listEl.innerHTML = `<p class="empty-community">Abhi koi post nahi hai. Upar Title aur Photo daal kar post karein.</p>`;
        return;
    }

    listEl.innerHTML = feed.posts
        .map((post) => {
            const name = post.authorName || "Rehan";
            const avatarHtml = post.authorPhoto
                ? `<img src="${escText(post.authorPhoto)}" alt="${escText(name)}">`
                : initialsOf(name);
            const postId = Number(post.id);
            const isEditing = feed.editingPostId === postId;

            const titleBlock = isEditing
                ? `
                    <div class="post-edit-box">
                        <input type="text" id="editPostInput_${feedKey}_${postId}" class="post-edit-input" value="${escText(post.title)}">
                        <div class="post-edit-actions">
                            <button type="button" class="post-save-edit-btn" data-save-edit="${postId}">Save</button>
                            <button type="button" class="post-cancel-edit-btn" data-cancel-edit="${postId}">Cancel</button>
                        </div>
                    </div>
                `
                : `<h3 class="post-title-text">${escText(post.title)}</h3>`;

            const heartSymbol = post.likedByMe ? "♥" : "♡";
            const cCount = Array.isArray(post.comments) ? post.comments.length : 0;

            return `
                <article class="community-post-item" data-post-id="${postId}">
                    <div class="post-top-bar">
                        <div class="post-user-left">
                            <div class="post-avatar">${avatarHtml}</div>
                            <span class="post-user-name">${escText(name)}</span>
                        </div>
                        <div class="post-right-meta">
                            <span class="post-time-right">${escText(timeAgo(post.createdAt))}</span>
                            <div class="post-more-wrap">
                                <button type="button" class="post-more-btn" data-more-btn="${postId}" title="More options" aria-label="More options">⋮</button>
                                <div class="post-more-menu" data-more-menu="${postId}">
                                    <button type="button" class="post-menu-item" data-edit-post="${postId}"><span>✎</span><span>Edit Post</span></button>
                                    <button type="button" class="post-menu-item delete-item" data-delete-post="${postId}"><span>🗑</span><span>Delete Post</span></button>
                                </div>
                            </div>
                        </div>
                    </div>
                    ${titleBlock}
                    <div class="post-photo-box">
                        <img src="${escText(post.photo)}" alt="${escText(post.title)}">
                    </div>
                    <div class="post-footer-bar">
                        <button type="button" class="post-action-btn ${post.likedByMe ? "liked" : ""}" data-like-post="${postId}" title="Like" aria-label="Like">
                            <span>${heartSymbol}</span>
                            <span>${post.likesCount}</span>
                        </button>
                        <button type="button" class="post-action-btn" data-toggle-comments="${postId}" title="Comments" aria-label="Comments">
                            <span>💬</span>
                            <span>${cCount}</span>
                        </button>
                    </div>
                    ${renderCommentsMarkup(feedKey, post)}
                </article>
            `;
        })
        .join("");

    listEl.querySelectorAll("[data-more-btn]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            const id = btn.dataset.moreBtn;
            const menu = listEl.querySelector(`[data-more-menu="${id}"]`);
            const wasOpen = menu && menu.classList.contains("open");
            closeAllPostMenus();
            if (menu && !wasOpen) menu.classList.add("open");
        });
    });

    listEl.querySelectorAll("[data-edit-post]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            closeAllPostMenus();
            startEditPost(feedKey, btn.dataset.editPost);
        });
    });

    listEl.querySelectorAll("[data-delete-post]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            closeAllPostMenus();
            openDeleteConfirmModal(feedKey, btn.dataset.deletePost);
        });
    });

    listEl.querySelectorAll("[data-save-edit]").forEach((btn) => {
        btn.addEventListener("click", () => saveEditedPost(feedKey, btn.dataset.saveEdit));
    });

    listEl.querySelectorAll("[data-cancel-edit]").forEach((btn) => {
        btn.addEventListener("click", () => cancelEditPost(feedKey));
    });

    listEl.querySelectorAll("[data-like-post]").forEach((btn) => {
        btn.addEventListener("click", () => togglePostLike(feedKey, btn.dataset.likePost));
    });

    listEl.querySelectorAll("[data-toggle-comments]").forEach((btn) => {
        btn.addEventListener("click", () => toggleCommentsBox(feedKey, btn.dataset.toggleComments));
    });

    listEl.querySelectorAll("[data-comment-form]").forEach((form) => {
        form.addEventListener("submit", (e) => addCommentToPost(feedKey, form.dataset.commentForm, e));
    });

    listEl.querySelectorAll("[data-edit-comment]").forEach((btn) => {
        btn.addEventListener("click", () => startEditComment(feedKey, btn.dataset.postId, btn.dataset.editComment));
    });

    listEl.querySelectorAll("[data-save-comment]").forEach((btn) => {
        btn.addEventListener("click", () => saveEditedComment(feedKey, btn.dataset.postId, btn.dataset.saveComment));
    });

    listEl.querySelectorAll("[data-cancel-comment]").forEach((btn) => {
        btn.addEventListener("click", () => cancelEditComment(feedKey));
    });

    listEl.querySelectorAll("[data-del-comment]").forEach((btn) => {
        btn.addEventListener("click", () => deleteCommentFromPost(feedKey, btn.dataset.postId, btn.dataset.delComment));
    });
}

async function handlePostSubmit(event, feedKey) {
    event.preventDefault();
    const feed = feeds[feedKey];
    if (!feed) return;

    const titleInput = document.getElementById(feed.titleInputId);
    const photoInput = document.getElementById(feed.photoInputId);
    const wrap = document.getElementById(feed.previewWrapId);
    const msgEl = document.getElementById(feed.msgId);

    const title = titleInput ? titleInput.value.trim() : "";
    if (!title) {
        if (msgEl) msgEl.textContent = "Please enter a title.";
        return;
    }
    if (!feed.draftPhoto) {
        if (msgEl) msgEl.textContent = "Please select a photo.";
        return;
    }

    const newPost = normalizePost({
        id: Date.now(),
        authorName: profile.name || "Rehan",
        authorPhoto: profile.photo || "",
        authorEmail: getActiveUserEmail(),
        title: title,
        photo: feed.draftPhoto,
        createdAt: Date.now(),
        likesCount: 0,
        likedByMe: false,
        commentsOpen: false,
        comments: []
    });

    feed.posts.unshift(newPost);
    saveData(feed.storageKey, feed.posts);

    try {
        await fetch(`${BACKEND_URL}/api/posts/${feedKey}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                post: newPost,
                userEmail: getActiveUserEmail()
            })
        });
    } catch {
        // Offline fallback
    }

    if (titleInput) titleInput.value = "";
    if (photoInput) photoInput.value = "";
    feed.draftPhoto = "";
    if (wrap) wrap.hidden = true;
    if (msgEl) msgEl.textContent = "Posted!";

    renderFeed(feedKey);
}

// Navigation
function navigateTo(viewName) {
    if (viewName === "beacons") {
        window.location.href = "https://beacons.ai/ogroyalgamer";
        return;
    }

    const views = {
        home: document.getElementById("homeView"),
        pngs: document.getElementById("pngsView"),
        mods: document.getElementById("modsView"),
        community: document.getElementById("communityView"),
        smp: document.getElementById("smpView"),
        contact: document.getElementById("contactView"),
        about: document.getElementById("aboutView"),
        profile: document.getElementById("profileView")
    };

    Object.keys(views).forEach((key) => {
        if (views[key]) {
            views[key].hidden = key !== viewName;
        }
    });

    document.querySelectorAll(".side-link").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.view === viewName);
    });

    if (viewName === "profile") {
        renderSavedPngs();
        renderSavedMods();
        renderGoogleStatus();
    } else if (viewName === "community") {
        renderAuthorHeaders();
        renderFeed("community");
    } else if (viewName === "smp") {
        renderAuthorHeaders();
        renderFeed("smp");
    } else if (viewName === "mods") {
        renderMods();
    }

    if (window.innerWidth <= 768) {
        closeMenu();
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
}

document.addEventListener("DOMContentLoaded", function () {
    initFirebaseAuth();
    syncMenuState();
    renderProfile();
    renderGoogleStatus();
    syncPngButtons();
    renderSavedPngs();
    renderSavedMods();
    renderMods();
    renderFeed("community");
    renderFeed("smp");

    document.querySelectorAll(".mod-cat-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            selectedCategory = btn.dataset.category || "All";
            document.querySelectorAll(".mod-cat-btn").forEach((b) => b.classList.toggle("active", b === btn));
            renderMods();
        });
    });

    document.querySelectorAll(".mod-ver-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            selectedVersion = btn.dataset.version || "All";
            document.querySelectorAll(".mod-ver-btn").forEach((b) => b.classList.toggle("active", b === btn));
            renderMods();
        });
    });

    const modSearch = document.getElementById("modSearchInput");
    if (modSearch) {
        modSearch.addEventListener("input", () => {
            modFilterText = modSearch.value || "";
            renderMods();
        });
    }

    const searchInput = document.getElementById("searchInput");
    if (searchInput) {
        searchInput.addEventListener("input", () => {
            const filter = searchInput.value.toLowerCase();
            document.querySelectorAll("#pngGrid .card").forEach((card) => {
                const pEl = card.querySelector("p");
                const text = (pEl ? pEl.textContent : "").toLowerCase();
                card.style.display = text.includes(filter) ? "flex" : "none";
            });
        });
    }

    document.querySelectorAll("#pngGrid .card").forEach((card) => {
        const saveBtn = card.querySelector(".save-png-btn");
        const id = card.dataset.id;
        const pEl = card.querySelector("p");
        const imgEl = card.querySelector("img");
        const title = card.dataset.title || (pEl ? pEl.textContent.trim() : "PNG");
        const img = card.dataset.img || (imgEl ? imgEl.getAttribute("src") : "");

        if (saveBtn) {
            saveBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                toggleSavePngById(id);
            });
        }

        card.addEventListener("click", () => openPngPopup(img, title));
    });

    const popup = document.getElementById("popup");
    const closePopupBtn = document.querySelector(".close");
    if (closePopupBtn && popup) {
        closePopupBtn.addEventListener("click", () => {
            popup.style.display = "none";
        });
    }

    const loginModal = document.getElementById("loginModal");
    if (loginModal) {
        loginModal.addEventListener("click", (e) => {
            if (e.target === loginModal) closeLoginModal();
        });
    }

    // Outside click: close post menus, popup, and sidebar
    window.addEventListener("click", (e) => {
        closeAllPostMenus();
        if (popup && e.target === popup) popup.style.display = "none";

        const menu = document.getElementById("sideMenu");
        const openBtn = document.getElementById("openBarBtn");
        if (
            menu &&
            menu.classList.contains("open") &&
            !menu.contains(e.target) &&
            !(openBtn && openBtn.contains(e.target))
        ) {
            closeMenu();
        }
    });

    document.addEventListener("keydown", (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
            e.preventDefault();
            toggleMenu();
            return;
        }

        if (e.key === "Escape") {
            closeAllPostMenus();
            const delModal = document.getElementById("deletePostConfirmModal");
            if (delModal && delModal.classList.contains("open")) {
                closeDeleteConfirmModal();
            } else if (loginModal && loginModal.classList.contains("open")) {
                closeLoginModal();
            } else if (popup && popup.style.display === "flex") {
                popup.style.display = "none";
            } else {
                const menu = document.getElementById("sideMenu");
                if (menu && menu.classList.contains("open")) closeMenu();
            }
        }
    });

    window.addEventListener("scroll", () => {
        const topBtn = document.getElementById("topBtn");
        if (!topBtn) return;
        topBtn.style.display = (document.body.scrollTop > 20 || document.documentElement.scrollTop > 20) ? "block" : "none";
    });

    const topBtn = document.getElementById("topBtn");
    if (topBtn) {
        topBtn.addEventListener("click", () => {
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    }
});
