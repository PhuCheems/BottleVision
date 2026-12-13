// ===== CẤU HÌNH MÔ HÌNH TEACHABLE MACHINE =====
const MODEL_BASE_URL = "./model_v2/";

// Cấu hình bộ lọc chống rung & dây chuyền
const SMOOTH_WINDOW = 8;        // Trung bình 8 khung hình gần nhất để chống rung
const ENTER_THRESHOLD = 0.80;   // Đạt >= 80% mới khóa nhận diện
const EXIT_THRESHOLD = 0.65;    // Chỉ bỏ nhận diện khi tụt dưới 65% (Hysteresis)
const HOLD_DURATION_MS = 1200;  // Giữ ổn định 1,2 giây để tự động bỏ vào giỏ
const REMOVAL_RESET_MS = 500;   // Nhấc chai ra 0,5 giây để sẵn sàng quét chai tiếp theo
const MANUAL_GRACE_MS = 3000;   // Giữ nút "+ Thêm vào giỏ" thêm 3 giây tránh bấm hụt
const STORAGE_KEY = "bottlevision_cart_v1";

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
    tip: "Không chứa caffeine, vị chanh thanh mát nhưng vẫn có lượng đường khá cao — nên uống điều độ." // wait điều độ???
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
  "fanta": {
    displayName: "Fanta",
    category: "Nước ngọt có gas hương trái cây",
    volume: "330 ml",
    calories: 150,
    sugar: 37,
    level: "Cao",
    accent: "#ea580c",
    soft: "#fff7ed",
    border: "#fed7aa",
    bg: "#fff7ed",
    tip: "Nước ngọt có gas vị trái cây (Cam/Nho) với lượng đường khá cao — nên uống lạnh vừa phải và hạn chế uống thay nước lọc."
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
let currentFacingMode = "environment"; // Ưu tiên camera sau trên điện thoại

// Trạng thái bộ lọc chống rung & dây chuyền
let predictionHistory = [];
let lockedDrinkKey = null;
let lastConfidentKey = null;
let lastConfidentPct = 0;
let lastConfidentTime = 0;

let holdCandidateKey = null;
let holdStartTime = null;
let conveyorWaitingForRemoval = false;
let lastAutoAddedKey = null;
let removalStartTime = null;
let toastTimer = null;

// Giỏ hàng & lịch sử dây chuyền (lưu trong localStorage)
let cartState = loadCartState();

// ===== DOM ELEMENTS =====
const toastEl = document.getElementById("toast");
const navCartCountEl = document.getElementById("nav-cart-count");
const modelStatusEl = document.getElementById("model-status");

const tabCameraBtn = document.getElementById("tab-camera");
const tabUploadBtn = document.getElementById("tab-upload");
const cameraPanel = document.getElementById("camera-panel");
const uploadPanel = document.getElementById("upload-panel");

const startBtn = document.getElementById("start-btn");
const switchCamBtn = document.getElementById("switch-cam-btn");
const stopBtn = document.getElementById("stop-btn");
const autoConveyorToggle = document.getElementById("auto-conveyor-toggle");
const soundToggle = document.getElementById("sound-toggle");

const videoEl = document.getElementById("webcam-video");
const cameraPlaceholder = document.getElementById("camera-placeholder");
const liveBadge = document.getElementById("live-badge");
const conveyorOverlay = document.getElementById("conveyor-overlay");
const conveyorStatusText = document.getElementById("conveyor-status-text");
const conveyorProgressFill = document.getElementById("conveyor-progress-fill");

const imageUploadInput = document.getElementById("image-upload");
const uploadPreviewBox = document.getElementById("upload-preview-box");
const uploadPreviewImg = document.getElementById("upload-preview");

const errorBox = document.getElementById("error-box");
const topClassEl = document.getElementById("top-class");
const topConfidenceEl = document.getElementById("top-confidence");
const resultNoteEl = document.getElementById("result-note");
const addToCartBtn = document.getElementById("add-to-cart-btn");
const scanNextBtn = document.getElementById("scan-next-btn");

const drinkInfoEl = document.getElementById("drink-info");
const drinkCategoryEl = document.getElementById("drink-category");
const drinkVolumeEl = document.getElementById("drink-volume");
const drinkCaloriesEl = document.getElementById("drink-calories");
const drinkSugarEl = document.getElementById("drink-sugar");
const drinkLevelEl = document.getElementById("drink-level");
const drinkTipEl = document.getElementById("drink-tip");

const totalCountEl = document.getElementById("total-count");
const totalKcalEl = document.getElementById("total-kcal");
const totalSugarEl = document.getElementById("total-sugar");
const cartUniqueCountEl = document.getElementById("cart-unique-count");
const cartHistoryCountEl = document.getElementById("cart-history-count");
const cartTabSummaryBtn = document.getElementById("cart-tab-summary");
const cartTabHistoryBtn = document.getElementById("cart-tab-history");
const cartSummaryView = document.getElementById("cart-summary-view");
const cartHistoryView = document.getElementById("cart-history-view");
const resetSessionBtn = document.getElementById("reset-session-btn");

const barsListEl = document.getElementById("bars-list");
const captureCanvas = document.getElementById("capture-canvas");
const captureCtx = captureCanvas.getContext("2d");

// ===== LƯU / TẢI GIỎ HÀNG =====
function loadCartState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.items === "object" && Array.isArray(parsed.history)) {
        return parsed;
      }
    }
  } catch {
    // Bỏ qua nếu trình duyệt chặn localStorage
  }
  return { items: {}, history: [] };
}

