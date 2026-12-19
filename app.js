// ============ ЭЛЕМЕНТЫ ============
const subjectsListEl = document.getElementById("subjectsList");
const contentInnerEl = document.getElementById("contentInner");
const contentPanel = document.getElementById("contentPanel");
const searchInput = document.getElementById("searchInput");
const backBtn = document.getElementById("backBtn");
const infoBtn = document.getElementById("infoBtn");
const helpBtn = document.getElementById("helpBtn");
const settingsBtn = document.getElementById("settingsBtn");
const infoModal = document.getElementById("infoModal");
const helpModal = document.getElementById("helpModal");
const settingsModal = document.getElementById("settingsModal");

const aiBtn = document.getElementById("aiBtn");
const aiPanel = document.getElementById("aiPanel");
const aiChat = document.getElementById("aiChat");
const aiInput = document.getElementById("aiInput");
const aiSendBtn = document.getElementById("aiSendBtn");
const aiBackBtn = document.getElementById("aiBackBtn");
const aiHistory = document.getElementById("aiHistory");
const aiHistoryCol = document.getElementById("aiHistoryCol");
const aiHistorySearch = document.getElementById("aiHistorySearch");
const aiToggleHistoryBtn = document.getElementById("aiToggleHistoryBtn");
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

  themeOptions.forEach(opt => opt.classList.toggle("active", opt.dataset.theme === currentTheme));
  bgOptions.forEach(opt => opt.classList.toggle("active", opt.dataset.bg === currentBg));

  colorPicker.value = currentColor;
  radiusSlider.value = currentRadius;
  radiusValue.textContent = currentRadius;

  if (typeof setBackground === "function") setBackground(currentBg, currentColor);
}

themeOptions.forEach(opt => opt.addEventListener("click", () => {
  currentTheme = opt.dataset.theme;
  localStorage.setItem("oge_theme", currentTheme);
  applySettings();
}));

bgOptions.forEach(opt => opt.addEventListener("click", () => {
  currentBg = opt.dataset.bg;
  localStorage.setItem("oge_bg", currentBg);
  applySettings();
}));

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

// ============ РЕНДЕР СПИСКА ============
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
  if (document.body.classList.contains("ai-mode")) hideAiPanel();
  contentInnerEl.style.display = "";
  contentInnerEl.innerHTML = `
    <div class="topic-content">
      <h2>${topic.title}</h2>
      <p style="color:var(--text-muted); margin-bottom:18px;">${subjectName} ${groupName ? '/ ' + groupName : ''}</p>
      ${topic.content.map(f => `
        <div class="formula-block">
          <div class="formula-name">${f.name || ""}</div>
          <div class="formula-value">${f.value || ""}</div>
          <div class="formula-unit">${f.unit || ""}</div>
          ${f.image ? `<img src="${f.image}" alt="${f.name}" style="max-width: 200px; display: block; margin-top: 10px; border-radius: 8px;">` : ''}
          ${f.iframe ? `<iframe src="${f.iframe}" width="100%" height="500px" style="border-radius: 10px; border: none; margin-top: 15px;"></iframe>` : ''}
        </div>`).join("")}
    </div>`;

  document.body.classList.add("topic-open");
  document.querySelectorAll(".topic-item").forEach(el => el.classList.toggle("active", el.textContent === topic.title));
  if (subjectName === "Английский язык" || subjectName === "Немецкий язык") initTranslator();
}

