const $ = (id) => document.getElementById(id);

const sourceSelect = $("sourceLang");
const targetSelect = $("targetLang");
const inputText = $("inputText");
const outputText = $("outputText");
const statusEl = $("status");
const translateBtn = $("translateBtn");
const apiUrlInput = $("apiUrl");
const apiKeyInput = $("apiKey");

function apiBase() {
  return apiUrlInput.value.trim().replace(/\/+$/, "");
}
function setStatus(message, isError = false) {
  statusEl.textContent = message;
  statusEl.style.color = isError ? "#ff9b9b" : "";
}
function addOption(select, value, label) {
  const option = document.createElement("option");
  option.value = value;
  option.textContent = label;
  select.appendChild(option);
}

async function loadLanguages() {
  setStatus("Memuat daftar bahasa dari server…");
  $("reloadLangBtn").disabled = true;
  try {
    const response = await fetch(`${apiBase()}/languages`);
    if (!response.ok) throw new Error(`Server menjawab ${response.status}`);
    const languages = await response.json();
    if (!Array.isArray(languages) || !languages.length) throw new Error("Daftar bahasa kosong.");

    const previousSource = sourceSelect.value;
    const previousTarget = targetSelect.value;
    sourceSelect.innerHTML = "";
    targetSelect.innerHTML = "";
    addOption(sourceSelect, "auto", "Deteksi otomatis");
    languages.forEach(lang => {
      addOption(sourceSelect, lang.code, lang.name);
      addOption(targetSelect, lang.code, lang.name);
    });

    if ([...sourceSelect.options].some(o => o.value === previousSource)) sourceSelect.value = previousSource;
    if ([...targetSelect.options].some(o => o.value === previousTarget)) targetSelect.value = previousTarget;
    else if ([...targetSelect.options].some(o => o.value === "id")) targetSelect.value = "id";
    setStatus(`${languages.length} bahasa tersedia pada server ini.`);
  } catch (error) {
    setStatus(`Gagal memuat bahasa: ${error.message}. Cek alamat API atau coba server lain.`, true);
    targetSelect.innerHTML = "";
    addOption(targetSelect, "", "Daftar bahasa gagal dimuat");
  } finally {
    $("reloadLangBtn").disabled = false;
  }
}

async function translate() {
  const text = inputText.value.trim();
  if (!text) {
    setStatus("Masukkan teks yang ingin diterjemahkan.", true);
    inputText.focus();
    return;
  }
  if (!targetSelect.value) {
    setStatus("Pilih bahasa tujuan terlebih dahulu.", true);
    return;
  }

  translateBtn.disabled = true;
  translateBtn.textContent = "Sedang menerjemahkan…";
  setStatus("Menghubungi layanan penerjemah…");
  outputText.textContent = "";

  const payload = {
    q: text,
    source: sourceSelect.value || "auto",
    target: targetSelect.value,
    format: "text"
  };
  if (apiKeyInput.value.trim()) payload.api_key = apiKeyInput.value.trim();

  try {
    const response = await fetch(`${apiBase()}/translate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || `Server menjawab ${response.status}`);
    if (!data.translatedText) throw new Error("Server tidak mengirim hasil terjemahan.");
    outputText.textContent = data.translatedText;
    const detected = data.detectedLanguage?.language;
    setStatus(detected ? `Selesai. Bahasa asal terdeteksi: ${detected}.` : "Terjemahan selesai.");
  } catch (error) {
    outputText.textContent = "Terjemahan belum berhasil.";
    setStatus(`Gagal menerjemahkan: ${error.message}. Server mungkin sedang sibuk, membatasi akses, atau tidak mendukung pasangan bahasa ini.`, true);
  } finally {
    translateBtn.disabled = false;
    translateBtn.innerHTML = 'Terjemahkan sekarang <span>→</span>';
  }
}

$("translateBtn").addEventListener("click", translate);
$("reloadLangBtn").addEventListener("click", loadLanguages);
$("clearBtn").addEventListener("click", () => {
  inputText.value = "";
  $("charCount").textContent = "0 / 5000";
  outputText.textContent = "Hasil terjemahan akan muncul di sini.";
  setStatus("Teks sudah dihapus.");
});
inputText.addEventListener("input", () => {
  $("charCount").textContent = `${inputText.value.length} / 5000`;
});
$("copyBtn").addEventListener("click", async () => {
  const text = outputText.textContent;
  if (!text || text === "Hasil terjemahan akan muncul di sini.") return setStatus("Belum ada hasil untuk disalin.", true);
  try {
    await navigator.clipboard.writeText(text);
    setStatus("Hasil berhasil disalin.");
  } catch {
    setStatus("Tidak bisa menyalin otomatis. Silakan salin teks secara manual.", true);
  }
});
$("speakBtn").addEventListener("click", () => {
  const text = outputText.textContent;
  if (!text || text === "Hasil terjemahan akan muncul di sini.") return setStatus("Belum ada teks untuk dibacakan.", true);
  if (!("speechSynthesis" in window)) return setStatus("Browser ini tidak mendukung pembacaan suara.", true);
  const utterance = new SpeechSynthesisUtterance(text);
  const selected = targetSelect.selectedOptions[0]?.textContent || "";
  utterance.lang = targetSelect.value;
  speechSynthesis.cancel();
  speechSynthesis.speak(utterance);
});
$("swapBtn").addEventListener("click", () => {
  if (sourceSelect.value === "auto") return setStatus("Pilih bahasa asal tertentu sebelum menukar bahasa.", true);
  const oldSource = sourceSelect.value;
  const oldTarget = targetSelect.value;
  if (!oldTarget) return;
  sourceSelect.value = oldTarget;
  targetSelect.value = oldSource;
  const oldInput = inputText.value;
  inputText.value = outputText.textContent === "Hasil terjemahan akan muncul di sini." ? "" : outputText.textContent;
  outputText.textContent = oldInput || "Hasil terjemahan akan muncul di sini.";
  $("charCount").textContent = `${inputText.value.length} / 5000`;
});
loadLanguages();
