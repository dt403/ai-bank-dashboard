/* =====================================================
 * AI Bank Statement Converter — Phase 1 (MVP)
 * Developed By Taha Sadriwala
 * ===================================================== */

const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20 MB
let currentPdfFile = null;
let dataTable = null;

/* ---------- Init ---------- */
function initializeApp() {
  bindUploadEvents();
  initializeDataTable();
  bindThemeToggle();
  initializeTooltips();
  console.log('%cAI Bank Statement Converter — Developed By Taha Sadriwala',
    'color:#0D6EFD;font-weight:bold');
}

function initializeTooltips() {
  document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(el => new bootstrap.Tooltip(el));
}

function bindThemeToggle() {
  const btn = document.getElementById('darkModeToggle');
  btn.addEventListener('click', () => {
    document.body.classList.toggle('dark');
    const icon = btn.querySelector('i');
    icon.className = document.body.classList.contains('dark') ? 'bi bi-sun' : 'bi bi-moon-stars';
  });
}

/* ---------- Upload ---------- */
function bindUploadEvents() {
  const dz = document.getElementById('dropZone');
  const input = document.getElementById('fileInput');
  const browse = document.getElementById('browseBtn');

  browse.addEventListener('click', (e) => { e.stopPropagation(); input.click(); });
  dz.addEventListener('click', () => input.click());
  input.addEventListener('change', (e) => {
    if (e.target.files.length) handleFileUpload(e.target.files[0]);
  });

  ['dragenter', 'dragover'].forEach(ev =>
    dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.add('dragover'); })
  );
  ['dragleave', 'drop'].forEach(ev =>
    dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.remove('dragover'); })
  );
  dz.addEventListener('drop', (e) => {
    if (e.dataTransfer.files.length) handleFileUpload(e.dataTransfer.files[0]);
  });
}

async function handleFileUpload(file) {
  const err = validatePDF(file);
  if (err) return showError('Upload failed', err);

  currentPdfFile = file;
  showProgress();
  showLoading('Uploading PDF...');

  try {
    await stepProgress('Uploading...', 25);
    await stepProgress('Reading PDF...', 55);
    const arrayBuffer = await file.arrayBuffer();
    await stepProgress('Preparing Data...', 80);
    await previewPDF(arrayBuffer, file);
    await stepProgress('Ready', 100);
    hideLoading();
    hideProgress();
    prepareForAI(file);
  } catch (e) {
    console.error(e);
    hideLoading();
    hideProgress();
    showError('PDF Error', 'The PDF could not be read. It may be corrupted or password-protected.');
  }
}

function validatePDF(file) {
  if (!file) return 'No file selected.';
  if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf'))
    return 'Unsupported file type. Please upload a PDF.';
  if (file.size > MAX_FILE_SIZE) return 'File is too large. Maximum size is 20 MB.';
  if (file.size === 0) return 'The file appears to be empty.';
  return null;
}

/* ---------- Progress ---------- */
function showProgress() {
  document.getElementById('progressWrap').classList.remove('d-none');
  updateProgress('Uploading...', 0);
}
function hideProgress() {
  setTimeout(() => document.getElementById('progressWrap').classList.add('d-none'), 600);
}
function updateProgress(stage, pct) {
  document.getElementById('progressStage').textContent = stage;
  document.getElementById('progressPct').textContent = pct + '%';
  document.getElementById('progressBar').style.width = pct + '%';
  document.getElementById('loadingText').textContent = stage;
  document.getElementById('loadingPct').textContent = pct;
  document.getElementById('loadingBar').style.width = pct + '%';
}
function stepProgress(stage, pct) {
  return new Promise(res => {
    updateProgress(stage, pct);
    setTimeout(res, 250);
  });
}

/* ---------- Loading overlay ---------- */
function showLoading(text = 'Processing...') {
  document.getElementById('loadingText').textContent = text;
  document.getElementById('loadingOverlay').classList.remove('d-none');
}
function hideLoading() {
  document.getElementById('loadingOverlay').classList.add('d-none');
}

/* ---------- PDF Preview ---------- */
async function previewPDF(arrayBuffer, file) {
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const page = await pdf.getPage(1);

  const canvas = document.getElementById('pdfCanvas');
  const empty = document.getElementById('pdfEmpty');
  const ctx = canvas.getContext('2d');

  const viewport = page.getViewport({ scale: 1 });
  const container = canvas.parentElement.clientWidth || 300;
  const scale = Math.min(1.5, container / viewport.width);
  const scaled = page.getViewport({ scale });

  canvas.width = scaled.width;
  canvas.height = scaled.height;
  await page.render({ canvasContext: ctx, viewport: scaled }).promise;

  canvas.style.display = 'block';
  empty.style.display = 'none';

  document.getElementById('metaName').textContent = file.name;
  document.getElementById('metaSize').textContent = formatBytes(file.size);
  document.getElementById('metaPages').textContent = pdf.numPages;
  document.getElementById('metaTime').textContent = new Date().toLocaleString();
}

function formatBytes(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}

/* ---------- DataTable ---------- */
function initializeDataTable() {
  dataTable = $('#txnTable').DataTable({
    responsive: true,
    columnDefs: [{ targets: [3, 4, 5], className: 'text-end' }],
    language: {
      emptyTable: 'No transactions yet. Upload a PDF and extract with AI (coming in Phase 2).',
      search: 'Search:',
    },
    pageLength: 10,
  });
}

/* ---------- Charts (placeholder) ---------- */
function initializeCharts() { /* Phase 3 */ }

/* ---------- Errors ---------- */
function showError(title, message) {
  document.getElementById('errorTitle').textContent = title;
  document.getElementById('errorMessage').textContent = message;
  const toast = new bootstrap.Toast(document.getElementById('errorToast'), { delay: 5000 });
  toast.show();
}

/* ---------- Phase 2+ hooks ---------- */
function prepareForAI(file) {
  console.log('[Phase 2 hook] Ready to send to Gemini:', file.name);
  // enable exports UI-wise later; keep disabled in Phase 1
}
async function sendToGemini(/* payload */) { /* Phase 2 */ }
async function extractTransactions(/* text */) { /* Phase 2 */ return []; }
function categorizeTransactions(/* txns */) { /* Phase 4 */ return []; }
function exportExcel(/* txns */) { /* Phase 3 */ }
function exportCSV(/* txns */) { /* Phase 3 */ }
function exportJSON(/* txns */) { /* Phase 3 */ }

/* ---------- Boot ---------- */
document.addEventListener('DOMContentLoaded', initializeApp);