backBtn.addEventListener("click", () => {
  if (document.body.classList.contains("ai-mode")) { hideAiPanel(); return; }
  if (document.body.classList.contains("topic-open")) { document.body.classList.remove("topic-open"); return; }
  contentInnerEl.innerHTML = `<h1 class="welcome-title">Добро пожаловать!</h1>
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
          const inContent = (t.content || []).some((f) => [f.name, f.value, f.unit].join(" ").toLowerCase().includes(q));
          return inTitle || inContent;
        });
        if (matchedTopics.length > 0) hasMatchedTopics = true;
        return { ...group, topics: matchedSubject ? group.topics : matchedTopics };
      });
      if (matchedSubject || hasMatchedTopics) {
        filtered.push({ ...subject, groups: matchedSubject ? subject.groups : newGroups.filter(g => g.topics.length > 0) });
      }
    }
  });
  renderSubjects(filtered);
});

// Модалки
infoBtn.addEventListener("click", () => infoModal.classList.add("show"));
helpBtn.addEventListener("click", () => helpModal.classList.add("show"));
settingsBtn.addEventListener("click", () => settingsModal.classList.add("show"));

document.querySelectorAll(".modal-close").forEach((btn) => {
  btn.addEventListener("click", () => document.getElementById(btn.dataset.close).classList.remove("show"));
});
document.querySelectorAll(".modal-overlay").forEach((overlay) => {
  overlay.addEventListener("click", (e) => { if (e.target === overlay) overlay.classList.remove("show"); });
});

// ============ ИИ-ПОМОЩНИК ============
let aiChats = [];
let currentAiChatId = null;
let aiHistoryFilter = "";

function loadAiChats() {
  try { aiChats = JSON.parse(localStorage.getItem("oge_ai_chats")) || []; } catch (e) { aiChats = []; }
  if (!aiChats.length) {
    aiChats = [{ id: Date.now().toString(), messages: [] }];
    saveAiChats();
  }
  if (!currentAiChatId || !aiChats.some(c => c.id === currentAiChatId)) {
    currentAiChatId = aiChats[0].id;
  }
}
function saveAiChats() { localStorage.setItem("oge_ai_chats", JSON.stringify(aiChats)); }
function getCurrentAiChat() {
  if (!currentAiChatId) currentAiChatId = aiChats[0].id;
  return aiChats.find(c => c.id === currentAiChatId) || aiChats[0];
}

function renderAiHistory() {
  aiHistory.innerHTML = "";
  const q = aiHistoryFilter.trim().toLowerCase();

  const filtered = aiChats.filter(chat => {
    if (!q) return true;
    const firstUser = chat.messages.find(m => m.role === "user");
    const title = firstUser ? firstUser.content.toLowerCase() : "новый чат";
    return title.includes(q);
  });

  if (!filtered.length) {
    const empty = document.createElement("div");
    empty.style.cssText = "font-size:12px; color:var(--text-muted); padding:6px 4px;";
    empty.textContent = "Ничего не найдено";
    aiHistory.appendChild(empty);
  }

  filtered.forEach(chat => {
    const item = document.createElement("div");
    item.className = "ai-history-item" + (chat.id === currentAiChatId ? " active" : "");

    const textSpan = document.createElement("span");
    textSpan.className = "ai-history-item-text";
    const firstUser = chat.messages.find(m => m.role === "user");
    textSpan.textContent = firstUser ? firstUser.content : "Новый чат";
    textSpan.title = firstUser ? firstUser.content : "Новый чат";

    const delBtn = document.createElement("button");
    delBtn.className = "ai-history-delete-btn";
    delBtn.innerHTML = "🗑";
    delBtn.title = "Удалить чат";
    delBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (!confirm("Удалить этот чат?")) return;
      aiChats = aiChats.filter(c => c.id !== chat.id);
      if (!aiChats.length) {
        aiChats = [{ id: Date.now().toString(), messages: [] }];
      }
      if (!aiChats.some(c => c.id === currentAiChatId)) {
        currentAiChatId = aiChats[0].id;
      }
      saveAiChats();
      renderAiHistory();
      renderAiMessages();
    });

    item.appendChild(textSpan);
    item.appendChild(delBtn);

    item.addEventListener("click", () => {
      currentAiChatId = chat.id;
      renderAiHistory();
      renderAiMessages();
    });

    aiHistory.appendChild(item);
  });

  const newBtn = document.createElement("button");
  newBtn.className = "ai-new-chat-btn";
  newBtn.textContent = "+ Новый чат";
  newBtn.addEventListener("click", () => {
    const chat = { id: Date.now().toString(), messages: [] };
    aiChats.push(chat);
    currentAiChatId = chat.id;
    saveAiChats();
    renderAiHistory();
    renderAiMessages();
    aiInput.focus();
  });
  aiHistory.appendChild(newBtn);
}

function renderAiMessages() {
  const chat = getCurrentAiChat();
  aiChat.innerHTML = "";
  chat.messages.forEach(m => {
    const div = document.createElement("div");
    div.className = "ai-msg " + m.role;
    div.textContent = m.content;
    aiChat.appendChild(div);
  });
  aiChat.scrollTop = aiChat.scrollHeight;
}

function showAiPanel() {
  contentInnerEl.style.display = "none";
  aiPanel.style.display = "flex";
  document.body.classList.add("ai-mode");
  document.body.classList.add("topic-open");
  loadAiChats();
  renderAiHistory();
  renderAiMessages();
  aiInput.focus();
}

function hideAiPanel() {
  aiPanel.style.display = "none";
  contentInnerEl.style.display = "";
  document.body.classList.remove("ai-mode");
  document.body.classList.remove("topic-open");
}

aiBtn.addEventListener("click", () => {
  if (document.body.classList.contains("ai-mode")) hideAiPanel();
  else showAiPanel();
});
aiBackBtn.addEventListener("click", hideAiPanel);

aiHistorySearch.addEventListener("input", () => {
  aiHistoryFilter = aiHistorySearch.value;
  renderAiHistory();
});

aiToggleHistoryBtn.addEventListener("click", () => {
  aiHistoryCol.classList.toggle("hidden");
});

function appendAiMessage(role, text) {
  const div = document.createElement("div");
  div.className = "ai-msg " + role;
  div.textContent = text;
  aiChat.appendChild(div);
  aiChat.scrollTop = aiChat.scrollHeight;
  return div;
}

async function sendAiMessage() {
  const text = aiInput.value.trim();
  if (!text) return;
  const chat = getCurrentAiChat();
  chat.messages.push({ role: "user", content: text });
  saveAiChats();
  renderAiHistory();
  renderAiMessages();

  aiInput.value = "";
  aiInput.disabled = true;
  aiSendBtn.disabled = true;

  const loading = appendAiMessage("ai", "Думаю...");
  loading.classList.add("ai-typing");

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30000);

  try {
    const response = await fetch(AI_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: text, language: "ru", length: 3 }),
      signal: controller.signal
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      let errText = "Ошибка сервера: " + response.status;
      if (response.status === 503) {
        errText = "Сервер ИИ временно перегружен (503). Подождите пару секунд и попробуйте снова.";
      } else if (response.status === 429) {
        errText = "Слишком много запросов. Подождите немного.";
      } else {
        try {
          const errJson = await response.json();
          if (errJson.error) errText = errJson.error;
        } catch (e) {}
      }
      loading.remove();
      const err = appendAiMessage("ai", errText);
      err.classList.add("error");
      chat.messages.push({ role: "ai", content: errText });
      saveAiChats();
      renderAiHistory();
      return;
    }

    const data = await response.json();
    loading.remove();

    if (data.reply) {
      chat.messages.push({ role: "ai", content: data.reply });
      saveAiChats();
      appendAiMessage("ai", data.reply);
      renderAiHistory();
    } else {
      const msg = "Ошибка: " + (data.error || "Неизвестно");
      const err = appendAiMessage("ai", msg);
      err.classList.add("error");
      chat.messages.push({ role: "ai", content: msg });
      saveAiChats();
    }
  } catch (e) {
    clearTimeout(timeoutId);
    loading.remove();
    let msg = "Ошибка соединения с ИИ-сервером.";
    if (e.name === "AbortError") msg = "ИИ слишком долго думает. Попробуйте ещё раз.";
    const err = appendAiMessage("ai", msg);
    err.classList.add("error");
    chat.messages.push({ role: "ai", content: msg });
    saveAiChats();
  } finally {
    aiInput.disabled = false;
    aiSendBtn.disabled = false;
    aiInput.focus();
  }
}

aiSendBtn.addEventListener("click", sendAiMessage);
aiInput.addEventListener("keydown", (e) => { if (e.key === "Enter") sendAiMessage(); });

// ============ ПЕРЕВОДЧИК ============
function initTranslator() {
  const oldBox = document.getElementById("translatorBox");
  if (oldBox) oldBox.remove();
  const container = document.querySelector(".topic-content");
  if (!container) return;
  const box = document.createElement("div");
  box.id = "translatorBox";
  box.style.cssText = `background: var(--bg-panel); border: 2px solid var(--neon-blue); border-radius: 14px; padding: 18px; margin-top: 24px;`;
  box.innerHTML = `
    <h3 style="color:var(--neon-blue); margin-bottom:10px; font-size:18px;">🔤 Быстрый перевод</h3>
    <p style="color:var(--text-muted); font-size:13px; margin-bottom:10px;">Введи слово или фразу — получишь перевод (работает в обе стороны).</p>
    <div style="display:flex; gap:10px; flex-wrap:wrap;">
      <input id="translateInput" type="text" placeholder="Например: depend on"
        style="flex:1; min-width:180px; padding:10px 14px; border:1px solid var(--border-soft); border-radius:10px; font-size:15px; outline:none; background:var(--bg-main); color:var(--text-main);">
      <button id="translateBtn" style="padding:10px 20px; background:var(--neon-blue); color:#fff; border:none; border-radius:10px; font-weight:600; cursor:pointer;">Перевести</button>
    </div>
    <div id="translateResult" style="margin-top:14px; font-size:16px; color:var(--text-main); min-height:24px;"></div>`;
  container.appendChild(box);

  const input = document.getElementById("translateInput");
  const btn = document.getElementById("translateBtn");
  const result = document.getElementById("translateResult");

  async function doTranslate() {
    const text = input.value.trim();
    if (!text) return;
    result.textContent = "Перевод...";
    result.style.color = "var(--text-muted)";
    try {
      const hasCyrillic = /[а-яё]/i.test(text);
      let targetLang = "ru";
      if (hasCyrillic) targetLang = subjectName === "Немецкий язык" ? "de" : "en";
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`;
      const response = await fetch(url);
      const data = await response.json();
      if (data && data[0] && data[0][0] && data[0][0][0]) {
        result.textContent = data[0][0][0];
        result.style.color = "var(--text-main)";
      } else {
        result.textContent = "Не удалось перевести.";
        result.style.color = "#dc2626";
      }
    } catch (e) {
      result.textContent = "Ошибка соединения.";
      result.style.color = "#dc2626";
    }
  }
  btn.addEventListener("click", doTranslate);
  input.addEventListener("keydown", (e) => { if (e.key === "Enter") doTranslate(); });
}

