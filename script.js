// /* ==============================================================
//    ACBF SUMMIT 2026 – PHOTO GALLERY
//    script.js  (original design, simplified day-by-day gallery)

//    You only need to edit SECTION 1 (the settings just below).
//    ============================================================== */

// 'use strict';


// /* ==============================================================
//    1. SETTINGS – EDIT HERE
//    ============================================================== */

// /* ---- PIN -------------------------------------------------------
//    A simple private-access layer for this page. It is checked in
//    the visitor's browser, so it is not a secure password. Each
//    Google Drive folder keeps its own sharing protection.         */
// const PIN = "4321";


// /* ---- GOOGLE DRIVE LINKS ----------------------------------------
//    Paste each folder's share link between the quotes.
//    An empty "" keeps that day's button disabled and shows
//    "COMING SOON". Paste a link and the button switches on.       */
// const THURSDAY_DRIVE_URL = "https://drive.google.com/drive/folders/1nWny0zegwyY0yxRePNnpGyygsN8lDa7l?usp=sharing";

// const FRIDAY_DRIVE_URL = "";

// const SATURDAY_DRIVE_URL = "";


// /* ---- PREVIEW PHOTOS --------------------------------------------
//    Put the image files in the matching folder and list them here.
//    Remove a line to remove a photo; add a line to add one.
//    A day with no photos simply shows no carousel.               */
// const thursdayPhotos = [
//   "images/thursday/photo-01.jpg",
//   "images/thursday/photo-02.jpg",
//   "images/thursday/photo-03.jpg",
//   "images/thursday/photo-04.jpg",
//   "images/thursday/photo-05.jpg",
//   "images/thursday/photo-06.jpg",
//   "images/thursday/photo-07.jpg",
//   "images/thursday/photo-08.jpg",
//   "images/thursday/photo-09.jpg",
//   "images/thursday/photo-10.jpg"
// ];

// // Optional, later: add Friday and Saturday previews the same way,
// // e.g. "images/friday/photo-01.jpg",
// const fridayPhotos = [];

// const saturdayPhotos = [];


// /* ---- CAROUSEL SPEED --------------------------------------------- */
// const AUTOPLAY_SECONDS = 5;


// /* ==============================================================
//    Below this line: how the page works. No edits needed.
//    ============================================================== */

// const DAYS = {
//   thursday: { name: "Thursday", url: THURSDAY_DRIVE_URL, photos: thursdayPhotos },
//   friday:   { name: "Friday",   url: FRIDAY_DRIVE_URL,   photos: fridayPhotos },
//   saturday: { name: "Saturday", url: SATURDAY_DRIVE_URL, photos: saturdayPhotos }
// };

// const SESSION_KEY = "acbf-gallery-access";
// const GRANTED_MS = 1500;

// const $ = (sel, scope = document) => scope.querySelector(sel);
// const $$ = (sel, scope = document) => Array.from(scope.querySelectorAll(sel));
// const pad = (n) => String(n).padStart(2, "0");
// const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
// const wait = (ms) => new Promise((r) => setTimeout(r, reducedMotion() ? 0 : ms));
// const isLink = (url) => /^https?:\/\//i.test(String(url).trim());


// /* ---- Stand-in artwork for photos that haven't been added yet ---- */
// function placeholderFor(path, number) {
//   const svg = `
// <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1500" viewBox="0 0 1200 1500">
//   <defs>
//     <pattern id="p" width="56" height="56" patternUnits="userSpaceOnUse">
//       <path d="M28 0 56 28 28 56 0 28Z M28 14 42 28 28 42 14 28Z" fill="none" stroke="#D6A94A" stroke-width="1" opacity=".12"/>
//     </pattern>
//     <radialGradient id="g" cx="50%" cy="45%" r="70%">
//       <stop offset="0" stop-color="#2A241C"/><stop offset="1" stop-color="#16130F"/>
//     </radialGradient>
//   </defs>
//   <rect width="100%" height="100%" fill="url(#g)"/>
//   <rect width="100%" height="100%" fill="url(#p)"/>
//   <circle cx="600" cy="690" r="300" fill="none" stroke="#B58A3A" stroke-width="2" stroke-dasharray="18 10" opacity=".6"/>
//   <circle cx="600" cy="690" r="270" fill="none" stroke="#D6A94A" stroke-width="12" stroke-dasharray="2 12" opacity=".45"/>
//   <text x="600" y="700" text-anchor="middle" dominant-baseline="middle" font-family="Georgia, serif" font-size="120" fill="#F8F5EE" letter-spacing="6">${pad(number)}</text>
//   <text x="600" y="1110" text-anchor="middle" font-family="Arial, sans-serif" font-size="38" fill="#D6A94A" opacity=".85">Add ${path}</text>
// </svg>`;
//   return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
// }

