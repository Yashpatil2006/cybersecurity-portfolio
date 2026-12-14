# Cybersecurity Portfolio - Yash Patil

A static, responsive personal portfolio built with HTML5, CSS3, and vanilla JavaScript. It uses a minimal near-black palette, restrained purple accents, a static network illustration, and works on GitHub Pages without a build step or external runtime dependencies.

## Pages

- `index.html` - portfolio overview
- `about.html` and `skills.html` - profile and skill areas, distinguishing cybersecurity learning topics from tools and technologies whose proficiency is unspecified
- `projects.html` - project cards, with `project.html?id=<project-id>` detail pages
- `research.html#labs` - authorized security learning areas
- `research.html#disclosures` - vulnerability research and disclosure status
- `research-report.html` - reusable, clearly labelled report template; `research-report.html?id=<report-id>` for report details
- `blogs.html` - searchable and filterable article index
- `article.html?id=<article-id>` - article details and code blocks
- `certifications.html`, `resume.html`, and `contact.html` - verified credentials and contact information, with honest empty states until details are supplied

## Adding content

Edit `js/content.js` to add projects, published articles, certificates, lab learning areas, or verified research reports. Keep IDs unique and use only authorized scope information in research entries. Detail pages are generated from these records; code blocks are rendered as text, long articles get a generated table of contents, and same-origin images can be added with descriptive alt text.

Project records accept an ID, title, description, category, status, technologies, and optional repository URL. Article records accept an ID, title, description, publication date, reading time, category, and content sections (`heading`, `paragraph`, `list`, `code`, or `image`). Certificate records accept a name, issuer, issue date, and optional credential verification URL. Research report records accept an ID, environment type (`authorized-lab` or `coordinated-disclosure`), scope, category, severity and justification, technical explanation, evidence, optional same-origin evidence images, impact, remediation, disclosure status, and lessons learned.

## Local preview

Open `index.html` directly in a modern browser or serve the project directory with any static file server. No compilation or dependency installation is required.