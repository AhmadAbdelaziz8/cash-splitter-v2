// Fade each .reveal element in the first time it scrolls into view.
const revealObserver = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("is-visible");
      revealObserver.unobserve(entry.target);
    }
  },
  { threshold: 0.1 }
);

document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

// Google Analytics (gtag.js loads from index.html).
window.dataLayer = window.dataLayer || [];
function gtag() {
  dataLayer.push(arguments);
}
gtag("js", new Date());
gtag("config", "G-NDXP73T6CT");

document.getElementById("download-button")?.addEventListener("click", () => {
  gtag("event", "click", { event_category: "Button", event_label: "APK Download" });
});
