// ===== CẤU HÌNH MÔ HÌNH TEACHABLE MACHINE =====
const MODEL_BASE_URL = "https://teachablemachine.withgoogle.com/models/rnbW1I28C/";
const CONFIDENCE_THRESHOLD = 0.80; // Ngưỡng 80% để xác nhận & kích hoạt "AI điều khiển web"

// Thông tin thương hiệu, màu giao diện & dinh dưỡng tham khảo cho 9 loại đồ uống
const DRINK_DATA = {
  "7up": {
    displayName: "7Up",
    category: "Nước ngọt có gas vị chanh",
    volume: "330 ml",
    calories: 140,
    sugar: 35,
    level: "Cao",
    accent: "#00994c",
    soft: "#ecfdf5",
    border: "#a7f3d0",
    bg: "#f0fdf4",
    tip: "Không chứa caffeine, vị chanh thanh mát nhưng vẫn có lượng đường khá cao — nên uống điều độ."
  },
  "c2": {
    displayName: "Trà xanh C2",
    category: "Trà xanh đóng chai",
    volume: "360 ml",
    calories: 110,
    sugar: 27,
    level: "Trung bình - Cao",
    accent: "#65a30d",
    soft: "#f7fee7",
    border: "#bef264",
    bg: "#f7fee7",
    tip: "Có chiết xuất trà xanh giúp tỉnh táo nhẹ. Chú ý lượng đường nếu uống nhiều chai trong ngày."
  },
  "coca": {
    displayName: "Coca-Cola",
    category: "Nước ngọt có gas",
    volume: "330 ml",
    calories: 139,
    sugar: 35,
    level: "Cao",
    accent: "#dc2626",
    soft: "#fef2f2",
    border: "#fecaca",
    bg: "#fef2f2",
    tip: "1 lon 330ml chứa khoảng 35g đường (gần mức khuyến nghị tối đa 1 ngày). Nên cân nhắc uống kèm nước lọc."
  },
  "dasani": {
    displayName: "Dasani",
    category: "Nước tinh khiết",
    volume: "500 ml",
    calories: 0,
    sugar: 0,
    level: "Không đường",
    accent: "#0891b2",
    soft: "#ecfeff",
    border: "#a5f3fc",
    bg: "#ecfeff",
    tip: "Lựa chọn lành mạnh nhất! 0 kcal, 0g đường — vỏ chai thiết kế dễ xoắn gọn để tái chế nhựa."
  },
  "fanta cam": {
    displayName: "Fanta Cam",
    category: "Nước ngọt có gas vị cam",
    volume: "330 ml",
    calories: 150,
    sugar: 37,
    level: "Cao",
    accent: "#ea580c",
    soft: "#fff7ed",
    border: "#fed7aa",
    bg: "#fff7ed",
    tip: "Hương cam nổi bật nhưng lượng đường cao. Phù hợp uống giải khát dịp tụ họp, hạn chế uống thay nước lọc."
  },
  "fanta nho": {
    displayName: "Fanta Nho",
    category: "Nước ngọt có gas vị nho",
    volume: "330 ml",
    calories: 155,
    sugar: 38,
    level: "Cao",
    accent: "#7c3aed",
    soft: "#f5f3ff",
    border: "#ddd6fe",
    bg: "#f5f3ff",
    tip: "Vị nho đậm đà và lượng đường cao trong nhóm nước ngọt có gas — nên uống lạnh với lượng vừa phải."
  },
  "lavie": {
    displayName: "LaVie",
    category: "Nước khoáng thiên nhiên",
    volume: "500 ml",
    calories: 0,
    sugar: 0,
    level: "Không đường",
    accent: "#0284c7",
    soft: "#f0f9ff",
    border: "#bae6fd",
    bg: "#f0f9ff",
    tip: "Nước khoáng thiên nhiên bổ sung khoáng chất nhẹ, 0 kcal, 0g đường — rất tốt để uống hằng ngày."
  },
  "pepsi": {
    displayName: "Pepsi",
    category: "Nước ngọt có gas",
    volume: "330 ml",
    calories: 142,
    sugar: 36,
    level: "Cao",
    accent: "#1d4ed8",
    soft: "#eff6ff",
    border: "#bfdbfe",
    bg: "#eff6ff",
    tip: "Chứa gas, đường và một lượng nhỏ caffeine. Nên uống vừa phải và ưu tiên bản ít đường nếu dùng thường xuyên."
  },
  "red bull": {
    displayName: "Red Bull",
    category: "Nước tăng lực",
    volume: "250 ml",
    calories: 115,
    sugar: 27,
    level: "Cao (có Caffeine)",
    accent: "#b45309",
    soft: "#fffbeb",
    border: "#fde68a",
    bg: "#fffbeb",
    tip: "Chứa caffeine và taurine giúp tỉnh táo nhanh. Không nên uống quá khuya hoặc lạm dụng nhiều lon mỗi ngày."
  }
};

