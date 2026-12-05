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
// <---- Yahan tak mods list hai; upar naye objects add/edit kar sakte hain ---->

// Firebase Web App Config (CrafterSpace)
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
        .split("&").join("&amp;")
        .split("<").join("&lt;")
        .split(">").join("&gt;")
        .split('"').join("&quot;");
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
function openLoginModal() {
    const modal = document.getElementById("loginModal");
    if (!modal) return;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
}

function closeLoginModal() {
    const modal = document.getElementById("loginModal");
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
}

// Sidebar Controls (Hidebar / Openbar + Ctrl + B)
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

    if (menuAvatar) menuAvatar.innerHTML = avatarMarkup;
    if (menuName) menuName.textContent = displayName;
    if (previewBox) previewBox.innerHTML = avatarMarkup;
    if (nameInput && document.activeElement !== nameInput) {
        nameInput.value = displayName;
    }

    renderAuthorHeaders();
}

function updateProfileName(value) {
    profile.name = String(value || "").trim() || "Rehan";
    saveData(PROFILE_KEY, profile);
    renderProfile();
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
            saveData(PROFILE_KEY, profile);
            renderProfile();
        };
        img.src = reader.result;
    };
    reader.readAsDataURL(file);
    event.target.value = "";
}

function removeProfilePhoto() {
    profile.photo = "";
    saveData(PROFILE_KEY, profile);
    renderProfile();
}

// Firebase Google Auth
let authInstance = null;
let currentGoogleUser = null;

function renderGoogleStatus() {
    const pill = document.getElementById("profileGoogleStatus");
    const emailEl = document.getElementById("profileGoogleEmail");
    const logoutBtn = document.getElementById("profileGoogleLogoutBtn");
    const loginTopBtn = document.getElementById("loginOpenBtn");

    if (currentGoogleUser && currentGoogleUser.email) {
        if (pill) {
            pill.textContent = "Google Connected";
            pill.classList.add("connected");
        }
        if (emailEl) {
            emailEl.textContent = "Email: " + currentGoogleUser.email;
        }
        if (logoutBtn) logoutBtn.hidden = false;
        if (loginTopBtn) loginTopBtn.textContent = "Google Connected";
    } else {
        if (pill) {
            pill.textContent = "Google Not Connected";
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
        currentGoogleUser = user || null;
        if (user) {
            if (!savedProfile || !savedProfile.name) {
                profile.name = user.displayName || "Rehan";
            }
            if (user.photoURL && !profile.photo) {
                profile.photo = user.photoURL;
            }
            saveData(PROFILE_KEY, profile);
            renderProfile();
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
            currentGoogleUser = result.user || null;
            renderGoogleStatus();
            closeLoginModal();
        })
        .catch(function (err) {
            if (err && err.code !== "auth/popup-closed-by-user") {
                alert("Google login error: " + (err.message || err.code));
            }
        });
}

function signOutGoogle() {
    if (!authInstance) return;
    authInstance.signOut().then(function () {
        currentGoogleUser = null;
        renderGoogleStatus();
    });
}

// Saved PNGs & Saved Mods State
let savedPngs = Array.isArray(loadData(SAVED_PNGS_KEY, [])) ? loadData(SAVED_PNGS_KEY, []) : [];
let savedMods = Array.isArray(loadData(SAVED_MODS_KEY, [])) ? loadData(SAVED_MODS_KEY, []) : [];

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
    saveData(SAVED_PNGS_KEY, savedPngs);
    syncPngButtons();
    renderSavedPngs();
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
    saveData(SAVED_MODS_KEY, savedMods);
    syncModButtons();
    renderSavedMods();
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

// Feeds State: "community" (4th option) & "smp" (5th option - Royal Smp)
function normalizePost(post) {
    return {
        id: Number(post.id) || Date.now(),
        authorName: post.authorName || "Rehan",
        authorPhoto: post.authorPhoto || "",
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
 