// /* Logo fallback if assets/acbf-logo.png is missing */
// function initLogos() {
//   const fallback = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
//     '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="#12100D" stroke="#B58A3A" stroke-width="3"/><text x="50" y="57" text-anchor="middle" font-family="Georgia, serif" font-size="22" fill="#D6A94A">ACBF</text></svg>');
//   $$(".js-logo").forEach((img) => {
//     const swap = () => { if (img.src !== fallback) img.src = fallback; };
//     if (img.complete && img.naturalWidth === 0) swap();
//     else img.addEventListener("error", swap, { once: true });
//   });
// }


// /* ==============================================================
//    2. PIN CHECK
//    All checks go through AccessService, so a server-side check
//    can replace verify() later without touching anything else.
//    ============================================================== */
// const AccessService = {
//   async verify(pin) { return pin === PIN; },
//   remember() { try { sessionStorage.setItem(SESSION_KEY, "yes"); } catch (e) {} },
//   isRemembered() { try { return sessionStorage.getItem(SESSION_KEY) === "yes"; } catch (e) { return false; } },
//   forget() { try { sessionStorage.removeItem(SESSION_KEY); } catch (e) {} }
// };

// function initGate() {
//   const gate = $("#gate");
//   const form = $("#pin-form");
//   const digits = $$(".pin__digit", form);
//   const toggle = $("#pin-toggle");
//   const error = $("#pin-error");
//   const submit = $("#pin-submit");

//   requestAnimationFrame(() => gate.classList.add("is-ready"));
//   // Desktop: focus the first box. Phones: wait for a tap so the keyboard doesn't jump up.
//   if (window.matchMedia("(pointer: fine)").matches) setTimeout(() => digits[0].focus(), 600);

//   const refresh = () => digits.forEach((d) => d.classList.toggle("is-filled", d.value !== ""));
//   const clearError = () => { error.textContent = ""; error.classList.remove("is-visible"); form.classList.remove("is-wrong"); };
//   const showError = (msg) => {
//     error.textContent = msg;
//     error.classList.add("is-visible");
//     form.classList.add("is-wrong");
//     form.classList.remove("is-shaking"); void form.offsetWidth; form.classList.add("is-shaking");
//   };
//   const fillFrom = (start, text) => {
//     text.replace(/\D/g, "").slice(0, digits.length - start).split("")
//       .forEach((ch, i) => { digits[start + i].value = ch; });
//     refresh();
//     (digits.find((d) => !d.value) || digits[digits.length - 1]).focus();
//   };

//   digits.forEach((input, i) => {
//     input.addEventListener("input", () => {
//       clearError();
//       const value = input.value.replace(/\D/g, "");
//       if (value.length > 1) { input.value = ""; fillFrom(i, value); return; }   // autofill
//       input.value = value;
//       refresh();
//       if (value && i < digits.length - 1) digits[i + 1].focus();
//     });
//     input.addEventListener("keydown", (e) => {
//       if (e.key === "Backspace" && !input.value && i > 0) { e.preventDefault(); digits[i - 1].value = ""; digits[i - 1].focus(); refresh(); }
//       if (e.key === "ArrowLeft" && i > 0) { e.preventDefault(); digits[i - 1].focus(); }
//       if (e.key === "ArrowRight" && i < digits.length - 1) { e.preventDefault(); digits[i + 1].focus(); }
//     });
//     input.addEventListener("paste", (e) => { e.preventDefault(); clearError(); fillFrom(i, e.clipboardData.getData("text")); });
//     input.addEventListener("focus", () => input.select());
//   });

//   toggle.addEventListener("click", () => {
//     const show = toggle.getAttribute("aria-pressed") !== "true";
//     toggle.setAttribute("aria-pressed", String(show));
//     toggle.textContent = show ? "Hide PIN" : "Show PIN";
//     digits.forEach((d) => { d.type = show ? "text" : "password"; });
//   });

