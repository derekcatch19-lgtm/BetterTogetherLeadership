// Keep old bookmarks, workshop QR codes and shared resource links working.
const routes = {
  about: "about", book: "book", testimonials: "book", media: "media",
  services: "speaking", workshops: "speaking", "people-over-paperwork": "speaking",
  resources: "resources", "ai-tools": "resources", "leadership-tools": "resources",
  "gic-updates": "portal", "school-tools-suite": "portal", contact: "contact",
  "ai-gallery-walk": "portal", "workshop-resource-library": "portal",
  "school-downloads": "portal", "ai-downloads": "portal", "workshop-materials": "portal"
};
function routeBookmark() {
  const anchor = location.hash.slice(1);
  if (routes[anchor] === "portal" && document.body.dataset.page !== "portal") {
    location.replace("portal.html#" + anchor);
  } else if (document.body.dataset.page === "index" && Object.hasOwn(routes, anchor)) {
    location.replace(routes[anchor] + ".html#" + anchor);
  }
}
routeBookmark();
window.addEventListener("hashchange", routeBookmark);

const destinations = [
  ["index", "Home"], ["about", "About"], ["speaking", "Speaking & Workshops"],
  ["book", "Book"], ["resources", "Resources"], ["solutions", "School Solutions"],
  ["media", "Media"], ["portal", "Partner Portal"], ["contact", "Contact"]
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
  if (page === "portal") link.className = "portal-cta";
  document.getElementById("menu").append(link);
}
