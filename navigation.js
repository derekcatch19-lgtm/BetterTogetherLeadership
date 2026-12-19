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
  if (document.body.dataset.page === "portal" && location.hash === "#school-downloads") history.replaceState(null, "", "#portal-menu");
  const anchor = location.hash.slice(1);
  if (routes[anchor] === "portal" && document.body.dataset.page !== "portal") {
    location.replace("portal.html#" + anchor);
  } else if (document.body.dataset.page === "index" && Object.hasOwn(routes, anchor)) {
    location.replace(routes[anchor] + ".html#" + anchor);
  }
}
routeBookmark();
window.addEventListener("hashchange", routeBookmark);

const gicURL = "gic.html";
const explore = [
  ["index.html", "Home"], ["about.html", "Meet Derek"],
  ["speaking.html", "Speaking & Workshops"], ["solutions.html", "School Solutions"],
  ["resources.html", "Resources"], ["media.html", "Media"]
];
const solutionLinks = [
  ["solutions.html","All school software"],
  ["solutions.html#math","Progress trackers"],
  ["solutions.html#sol","Assessment and grade tools"],
  ["resources.html","All resources"],
  ["resources.html#ai-tools","Free AI prompts"],
  ["resources.html#leadership-tools","Leadership tools"],
  ["book.html","Better Together book"]
];
const header = document.querySelector(".site-header");
header.innerHTML = `
  <a class="skip" href="#main">Skip to content</a>
  <nav class="nav-shell" aria-label="Main">
    <a class="brand" href="index.html" aria-label="Better Together Leadership home">
      <span class="brand-mark"><img src="assets/better-together-leadership-logo.png" alt=""></span>
      <span>Better Together<br><b>Leadership</b></span>
    </a>
    <a class="quick-gic" href="${gicURL}" aria-label="GIC: Graduation Intelligence Center">GIC</a>
    <button class="nav-toggle" type="button" aria-controls="menu" aria-label="Open navigation" aria-expanded="false">
      <span></span><span></span><span></span>
    </button>
    <div class="nav-links" id="menu"></div>
  </nav>`;
const menu = header.querySelector("#menu");
const toggleMenu = header.querySelector(".nav-toggle");
const linkList = items => items.map(([url,label]) => `<a href="${url}">${label}</a>`).join("");
menu.innerHTML = `
  ${linkList(explore.slice(1,3))}
  <a class="desktop-gic" href="${gicURL}" aria-label="GIC: Graduation Intelligence Center">GIC</a>
  <div class="nav-item">
    <button type="button" aria-expanded="false" aria-controls="solution-links">School Solutions</button>
    <div class="subnav" id="solution-links" hidden>${linkList(solutionLinks)}</div>
  </div>
  <a href="media.html">Media</a>
  <a href="portal.html" class="portal-cta">Partner Portal</a>
  <a href="contact.html" class="nav-cta">Schedule a Conversation</a>`;
function highlightPage() {
  const page = document.body.dataset.page;
  const current = page === "solutions" && location.hash.startsWith("#gic") ? gicURL : page + ".html";
  menu.querySelector("button").classList.toggle("current-group", solutionLinks.some(([url]) => url === current));
  for (const link of header.querySelectorAll("a[href]")) {
    link.removeAttribute("aria-current");
    if (link.getAttribute("href") === current) link.setAttribute("aria-current","page");
  }
}
highlightPage();
window.addEventListener("hashchange", highlightPage);
function closeMenus() {
  for (const button of menu.querySelectorAll("button")) {
    button.setAttribute("aria-expanded","false");
    button.nextElementSibling.hidden = true;
  }
}
function mobile(open) {
  closeMenus();
  menu.classList.toggle("is-open",open);
  toggleMenu.setAttribute("aria-expanded",String(open));
  toggleMenu.setAttribute("aria-label",open ? "Close navigation" : "Open navigation");
}
toggleMenu.onclick = () => mobile(!menu.classList.contains("is-open"));
for (const button of menu.querySelectorAll("button")) {
  button.onclick = () => {
    const opening = button.nextElementSibling.hidden;
    closeMenus();
    button.nextElementSibling.hidden = !opening;
    button.setAttribute("aria-expanded",String(opening));
  };
}
header.addEventListener("keydown", e => {
  if (e.key !== "Escape") return;
  const active = menu.querySelector('button[aria-expanded="true"]');
  if (active) { closeMenus(); active.focus(); }
  else if (menu.classList.contains("is-open")) { mobile(false); toggleMenu.focus(); }
});
document.addEventListener("click", e => {
  if (!header.contains(e.target) || e.target.closest("a")) mobile(false);
});
document.addEventListener("focusin", e => {
  if (!header.contains(e.target)) mobile(false);
  else if (!menu.contains(e.target)) closeMenus();
});
matchMedia("(max-width: 1210px)").addEventListener("change", () => mobile(false));

document.addEventListener("DOMContentLoaded", () => {
  document.querySelector(".site-footer").innerHTML = `
    <div class="section-inner">
      <div class="foot-grid">
        <div><img width="98" height="98" loading="lazy" src="assets/better-together-leadership-logo.png" alt="Better Together Leadership">
          <strong>Lead. Connect. Grow. Impact.</strong>
          <p>Leadership coaching, professional learning and software for school teams.</p>
        </div>
        <nav aria-label="Explore"><strong>Explore</strong>
          ${linkList(explore)}
          <a href="book.html">The Book</a>
        </nav>
        <nav aria-label="Educational solutions"><strong>Educational solutions</strong>
          <a href="${gicURL}">Graduation Intelligence Center</a>
          <a href="contact.html?demo=gic">Request a Demonstration</a>
          <a href="solutions.html#math">Educational Technology Tools</a>
          <a href="portal.html">Partner Portal</a>
        </nav>
        <nav aria-label="Connect"><strong>Connect</strong>
          <a href="contact.html">Schedule a Conversation</a>
          <a href="mailto:bettertogetherleadership@gmail.com">bettertogetherleadership@gmail.com</a>
          <a href="https://www.linkedin.com/in/derekcantrell19/">Derek on LinkedIn</a>
        </nav>
      </div>
      <div class="legal"><span>&copy; ${new Date().getFullYear()} Better Together Leadership Coaching, LLC. All rights reserved.</span><a href="#top">Back to top &uarr;</a></div>
    </div>`;
});