//   form.addEventListener("submit", async (e) => {
//     e.preventDefault();
//     const pin = digits.map((d) => d.value).join("");
//     if (pin.length < digits.length) {
//       showError("Enter all four digits.");
//       (digits.find((d) => !d.value) || digits[0]).focus();
//       return;
//     }
//     submit.disabled = true;
//     const ok = await AccessService.verify(pin).catch(() => false);
//     submit.disabled = false;
//     if (ok) {
//       AccessService.remember();
//       enterGallery();
//     } else {
//       showError("That PIN isn’t right. Please try again.");
//       digits.forEach((d) => { d.value = ""; });
//       refresh();
//       digits[0].focus();
//     }
//   });
// }

// async function enterGallery() {
//   const granted = $("#granted");
//   $("#granted-live").textContent = "Access granted. Opening the gallery.";
//   if (document.activeElement) document.activeElement.blur();
//   granted.classList.add("is-active");
//   await wait(GRANTED_MS);
//   $("#gate").classList.add("is-leaving");
//   showGallery();
//   granted.classList.remove("is-active");
//   await wait(700);
//   $("#gate").hidden = true;
// }


// /* ==============================================================
//    3. GALLERY PAGE
//    ============================================================== */
// let galleryBuilt = false;

// function showGallery() {
//   document.body.classList.remove("is-locked");
//   $("#app").hidden = false;
//   window.scrollTo(0, 0);
//   if (!galleryBuilt) { buildDays(); initDayNav(); initViewer(); galleryBuilt = true; }
//   // Two frames so the starting styles apply, then the header text slides up
//   requestAnimationFrame(() => requestAnimationFrame(() => $("#app").classList.add("is-revealed")));
//   $("#gallery-title").focus({ preventScroll: true });

//   $("#lock-btn").onclick = () => { AccessService.forget(); window.location.reload(); };
// }

// function buildDays() {
//   $$(".day").forEach((section) => {
//     const day = DAYS[section.dataset.day];
//     if (!day) return;
//     const ready = isLink(day.url);
//     const photos = day.photos.filter(Boolean);

//     // Drive button
//     const button = $("[data-drive-link]", section);
//     if (ready) {
//       button.href = day.url.trim();
//       button.target = "_blank";
//       button.rel = "noopener noreferrer";
//       button.setAttribute("aria-label", `${day.name} pictures – open the Google Drive folder in a new tab`);
//     } else {
//       button.removeAttribute("href");
//       button.classList.add("is-disabled");
//       button.setAttribute("aria-disabled", "true");
//       button.setAttribute("role", "link");
//     }

//     // "Coming soon" badge: only for a day with no link and no photos yet.
//     // The small note shows until that day's Drive link is pasted in.
//     $("[data-badge]", section).hidden = ready || photos.length > 0;
//     $("[data-note]", section).hidden = ready;

//     // Photo count + carousel
//     if (photos.length) {
//       $("[data-count]", section).textContent = `${photos.length} photo${photos.length === 1 ? "" : "s"}`;
//       createCarousel($("[data-carousel]", section), photos, day.name);
//     }

//     // Tab dot: orange once a day has a link or photos
//     const tab = $(`[data-daylink="${section.dataset.day}"]`);
//     if (tab) tab.classList.toggle("is-ready", ready || photos.length > 0);
//   });

//   // Gentle fade-in as each day scrolls into view
//   const sections = $$(".day");
//   if (reducedMotion() || !("IntersectionObserver" in window)) {
//     sections.forEach((s) => s.classList.add("is-visible"));
//     return;
//   }
//   const io = new IntersectionObserver((entries) => {
//     entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); } });
//   }, { threshold: 0.08 });
//   sections.forEach((s) => io.observe(s));
// }

// /* Underline the day tab for the day currently on screen */
// function initDayNav() {
//   if (!("IntersectionObserver" in window)) return;
//   const links = $$("[data-daylink]");
//   const io = new IntersectionObserver((entries) => {
//     entries.forEach((en) => {
//       if (!en.isIntersecting) return;
//       links.forEach((l) => l.classList.toggle("is-current", l.dataset.daylink === en.target.dataset.day));
//     });
//   }, { rootMargin: "-45% 0px -50% 0px" });
//   $$(".day").forEach((s) => io.observe(s));
// }


// /* ==============================================================
//    4. CAROUSEL
//    Auto-plays, swipes, and pauses while someone is looking closely.
//    ============================================================== */
// function createCarousel(root, photos, dayName) {
//   const total = photos.length;
//   const autoplayMs = AUTOPLAY_SECONDS * 1000;
//   let index = 0;
//   let timer = null;
//   let visible = false;
//   let hovering = false;
//   let holdUntil = 0;           // pause briefly after someone interacts