function saveCartState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cartState));
  } catch {
    // Bỏ qua nếu đầy bộ nhớ hoặc chế độ ẩn danh
  }
}

// ===== ÂM BÁO & THÔNG BÁO NỔI =====
function playBeep() {
  if (!soundToggle || !soundToggle.checked) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.16);
  } catch {
    // Bỏ qua nếu trình duyệt chặn audio tự động
  }
}

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.add("hidden");
  }, 2400);
}

// ===== HÀM HỖ TRỢ CHUNG =====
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

function drawSquareFrame(sourceEl, sourceWidth, sourceHeight) {
  const size = Math.min(sourceWidth, sourceHeight);
  const sx = (sourceWidth - size) / 2;
  const sy = (sourceHeight - size) / 2;
  captureCtx.clearRect(0, 0, 224, 224);
  captureCtx.drawImage(sourceEl, sx, sy, size, size, 0, 0, 224, 224);
}

function resetSmoothingAndConveyor() {
  predictionHistory = [];
  lockedDrinkKey = null;
  holdCandidateKey = null;
  holdStartTime = null;
  conveyorWaitingForRemoval = false;
  lastAutoAddedKey = null;
  removalStartTime = null;
  scanNextBtn.classList.add("hidden");
  conveyorProgressFill.style.width = "0%";
  conveyorStatusText.textContent = "Đang chờ chai nước...";
}

// ===== BỘ LỌC TRUNG BÌNH TRƯỢT (MOVING AVERAGE) =====
function smoothPredictions(rawPredictions) {
  predictionHistory.push(rawPredictions);
  if (predictionHistory.length > SMOOTH_WINDOW) {
    predictionHistory.shift();
  }

  const sums = {};
  for (const frame of predictionHistory) {
    for (const item of frame) {
      sums[item.className] = (sums[item.className] || 0) + item.probability;
    }
  }

  const count = predictionHistory.length;
  return rawPredictions.map((item) => ({
    className: item.className,
    probability: sums[item.className] / count
  }));
}

