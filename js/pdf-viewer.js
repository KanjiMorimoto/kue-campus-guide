/**
 * Embedded PDF.js Pamphlet Viewer with graceful interactive dummy-page fallback.
 * Loads ./assets/pamphlet.pdf directly onto an in-panel <canvas> without opening
 * new tabs or triggering downloads. Works on GitHub Pages subpaths & inside iframes.
 */

const PDFJS_CDN = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.8.69/build/pdf.min.mjs';
const PDFJS_WORKER_CDN = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.8.69/build/pdf.worker.min.mjs';

export class PamphletPdfViewer {
  constructor(elements) {
    this.canvas = elements.canvas;
    this.stage = elements.stage;
    this.statusEl = elements.statusEl;
    this.pageLabelEl = elements.pageLabelEl;
    this.zoomLabelEl = elements.zoomLabelEl;
    this.btnPrev = elements.btnPrev;
    this.btnNext = elements.btnNext;
    this.btnZoomOut = elements.btnZoomOut;
    this.btnZoomIn = elements.btnZoomIn;
    this.btnFit = elements.btnFit;

    this.pdfPath = './assets/pamphlet.pdf';
    this.pdfDoc = null;
    this.pdfLoadAttempted = false;
    this.pdfUnavailable = false;
    this.pdfjsLib = null;

    this.currentPage = 1;
    this.totalPages = 16;
    this.zoom = 1.0;
    this.renderToken = 0;
    this.spotContext = null;
    this.allSpots = [];

    this._bindControls();
  }

  configure({ pdfPath = './assets/pamphlet.pdf', totalPages = 16, allSpots = [] } = {}) {
    this.pdfPath = pdfPath;
    this.totalPages = totalPages;
    this.allSpots = allSpots;
  }

  _bindControls() {
    this.btnPrev?.addEventListener('click', () => this.goToPage(this.currentPage - 1));
    this.btnNext?.addEventListener('click', () => this.goToPage(this.currentPage + 1));
    this.btnZoomOut?.addEventListener('click', () => this.setZoom(this.zoom - 0.2));
    this.btnZoomIn?.addEventListener('click', () => this.setZoom(this.zoom + 0.2));
    this.btnFit?.addEventListener('click', () => this.setZoom(1.0));
  }

  async _ensurePdfLoaded() {
    if (this.pdfDoc || this.pdfUnavailable) return;
    if (this.pdfLoadAttempted) return;
    this.pdfLoadAttempted = true;

    try {
      // Quick HEAD/GET check so missing ./assets/pamphlet.pdf falls back immediately without noisy errors
      const res = await fetch(this.pdfPath, { method: 'HEAD' });
      if (!res.ok) {
        this.pdfUnavailable = true;
        return;
      }
      const ctype = (res.headers.get('content-type') || '').toLowerCase();
      if (ctype.includes('text/html')) {
        // GitHub Pages / static dev servers sometimes serve HTML 404 pages
        this.pdfUnavailable = true;
        return;
      }

      if (!this.pdfjsLib) {
        this.pdfjsLib = await import(PDFJS_CDN);
        if (this.pdfjsLib?.GlobalWorkerOptions) {
          this.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_CDN;
        }
      }

      const loadingTask = this.pdfjsLib.getDocument({
        url: this.pdfPath,
        cMapUrl: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.8.69/cmaps/',
        cMapPacked: true
      });
      this.pdfDoc = await loadingTask.promise;
      this.totalPages = this.pdfDoc.numPages || this.totalPages;
    } catch (_err) {
      this.pdfUnavailable = true;
    }
  }

  async openPage(pageNum, spotContext = null) {
    this.spotContext = spotContext;
    this.zoom = 1.0;
    this._setStatus('パンフレットを読み込み中...');
    await this._ensurePdfLoaded();
    const clamped = Math.max(1, Math.min(this.totalPages, Number(pageNum) || 1));
    this.currentPage = clamped;
    await this._renderCurrent();
  }

  async goToPage(pageNum) {
    const clamped = Math.max(1, Math.min(this.totalPages, pageNum));
    if (clamped === this.currentPage) return;
    this.currentPage = clamped;
    await this._renderCurrent();
  }

  async setZoom(nextZoom) {
    const clamped = Math.max(0.7, Math.min(2.4, Math.round(nextZoom * 10) / 10));
    if (clamped === this.zoom) return;
    this.zoom = clamped;
    await this._renderCurrent();
  }

  _updateToolbar() {
    if (this.pageLabelEl) {
      this.pageLabelEl.textContent = `P.${this.currentPage} / ${this.totalPages}`;
    }
    if (this.zoomLabelEl) {
      this.zoomLabelEl.textContent = `${Math.round(this.zoom * 100)}%`;
    }
    if (this.btnPrev) this.btnPrev.disabled = this.currentPage <= 1;
    if (this.btnNext) this.btnNext.disabled = this.currentPage >= this.totalPages;
    if (this.btnZoomOut) this.btnZoomOut.disabled = this.zoom <= 0.7;
    if (this.btnZoomIn) this.btnZoomIn.disabled = this.zoom >= 2.4;
  }

