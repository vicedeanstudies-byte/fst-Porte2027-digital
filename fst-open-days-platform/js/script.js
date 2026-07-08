
const data = window.FST_DATA || {};
const programGrid = document.getElementById("programGrid");
const deptGrid = document.getElementById("departments");
const facilityGrid = document.getElementById("facilityGrid");
const engineeringList = document.getElementById("engineeringList");
const linksGrid = document.getElementById("linksGrid");
const searchInput = document.getElementById("searchInput");
const deptFilter = document.getElementById("deptFilter");
const levelFilter = document.getElementById("levelFilter");
const resultsCount = document.getElementById("resultsCount");
const clearFilters = document.getElementById("clearFilters");
const modal = document.getElementById("programModal");
const modalContent = document.getElementById("modalContent");

function normalizeText(value){
  return (value || "").toString().toLowerCase()
    .replace(/[أإآ]/g,"ا")
    .replace(/ة/g,"ه")
    .replace(/ى/g,"ي")
    .replace(/[ـ]/g,"")
    .trim();
}
function list(items){
  return (items || []).map(item => `<span>${item}</span>`).join("");
}
function renderDepartments(){
  deptGrid.innerHTML = (data.departments || []).map((d, i) => `
    <article class="dept-card reveal">
      <span class="num">${String(i+1).padStart(2,"0")}</span>
      <h3>${d.name}</h3>
      <small>${d.english}</small>
      <p>${d.desc}</p>
    </article>
  `).join("");
}
function renderDeptOptions(){
  const departments = [...new Set((data.programs || []).map(p => p.department))];
  deptFilter.innerHTML += departments.map(d => `<option value="${d}">${d}</option>`).join("");
}
function renderPrograms(){
  const q = normalizeText(searchInput.value);
  const dep = deptFilter.value;
  const level = levelFilter.value;

  const filtered = (data.programs || []).filter(p => {
    const haystack = normalizeText([
      p.title,p.english,p.level,p.department,p.field,p.type,p.description,
      ...(p.modules||[]), ...(p.paths||[]), ...(p.careers||[])
    ].join(" "));
    const matchQ = !q || haystack.includes(q);
    const matchDep = dep === "all" || p.department === dep;
    const matchLevel = level === "all" || p.level === level || (level === "ماستر" && p.level.includes("ماستر"));
    return matchQ && matchDep && matchLevel;
  });

  resultsCount.textContent = `${filtered.length} تخصص`;
  programGrid.innerHTML = filtered.map(p => `
    <article class="program-card reveal visible" tabindex="0" role="button" data-id="${p.id}">
      <div class="meta">
        <span class="tag">${p.level}</span>
        <span class="tag red">${p.type}</span>
        <span class="tag gold">${p.field}</span>
      </div>
      <h3>${p.title}</h3>
      <div class="en">${p.english}</div>
      <p>${p.description}</p>
      <span class="more">عرض التفاصيل ←</span>
    </article>
  `).join("") || `<p class="empty">لا توجد نتائج مطابقة لبحثك.</p>`;

  document.querySelectorAll(".program-card").forEach(card => {
    card.addEventListener("click", () => openProgram(card.dataset.id));
    card.addEventListener("keypress", (e) => { if(e.key === "Enter") openProgram(card.dataset.id); });
  });
}
function openProgram(id){
  const p = (data.programs || []).find(x => x.id === id);
  if(!p) return;
  modalContent.innerHTML = `
    <h2>${p.title}</h2>
    <div class="latin">${p.english}</div>
    <div class="chips" style="margin-top:12px">
      <span>${p.level}</span><span>${p.type}</span><span>${p.department}</span><span>${p.field}</span>
    </div>
    <div class="modal-section">
      <h4>تعريف مختصر</h4>
      <p>${p.description}</p>
    </div>
    <div class="modal-section">
      <h4>أهم المقاييس</h4>
      <div class="chips">${list(p.modules)}</div>
    </div>
    <div class="modal-section">
      <h4>آفاق التكوين</h4>
      <div class="chips">${list(p.paths)}</div>
    </div>
    <div class="modal-section">
      <h4>مجالات العمل الممكنة</h4>
      <div class="chips">${list(p.careers)}</div>
    </div>
  `;
  modal.setAttribute("aria-hidden","false");
  document.body.style.overflow = "hidden";
}
function closeModal(){
  modal.setAttribute("aria-hidden","true");
  document.body.style.overflow = "";
}
function renderFacilities(){
  facilityGrid.innerHTML = (data.facilities || []).map(f => `
    <article class="facility-card reveal">
      <img src="assets/images/${f.image}" alt="${f.title}">
      <div>
        <h3>${f.title}</h3>
        <p>${f.text}</p>
      </div>
    </article>
  `).join("");
}
function renderEngineering(){
  engineeringList.innerHTML = (data.engineering || []).map(e => `
    <div class="engineering-item">
      <strong>${e.title}</strong>
      <span>${e.department}</span>
      <p>${e.description}</p>
    </div>
  `).join("");
}
function renderLinks(){
  linksGrid.innerHTML = (data.links || []).map(l => `
    <a class="link-card reveal" href="${l.url}" target="_blank" rel="noopener">${l.label}</a>
  `).join("");
}
function revealOnScroll(){
  document.querySelectorAll(".reveal").forEach(el => {
    const rect = el.getBoundingClientRect();
    if(rect.top < window.innerHeight - 60) el.classList.add("visible");
  });
}
function init(){
  renderDepartments();
  renderDeptOptions();
  renderPrograms();
  renderFacilities();
  renderEngineering();
  renderLinks();
  revealOnScroll();

  searchInput.addEventListener("input", renderPrograms);
  deptFilter.addEventListener("change", renderPrograms);
  levelFilter.addEventListener("change", renderPrograms);
  clearFilters.addEventListener("click", () => {
    searchInput.value = "";
    deptFilter.value = "all";
    levelFilter.value = "all";
    renderPrograms();
  });

  document.querySelectorAll("[data-close]").forEach(btn => btn.addEventListener("click", closeModal));
  document.addEventListener("keydown", e => { if(e.key === "Escape") closeModal(); });

  const menuToggle = document.querySelector(".menu-toggle");
  const navLinks = document.getElementById("navLinks");
  menuToggle.addEventListener("click", () => {
    navLinks.classList.toggle("open");
    const expanded = navLinks.classList.contains("open");
    menuToggle.setAttribute("aria-expanded", expanded ? "true" : "false");
  });
  navLinks.querySelectorAll("a").forEach(a => a.addEventListener("click", () => navLinks.classList.remove("open")));

  const toTop = document.getElementById("toTop");
  window.addEventListener("scroll", () => {
    revealOnScroll();
    toTop.classList.toggle("show", window.scrollY > 500);
  });
  toTop.addEventListener("click", () => window.scrollTo({top:0,behavior:"smooth"}));
}
document.addEventListener("DOMContentLoaded", init);