// ===== CAMERA =====
async function startCamera(facingMode = currentFacingMode) {
  clearError();
  startBtn.disabled = true;
  startBtn.textContent = "Đang khởi động...";

  try {
    await ensureModelLoaded();
    stopCameraStreamOnly();
    resetSmoothingAndConveyor();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error("Trình duyệt không hỗ trợ Camera. Hãy mở web bằng HTTPS hoặc dùng tab Tải ảnh lên.");
    }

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

    videoEl.classList.toggle("mirrored", currentFacingMode === "user");
    videoEl.classList.remove("hidden");
    cameraPlaceholder.classList.add("hidden");
    liveBadge.classList.remove("hidden");
    conveyorOverlay.classList.toggle("hidden", !autoConveyorToggle.checked);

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
  conveyorOverlay.classList.add("hidden");
  scanNextBtn.classList.add("hidden");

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
      const rawPredictions = await model.predict(captureCanvas);
      const smoothed = smoothPredictions(rawPredictions);
      processPredictions(smoothed, true);
    } catch (err) {
      console.error(err);
    }
    isPredicting = false;
  }

  rafId = requestAnimationFrame(loopPredict);
}

// ===== XỬ LÝ HYSTERESIS + DÂY CHUYỀN + GIAO DIỆN =====
function processPredictions(predictions, isFromCamera) {
  const now = performance.now();
  const sorted = [...predictions].sort((a, b) => b.probability - a.probability);
  const top = sorted[0];
  const topKey = top.className.trim().toLowerCase();

  // Áp dụng Hysteresis (vào >= 80%, ra < 65%) để chống giật màn hình
  if (!isFromCamera) {
    // Ảnh tĩnh tải lên: đánh giá trực tiếp ngưỡng 80%
    lockedDrinkKey = top.probability >= ENTER_THRESHOLD && DRINK_DATA[topKey] ? topKey : null;
  } else {
    if (lockedDrinkKey === null) {
      if (top.probability >= ENTER_THRESHOLD && DRINK_DATA[topKey]) {
        lockedDrinkKey = topKey;
      }
    } else {
      const currentLockedItem = predictions.find(
        (p) => p.className.trim().toLowerCase() === lockedDrinkKey
      );
      const currentLockedProb = currentLockedItem ? currentLockedItem.probability : 0;

      if (topKey !== lockedDrinkKey && top.probability >= ENTER_THRESHOLD && DRINK_DATA[topKey]) {
        // Đổi sang loại nước khác rõ ràng
        lockedDrinkKey = topKey;
      } else if (currentLockedProb < EXIT_THRESHOLD) {
        // Tụt xuống dưới 65% mới thoát khóa
        lockedDrinkKey = null;
      }
    }
  }

  // Lấy xác suất hiển thị của lớp đang khóa (hoặc lớp cao nhất)
  const displayItem = lockedDrinkKey
    ? predictions.find((p) => p.className.trim().toLowerCase() === lockedDrinkKey) || top
    : top;
  const displayPct = Number((displayItem.probability * 100).toFixed(1));

  topConfidenceEl.textContent = `${displayPct.toFixed(1)}%`;

  if (lockedDrinkKey && DRINK_DATA[lockedDrinkKey]) {
    const drink = DRINK_DATA[lockedDrinkKey];
    lastConfidentKey = lockedDrinkKey;
    lastConfidentPct = displayPct;
    lastConfidentTime = now;

    topClassEl.textContent = drink.displayName;
    resultNoteEl.innerHTML = `Đã khóa ổn định <strong>${drink.displayName}</strong>. Giao diện đã tự đổi theo thương hiệu.`;
    applyTheme(drink);

    drinkCategoryEl.textContent = drink.category;
    drinkVolumeEl.textContent = drink.volume;
    drinkCaloriesEl.textContent = `${drink.calories} kcal`;
    drinkSugarEl.textContent = `${drink.sugar} g`;
    drinkLevelEl.textContent = drink.level;
    drinkTipEl.textContent = drink.tip;
    drinkInfoEl.classList.remove("hidden");

    addToCartBtn.disabled = false;
    addToCartBtn.textContent = `+ Thêm ${drink.displayName} vào giỏ`;
  } else {
    const guessName = DRINK_DATA[topKey] ? DRINK_DATA[topKey].displayName : top.className;
    topClassEl.textContent = "Chưa chắc chắn / Vật lạ";
    resultNoteEl.innerHTML = `Gần nhất với <strong>${guessName}</strong> (${(top.probability * 100).toFixed(1)}%), chưa đủ ổn định. Hãy giữ yên chai rõ nhãn hơn.`;
    applyTheme(DEFAULT_THEME);
    drinkInfoEl.classList.add("hidden");

    // Giữ nút "+ Thêm vào giỏ" hoạt động thêm 3 giây phòng người dùng vừa kịp bấm
    if (lastConfidentKey && now - lastConfidentTime <= MANUAL_GRACE_MS) {
      addToCartBtn.disabled = false;
      addToCartBtn.textContent = `+ Thêm ${DRINK_DATA[lastConfidentKey].displayName} vào giỏ`;
    } else {
      addToCartBtn.disabled = true;
      addToCartBtn.textContent = "+ Thêm vào giỏ";
    }
  }

  // Xử lý dây chuyền tự động (chỉ khi đang mở camera và bật công tắc)
  if (isFromCamera && autoConveyorToggle.checked) {
    updateConveyorState(lockedDrinkKey, displayPct, now);
  }

  // Vẽ thanh xác suất 9 lớp
  barsListEl.innerHTML = sorted
    .map((item) => {
      const key = item.className.trim().toLowerCase();
      const label = DRINK_DATA[key] ? DRINK_DATA[key].displayName : item.className;
      const pct = (item.probability * 100).toFixed(1);
      const isTop = key === lockedDrinkKey;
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

function updateConveyorState(currentKey, pct, now) {
  conveyorOverlay.classList.remove("hidden");

  // Trạng thái chờ người dùng nhấc chai cũ ra hoặc đưa chai loại khác vào
  if (conveyorWaitingForRemoval) {
    scanNextBtn.classList.remove("hidden");
    const addedName = DRINK_DATA[lastAutoAddedKey] ? DRINK_DATA[lastAutoAddedKey].displayName : "chai nước";

    if (currentKey && currentKey !== lastAutoAddedKey) {
      // Người dùng đưa trực tiếp một loại nước KHÁC vào → tự mở khóa quét ngay
      conveyorWaitingForRemoval = false;
      lastAutoAddedKey = null;
      removalStartTime = null;
      holdCandidateKey = currentKey;
      holdStartTime = now;
      scanNextBtn.classList.add("hidden");
    } else if (!currentKey) {
      // Người dùng đã nhấc chai ra khỏi khung hình
      if (!removalStartTime) removalStartTime = now;
      if (now - removalStartTime >= REMOVAL_RESET_MS) {
        conveyorWaitingForRemoval = false;
        lastAutoAddedKey = null;
        removalStartTime = null;
        holdCandidateKey = null;
        holdStartTime = null;
        scanNextBtn.classList.add("hidden");
        conveyorStatusText.textContent = "Sẵn sàng! Hãy đưa chai tiếp theo vào";
        conveyorProgressFill.style.width = "0%";
        return;
      }
      conveyorStatusText.textContent = "Đang chuẩn bị cho chai tiếp theo...";
      conveyorProgressFill.style.width = "100%";
      return;
    } else {
      // Vẫn đang cầm chai cũ trước camera
      removalStartTime = null;
      conveyorStatusText.textContent = `Đã bỏ ${addedName} vào giỏ! Nhấc chai ra để quét tiếp`;
      conveyorProgressFill.style.width = "100%";
      return;
    }
  }

  // Trạng thái đang quét chai mới
  if (!currentKey) {
    holdCandidateKey = null;
    holdStartTime = null;
    conveyorStatusText.textContent = "Đang chờ chai nước...";
    conveyorProgressFill.style.width = "0%";
    return;
  }

  if (holdCandidateKey !== currentKey) {
    holdCandidateKey = currentKey;
    holdStartTime = now;
  }

  const elapsed = now - holdStartTime;
  const progress = Math.min(1, elapsed / HOLD_DURATION_MS);
  const progressPct = Math.round(progress * 100);
  const drinkName = DRINK_DATA[currentKey].displayName;

  conveyorProgressFill.style.width = `${progressPct}%`;
  conveyorStatusText.textContent = `Giữ yên ${drinkName} để bỏ vào giỏ... (${progressPct}%)`;

  if (progress >= 1) {
    addDrinkToCart(currentKey, pct, "Dây chuyền");
    conveyorWaitingForRemoval = true;
    lastAutoAddedKey = currentKey;
    removalStartTime = null;
    scanNextBtn.classList.remove("hidden");
    conveyorStatusText.textContent = `Đã bỏ ${drinkName} vào giỏ! Nhấc chai ra để quét tiếp`;
  }
}

// ===== CHẾ ĐỘ TẢI ẢNH LÊN =====
async function handleImageUpload(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  clearError();

  try {
    await ensureModelLoaded();
    resetSmoothingAndConveyor();
    const imageURL = URL.createObjectURL(file);
    uploadPreviewImg.onload = async () => {
      drawSquareFrame(uploadPreviewImg, uploadPreviewImg.naturalWidth, uploadPreviewImg.naturalHeight);
      const predictions = await model.predict(captureCanvas);
      processPredictions(predictions, false);
      URL.revokeObjectURL(imageURL);
    };
    uploadPreviewImg.src = imageURL;
    uploadPreviewBox.classList.remove("hidden");
  } catch (err) {
    showError("Lỗi khi phân tích ảnh: " + err.message);
  }
}

// ===== QUẢN LÝ GIỎ HÀNG & LỊCH SỬ =====
function formatTimeNow() {
  const d = new Date();
  return d.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

function addDrinkToCart(key, pct, sourceLabel = "Thủ công") {
  const drink = DRINK_DATA[key];
  if (!drink) return;

  cartState.items[key] = (cartState.items[key] || 0) + 1;
  cartState.history.unshift({
    id: Date.now() + Math.random(),
    key,
    pct: Number(pct || 0).toFixed(1),
    source: sourceLabel,
    time: formatTimeNow()
  });

  saveCartState();
  renderCart();
  playBeep();
  if (navigator.vibrate) {
    navigator.vibrate(70);
  }
  showToast(`Đã thêm ${drink.displayName} vào giỏ!`);
}

function changeItemQty(key, delta) {
  if (!cartState.items[key]) return;
  const nextQty = cartState.items[key] + delta;
  if (nextQty <= 0) {
    delete cartState.items[key];
  } else {
    cartState.items[key] = nextQty;
  }
  saveCartState();
  renderCart();
}

function removeItemFromCart(key) {
  delete cartState.items[key];
  saveCartState();
  renderCart();
}

function renderCart() {
  const entries = Object.entries(cartState.items).filter(([k, qty]) => DRINK_DATA[k] && qty > 0);
  let totalCount = 0;
  let totalKcal = 0;
  let totalSugar = 0;

  for (const [key, qty] of entries) {
    const drink = DRINK_DATA[key];
    totalCount += qty;
    totalKcal += drink.calories * qty;
    totalSugar += drink.sugar * qty;
  }

  navCartCountEl.textContent = totalCount;
  totalCountEl.textContent = totalCount;
  totalKcalEl.textContent = `${totalKcal} kcal`;
  totalSugarEl.textContent = `${totalSugar} g`;
  cartUniqueCountEl.textContent = entries.length;
  cartHistoryCountEl.textContent = cartState.history.length;

  // 1. Render danh sách tổng hợp trong giỏ
  if (entries.length === 0) {
    cartSummaryView.innerHTML =
      '<p class="muted small empty-msg">Giỏ đang trống. Hãy đưa chai nước trước camera (giữ 1,2 giây) hoặc bấm "+ Thêm vào giỏ".</p>';
  } else {
    cartSummaryView.innerHTML = entries
      .map(([key, qty]) => {
        const drink = DRINK_DATA[key];
        return `
          <div class="cart-item-row" style="--item-color: ${drink.accent}">
            <div class="cart-item-info">
              <strong>${drink.displayName}</strong>
              <span>${drink.calories * qty} kcal · ${drink.sugar * qty}g đường</span>
            </div>
            <div class="cart-item-controls">
              <button type="button" class="qty-btn" data-action="dec" data-key="${key}" aria-label="Giảm ${drink.displayName}">−</button>
              <span class="qty-val">${qty}</span>
              <button type="button" class="qty-btn" data-action="inc" data-key="${key}" aria-label="Tăng ${drink.displayName}">+</button>
              <button type="button" class="qty-btn del-btn" data-action="del" data-key="${key}" aria-label="Xóa ${drink.displayName}">×</button>
            </div>
          </div>
        `;
      })
      .join("");
  }

  // 2. Render lịch sử dây chuyền (đầy đủ tất cả các lần quét)
  if (cartState.history.length === 0) {
    cartHistoryView.innerHTML = '<p class="muted small empty-msg">Chưa có lịch sử quét nào.</p>';
  } else {
    const totalHist = cartState.history.length;
    cartHistoryView.innerHTML = cartState.history
      .map((entry, idx) => {
        const drink = DRINK_DATA[entry.key];
        const name = drink ? drink.displayName : entry.key;
        const orderNum = totalHist - idx;
        return `
          <div class="history-row">
            <div class="history-left">
              <span class="history-index">#${orderNum}</span>
              <strong>${name}</strong>
              <span class="muted small">(${entry.pct}%)</span>
            </div>
            <span class="history-meta">${entry.source} · ${entry.time}</span>
          </div>
        `;
      })
      .join("");
  }
}

// ===== SỰ KIỆN GIAO DIỆN =====
addToCartBtn.addEventListener("click", () => {
  const targetKey = lockedDrinkKey || lastConfidentKey;
  if (!targetKey || !DRINK_DATA[targetKey]) return;
  addDrinkToCart(targetKey, lastConfidentPct, "Thủ công");
});

scanNextBtn.addEventListener("click", () => {
  conveyorWaitingForRemoval = false;
  lastAutoAddedKey = null;
  removalStartTime = null;
  holdCandidateKey = null;
  holdStartTime = null;
  scanNextBtn.classList.add("hidden");
  conveyorProgressFill.style.width = "0%";
  conveyorStatusText.textContent = "Sẵn sàng! Giữ chai tiếp theo 1,2 giây...";
});

autoConveyorToggle.addEventListener("change", () => {
  if (isCameraRunning) {
    conveyorOverlay.classList.toggle("hidden", !autoConveyorToggle.checked);
  }
  if (!autoConveyorToggle.checked) {
    conveyorWaitingForRemoval = false;
    lastAutoAddedKey = null;
    scanNextBtn.classList.add("hidden");
  }
});

cartSummaryView.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const action = btn.dataset.action;
  const key = btn.dataset.key;
  if (action === "inc") changeItemQty(key, 1);
  else if (action === "dec") changeItemQty(key, -1);
  else if (action === "del") removeItemFromCart(key);
});

cartTabSummaryBtn.addEventListener("click", () => {
  cartTabSummaryBtn.classList.add("active");
  cartTabHistoryBtn.classList.remove("active");
  cartSummaryView.classList.remove("hidden");
  cartHistoryView.classList.add("hidden");
});

cartTabHistoryBtn.addEventListener("click", () => {
  cartTabHistoryBtn.classList.add("active");
  cartTabSummaryBtn.classList.remove("active");
  cartHistoryView.classList.remove("hidden");
  cartSummaryView.classList.add("hidden");
});

resetSessionBtn.addEventListener("click", () => {
  cartState = { items: {}, history: [] };
  saveCartState();
  renderCart();
  showToast("Đã xóa toàn bộ giỏ đồ uống.");
});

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

startBtn.addEventListener("click", () => startCamera(currentFacingMode));
stopBtn.addEventListener("click", stopCamera);
switchCamBtn.addEventListener("click", () => {
  const nextMode = currentFacingMode === "environment" ? "user" : "environment";
  startCamera(nextMode);
});
imageUploadInput.addEventListener("change", handleImageUpload);

// Khởi tạo hiển thị giỏ hàng ngay khi mở trang
renderCart();