const DEFAULT_THEME = {
  accent: "#2563eb",
  soft: "#eff6ff",
  border: "#bfdbfe",
  bg: "#f8fafc"
};

// ===== TRẠNG THÁI ỨNG DỤNG =====
let model = null;
let mediaStream = null;
let isCameraRunning = false;
let isPredicting = false;
let rafId = null;
let currentFacingMode = "environment"; // Ưu tiên camera sau cho điện thoại
let activeDrinkKey = null;

// Thống kê phiên quét
const sessionStats = {
  count: 0,
  kcal: 0,
  sugar: 0,
  items: {}
};

// ===== DOM ELEMENTS =====
const modelStatusEl = document.getElementById("model-status");
const tabCameraBtn = document.getElementById("tab-camera");
const tabUploadBtn = document.getElementById("tab-upload");
const cameraPanel = document.getElementById("camera-panel");
const uploadPanel = document.getElementById("upload-panel");

const startBtn = document.getElementById("start-btn");
const switchCamBtn = document.getElementById("switch-cam-btn");
const stopBtn = document.getElementById("stop-btn");
const videoEl = document.getElementById("webcam-video");
const cameraPlaceholder = document.getElementById("camera-placeholder");
const liveBadge = document.getElementById("live-badge");

const imageUploadInput = document.getElementById("image-upload");
const uploadPreviewBox = document.getElementById("upload-preview-box");
const uploadPreviewImg = document.getElementById("upload-preview");

const errorBox = document.getElementById("error-box");
const topClassEl = document.getElementById("top-class");
const topConfidenceEl = document.getElementById("top-confidence");
const resultNoteEl = document.getElementById("result-note");
const drinkInfoEl = document.getElementById("drink-info");
const drinkCategoryEl = document.getElementById("drink-category");
const drinkVolumeEl = document.getElementById("drink-volume");
const drinkCaloriesEl = document.getElementById("drink-calories");
const drinkSugarEl = document.getElementById("drink-sugar");
const drinkLevelEl = document.getElementById("drink-level");
const drinkTipEl = document.getElementById("drink-tip");
const logDrinkBtn = document.getElementById("log-drink-btn");

const barsListEl = document.getElementById("bars-list");
const captureCanvas = document.getElementById("capture-canvas");
const captureCtx = captureCanvas.getContext("2d");

const totalCountEl = document.getElementById("total-count");
const totalKcalEl = document.getElementById("total-kcal");
const totalSugarEl = document.getElementById("total-sugar");
const sessionListEl = document.getElementById("session-list");
const resetSessionBtn = document.getElementById("reset-session-btn");

// ===== HÀM HỖ TRỢ =====
function showError(msg) {
  errorBox.textContent = msg;
  errorBox.classList.remove("hidden");
}

function clearError() {
  errorBox.textContent = "";
  errorBox.classList.add("hidden");
}

function setStatus(text, type = "") {
  modelStatusEl.textContent = text;
  modelStatusEl.className = "status-pill" + (type ? ` ${type}` : "");
}

function applyTheme(theme) {
  const root = document.documentElement;
  root.style.setProperty("--accent", theme.accent);
  root.style.setProperty("--accent-soft", theme.soft);
  root.style.setProperty("--accent-border", theme.border);
  root.style.setProperty("--bg", theme.bg);
}

async function ensureModelLoaded() {
  if (model) return model;
  setStatus("Đang tải AI...", "loading");
  const modelURL = MODEL_BASE_URL + "model.json";
  const metadataURL = MODEL_BASE_URL + "metadata.json";
  model = await tmImage.load(modelURL, metadataURL);
  setStatus("AI đã sẵn sàng", "ready");
  return model;
}

// Vẽ khung hình vuông chính giữa (center-crop) vào canvas 224x224
function drawSquareFrame(sourceEl, sourceWidth, sourceHeight) {
  const size = Math.min(sourceWidth, sourceHeight);
  const sx = (sourceWidth - size) / 2;
  const sy = (sourceHeight - size) / 2;
  captureCtx.clearRect(0, 0, 224, 224);
  captureCtx.drawImage(sourceEl, sx, sy, size, size, 0, 0, 224, 224);
}