//   root.hidden = false;
//   root.setAttribute("aria-roledescription", "carousel");
//   root.setAttribute("aria-label", `${dayName} photo preview`);
//   root.innerHTML = `
//     <div class="carousel__viewport" tabindex="0" aria-label="${dayName} photos. Use the arrow keys to move between photos.">
//       <ul class="carousel__track">
//         ${photos.map((src, i) => `
//           <li class="slide" aria-roledescription="slide" aria-label="${i + 1} of ${total}">
//             <button type="button" class="slide__btn" tabindex="-1" aria-label="View ${dayName} photo ${i + 1} full screen">
//               <img class="slide__bg" alt="" draggable="false">
//               <img class="slide__img" alt="${dayName} at the ACBF Summit 2026, photo ${i + 1}" draggable="false">
//             </button>
//           </li>`).join("")}
//       </ul>
//       <span class="carousel__counter" aria-hidden="true"></span>
//     </div>
//     <div class="carousel__progress" aria-hidden="true"><span></span></div>
//     <div class="carousel__controls">
//       <button type="button" class="round-btn" data-prev aria-label="Previous photo">
//         <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8"/></svg>
//       </button>
//       <div class="carousel__dots">
//         ${photos.map((_, i) => `<button type="button" class="carousel__dot" aria-label="Show photo ${i + 1}"></button>`).join("")}
//       </div>
//       <button type="button" class="round-btn" data-next aria-label="Next photo">
//         <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4l8 8-8 8"/></svg>
//       </button>
//     </div>
//     <p class="visually-hidden" aria-live="polite" data-live></p>`;

//   const viewport = $(".carousel__viewport", root);
//   const track = $(".carousel__track", root);
//   const slides = $$(".slide", root);
//   const dots = $$(".carousel__dot", root);
//   const counter = $(".carousel__counter", root);
//   const progress = $(".carousel__progress", root);
//   const live = $("[data-live]", root);
//   progress.style.setProperty("--autoplay", `${autoplayMs}ms`);

//   // Load images only when needed (current, neighbours)
//   const loaded = new Set();
//   const load = (i) => {
//     i = (i + total) % total;
//     if (loaded.has(i)) return;
//     loaded.add(i);
//     const slide = slides[i];
//     const main = $(".slide__img", slide);
//     const bg = $(".slide__bg", slide);
//     const fallback = placeholderFor(photos[i], i + 1);
//     main.addEventListener("error", () => { main.src = fallback; bg.src = fallback; }, { once: true });
//     main.src = photos[i];
//     bg.src = photos[i];
//   };

//   // Centre the active slide in the viewport
//   const offsetFor = (i) => {
//     const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
//     const step = slides[0].offsetWidth + gap;
//     return (viewport.clientWidth - slides[0].offsetWidth) / 2 - i * step;
//   };
//   const position = (extra = 0) => { track.style.transform = `translate3d(${offsetFor(index) + extra}px,0,0)`; };

//   function go(to, { user = false } = {}) {
//     index = (to + total) % total;
//     slides.forEach((s, i) => {
//       s.classList.toggle("is-active", i === index);
//       $(".slide__btn", s).tabIndex = i === index ? 0 : -1;
//     });
//     dots.forEach((d, i) => d.setAttribute("aria-current", String(i === index)));
//     counter.textContent = `${pad(index + 1)} / ${pad(total)}`;
//     [index, index + 1, index - 1, index + 2].forEach(load);
//     position();
//     if (user) { live.textContent = `Photo ${index + 1} of ${total}`; holdUntil = Date.now() + 8000; }
//     schedule();
//   }

//   /* Autoplay: runs only when the carousel is on screen and nobody is interacting */
//   const canPlay = () => total > 1 && visible && !hovering && !document.hidden && !reducedMotion() && $("#lightbox").hidden;
//   function schedule() {
//     clearTimeout(timer);
//     progress.classList.remove("is-running", "is-paused");
//     if (!canPlay()) return;
//     const holdFor = Math.max(0, holdUntil - Date.now());
//     timer = setTimeout(() => {
//       void progress.offsetWidth;                  // restart the progress line
//       progress.classList.add("is-running");
//       timer = setTimeout(() => go(index + 1), autoplayMs);
//     }, holdFor);
//   }
//   root.refreshAutoplay = schedule;

