const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const content = window.PORTFOLIO_CONTENT || {};

function makeElement(tagName, className, text) {
  const element = document.createElement(tagName);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function setPageTitle(title) {
  document.title = `${title} | Yash Patil`;
}

function safeExternalUrl(value) {
  if (!value) return "";
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.href : "";
  } catch {
    return "";
  }
}

function safeImageUrl(value) {
  if (!value) return "";
  try {
    const url = new URL(value, window.location.href);
    const sameOrigin = url.origin === window.location.origin;
    const sameOriginWeb = sameOrigin && (url.protocol === "https:" || url.protocol === "http:");
    const localFile = url.protocol === "file:" && window.location.protocol === "file:";
    return sameOriginWeb || localFile ? url.href : "";
  } catch {
    return "";
  }
}

function makeSeverityBadge(value) {
  const severity = String(value || "").trim();
  const knownSeverities = ["critical", "high", "medium", "low", "informational"];
  const severityClass = knownSeverities.includes(severity.toLowerCase()) ? ` severity-${severity.toLowerCase()}` : "";
  return makeElement("span", `severity-badge${severityClass}`, severity || "Not assessed");
}

function appendEmptyState(container, heading, message, headingTag = "h2") {
  const state = makeElement("section", "glass-card empty-state");
  state.append(makeElement(headingTag, "", heading), makeElement("p", "", message));
  container.replaceChildren(state);
}

function appendTechTags(container, values) {
  if (!Array.isArray(values) || values.length === 0) return false;
  values.forEach(value => container.append(makeElement("span", "tech-tag", value)));
  return true;
}

function renderProjects() {
  const container = document.getElementById("project-list");
  if (!container) return;
  const projects = Array.isArray(content.projects) ? content.projects : [];
  if (projects.length === 0) {
    appendEmptyState(container, "No projects listed", "There are currently no project entries to display.");
    return;
  }

  projects.forEach(project => {
    const card = makeElement("article", "glass-card project-card");
    const category = makeElement("p", "eyebrow-label", project.category || "Project");
    const heading = makeElement("h2", "", project.title);
    const description = makeElement("p", "card-description", project.description || "Description unavailable.");
    const tags = makeElement("div", "tech-tags");
    const hasTechnologies = appendTechTags(tags, project.technologies);
    const meta = makeElement("div", "project-meta");
    if (project.status) {
      meta.append(makeElement("span", "meta-label", "Status"), makeElement("span", "meta-value", project.status));
    }
    const actions = makeElement("div", "card-actions");
    const details = makeElement("a", "button button-secondary", "View details");
    details.href = `project.html?id=${encodeURIComponent(project.id)}`;
    actions.append(details);
    const repository = safeExternalUrl(project.repository);
    if (repository) {
      const repoLink = makeElement("a", "text-link", "GitHub repository ↗");
      repoLink.href = repository;
      repoLink.target = "_blank";
      repoLink.rel = "noopener noreferrer";
      actions.append(repoLink);
    }
    card.append(category, heading, description);
    if (project.status) card.append(meta);
    if (hasTechnologies) card.append(tags);
    card.append(actions);
    container.append(card);
  });
}