// ===== CAMERA =====
async function startCamera(facingMode = currentFacingMode) {
  clearError();
  startBtn.disabled = true;
  startBtn.textContent = "Đang khởi động...";

  try {
    await ensureModelLoaded();
    stopCameraStreamOnly();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error("Trình duyệt không hỗ trợ Camera. Hãy mở web bằng HTTPS hoặc dùng tab Tải ảnh lên.");
    }

    // Thử mở camera mong muốn; nếu thiết bị không có camera sau (ví dụ laptop) thì tự chuyển về camera mặc định
    try {
      mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: facingMode }, width: { ideal: 640 }, height: { ideal: 640 } },
        audio: false
      });
    } catch {
      mediaStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    }

    currentFacingMode = facingMode;
    videoEl.srcObject = mediaStream;
    await videoEl.play();

    // Chỉ lật gương khi dùng camera trước
    videoEl.classList.toggle("mirrored", currentFacingMode === "user");
    videoEl.classList.remove("hidden");
    cameraPlaceholder.classList.add("hidden");
    liveBadge.classList.remove("hidden");

    isCameraRunning = true;
    startBtn.textContent = "Đang chạy Camera";
    switchCamBtn.disabled = false;
    stopBtn.disabled = false;

    loopPredict();
  } catch (err) {
    startBtn.disabled = false;
    startBtn.textContent = "Thử lại Camera";
    showError("Không thể mở Camera hoặc tải mô hình: " + err.message);
  }
}

function stopCameraStreamOnly() {
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
  if (mediaStream) {
    mediaStream.getTracks().forEach((track) => track.stop());
    mediaStream = null;
  }
  isCameraRunning = false;
}

function stopCamera() {
  stopCameraStreamOnly();
  videoEl.srcObject = null;
  videoEl.classList.add("hidden");
  cameraPlaceholder.classList.remove("hidden");
  liveBadge.classList.add("hidden");

  startBtn.disabled = false;
  startBtn.textContent = "Bắt đầu Camera";
  switchCamBtn.disabled = true;
  stopBtn.disabled = true;
}

async function loopPredict() {
  if (!isCameraRunning) return;

  if (!isPredicting && videoEl.readyState >= 2 && videoEl.videoWidth > 0) {
    isPredicting = true;
    try {
      drawSquareFrame(videoEl, videoEl.videoWidth, videoEl.videoHeight);
      const predictions = await model.predict(captureCanvas);
      renderPredictions(predictions);
    } catch (err) {
      console.error(err);
    }
    isPredicting = false;
  }

  rafId = requestAnimationFrame(loopPredict);
}

// ===== HIỂN THỊ KẾT QUẢ & AI ĐIỀU KHIỂN WEB =====
function renderPredictions(predictions) {
  const sorted = [...predictions].sort((a, b) => b.probability - a.probability);
  const top = sorted[0];
  const topKey = top.className.trim().toLowerCase();
  const topPct = (top.probability * 100).toFixed(1);
  const drink = DRINK_DATA[topKey];

  topConfidenceEl.textContent = `${topPct}%`;

  if (top.probability >= CONFIDENCE_THRESHOLD && drink) {
    activeDrinkKey = topKey;
    topClassEl.textContent = drink.displayName;
    resultNoteEl.innerHTML = `AI nhận diện chắc chắn (≥ 80%). Giao diện đã chuyển sang chủ đề <strong>${drink.displayName}</strong>.`;

    // Đổi màu giao diện động theo loại nước
    applyTheme(drink);

    // Hiển thị thẻ thông tin dinh dưỡng
    drinkCategoryEl.textContent = drink.category;
    drinkVolumeEl.textContent = drink.volume;
    drinkCaloriesEl.textContent = `${drink.calories} kcal`;
    drinkSugarEl.textContent = `${drink.sugar} g`;
    drinkLevelEl.textContent = drink.level;
    drinkTipEl.textContent = drink.tip;
    drinkInfoEl.classList.remove("hidden");
  } else {
    activeDrinkKey = null;
    const guessName = drink ? drink.displayName : top.className;
    topClassEl.textContent = "Chưa chắc chắn / Vật lạ";
    resultNoteEl.innerHTML = `Gần nhất với <strong>${guessName}</strong> (${topPct}%), nhưng chưa đạt ngưỡng 80%. Hãy đưa chai rõ nhãn hơn hoặc đây là vật lạ.`;
    applyTheme(DEFAULT_THEME);
    drinkInfoEl.classList.add("hidden");
  }

  // Vẽ thanh xác suất cho toàn bộ 9 lớp
  barsListEl.innerHTML = sorted
    .map((item, idx) => {
      const key = item.className.trim().toLowerCase();
      const label = DRINK_DATA[key] ? DRINK_DATA[key].displayName : item.className;
      const pct = (item.probability * 100).toFixed(1);
      const isTop = idx === 0 && item.probability >= CONFIDENCE_THRESHOLD;
      return `
        <div class="bar-row ${isTop ? "is-top" : ""}">
          <span class="bar-name">${label}</span>
          <div class="bar-track">
            <div class="bar-fill" style="width: ${pct}%"></div>
          </div>
          <span class="bar-pct">${pct}%</span>
        </div>
      `;
    })
    .join("");
}