//   // Controls
//   $("[data-prev]", root).addEventListener("click", () => go(index - 1, { user: true }));
//   $("[data-next]", root).addEventListener("click", () => go(index + 1, { user: true }));
//   dots.forEach((d, i) => d.addEventListener("click", () => go(i, { user: true })));
//   viewport.addEventListener("keydown", (e) => {
//     if (e.key === "ArrowLeft") { e.preventDefault(); go(index - 1, { user: true }); }
//     if (e.key === "ArrowRight") { e.preventDefault(); go(index + 1, { user: true }); }
//   });

//   // Keyboard "click" on a slide opens the viewer (pointer taps are handled below)
//   slides.forEach((s, i) => $(".slide__btn", s).addEventListener("click", (e) => {
//     if (e.detail === 0) openViewer(photos, i, root, go);
//   }));

//   // Swipe / drag
//   let startX = 0, startY = 0, dx = 0, dragging = false, decided = false, horizontal = false, startSlide = -1;
//   viewport.addEventListener("pointerdown", (e) => {
//     if (e.button !== 0) return;
//     dragging = true; decided = false; horizontal = false; dx = 0;
//     startX = e.clientX; startY = e.clientY;
//     const slide = e.target.closest(".slide");
//     startSlide = slide ? slides.indexOf(slide) : -1;
//     clearTimeout(timer); progress.classList.add("is-paused");
//   });
//   viewport.addEventListener("pointermove", (e) => {
//     if (!dragging) return;
//     const mx = e.clientX - startX, my = e.clientY - startY;
//     if (!decided && (Math.abs(mx) > 6 || Math.abs(my) > 6)) {
//       decided = true;
//       horizontal = Math.abs(mx) > Math.abs(my);
//       if (horizontal) { track.classList.add("is-dragging"); viewport.setPointerCapture(e.pointerId); }
//     }
//     if (horizontal) {
//       dx = mx;
//       const atEdge = (index === 0 && dx > 0) || (index === total - 1 && dx < 0);
//       position(atEdge ? dx * 0.35 : dx);
//     }
//   });
//   const endDrag = (e) => {
//     if (!dragging) return;
//     dragging = false;
//     track.classList.remove("is-dragging");
//     if (horizontal && Math.abs(dx) > 45) {
//       go(index + (dx < 0 ? 1 : -1), { user: true });
//     } else if (!decided && e.type === "pointerup" && startSlide !== -1) {
//       // A tap: open the active photo, or bring a side photo to the centre
//       if (startSlide === index) openViewer(photos, index, root, go);
//       else go(startSlide, { user: true });
//     } else {
//       position();
//       schedule();
//     }
//   };
//   viewport.addEventListener("pointerup", endDrag);
//   viewport.addEventListener("pointercancel", endDrag);

//   // Pause on hover (mouse only), when off screen, or when the tab is hidden
//   if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
//     root.addEventListener("mouseenter", () => { hovering = true; schedule(); });
//     root.addEventListener("mouseleave", () => { hovering = false; schedule(); });
//   }
//   if ("IntersectionObserver" in window) {
//     new IntersectionObserver(([en]) => { visible = en.isIntersecting; schedule(); }, { threshold: 0.35 }).observe(viewport);
//   } else { visible = true; }
//   document.addEventListener("visibilitychange", schedule);

//   let resizeFrame;
//   window.addEventListener("resize", () => {
//     cancelAnimationFrame(resizeFrame);
//     resizeFrame = requestAnimationFrame(() => { track.classList.add("is-dragging"); position(); requestAnimationFrame(() => track.classList.remove("is-dragging")); });
//   });

//   // First layout without animating into place
//   track.classList.add("is-dragging");
//   go(0);
//   requestAnimationFrame(() => requestAnimationFrame(() => track.classList.remove("is-dragging")));
// }


// /* ==============================================================
//    5. LIGHTBOX (fullscreen photo)
//    ============================================================== */
// const viewer = { photos: [], index: 0, carousel: null, sync: null, lastFocus: null, startX: null, day: "" };

// function initViewer() {
//   const box = $("#lightbox");
//   $("#lb-close").addEventListener("click", closeViewer);
//   $("#lb-prev").addEventListener("click", () => stepViewer(-1));
//   $("#lb-next").addEventListener("click", () => stepViewer(1));
//   $("[data-lightbox-close]", box).addEventListener("click", closeViewer);