function renderProjectDetail() {
  const container = document.getElementById("project-detail");
  if (!container) return;
  const id = new URLSearchParams(window.location.search).get("id");
  const project = (Array.isArray(content.projects) ? content.projects : []).find(item => item.id === id);
  if (!project) {
    setPageTitle("Project not found");
    appendEmptyState(container, "Project not found", "This project link may be incorrect or the project is no longer listed.", "h1");
    return;
  }

  setPageTitle(project.title);
  const header = makeElement("header", "detail-heading");
  header.append(
    makeElement("p", "eyebrow-label", project.category || "Project"),
    makeElement("h1", "page-title", project.title),
    makeElement("p", "section-lead", project.description || "Description unavailable.")
  );
  const detailGrid = makeElement("div", "detail-grid");
  const status = makeElement("section", "glass-card detail-panel");
  status.append(makeElement("h2", "", "Completion status"), makeElement("p", "", project.status || "Not listed"));
  const technology = makeElement("section", "glass-card detail-panel");
  technology.append(makeElement("h2", "", "Technologies"));
  const tags = makeElement("div", "tech-tags");
  if (!appendTechTags(tags, project.technologies)) tags.append(makeElement("p", "muted-copy", "Not listed"));
  technology.append(tags);
  detailGrid.append(status, technology);
  container.replaceChildren(header, detailGrid);

  const repository = safeExternalUrl(project.repository);
  if (repository) {
    const link = makeElement("a", "button button-primary", "Open GitHub repository ↗");
    link.href = repository;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    container.append(link);
  }
}

function renderLabs() {
  const container = document.getElementById("lab-list");
  if (!container) return;
  const labs = Array.isArray(content.labs) ? content.labs : [];
  if (labs.length === 0) {
    appendEmptyState(container, "No security labs listed", "There are currently no lab entries to display.");
    return;
  }
  labs.forEach(lab => {
    const card = makeElement("article", "glass-card mini-card");
    card.append(makeElement("span", "eyebrow-label", lab.category || "Learning"), makeElement("h3", "", lab.title), makeElement("p", "", lab.description));
    container.append(card);
  });
}

function renderResearchReports() {
  const container = document.getElementById("research-list");
  if (!container) return;
  const reports = Array.isArray(content.researchReports) ? content.researchReports : [];
  if (reports.length === 0) {
    appendEmptyState(container, "No vulnerability reports published", "There are no verified vulnerability reports to share at this time. The report template is separate and does not represent a finding.");
    return;
  }
  reports.forEach(report => {
    const card = makeElement("article", "glass-card report-summary");
    const title = makeElement("h3");
    const detailLink = makeElement("a", "", report.title);
    detailLink.href = `research-report.html?id=${encodeURIComponent(report.id)}`;
    title.append(detailLink);
    const scopeLabel = report.environmentType === "authorized-lab"
      ? "Authorized lab"
      : report.environmentType === "coordinated-disclosure"
        ? "Coordinated disclosure"
        : "Research scope not provided";
    card.append(
      makeElement("span", "eyebrow-label", scopeLabel),
      title,
      makeElement("p", "", report.category || "Category not provided"),
      makeSeverityBadge(report.severity),
      makeElement("p", "muted-copy", `Disclosure status: ${report.disclosureStatus || "Not provided"}`)
    );
    container.append(card);
  });
}

