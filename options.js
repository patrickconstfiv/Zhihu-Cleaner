const messageEl = document.getElementById("message");
const keywordGroupsEl = document.getElementById("keyword-groups");
const addRowEl = document.getElementById("add-row");
const saveEl = document.getElementById("save");
const resetEl = document.getElementById("reset");

function setMessage(text) {
  messageEl.textContent = text;
  if (text) {
    window.setTimeout(() => {
      if (messageEl.textContent === text) messageEl.textContent = "";
    }, 2000);
  }
}

function createRow(data = {}) {
  const row = document.createElement("div");
  row.className = "keyword-row";
  row.innerHTML = `
    <select class="type-select">
      <option value="lowSignal">空泛话题</option>
      <option value="flamebait">引战问题</option>
      <option value="political">政治相关</option>
    </select>
    <input class="keyword-input" type="text" placeholder="输入关键词" />
    <select class="weight-select">
      <option value="high">high</option>
      <option value="medium">medium</option>
      <option value="low">low</option>
    </select>
    <button class="remove-btn" type="button">删除</button>
  `;

  row.querySelector(".type-select").value = data.type || "lowSignal";
  row.querySelector(".keyword-input").value = data.text || "";
  row.querySelector(".weight-select").value = data.weight || "low";
  row.querySelector(".remove-btn").addEventListener("click", () => row.remove());
  return row;
}

function getRows() {
  return Array.from(keywordGroupsEl.querySelectorAll(".keyword-row"));
}

function loadSettings() {
  chrome.storage.sync.get({ customKeywords: [] }, (result) => {
    keywordGroupsEl.innerHTML = "";
    (result.customKeywords || []).forEach((item) => {
      keywordGroupsEl.appendChild(createRow(item));
    });
  });
}

function saveSettings() {
  const customKeywords = getRows()
    .map((row) => ({
      type: row.querySelector(".type-select").value,
      text: row.querySelector(".keyword-input").value.trim(),
      weight: row.querySelector(".weight-select").value
    }))
    .filter((item) => item.text);

  chrome.storage.sync.set({ customKeywords }, () => setMessage("已保存"));
}

addRowEl.addEventListener("click", () => {
  keywordGroupsEl.appendChild(createRow());
});

saveEl.addEventListener("click", saveSettings);

resetEl.addEventListener("click", () => {
  keywordGroupsEl.innerHTML = "";
  chrome.storage.sync.set({ customKeywords: [] }, () => setMessage("已恢复为空白"));
});

loadSettings();