//   document.addEventListener("keydown", (e) => {
//     if (box.hidden) return;
//     if (e.key === "Escape") { e.preventDefault(); closeViewer(); }
//     if (e.key === "ArrowLeft") { e.preventDefault(); stepViewer(-1); }
//     if (e.key === "ArrowRight") { e.preventDefault(); stepViewer(1); }
//     if (e.key === "Tab") {                                   // keep focus inside
//       const items = $$("button:not([hidden]), a[href]:not([hidden])", box).filter((el) => el.offsetParent !== null);
//       const first = items[0], last = items[items.length - 1];
//       if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
//       else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
//     }
//   });

//   // Swipe between photos on phones
//   box.addEventListener("touchstart", (e) => { viewer.startX = e.changedTouches[0].clientX; }, { passive: true });
//   box.addEventListener("touchend", (e) => {
//     if (viewer.startX === null) return;
//     const dx = e.changedTouches[0].clientX - viewer.startX;
//     viewer.startX = null;
//     if (Math.abs(dx) > 50) stepViewer(dx < 0 ? 1 : -1);
//   }, { passive: true });
// }

// function openViewer(photos, index, carouselRoot, sync) {
//   const box = $("#lightbox");
//   const day = carouselRoot.closest(".day");
//   Object.assign(viewer, {
//     photos, index, carousel: carouselRoot, sync,
//     lastFocus: document.activeElement,
//     day: day ? $(".day__title", day).textContent : ""
//   });
//   showInViewer(false);
//   box.hidden = false;
//   document.body.classList.add("no-scroll");
//   if (carouselRoot.refreshAutoplay) carouselRoot.refreshAutoplay();
//   requestAnimationFrame(() => requestAnimationFrame(() => box.classList.add("is-open")));
//   $("#lb-close").focus();
// }

// async function closeViewer() {
//   const box = $("#lightbox");
//   box.classList.remove("is-open");
//   document.body.classList.remove("no-scroll");
//   if (viewer.sync) viewer.sync(viewer.index);              // carousel follows the lightbox
//   await wait(400);
//   if (box.classList.contains("is-open")) return;
//   box.hidden = true;
//   if (viewer.carousel && viewer.carousel.refreshAutoplay) viewer.carousel.refreshAutoplay();
//   if (viewer.lastFocus) viewer.lastFocus.focus({ preventScroll: true });
// }

// function stepViewer(step) {
//   if (viewer.photos.length < 2) return;
//   viewer.index = (viewer.index + step + viewer.photos.length) % viewer.photos.length;
//   showInViewer(true);
// }

// async function showInViewer(animate) {
//   const stage = $("#lb-stage");
//   const img = $("#lb-img");
//   const download = $("#lb-download");
//   const i = viewer.index;
//   const src = viewer.photos[i];
//   const total = viewer.photos.length;

//   if (animate && !reducedMotion()) { stage.classList.add("is-swapping"); await wait(180); }

//   download.hidden = false;
//   img.onload = () => stage.classList.remove("is-swapping");
//   img.onerror = () => {                       // file not added yet: show stand-in, hide Download
//     img.onerror = null;
//     img.src = placeholderFor(src, i + 1);
//     download.hidden = true;
//   };
//   img.src = src;
//   img.alt = `${viewer.day} at the ACBF Summit 2026, photo ${i + 1} of ${total}`;
//   if (img.complete && img.naturalWidth) stage.classList.remove("is-swapping");

//   $("#lb-current").textContent = pad(i + 1);
//   $("#lb-total").textContent = pad(total);
//   $("#lb-caption").textContent = viewer.day;

//   const ext = (src.split(".").pop() || "jpg").split("?")[0];
//   download.href = src;
//   download.setAttribute("download", `ACBF-Summit-2026-${viewer.day}-${pad(i + 1)}.${ext}`);

//   const single = total < 2;
//   $("#lb-prev").hidden = single;
//   $("#lb-next").hidden = single;

//   // Preload neighbours for instant swipes
//   if (!single) [1, -1].forEach((d) => { new Image().src = viewer.photos[(i + d + total) % total]; });
// }


// /* ==============================================================
//    6. START
//    ============================================================== */
// document.addEventListener("DOMContentLoaded", () => {
//   initLogos();
//   if (AccessService.isRemembered()) {
//     $("#gate").hidden = true;
//     showGallery();
//   } else {
//     initGate();
//   }
// });