function renderResearchReportDetail() {
  const reportGrid = document.getElementById("report-grid");
  if (!reportGrid) return;
  const id = new URLSearchParams(window.location.search).get("id");
  if (!id) return;

  const report = (Array.isArray(content.researchReports) ? content.researchReports : []).find(item => item.id === id);
  const pageHeading = document.querySelector(".page-heading");
  if (!report) {
    setPageTitle("Report not found");
    if (pageHeading) {
      pageHeading.querySelector(".section-kicker").textContent = "VULNERABILITY RESEARCH";
      pageHeading.querySelector(".page-title").textContent = "Report not found";
      pageHeading.querySelector(".section-lead").textContent = "No published research report matches this link.";
    }
    appendEmptyState(reportGrid, "Report not found", "Browse vulnerability research for verified reports or open the reusable report template.");
    return;
  }

  setPageTitle(report.title);
  if (pageHeading) {
    const isLab = report.environmentType === "authorized-lab";
    const isDisclosure = report.environmentType === "coordinated-disclosure";
    pageHeading.querySelector(".section-kicker").textContent = isLab
      ? "AUTHORIZED LAB REPORT"
      : isDisclosure
        ? "COORDINATED DISCLOSURE REPORT"
        : "RESEARCH SCOPE NOT PROVIDED";
    pageHeading.querySelector(".page-title").textContent = report.title;
    pageHeading.querySelector(".section-lead").textContent = isLab
      ? "Authorized lab finding. Scope is limited to the environment described below."
      : isDisclosure
        ? "Real-world disclosure report. Details are presented according to the stated disclosure status."
        : "The environment and authorization scope for this report have not been identified.";
  }

  const values = {
    title: report.title,
    scope: report.scope,
    category: report.category,
    severity: report.severity,
    severityJustification: report.severityJustification,
    technicalExplanation: report.technicalExplanation,
    evidence: report.evidence,
    impact: report.impact,
    remediation: report.remediation,
    disclosureStatus: report.disclosureStatus,
    lessonsLearned: report.lessonsLearned
  };
  Object.entries(values).forEach(([field, value]) => {
    const element = reportGrid.querySelector(`[data-report-field="${field}"]`);
    if (element && field !== "evidence") element.textContent = value || "Not provided";
  });

  const evidence = reportGrid.querySelector('[data-report-field="evidence"]');
  if (evidence) {
    evidence.textContent = report.evidence || "Not provided";
    if (report.severity) {
      const severityField = reportGrid.querySelector('[data-report-field="severity"]');
      severityField?.replaceChildren(makeSeverityBadge(report.severity));
    }
    if (Array.isArray(report.evidenceImages)) {
      report.evidenceImages.forEach(item => {
        const source = safeImageUrl(item.src);
        if (!source || !item.alt) return;
        const figure = makeElement("figure", "article-figure");
        const image = makeElement("img");
        image.src = source;
        image.alt = item.alt;
        image.loading = "lazy";
        image.decoding = "async";
        figure.append(image);
        if (item.caption) figure.append(makeElement("figcaption", "", item.caption));
        evidence.append(figure);
      });
    }
  }
}

function articleCard(article) {
  const card = makeElement("article", "glass-card article-card");
  card.append(makeElement("p", "eyebrow-label", article.category || "Uncategorized"));
  const heading = makeElement("h2");
  const link = makeElement("a", "", article.title);
  link.href = `article.html?id=${encodeURIComponent(article.id)}`;
  heading.append(link);
  card.append(heading, makeElement("p", "card-description", article.description || "Summary unavailable."));
  const meta = makeElement("p", "article-meta");
  const publicationDate = article.date || "";
  if (publicationDate && !Number.isNaN(Date.parse(publicationDate))) {
    const date = makeElement("time");
    date.dateTime = publicationDate;
    date.textContent = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(publicationDate));
    meta.append(date);
  }
  if (article.readingTime) meta.append(makeElement("span", "", `${article.readingTime} min read`));
  if (meta.childElementCount > 0) card.append(meta);
  return card;
}

function renderBlogs() {
  const container = document.getElementById("blog-list");
  if (!container) return;
  const articles = Array.isArray(content.articles) ? content.articles : [];
  const search = document.getElementById("blog-search");
  const category = document.getElementById("blog-category");
  const results = document.getElementById("blog-results");
  if (category) {
    [...new Set(articles.map(article => article.category).filter(Boolean))]
      .sort((a, b) => a.localeCompare(b))
      .forEach(value => {
        const option = makeElement("option", "", value);
        option.value = value;
        category.append(option);
      });
  }

  function updateList() {
    const query = search ? search.value.trim().toLocaleLowerCase() : "";
    const selectedCategory = category ? category.value : "";
    const filtered = articles.filter(article => {
      const searchable = `${article.title || ""} ${article.description || ""} ${article.category || ""}`.toLocaleLowerCase();
      return searchable.includes(query) && (!selectedCategory || article.category === selectedCategory);
    });
    container.replaceChildren();
    if (results) results.textContent = `${filtered.length} ${filtered.length === 1 ? "article" : "articles"}`;
    if (filtered.length === 0) {
      const hasArticles = articles.length > 0;
      appendEmptyState(
        container,
        hasArticles ? "No matching articles" : "No articles published yet",
        hasArticles ? "Try a different search term or category." : "There are currently no published articles to display."
      );
      return;
    }
    filtered.forEach(article => container.append(articleCard(article)));
  }

  search?.addEventListener("input", updateList);
  category?.addEventListener("change", updateList);
  updateList();
}