  _setStatus(text, isFallback = false) {
    if (!this.statusEl) return;
    this.statusEl.textContent = text;
    this.statusEl.classList.toggle('is-fallback', isFallback);
    this.statusEl.style.display = text ? 'flex' : 'none';
  }

  async _renderCurrent() {
    const token = ++this.renderToken;
    this._updateToolbar();

    if (this.pdfDoc) {
      try {
        this._setStatus('');
        const page = await this.pdfDoc.getPage(this.currentPage);
        if (token !== this.renderToken) return;

        const baseViewport = page.getViewport({ scale: 1.0 });
        const stageWidth = Math.max(260, (this.stage?.clientWidth || 380) - 24);
        const fitScale = stageWidth / baseViewport.width;
        const renderScale = fitScale * this.zoom;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        const viewport = page.getViewport({ scale: renderScale });
        this.canvas.width = Math.floor(viewport.width * dpr);
        this.canvas.height = Math.floor(viewport.height * dpr);
        this.canvas.style.width = `${Math.floor(viewport.width)}px`;
        this.canvas.style.height = `${Math.floor(viewport.height)}px`;

        const ctx = this.canvas.getContext('2d');
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        await page.render({ canvasContext: ctx, viewport }).promise;
        return;
      } catch (_err) {
        this.pdfUnavailable = true;
      }
    }

    // Fallback: crisp high-DPI dummy pamphlet page preview (interactive page flip & zoom still work!)
    this._renderDummyPage();
  }