// ===== CHẾ ĐỘ TẢI ẢNH LÊN =====
async function handleImageUpload(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  clearError();

  try {
    await ensureModelLoaded();
    const imageURL = URL.createObjectURL(file);
    uploadPreviewImg.onload = async () => {
      drawSquareFrame(uploadPreviewImg, uploadPreviewImg.naturalWidth, uploadPreviewImg.naturalHeight);
      const predictions = await model.predict(captureCanvas);
      renderPredictions(predictions);
      URL.revokeObjectURL(imageURL);
    };
    uploadPreviewImg.src = imageURL;
    uploadPreviewBox.classList.remove("hidden");
  } catch (err) {
    showError("Lỗi khi phân tích ảnh: " + err.message);
  }
}

// ===== THỐNG KÊ PHIÊN QUÉT =====
function updateSessionUI() {
  totalCountEl.textContent = sessionStats.count;
  totalKcalEl.textContent = `${sessionStats.kcal} kcal`;
  totalSugarEl.textContent = `${sessionStats.sugar} g`;

  const entries = Object.entries(sessionStats.items);
  if (entries.length === 0) {
    sessionListEl.innerHTML =
      '<span class="muted small">Chưa ghi nhận chai nào. Hãy nhận diện một chai nước rồi bấm "+ Ghi vào giỏ đã quét".</span>';
    return;
  }

  sessionListEl.innerHTML = entries
    .map(([key, qty]) => `<span class="session-tag">${DRINK_DATA[key].displayName} × ${qty}</span>`)
    .join("");
}

logDrinkBtn.addEventListener("click", () => {
  if (!activeDrinkKey || !DRINK_DATA[activeDrinkKey]) return;
  const drink = DRINK_DATA[activeDrinkKey];
  sessionStats.count += 1;
  sessionStats.kcal += drink.calories;
  sessionStats.sugar += drink.sugar;
  sessionStats.items[activeDrinkKey] = (sessionStats.items[activeDrinkKey] || 0) + 1;
  updateSessionUI();
});

resetSessionBtn.addEventListener("click", () => {
  sessionStats.count = 0;
  sessionStats.kcal = 0;
  sessionStats.sugar = 0;
  sessionStats.items = {};
  updateSessionUI();
});

// ===== CHUYỂN TAB CAMERA / TẢI ẢNH =====
tabCameraBtn.addEventListener("click", () => {
  tabCameraBtn.classList.add("active");
  tabCameraBtn.setAttribute("aria-selected", "true");
  tabUploadBtn.classList.remove("active");
  tabUploadBtn.setAttribute("aria-selected", "false");
  cameraPanel.classList.remove("hidden");
  uploadPanel.classList.add("hidden");
  clearError();
});

tabUploadBtn.addEventListener("click", () => {
  stopCamera();
  tabUploadBtn.classList.add("active");
  tabUploadBtn.setAttribute("aria-selected", "true");
  tabCameraBtn.classList.remove("active");
  tabCameraBtn.setAttribute("aria-selected", "false");
  uploadPanel.classList.remove("hidden");
  cameraPanel.classList.add("hidden");
  clearError();
});

// ===== SỰ KIỆN NÚT =====
startBtn.addEventListener("click", () => startCamera(currentFacingMode));
stopBtn.addEventListener("click", stopCamera);
switchCamBtn.addEventListener("click", () => {
  const nextMode = currentFacingMode === "environment" ? "user" : "environment";
  startCamera(nextMode);
});
imageUploadInput.addEventListener("change", handleImageUpload);
