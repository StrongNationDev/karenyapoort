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

function extractArchiveDate(item) {
  const filenameMatch = item.name.match(/(?:^|[-_])((?:19|20)\d{2})[-_.]?(\d{2})[-_.]?(\d{2})(?:[-_.]|$)/);
  if (filenameMatch) {
    const [, year, month, day] = filenameMatch;
    const parsed = new Date(Number(year), Number(month) - 1, Number(day));
    if (!Number.isNaN(parsed.getTime())) {
      return parsed;
    }
  }

  const fallback = new Date(item.creationTimestamp);
  return Number.isNaN(fallback.getTime()) ? null : fallback;
}

function formatArchiveDate(item) {
  const date = extractArchiveDate(item);
  if (!date) return "Archive date unavailable";
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit"
  }).format(date);
}

function metadataText(item) {
  const archiveDate = `Archive date: ${formatArchiveDate(item)}`;
  if (item.type === "video") {
    return `MP4 · ${archiveDate}`;
  }
  const camera = item.camera || "Camera not embedded";
  const lens = item.lens || "Lens not embedded";
  return `${camera} · ${lens} · ${archiveDate}`;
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
  const number = document.createElement("strong");
  number.textContent = String(index + 1).padStart(2, "0");
  const details = document.createElement("span");
  details.className = "media-source-label";
  details.textContent = metadataText(item);
  caption.append(number, details);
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

function initializeVideoSlider() {
  const slider = document.querySelector("[data-video-slider]");
  if (!slider) return;

  const track = slider.querySelector(".video-track");
  const slides = [...slider.querySelectorAll(".video-slide")];
  const currentLabel = slider.querySelector("[data-current-slide]");
  const previousButton = slider.querySelector(".slider-prev");
  const nextButton = slider.querySelector(".slider-next");
  let currentIndex = 0;
  let touchStartX = null;

  const showSlide = (index) => {
    currentIndex = (index + slides.length) % slides.length;
    track.style.transform = `translateX(-${currentIndex * 100}%)`;
    currentLabel.textContent = String(currentIndex + 1).padStart(2, "0");
    slides.forEach((slide, slideIndex) => {
      slide.setAttribute("aria-hidden", String(slideIndex !== currentIndex));
      slide.inert = slideIndex !== currentIndex;
    });
  };

  previousButton.addEventListener("click", () => showSlide(currentIndex - 1));
  nextButton.addEventListener("click", () => showSlide(currentIndex + 1));
  slider.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") showSlide(currentIndex - 1);
    if (event.key === "ArrowRight") showSlide(currentIndex + 1);
  });
  slider.addEventListener("touchstart", (event) => {
    touchStartX = event.changedTouches[0].clientX;
  }, { passive: true });
  slider.addEventListener("touchend", (event) => {
    if (touchStartX === null) return;
    const distance = event.changedTouches[0].clientX - touchStartX;
    if (Math.abs(distance) > 45) showSlide(currentIndex + (distance < 0 ? 1 : -1));
    touchStartX = null;
  }, { passive: true });

  showSlide(0);
}

initializeVideoSlider();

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