function appendHighlightedCode(codeElement, source) {
  const tokenPattern = /(\/\/[^\n]*|#[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b(?:const|let|var|function|return|if|else|for|while|class|new|import|from|export|async|await|true|false|null|undefined|None|print|def|pass|try|except|with|as|in|is|not|and|or)\b|\b\d+(?:\.\d+)?\b)/g;
  let lastIndex = 0;
  let match;
  while ((match = tokenPattern.exec(source)) !== null) {
    if (match.index > lastIndex) codeElement.append(document.createTextNode(source.slice(lastIndex, match.index)));
    const token = match[0];
    let tokenClass = "code-string";
    if (token.startsWith("//") || token.startsWith("#")) tokenClass = "code-comment";
    else if (/^(const|let|var|function|return|if|else|for|while|class|new|import|from|export|async|await|true|false|null|undefined|None|print|def|pass|try|except|with|as|in|is|not|and|or)$/.test(token)) tokenClass = "code-keyword";
    else if (/^\d/.test(token)) tokenClass = "code-number";
    codeElement.append(makeElement("span", tokenClass, token));
    lastIndex = tokenPattern.lastIndex;
  }
  if (lastIndex < source.length) codeElement.append(document.createTextNode(source.slice(lastIndex)));
}

function appendArticleSection(container, section, index) {
  if (section.type === "heading") {
    const heading = makeElement("h2", "", section.text);
    heading.id = `article-section-${index}`;
    container.append(heading);
  } else if (section.type === "code") {
    const pre = makeElement("pre", "code-block");
    const code = makeElement("code");
    if (section.language) code.dataset.language = section.language;
    appendHighlightedCode(code, section.code || "");
    pre.append(code);
    container.append(pre);
  } else if (section.type === "list" && Array.isArray(section.items)) {
    const list = makeElement("ul", "article-list");
    section.items.forEach(item => list.append(makeElement("li", "", item)));
    container.append(list);
  } else if (section.type === "paragraph") {
    container.append(makeElement("p", "", section.text));
  } else if (section.type === "image") {
    const source = safeImageUrl(section.src);
    if (!source || !section.alt) return;
    const figure = makeElement("figure", "article-figure");
    const image = makeElement("img");
    image.src = source;
    image.alt = section.alt;
    image.loading = "lazy";
    image.decoding = "async";
    figure.append(image);
    if (section.caption) figure.append(makeElement("figcaption", "", section.caption));
    container.append(figure);
  }
}

function renderArticleDetail() {
  const container = document.getElementById("article-detail");
  if (!container) return;
  const id = new URLSearchParams(window.location.search).get("id");
  const article = (Array.isArray(content.articles) ? content.articles : []).find(item => item.id === id);
  if (!article) {
    setPageTitle("Article not found");
    appendEmptyState(container, "Article not available", "No published article matches this link. Browse the blog index for available articles.", "h1");
    return;
  }
  setPageTitle(article.title);
  const header = makeElement("header", "article-header");
  header.append(makeElement("p", "eyebrow-label", article.category || "Uncategorized"), makeElement("h1", "page-title", article.title));
  header.append(makeElement("p", "section-lead", article.description || "Summary unavailable."));
  const meta = makeElement("p", "article-meta");
  const publicationDate = article.date || "";
  if (publicationDate && !Number.isNaN(Date.parse(publicationDate))) {
    const date = makeElement("time", "", new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(publicationDate)));
    date.dateTime = publicationDate;
    meta.append(date);
  }
  if (article.readingTime) meta.append(makeElement("span", "", `${article.readingTime} min read`));
  if (meta.childElementCount > 0) header.append(meta);
  const sections = Array.isArray(article.content) ? article.content : [];
  const headingSections = sections
    .map((section, index) => ({ section, index }))
    .filter(entry => entry.section.type === "heading");
  let tableOfContents = null;
  if (headingSections.length >= 3) {
    tableOfContents = makeElement("nav", "article-toc");
    tableOfContents.setAttribute("aria-label", "Table of contents");
    tableOfContents.append(makeElement("h2", "", "On this page"));
    const list = makeElement("ol");
    headingSections.forEach(({ section, index }) => {
      const item = makeElement("li");
      const link = makeElement("a", "", section.text);
      link.href = `#article-section-${index}`;
      item.append(link);
      list.append(item);
    });
    tableOfContents.append(list);
  }
  const body = makeElement("div", "prose-card article-body");
  sections.forEach((section, index) => appendArticleSection(body, section, index));
  container.replaceChildren(header);
  if (tableOfContents) container.append(tableOfContents);
  container.append(body);
}

