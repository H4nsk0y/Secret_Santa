"use strict";

(() => {
  const instanceKey = Symbol.for("secretSanta.gallery");
  if (window[instanceKey]) return;
  const gallery = document.querySelector(".holiday-photo");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const slides = [gallery.querySelector(".photo-slide")];
  let active = 0;
  let timer = 0;
  let suspended = false;

  for (let index = 2; index <= 9; index += 1) {
    const slide = document.createElement("div");
    slide.className = "photo-slide";
    slide.setAttribute("aria-hidden", "true");
    slide.style.setProperty("--photo", "url('./assets/family/photo-" + index + ".webp')");
    const image = document.createElement("img");
    image.src = "./assets/family/photo-" + index + ".webp";
    image.alt = "Семейное фото " + index + " из 9";
    image.decoding = "async";
    slide.append(image);
    gallery.append(slide);
    slides.push(slide);
  }

  function nextSlide() {
    const next = (active + 1) % slides.length;
    const image = slides[next].querySelector("img");
    if (!image.complete || !image.naturalWidth) return;
    slides[active].classList.remove("is-active");
    slides[active].setAttribute("aria-hidden", "true");
    slides[next].classList.add("is-active");
    slides[next].removeAttribute("aria-hidden");
    active = next;
  }

  function syncGallery() {
    clearInterval(timer);
    timer = 0;
    if (!suspended && !document.hidden && !reducedMotion.matches) {
      timer = setInterval(nextSlide, 3000);
    }
  }

  function onPageHide(event) {
    if (!event.persisted) {
      dispose();
      return;
    }
    suspended = true;
    syncGallery();
  }

  function onPageShow() {
    suspended = false;
    syncGallery();
  }

  function dispose() {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", syncGallery);
    reducedMotion.removeEventListener("change", syncGallery);
    window.removeEventListener("pagehide", onPageHide);
    window.removeEventListener("pageshow", onPageShow);
    for (const slide of slides.slice(1)) slide.remove();
    slides[0].classList.add("is-active");
    slides[0].removeAttribute("aria-hidden");
    delete window[instanceKey];
  }

  window[instanceKey] = { dispose };
  document.addEventListener("visibilitychange", syncGallery);
  reducedMotion.addEventListener("change", syncGallery);
  window.addEventListener("pagehide", onPageHide);
  window.addEventListener("pageshow", onPageShow);
  syncGallery();
})();
