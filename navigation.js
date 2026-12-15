// Keep old bookmarks, workshop QR codes and shared resource links working.
const routes = {
  about: "about", book: "book", testimonials: "book", media: "media",
  services: "speaking", workshops: "speaking", "people-over-paperwork": "speaking",
  resources: "resources", "ai-tools": "resources", "leadership-tools": "resources",
  "gic-updates": "solutions", "school-tools-suite": "solutions", contact: "contact",
  "ai-gallery-walk": "speaking", "workshop-resource-library": "speaking"
};
function routeBookmark() {
  const anchor = location.hash.slice(1);
  if (document.body.dataset.page === "index" && Object.hasOwn(routes, anchor)) {
    location.replace(routes[anchor] + ".html#" + anchor);
  }
}
routeBookmark();
window.addEventListener("hashchange", routeBookmark);

const destinations = [
  ["index", "Home"], ["about", "About Derek"], ["speaking", "Speaking & Workshops"],
  ["book", "The Book"], ["resources", "Resources"], ["solutions", "School Solutions"],
  ["media", "Media"], ["portal", "Participant Portal"], ["contact", "Contact"]
];
document.querySelector(".site-header").innerHTML = `
      <nav class="nav-shell" aria-label="Main navigation">
        <a class="brand" href="index.html" aria-label="Better Together Leadership home">
          <span class="brand-mark">
            <img src="assets/better-together-leadership-logo.png" alt="" />
          </span>
          <span>Better Together<br><b>Leadership</b></span>
        </a>
        <button class="nav-toggle" type="button" aria-controls="menu" aria-label="Open navigation" aria-expanded="false">
          <span></span>
          <span></span>
          <span></span>
        </button>
        <div class="nav-links" data-nav-links id="menu">
        </div>
      </nav>`;
for (const [page, label] of destinations) {
  const link = document.createElement("a");
  link.href = page + ".html";
  link.textContent = label;
  if (document.body.dataset.page === page) link.setAttribute("aria-current", "page");
  if (page === "contact") link.className = "nav-cta";
  document.getElementById("menu").append(link);
}