function renderCertificates() {
  const container = document.getElementById("certificate-list");
  if (!container) return;
  const certificates = Array.isArray(content.certificates) ? content.certificates : [];
  if (certificates.length === 0) {
    appendEmptyState(container, "No verified certifications listed", "There are currently no verified credentials to display.");
    return;
  }
  certificates.forEach(certificate => {
    const card = makeElement("article", "glass-card certificate-card");
    card.append(makeElement("h2", "", certificate.name));
    if (certificate.issuer) card.append(makeElement("p", "eyebrow-label", certificate.issuer));
    if (certificate.issueDate) card.append(makeElement("p", "muted-copy", `Issued ${certificate.issueDate}`));
    const verificationUrl = safeExternalUrl(certificate.verificationUrl);
    if (verificationUrl) {
      const link = makeElement("a", "text-link", "Verify credential ↗");
      link.href = verificationUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      card.append(link);
    }
    container.append(card);
  });
}

function setupNavigation() {
  const toggle = document.getElementById("menu-toggle");
  const links = document.getElementById("nav-links");
  if (!toggle || !links) return;

  function updateResearchNav() {
    if (!window.location.pathname.endsWith("/research.html")) return;
    const labLink = links.querySelector('a[href="research.html#labs"]');
    const researchLink = links.querySelector('a[href="research.html#disclosures"]');
    if (labLink && researchLink) {
      const activeLink = window.location.hash === "#labs" ? labLink : researchLink;
      labLink.removeAttribute("aria-current");
      researchLink.removeAttribute("aria-current");
      activeLink.setAttribute("aria-current", "page");
    }
  }

  updateResearchNav();
  window.addEventListener("hashchange", updateResearchNav);

  function setOpen(isOpen) {
    links.classList.toggle("open", isOpen);
    toggle.setAttribute("aria-expanded", String(isOpen));
    toggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
  }
  toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
  links.querySelectorAll("a").forEach(link => link.addEventListener("click", () => setOpen(false)));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setOpen(false);
      toggle.focus();
    }
  });
}

function setupBackToTop() {
  const button = document.getElementById("back-to-top");
  if (!button) return;
  function updateVisibility() {
    button.classList.toggle("is-visible", window.scrollY > 420);
  }
  window.addEventListener("scroll", updateVisibility, { passive: true });
  updateVisibility();
  button.addEventListener("click", () => window.scrollTo({
    top: 0,
    behavior: reducedMotion.matches ? "auto" : "smooth"
  }));
}

document.documentElement.classList.add("js-enabled");
setupNavigation();
renderProjects();
renderProjectDetail();
renderLabs();
renderResearchReports();
renderResearchReportDetail();
renderBlogs();
renderArticleDetail();
renderCertificates();
setupBackToTop();

const year = document.getElementById("year");
if (year) year.textContent = String(new Date().getFullYear());
