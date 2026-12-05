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

const PROFILE_KEY = "crafterspace_profile_v1";
const SAVED_PNGS_KEY = "crafterspace_saved_pngs_v1";
const SAVED_MODS_KEY = "crafterspace_saved_mods_v1";
const POSTS_KEY = "crafterspace_community_posts_v1";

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

function renderCommunityAuthorHeader() {
    const avatarEl = document.getElementById("communityHeaderAvatar");
    const nameEl = document.getElementById("communityHeaderName");
    const displayName = profile.name || "Rehan";
    const avatarMarkup = profile.photo
        ? `<img src="${profile.photo}" alt="${escText(displayName)}">`
        : initialsOf(displayName);

    if (avatarEl) avatarEl.innerHTML = avatarMarkup;
    if (nameEl) nameEl.textContent = displayName;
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

    renderCommunityAuthorHeader();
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
        grid.innerHTML = `<p class="empty-saved">Abhi koi PNG save nahi hui. Home par kisi bhi card ke Save symbol par click karein.</p>`;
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

// Community Posts
let pendingPostPhoto = "";
let posts = Array.isArray(loadData(POSTS_KEY, [])) ? loadData(POSTS_KEY, []) : [];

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

function toggleComposer() {
    const form = document.getElementById("communityPostForm");
    const titleInput = document.getElementById("communityTitleInput");
    if (!form) return;
    form.classList.toggle("collapsed");
    if (!form.classList.contains("collapsed") && titleInput) {
        titleInput.focus();
    }
}

function handleCommunityPhotoPreview(event) {
    const file = event && event.target && event.target.files && event.target.files[0];
    const wrap = document.getElementById("communityPhotoPreviewWrap");
    const imgEl = document.getElementById("communityPhotoPreviewImg");
    const msgEl = document.getElementById("communityFormMsg");

    if (!file) {
        pendingPostPhoto = "";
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

            pendingPostPhoto = canvas.toDataURL("image/jpeg", 0.82);
            if (imgEl) imgEl.src = pendingPostPhoto;
            if (wrap) wrap.hidden = false;
            if (msgEl) msgEl.textContent = "";
        };
        img.src = reader.result;
    };
    reader.readAsDataURL(file);
}

function renderCommunityPosts() {
    const listEl = document.getElementById("communityPostsList");
    if (!listEl) return;

    if (posts.length === 0) {
        listEl.innerHTML = `<p class="empty-community">Abhi koi community post nahi hai. Upar Title aur Photo daal kar post karein.</p>`;
        return;
    }

    listEl.innerHTML = posts
        .map((post) => {
            const name = post.authorName || "Rehan";
            const avatarHtml = post.authorPhoto
                ? `<img src="${escText(post.authorPhoto)}" alt="${escText(name)}">`
                : initialsOf(name);

            return `
                <article class="community-post-item">
                    <div class="post-top-bar">
                        <div class="post-user-left">
                            <div class="post-avatar">${avatarHtml}</div>
                            <span class="post-user-name">${escText(name)}</span>
                        </div>
                        <span class="post-time-right">${escText(timeAgo(post.createdAt))}</span>
                    </div>
                    <h3 class="post-title-text">${escText(post.title)}</h3>
                    <div class="post-photo-box">
                        <img src="${escText(post.photo)}" alt="${escText(post.title)}">
                    </div>
                </article>
            `;
        })
        .join("");
}

function handleCommunityPostSubmit(event) {
    event.preventDefault();
    const titleInput = document.getElementById("communityTitleInput");
    const photoInput = document.getElementById("communityPhotoInput");
    const wrap = document.getElementById("communityPhotoPreviewWrap");
    const msgEl = document.getElementById("communityFormMsg");

    const title = titleInput ? titleInput.value.trim() : "";
    if (!title) {
        if (msgEl) msgEl.textContent = "Please enter a title.";
        return;
    }
    if (!pendingPostPhoto) {
        if (msgEl) msgEl.textContent = "Please select a photo.";
        return;
    }

    const newPost = {
        id: Date.now(),
        authorName: profile.name || "Rehan",
        authorPhoto: profile.photo || "",
        title: title,
        photo: pendingPostPhoto,
        createdAt: Date.now()
    };

    posts.unshift(newPost);
    if (!saveData(POSTS_KEY, posts)) {
        posts.shift();
        if (msgEl) msgEl.textContent = "Storage full — chhoti photo try karo.";
        return;
    }

    if (titleInput) titleInput.value = "";
    if (photoInput) photoInput.value = "";
    pendingPostPhoto = "";
    if (wrap) wrap.hidden = true;
    if (msgEl) msgEl.textContent = "Posted!";

    renderCommunityPosts();
}

// Navigation
function navigateTo(viewName) {
    if (viewName === "beacons") {
        window.location.href = "https://beacons.ai/ogroyalgamer";
        return;
    }

    const views = {
        home: document.getElementById("homeView"),
        mods: document.getElementById("modsView"),
        community: document.getElementById("communityView"),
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
    } else if (viewName === "community") {
        renderCommunityAuthorHeader();
        renderCommunityPosts();
    } else if (viewName === "mods") {
        renderMods();
    }

    if (window.innerWidth <= 768) {
        closeMenu();
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
}

document.addEventListener("DOMContentLoaded", function () {
    syncMenuState();
    renderProfile();
    syncPngButtons();
    renderSavedPngs();
    renderSavedMods();
    renderMods();
    renderCommunityPosts();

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

    window.addEventListener("click", (e) => {
        if (popup && e.target === popup) popup.style.display = "none";
    });

    document.addEventListener("keydown", (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
            e.preventDefault();
            toggleMenu();
            return;
        }

        if (e.key === "Escape") {
            if (loginModal && loginModal.classList.contains("open")) {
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
