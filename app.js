// ============ ЭЛЕМЕНТЫ ============
const subjectsListEl = document.getElementById("subjectsList");
const contentInnerEl = document.getElementById("contentInner");
const searchInput = document.getElementById("searchInput");
const backBtn = document.getElementById("backBtn");
const infoBtn = document.getElementById("infoBtn");
const helpBtn = document.getElementById("helpBtn");
const settingsBtn = document.getElementById("settingsBtn");
const infoModal = document.getElementById("infoModal");
const helpModal = document.getElementById("helpModal");
const settingsModal = document.getElementById("settingsModal");

// ИИ-элементы
const aiBtn = document.getElementById("aiBtn");
const aiPanel = document.getElementById("aiPanel");
const aiChat = document.getElementById("aiChat");
const aiInput = document.getElementById("aiInput");
const aiSendBtn = document.getElementById("aiSendBtn");
const aiBackBtn = document.getElementById("aiBackBtn");
const aiHistory = document.getElementById("aiHistory");
const AI_API_URL = "https://ihu.layero.app/api/chat";

// ============ НАСТРОЙКИ ============
const colorPicker = document.getElementById("colorPicker");
const radiusSlider = document.getElementById("radiusSlider");
const radiusValue = document.getElementById("radiusValue");
const themeOptions = document.querySelectorAll(".theme-option");
const bgOptions = document.querySelectorAll(".bg-option");

let currentTheme = localStorage.getItem("oge_theme") || "light";
let currentColor = localStorage.getItem("oge_color") || "#0033ff";
let currentRadius = localStorage.getItem("oge_radius") || "50";
let currentBg = localStorage.getItem("oge_bg") || "none";

function applySettings() {
  if (currentTheme === "dark") document.body.classList.add("dark-theme");
  else document.body.classList.remove("dark-theme");

  document.documentElement.style.setProperty('--neon-blue', currentColor);
  const darkColor = currentColor === "#0033ff" ? "#001a66" : currentColor;
  document.documentElement.style.setProperty('--neon-blue-dark', darkColor);

  document.documentElement.style.setProperty('--btn-radius', currentRadius + '%');

  themeOptions.forEach(opt => {
    if (opt.dataset.theme === currentTheme) opt.classList.add("active");
    else opt.classList.remove("active");
  });

  bgOptions.forEach(opt => {
    if (opt.dataset.bg === currentBg) opt.classList.add("active");
    else opt.classList.remove("active");
  });

  colorPicker.value = currentColor;
  radiusSlider.value = currentRadius;
  radiusValue.textContent = currentRadius;

  if (typeof setBackground === "function") setBackground(currentBg, currentColor);
}

themeOptions.forEach(opt => {
  opt.addEventListener("click", () => {
    currentTheme = opt.dataset.theme;
    localStorage.setItem("oge_theme", currentTheme);
    applySettings();
  });
});

bgOptions.forEach(opt => {
  opt.addEventListener("click", () => {
    currentBg = opt.dataset.bg;
    localStorage.setItem("oge_bg", currentBg);
    applySettings();
  });
});

colorPicker.addEventListener("input", (e) => {
  currentColor = e.target.value;
  localStorage.setItem("oge_color", currentColor);
  applySettings();
});

radiusSlider.addEventListener("input", (e) => {
  currentRadius = e.target.value;
  localStorage.setItem("oge_radius", currentRadius);
  applySettings();
});

