const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".primary-navigation");

if (menuButton && navigation) {
  menuButton.addEventListener("click", () => {
    const isExpanded = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isExpanded));
    menuButton.setAttribute("aria-label", isExpanded ? "Open navigation menu" : "Close navigation menu");
    navigation.classList.toggle("is-open", !isExpanded);
  });

  navigation.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement) {
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Open navigation menu");
      navigation.classList.remove("is-open");
    }
  });
}

const revealElements = document.querySelectorAll(".reveal");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function metadataText(item) {
  if (item.type === "video") {
    return "MP4 · source metadata not available";
  }
  const camera = item.camera || "Camera not embedded";
  const lens = item.lens || "Lens not embedded";
  const timestamp = item.timestamp || "Timestamp not embedded";
  return `${camera} · ${lens} · ${timestamp}`;
}

function createArchiveMedia(item, index) {
  const figure = document.createElement("figure");
  figure.className = "archive-media";

  if (item.type === "video") {
    const video = document.createElement("video");
    video.src = item.src;
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = "metadata";
    video.title = metadataText(item);
    figure.appendChild(video);
  } else {
    const image = document.createElement("img");
    image.src = item.src;
    image.alt = `Original media archive item ${index + 1}`;
    image.loading = "lazy";
    image.title = metadataText(item);
    figure.appendChild(image);
  }

  const caption = document.createElement("figcaption");
  caption.className = "media-caption";
  caption.innerHTML = `<strong>${String(index + 1).padStart(2, "0")}</strong><span class="media-source-label">${metadataText(item)}</span>`;
  figure.appendChild(caption);
  return figure;
}

function renderArchiveGallery(limit) {
  const gallery = document.querySelector(".gallery-grid");
  if (!gallery || !window.MEDIA_MANIFEST) return;

  const items = limit ? window.MEDIA_MANIFEST.slice(0, limit) : window.MEDIA_MANIFEST;
  const fragment = document.createDocumentFragment();
  items.forEach((item, index) => fragment.appendChild(createArchiveMedia(item, index)));
  gallery.appendChild(fragment);
}

renderArchiveGallery(document.body.dataset.fullGallery ? undefined : 24);

const firstImage = window.MEDIA_MANIFEST?.find((item) => item.type === "image");
const heroImage = document.querySelector(".hero-image");
if (firstImage && heroImage) {
  heroImage.style.backgroundImage = `url("${firstImage.src}")`;
  heroImage.style.backgroundPosition = "center 32%";
}

document.querySelectorAll("[data-gallery-route]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    if (window.location.protocol === "file:" || window.location.hostname === "") {
      window.location.href = "Gallery.html";
    } else {
      window.location.href = "/Gallery";
    }
  });
});

if ("IntersectionObserver" in window && !reduceMotion) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}
