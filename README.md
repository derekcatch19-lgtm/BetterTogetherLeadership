# Better Together Consulting Website

This is a static website for Better Together Consulting. It uses plain HTML, CSS, and a small JavaScript file, so it is easy to edit and does not require a build step.

## Run Locally

Open `index.html` directly in a browser.

Optional local server:

```powershell
py -m http.server 8080
```

Then visit `http://localhost:8080` from this folder.

## Edit Text

Edit the homepage in `index.html`. The other pages are `about.html`, `speaking.html` (presentations and public agenda), `book.html` (including reviews), `resources.html` (free prompts and templates), `solutions.html` (software demos), `media.html`, `portal.html` (Gallery Walk, workshop materials, AI ZIPs and school downloads) and `contact.html`. Shared menu labels and legacy bookmark redirects live in `navigation.js`. Page-specific styles are in `pages.css`. The AI catalog is in `script.js`.

## Edit Workshop Access Codes

The workshop and AI tool ZIPs use POST /api/workshop. Each code wraps the same package key in api/_participants.json. Keep codes out of client files. Use a local server supporting Vercel functions to test downloads.

## Edit Graduation Intelligence Center Update Codes

The Graduation Intelligence Center update downloads are served through `api/gic-download.js`.
Search for `gicAccessCodes` and add or remove school-specific codes in that list.
The current pilot update code is `Culpeper26`.

## Edit Styles

Colors, spacing, layout, and responsive behavior are in `styles.css`. The main brand colors are defined near the top in the `:root` block.

## Replace Images

The hero image is located at `assets/school-leadership-hero.png`. Replace that file with a new image using the same filename, or update the image path in `index.html`.

The About section includes a headshot placeholder. Replace the placeholder block in `index.html` with an image when a professional headshot is ready.

## Notes

- No payment processing is included.
- No login system is included.
- No student data features are included.
- The contact form posts to `/api/contact`, a Vercel serverless function.

## Contact Form Setup on Vercel

The contact form uses Resend to send messages securely.

Add these environment variables in Vercel:

```text
RESEND_API_KEY=your_resend_api_key
CONTACT_TO=bettertogetherleadership@gmail.com
CONTACT_FROM=Better Together Leadership <your_verified_sender@yourdomain.com>
```

`CONTACT_FROM` should use a sender address verified in Resend. After adding or changing environment variables, redeploy the site.
The site always sends contact form messages to `bettertogetherleadership@gmail.com`. If your Vercel
variable is currently named `resend_API`, the contact route will still read it, but `RESEND_API_KEY`
is the recommended name.