// ============ РЕНДЕР СПИСКА И ТЕМ ============
function renderSubjects(list) {
  subjectsListEl.innerHTML = "";
  if (!list.length) {
    subjectsListEl.innerHTML = "<p style='color:#999'>Ничего не найдено</p>";
    return;
  }

  list.forEach((subject) => {
    const wrapper = document.createElement("div");
    wrapper.className = "subject";

    const title = document.createElement("div");
    title.className = "subject-title";
    title.innerHTML = `<span>${subject.name}</span><span>▾</span>`;

    const groupsWrap = document.createElement("div");
    groupsWrap.className = "topics-list";

    if (subject.topics) {
      subject.topics.forEach((topic) => {
        const t = document.createElement("div");
        t.className = "topic-item";
        t.textContent = topic.title;
        t.addEventListener("click", () => openTopic(subject.name, "", topic));
        groupsWrap.appendChild(t);
      });
    } else if (subject.groups) {
      subject.groups.forEach((group) => {
        if (group.topics) {
          const groupTitle = document.createElement("div");
          groupTitle.className = "group-title";
          groupTitle.textContent = group.name;

          groupTitle.addEventListener("click", (e) => {
            e.stopPropagation();
            const topicContainer = groupTitle.nextElementSibling;
            if (topicContainer && topicContainer.classList.contains("subtopics")) {
              topicContainer.style.display = topicContainer.style.display === "none" ? "block" : "none";
            }
          });

          groupsWrap.appendChild(groupTitle);

          const topicContainer = document.createElement("div");
          topicContainer.className = "subtopics";
          topicContainer.style.display = "none";

          group.topics.forEach((topic) => {
            const t = document.createElement("div");
            t.className = "topic-item";
            t.textContent = topic.title;
            t.addEventListener("click", () => openTopic(subject.name, group.name, topic));
            topicContainer.appendChild(t);
          });

          groupsWrap.appendChild(topicContainer);
        }
      });
    }

    title.addEventListener("click", () => {
      groupsWrap.classList.toggle("open");
      title.classList.toggle("active");
    });

    wrapper.appendChild(title);
    wrapper.appendChild(groupsWrap);
    subjectsListEl.appendChild(wrapper);
  });
}

function openTopic(subjectName, groupName, topic) {
  if (aiPanel) aiPanel.style.display = "none";
  if (contentInnerEl) contentInnerEl.style.display = "";

  contentInnerEl.innerHTML = `
    <div class="topic-content">
      <h2>${topic.title}</h2>
      <p style="color:var(--text-muted); margin-bottom:18px;">${subjectName} ${groupName ? '/ ' + groupName : ''}</p>
      ${topic.content
        .map(
          (f) => `
        <div class="formula-block">
          <div class="formula-name">${f.name || ""}</div>
          <div class="formula-value">${f.value || ""}</div>
          <div class="formula-unit">${f.unit || ""}</div>
          ${f.image ? `<img src="${f.image}" alt="${f.name}" style="max-width: 200px; display: block; margin-top: 10px; border-radius: 8px;">` : ''}
          ${f.iframe ? `<iframe src="${f.iframe}" width="100%" height="500px" style="border-radius: 10px; border: none; margin-top: 15px;"></iframe>` : ''}
        </div>`
        )
        .join("")}
    </div>`;

  document.body.classList.add("topic-open");
  document.querySelectorAll(".topic-item").forEach((el) => {
    el.classList.toggle("active", el.textContent === topic.title);
  });

  if (subjectName === "Английский язык" || subjectName === "Немецкий язык") initTranslator();
}

backBtn.addEventListener("click", () => {
  if (aiPanel && aiPanel.style.display !== "none") {
    hideAiPanel();
    return;
  }
  if (document.body.classList.contains("topic-open")) {
    document.body.classList.remove("topic-open");
    return;
  }
  contentInnerEl.innerHTML = `
    <h1 class="welcome-title">Добро пожаловать!</h1>
    <p class="welcome-text">Выберите предмет слева и тему, чтобы увидеть формулы, единицы измерения и пояснения.</p>`;
});

// Поиск
searchInput.addEventListener("input", () => {
  const q = searchInput.value.trim().toLowerCase();
  if (!q) { renderSubjects(subjectsData); return; }

  const filtered = [];
  subjectsData.forEach((subject) => {
    const matchedSubject = subject.name.toLowerCase().includes(q);
    let hasMatchedTopics = false;

    if (subject.topics) {
      const matched = subject.topics.filter(t =>
        t.title.toLowerCase().includes(q) ||
        (t.content || []).some(f => [f.name, f.value, f.unit].join(" ").toLowerCase().includes(q))
      );
      if (matched.length || matchedSubject) {
        filtered.push({ ...subject, topics: matchedSubject ? subject.topics : matched });
        hasMatchedTopics = true;
      }
    } else if (subject.groups) {
      const newGroups = subject.groups.map((group) => {
        const matchedTopics = group.topics.filter((t) => {
          const inTitle = t.title.toLowerCase().includes(q);
          const inContent = (t.content || []).some((f) =>
            [f.name, f.value, f.unit].join(" ").toLowerCase().includes(q)
          );
          return inTitle || inContent;
        });
        if (matchedTopics.length > 0) hasMatchedTopics = true;
        return { ...group, topics: matchedSubject ? group.topics : matchedTopics };
      });

      if (matchedSubject || hasMatchedTopics) {
        filtered.push({ ...subject, groups: matchedSubject ? subject.groups : newGroups.filter(g => g.topics.length > 0) });
     
