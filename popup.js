const hideLowSignalEl = document.getElementById("hide-low-signal");
const hideFlamebaitEl = document.getElementById("hide-flamebait");
const hidePoliticalEl = document.getElementById("hide-political");
const strengthEls = Array.from(document.querySelectorAll('input[name="strength"]'));
const openOptionsEl = document.getElementById("open-options");

function syncSettings(next) {
  chrome.storage.sync.set(next);
}

function setStrength(value) {
  strengthEls.forEach((el) => {
    el.checked = el.value === value;
  });
}

function getStrength() {
  return strengthEls.find((el) => el.checked)?.value || "medium";
}

chrome.storage.sync.get(
  {
    hideLowSignal: true,
    hideFlamebait: true,
    hidePolitical: false,
    strength: "medium"
  },
  (result) => {
    hideLowSignalEl.checked = result.hideLowSignal !== false;
    hideFlamebaitEl.checked = result.hideFlamebait !== false;
    hidePoliticalEl.checked = !!result.hidePolitical;
    setStrength(result.strength || "medium");
  }
);

hideLowSignalEl.addEventListener("change", () => syncSettings({ hideLowSignal: hideLowSignalEl.checked }));
hideFlamebaitEl.addEventListener("change", () => syncSettings({ hideFlamebait: hideFlamebaitEl.checked }));
hidePoliticalEl.addEventListener("change", () => syncSettings({ hidePolitical: hidePoliticalEl.checked }));
strengthEls.forEach((el) => {
  el.addEventListener("change", () => syncSettings({ strength: getStrength() }));
});
openOptionsEl.addEventListener("click", () => chrome.runtime.openOptionsPage());