  _renderDummyPage() {
    const stageWidth = Math.max(260, (this.stage?.clientWidth || 380) - 24);
    const cssW = Math.floor(stageWidth * this.zoom);
    const cssH = Math.floor(cssW * 1.414); // A4 portrait ratio
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.floor(cssW * dpr);
    this.canvas.height = Math.floor(cssH * dpr);
    this.canvas.style.width = `${cssW}px`;
    this.canvas.style.height = `${cssH}px`;

    const ctx = this.canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const w = cssW;
    const h = cssH;
    const pad = w * 0.08;

    // Matching spot for current page if any
    const pageSpot =
      (this.spotContext && this.spotContext.pdfPage === this.currentPage ? this.spotContext : null) ||
      this.allSpots.find((s) => s.pdfPage === this.currentPage) ||
      this.spotContext;

    const phase = pageSpot?.phase || (this.currentPage >= 14 ? 'evening' : this.currentPage >= 9 ? 'afterschool' : 'morning');
    const palettes = {
      morning: { accent: '#1d4ed8', soft: '#eff6ff', bar: '#2563eb', dark: '#0f172a', heroTop: '#60a5fa', heroBot: '#dbeafe' },
      afterschool: { accent: '#b45309', soft: '#fffbeb', bar: '#d97706', dark: '#1e293b', heroTop: '#fbbf24', heroBot: '#fef3c7' },
      evening: { accent: '#4338ca', soft: '#eef2ff', bar: '#ea580c', dark: '#0f172a', heroTop: '#1e1b4b', heroBot: '#f97316' }
    };
    const pal = palettes[phase] || palettes.morning;

    // Paper background
    ctx.fillStyle = '#fdfdfb';
    ctx.fillRect(0, 0, w, h);

    // Subtle paper border
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.strokeRect(0.5, 0.5, w - 1, h - 1);

    // Top editorial header bar
    ctx.fillStyle = pal.bar;
    ctx.fillRect(0, 0, w, h * 0.012);

    ctx.fillStyle = '#64748b';
    ctx.font = `600 ${Math.max(9, Math.round(w * 0.025))}px "Noto Sans JP", sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText('KYOTO KHS 3D GUIDE', pad, h * 0.055);
    ctx.textAlign = 'right';
    ctx.fillText('SCHOOL GUIDE 2026', w - pad, h * 0.055);

    ctx.strokeStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.moveTo(pad, h * 0.068);
    ctx.lineTo(w - pad, h * 0.068);
    ctx.stroke();

    // Section badge
    const badgeY = h * 0.095;
    ctx.fillStyle = pal.soft;
    ctx.fillRect(pad, badgeY, w * 0.38, h * 0.032);
    ctx.fillStyle = pal.accent;
    ctx.font = `700 ${Math.max(9, Math.round(w * 0.027))}px "Noto Sans JP", sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText(pageSpot?.category || `パンフレット特集 P.${this.currentPage}`, pad + 8, badgeY + h * 0.022);

    // Editorial title
    ctx.fillStyle = pal.dark;
    ctx.font = `700 ${Math.max(13, Math.round(w * 0.052))}px "Noto Sans JP", sans-serif`;
    const titleText = pageSpot?.title || `京都教育大学附属高等学校 案内 P.${this.currentPage}`;
    this._wrapText(ctx, titleText, pad, h * 0.175, w - pad * 2, w * 0.068, 2);

    // Hero illustration frame
    const heroY = h * 0.255;
    const heroH = h * 0.27;
    const heroGrad = ctx.createLinearGradient(0, heroY, 0, heroY + heroH);
    heroGrad.addColorStop(0, pal.heroTop);
    heroGrad.addColorStop(1, pal.heroBot);
    ctx.fillStyle = heroGrad;
    ctx.fillRect(pad, heroY, w - pad * 2, heroH);

    // Architectural silhouette inside hero frame
    ctx.fillStyle = phase === 'evening' ? 'rgba(15, 23, 42, 0.55)' : 'rgba(255, 255, 255, 0.72)';
    ctx.fillRect(pad + w * 0.08, heroY + heroH * 0.42, w * 0.52, heroH * 0.58);
    ctx.fillRect(pad + w * 0.62, heroY + heroH * 0.55, w * 0.20, heroH * 0.45);
    // Dome accent for evening/observatory
    ctx.beginPath();
    ctx.arc(pad + w * 0.22, heroY + heroH * 0.42, w * 0.065, Math.PI, 0);
    ctx.fill();
    if (phase === 'evening') {
      ctx.fillStyle = 'rgba(255, 238, 160, 0.9)';
      ctx.beginPath();
      ctx.arc(pad + w * 0.72, heroY + heroH * 0.28, w * 0.045, 0, Math.PI * 2);
      ctx.fill();
    }

    // Caption over hero bottom
    ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
    ctx.fillRect(pad, heroY + heroH - h * 0.045, w - pad * 2, h * 0.045);
    ctx.fillStyle = '#f8fafc';
    ctx.font = `500 ${Math.max(8, Math.round(w * 0.025))}px "Noto Sans JP", sans-serif`;
    ctx.fillText(pageSpot?.pdfCaption || `学校案内パンフレット 第${this.currentPage}ページ プレビュー`, pad + 10, heroY + heroH - h * 0.016);

    // Body summary paragraph
    ctx.fillStyle = '#334155';
    ctx.font = `400 ${Math.max(9, Math.round(w * 0.032))}px "Noto Sans JP", sans-serif`;
    const bodyText =
      pageSpot?.summary ||
      '自主・自律の精神のもと、豊かな探究活動と充実した学校生活を送る京都教育大学附属高等学校のキャンパス紹介ページです。';
    this._wrapText(ctx, bodyText, pad, h * 0.575, w - pad * 2, w * 0.052, 5);

    // Two editorial highlight columns
    const colY = h * 0.735;
    const colW = (w - pad * 2 - w * 0.04) / 2;
    const colH = h * 0.145;
    [
      { label: 'HIGHLIGHT 01', text: '3Dマップと連動し、校舎内の位置や周辺施設を直感的に確認できます。' },
      { label: 'HIGHLIGHT 02', text: '実際のPDF（./assets/pamphlet.pdf）を配置すると自動で差し替わります。' }
    ].forEach((col, i) => {
      const cx = pad + i * (colW + w * 0.04);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(cx, colY, colW, colH);
      ctx.fillStyle = pal.bar;
      ctx.fillRect(cx, colY, 3, colH);
      ctx.fillStyle = pal.accent;
      ctx.font = `700 ${Math.max(8, Math.round(w * 0.023))}px "Noto Sans JP", sans-serif`;
      ctx.fillText(col.label, cx + 9, colY + h * 0.032);
      ctx.fillStyle = '#475569';
      ctx.font = `400 ${Math.max(8, Math.round(w * 0.025))}px "Noto Sans JP", sans-serif`;
      this._wrapText(ctx, col.text, cx + 9, colY + h * 0.062, colW - 14, w * 0.038, 4);
    });

    // Footer with page number
    ctx.strokeStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.moveTo(pad, h * 0.925);
    ctx.lineTo(w - pad, h * 0.925);
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = `500 ${Math.max(8, Math.round(w * 0.024))}px "Noto Sans JP", sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText('京都教育大学附属高等学校 学校案内（ダミープレビュー）', pad, h * 0.96);
    ctx.textAlign = 'right';
    ctx.fillStyle = pal.dark;
    ctx.font = `700 ${Math.max(9, Math.round(w * 0.03))}px "Noto Sans JP", sans-serif`;
    ctx.fillText(`${this.currentPage}`, w - pad, h * 0.96);
    ctx.textAlign = 'left';

    this._setStatus('ダミープレビュー表示中（./assets/pamphlet.pdf を配置すると実PDFを表示）', true);
  }

  _wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
    let line = '';
    let lineCount = 0;
    for (let i = 0; i < text.length; i++) {
      const testLine = line + text[i];
      if (ctx.measureText(testLine).width > maxWidth && line.length > 0) {
        lineCount++;
        if (lineCount >= maxLines) {
          ctx.fillText(line.slice(0, -1) + '…', x, y);
          return;
        }
        ctx.fillText(line, x, y);
        line = text[i];
        y += lineHeight;
      } else {
        line = testLine;
      }
    }
    if (line) ctx.fillText(line, x, y);
  }
}