// ============ ФОН ============
const canvas = document.getElementById("bgCanvas");
const ctx = canvas.getContext("2d");
let animId = null;
let particles = [];
let snowCaps = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  if (currentBg === "blood") buildSnowCover();
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}` : "0, 51, 255";
}

function buildSnowCover() {
  snowCaps = [];
  document.querySelectorAll(".subject-title, .topic-item, .group-title, button, .btn, .modal-content, .welcome-title").forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.width < 24 || r.height < 12) return;
    const capCount = Math.max(3, Math.round(r.width / 26));
    for (let i = 0; i < capCount; i++) {
      snowCaps.push({ x: r.left + (r.width / capCount) * (i + 0.5), y: r.top, r: 5 + Math.random() * 5, phase: Math.random() * Math.PI * 2 });
    }
  });
}

function setBackground(type, color) {
  cancelAnimationFrame(animId);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles = [];
  snowCaps = [];
  const rgbColor = hexToRgb(color);
  if (type === "none") return;

  if (type === "stripes") {
    const drawStripes = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = `rgba(${rgbColor}, 1)`;
      ctx.lineWidth = 15;
      const time = Date.now() / 50;
      for (let i = -canvas.height; i < canvas.width + canvas.height; i += 150) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.bezierCurveTo(i + Math.sin(time + i) * 100, canvas.height / 3, i + Math.cos(time + i) * 100, (canvas.height / 3) * 2, i, canvas.height);
        ctx.stroke();
      }
      animId = requestAnimationFrame(drawStripes);
    };
    drawStripes();
  }

  if (type === "rain") {
    for (let i = 0; i < 100; i++) particles.push({ x: Math.random() * canvas.width, y: Math.random() * canvas.height, len: Math.random() * 30 + 25, speed: Math.random() * 7 + 7, width: Math.random() * 2 + 2.5 });
    const drawRain = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = `rgba(${rgbColor}, 1)`;
      ctx.beginPath();
      particles.forEach((p) => {
        ctx.lineWidth = p.width;
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x, p.y + p.len);
        p.y += p.speed;
        if (p.y > canvas.height) { p.y = -p.len; p.x = Math.random() * canvas.width; }
      });
      ctx.stroke();
      animId = requestAnimationFrame(drawRain);
    };
    drawRain();
  }

  if (type === "blood") {
    for (let i = 0; i < 120; i++) particles.push({ x: Math.random() * canvas.width, y: Math.random() * -canvas.height, r: Math.random() * 2.5 + 1.5, speed: Math.random() * 0.8 + 0.4, drift: (Math.random() - 0.5) * 0.6, phase: Math.random() * Math.PI * 2 });
    buildSnowCover();
    const drawSnow = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = `rgba(${rgbColor}, 0.95)`;
      snowCaps.forEach((cap) => { const wobble = Math.sin(Date.now() / 800 + cap.phase) * 0.6; ctx.beginPath(); ctx.arc(cap.x, cap.y + wobble, cap.r, 0, Math.PI * 2); ctx.fill(); });
      ctx.fillStyle = `rgba(${rgbColor}, 1)`;
      particles.forEach((p) => {
        p.y += p.speed; p.x += p.drift + Math.sin(Date.now() / 600 + p.phase) * 0.4;
        if (p.y > canvas.height + 5) { p.y = -5; p.x = Math.random() * canvas.width; }
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      });
      animId = requestAnimationFrame(drawSnow);
    };
    drawSnow();
  }
}

// ============ СТАРТ ============
applySettings();
renderSubjects(subjectsData);
