(function () {
  "use strict";

  // ---------------------------------------------------------------------------
  // Shared Utilities (ES5-compatible, works over file:// and http://)
  // ---------------------------------------------------------------------------

  function escapeHtml(str) {
    if (window.Lab03Data && typeof window.Lab03Data.escapeHtml === "function") {
      return window.Lab03Data.escapeHtml(str);
    }
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function findParentWithAttr(el, attrName) {
    var cur = el;
    while (cur && cur.nodeType === 1) {
      if (cur.hasAttribute(attrName)) return cur;
      cur = cur.parentNode;
    }
    return null;
  }

  function safeStorageGet(key) {
    try {
      return window.localStorage ? window.localStorage.getItem(key) : null;
    } catch (e) {
      return null;
    }
  }

  function safeStorageSet(key, val) {
    try {
      if (window.localStorage) {
        window.localStorage.setItem(key, val);
      }
    } catch (e) {
      // Ignore storage restrictions on file:// or private browsing
    }
  }

  function injectScopedStyles() {
    if (document.getElementById("sim-hour3-styles")) return;
    var style = document.createElement("style");
    style.id = "sim-hour3-styles";
    style.textContent = [
      ".h3-toolbar { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; justify-content: space-between; margin-bottom: 16px; padding: 12px 14px; background: var(--surface-alt); border: 1px solid var(--border); border-radius: 10px; }",
      ".h3-btn-group { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }",
      ".h3-btn-fire { background: linear-gradient(135deg, #0f766e 0%, #14498a 100%); color: #ffffff; border: none; box-shadow: 0 3px 10px rgba(20, 73, 138, 0.25); }",
      ".h3-btn-fire:hover { filter: brightness(1.08); transform: translateY(-1px); }",
      ".h3-btn-fire:active { transform: translateY(0); }",
      ".h3-stat-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-bottom: 12px; }",
      ".h3-stat-box { background: rgba(255, 255, 255, 0.06); border: 1px solid rgba(255, 255, 255, 0.14); border-radius: 8px; padding: 10px 12px; }",
      ".h3-stat-label { font-size: 0.76rem; color: #94a3b8; display: block; }",
      ".h3-stat-val { font-family: var(--font-mono); font-size: 1.05rem; font-weight: 700; color: #f8fafc; }",
      ".h3-progress-track { height: 8px; background: rgba(255, 255, 255, 0.12); border-radius: 999px; overflow: hidden; margin-top: 6px; }",
      ".h3-progress-fill { height: 100%; width: 0%; background: #38bdf8; transition: width 0.05s linear; }",
      ".h3-timeline-wrap { background: var(--surface-alt); border: 1px solid var(--border); border-radius: 10px; padding: 14px; }",
      ".h3-timeline-legend { display: flex; flex-wrap: wrap; gap: 12px; font-size: 0.8rem; color: var(--text-muted); margin-top: 8px; }",
      ".h3-legend-dot { display: inline-block; width: 11px; height: 11px; border-radius: 3px; vertical-align: middle; margin-right: 4px; }",
      ".h3-tl-blocked { background: #dc2626; }",
      ".h3-tl-wait { background: #d97706; }",
      ".h3-tl-ready { background: #16a34a; }",
      ".h3-tl-led { background: #0891b2; }",
      ".h3-tl-http { background: #2563eb; }",
      ".h3-tl-hc { background: #22c55e; }",
      ".h3-pulse-wait { animation: h3WaitPulse 0.8s infinite; }",
      "@keyframes h3WaitPulse { 0%, 100% { box-shadow: 0 0 0 0 rgba(220, 38, 38, 0.35); } 50% { box-shadow: 0 0 0 6px rgba(220, 38, 38, 0.08); } }",
      ".h3-checklist { display: flex; flex-direction: column; gap: 10px; }",
      ".h3-step-item { display: flex; align-items: flex-start; gap: 12px; padding: 12px 14px; border: 1px solid var(--border); border-radius: 10px; background: #ffffff; cursor: pointer; transition: border-color 0.15s, background 0.15s; }",
      ".h3-step-item:hover { border-color: var(--primary); background: #f8fbff; }",
      ".h3-step-item.done { border-color: var(--green); background: #f0fdf4; }",
      ".h3-step-check { width: 20px; height: 20px; margin-top: 2px; accent-color: var(--green); cursor: pointer; flex-shrink: 0; }",
      ".h3-step-num { display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 24px; border-radius: 50%; background: var(--primary-light); color: var(--primary); font-weight: 700; font-size: 0.82rem; flex-shrink: 0; margin-top: 1px; }",
      ".h3-step-item.done .h3-step-num { background: var(--green); color: #ffffff; }",
      ".h3-wiring-box { background: #f8fafc; border: 1px solid var(--border); border-radius: 12px; padding: 14px; text-align: center; }",
      ".h3-wiring-svg { width: 100%; height: auto; max-width: 680px; display: block; margin: 0 auto; }",
      ".h3-guide-progress { height: 10px; background: #e2e8f0; border-radius: 999px; overflow: hidden; margin: 10px 0 16px; }",
      ".h3-guide-progress-bar { height: 100%; background: linear-gradient(90deg, #0f766e, #16a34a); transition: width 0.25s ease; }",
      ".h3-section-divider { border: 0; border-top: 2px dashed var(--border); margin: 24px 0; }",
      ".h3-form-group { margin-bottom: 12px; }",
      ".h3-form-label { display: block; font-weight: 700; font-size: 0.9rem; color: var(--primary); margin-bottom: 6px; }",
      ".h3-select, .h3-textarea { width: 100%; border: 1px solid #cbd5e1; border-radius: 8px; padding: 9px 12px; font-family: inherit; font-size: 0.92rem; background: #ffffff; color: var(--text); }",
      ".h3-textarea { font-family: var(--font-mono); font-size: 0.86rem; min-height: 82px; resize: vertical; }",
      ".h3-chip-row { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; }",
      ".h3-quiz-card { border: 1px solid var(--border); border-radius: 10px; padding: 16px; background: var(--surface-alt); margin-bottom: 14px; }",
      ".h3-quiz-q { font-weight: 700; margin: 0 0 10px; color: var(--text); }",
      ".h3-quiz-score { font-family: var(--font-mono); font-weight: 700; font-size: 0.95rem; }",
      "@media (max-width: 640px) { .h3-stat-grid { grid-template-columns: 1fr; } }"
    ].join("\n");
    document.head.appendChild(style);
  }

  // ---------------------------------------------------------------------------
  // 1. #h3-millis-sim : delay(500) vs millis() Non-blocking Simulator
  // ---------------------------------------------------------------------------

  function initMillisSim() {
    var root = document.getElementById("h3-millis-sim");
    if (!root) return;

    var BLINK_INTERVAL_MS = 500;
    var SLOT_MS = 100;
    var MAX_SLOTS = 28; // 2.8 seconds visible window
    var TICK_MS = 50;

    var state = {
      mode: "delay", // "delay" | "millis"
      running: true,
      simMs: 0,
      lastTickWall: Date.now(),
      ledOn: false,
      phaseElapsedMs: 0, // 0..500 ms inside current LED interval
      slotAccumMs: 0,
      slotHadWait: false,
      slotHadLed: false,
      slotHadHttp: false,
      loopCount: 0,
      handleClientCount: 0,
      pendingQueue: [], // { id, queuedAtSimMs, remainingAtClickMs }
      reqSeq: 0,
      logs: [], // last 6 requests
      lastDelayLatency: null,
      lastMillisLatency: null,
      timeline: [],
      lastBannerType: "info",
      lastBannerHtml: "พร้อมจำลอง — ลองกดปุ่ม <strong>ยิง HTTP Request (GET /api/sensor)</strong> ตอนอยู่ในโหมด <code>delay(500)</code> แล้วสลับไปเทียบกับ <code>millis()</code>"
    };

    var badCppCode = [
      "void loop() {",
      "  digitalWrite(PIN_LED, HIGH);",
      "  delay(500); // CPU หยุดค้าง! Web Server ไม่ตอบสนอง",
      "  digitalWrite(PIN_LED, LOW);",
      "  delay(500); // กว่า handleClient() จะทำงานต้องรอ",
      "  server.handleClient();",
      "}"
    ].join("\n");

    var goodCppCode = [
      "void updateLed() {",
      "  unsigned long now = millis();",
      "  if (now - lastBlinkMs >= 500) {",
      "    lastBlinkMs = now;",
      "    ledPinState = !ledPinState;",
      "    digitalWrite(PIN_LED, ledPinState ? HIGH : LOW);",
      "  }",
      "}",
      "",
      "void loop() {",
      "  server.handleClient(); // วิ่งตลอดเวลา ตอบใน ~2-4 ms",
      "  updateLed();           // เช็กเวลาแบบ Non-blocking",
      "}"
    ].join("\n");

    function buildCodeComparison() {
      if (window.Lab03Data && typeof window.Lab03Data.buildCodeShell === "function") {
        return (
          '<div class="grid-2" style="margin-top: 18px;">' +
            '<div>' +
              '<div style="margin-bottom:6px;"><span class="pill pill-red">แบบมีปัญหา: Blocking (ไม่แนะนำ)</span></div>' +
              window.Lab03Data.buildCodeShell({
                id: "h3-code-bad",
                title: "ใช้ delay(500) — ขวางการทำงานของ server.handleClient()",
                code: badCppCode
              }) +
            '</div>' +
            '<div>' +
              '<div style="margin-bottom:6px;"><span class="pill pill-green">แบบแนะนำ: Non-blocking (Lab 03)</span></div>' +
              window.Lab03Data.buildCodeShell({
                id: "h3-code-good",
                title: "ใช้ millis() — loop() หมุนต่อเนื่อง ตอบ HTTP ทันที",
                code: goodCppCode
              }) +
            '</div>' +
          '</div>'
        );
      }
      return (
        '<div class="grid-2" style="margin-top: 18px;">' +
          '<div class="http-box">' + escapeHtml(badCppCode) + "</div>" +
          '<div class="http-box">' + escapeHtml(goodCppCode) + "</div>" +
        "</div>"
      );
    }

    root.innerHTML =
      '<div class="card-header">' +
        '<div>' +
          '<span class="pill pill-amber">Interactive Timing Simulator</span>' +
          '<h3>จำลองการทำงานจริง: <code>delay(500)</code> vs <code>millis()</code> Non-blocking</h3>' +
          '<p class="card-desc">สังเกตหลอด LED บนขา <code>GPIO 2</code> ที่กระพริบทุก 500 ms เท่ากันทั้งสองโหมด แล้วลองกดยิง HTTP Request เพื่อดูความต่างของความเร็วในการตอบสนอง</p>' +
        '</div>' +
      '</div>' +

      '<div class="callout callout-teal" style="margin-bottom:14px;">' +
        '<strong>1. จุดประสงค์:</strong> เห็นความแตกต่างระหว่างการรอแบบขวางทาง (<code>delay(500)</code>) ที่ทำให้ Web Server ค้าง กับการใช้ <code>millis()</code> แบบ Non-blocking ที่ให้ไฟกระพริบและตอบ HTTP ได้พร้อมกัน<br>' +
        '<strong>2. วิธีทดลอง:</strong> กดปุ่ม <strong>ยิง HTTP Request (GET /api/sensor)</strong> ขณะอยู่ในโหมดสีแดง <code>delay(500)</code> สัก 1&ndash;2 ครั้ง แล้วสลับเป็นโหมดสีเขียว <strong><code>millis()</code> Non-blocking</strong> แล้วยิง Request อีกครั้ง<br>' +
        '<strong>3. สิ่งที่สังเกตได้ / อธิบายผล:</strong> ทั้งสองโหมดกระพริบ LED ทุก 500 ms เท่ากัน แต่ในโหมด <code>delay(500)</code> คำขอจะค้างรอ (WAIT) สูงสุดถึง ~500 ms กว่า <code>handleClient()</code> จะทำงาน ส่วนโหมด <code>millis()</code> ตอบ <code>200 OK</code> ทันทีใน 2&ndash;4 ms' +
      '</div>' +

      '<div class="h3-toolbar">' +
        '<div class="h3-btn-group">' +
          '<button type="button" id="h3-btn-mode-delay" class="btn btn-danger">แบบมีปัญหา (<code>delay(500)</code>)</button>' +
          '<button type="button" id="h3-btn-mode-millis" class="btn btn-outline">แบบแนะนำ (<code>millis()</code> Non-blocking)</button>' +
          '<button type="button" id="h3-btn-toggle-run" class="btn btn-outline">หยุดชั่วคราว</button>' +
          '<button type="button" id="h3-btn-reset-sim" class="btn btn-outline">รีเซ็ต</button>' +
        '</div>' +
        '<button type="button" id="h3-btn-fire-req" class="btn btn-lg h3-btn-fire">' +
          'ยิง HTTP Request (<code>GET /api/sensor</code>)' +
        '</button>' +
      '</div>' +

      '<div class="grid-1-2">' +
        '<div class="esp-board">' +
          '<div class="esp-board-top">' +
            '<div>' +
              '<strong style="font-size:1rem;">ESP32 Virtual CPU</strong>' +
              '<div style="font-size:0.78rem; color:#94a3b8;">Task: กระพริบ LED ทุก 500 ms + รอรับ HTTP</div>' +
            '</div>' +
            '<span id="h3-cpu-badge" class="pill pill-red">BLOCKED (delay)</span>' +
          '</div>' +

          '<div class="led-indicator-wrap">' +
            '<div id="h3-sim-led" class="led-bulb"></div>' +
            '<div style="flex:1;">' +
              '<div style="display:flex; justify-content:space-between; align-items:center;">' +
                '<strong>Onboard LED (<code>GPIO 2</code>)</strong>' +
                '<span id="h3-led-state-text" class="mono" style="font-size:0.84rem; color:#93c5fd;">LOW (OFF)</span>' +
              '</div>' +
              '<div style="font-size:0.78rem; color:#cbd5e1; margin-top:2px;">ตัวจับเวลารอบ 500 ms: <span id="h3-phase-ms" class="mono">0 / 500 ms</span></div>' +
              '<div class="h3-progress-track"><div id="h3-phase-bar" class="h3-progress-fill"></div></div>' +
            '</div>' +
          '</div>' +

          '<div class="h3-stat-grid">' +
            '<div class="h3-stat-box">' +
              '<span class="h3-stat-label">จำนวนรอบ <code>loop()</code></span>' +
              '<span id="h3-loop-count" class="h3-stat-val">0</span>' +
            '</div>' +
            '<div class="h3-stat-box">' +
              '<span class="h3-stat-label"><code>handleClient()</code> ทำงาน</span>' +
              '<span id="h3-hc-count" class="h3-stat-val">0 ครั้ง</span>' +
            '</div>' +
          '</div>' +

          '<div id="h3-queue-box" class="h3-stat-box" style="margin-bottom:0;">' +
            '<span class="h3-stat-label">สถานะ Web Server &amp; คิว Request</span>' +
            '<div id="h3-queue-status" style="font-size:0.86rem; color:#e2e8f0; margin-top:4px;">ไม่มี Request ค้าง</div>' +
          '</div>' +
        '</div>' +

        '<div class="h3-timeline-wrap">' +
          '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">' +
            '<strong>ไทม์ไลน์การทำงานของ CPU แบบสด (Live Timeline)</strong>' +
            '<span id="h3-sim-clock" class="mono" style="font-size:0.82rem; color:var(--text-muted);">t = 0.0 s</span>' +
          '</div>' +

          '<div id="h3-timeline-bar" class="timeline-bar" aria-label="CPU Timeline"></div>' +

          '<div class="h3-timeline-legend">' +
            '<span><i class="h3-legend-dot h3-tl-blocked"></i>BLOCKED (DLY = <code>delay(500)</code>)</span>' +
            '<span><i class="h3-legend-dot h3-tl-wait"></i>Request รอค้าง (WAIT)</span>' +
            '<span><i class="h3-legend-dot h3-tl-hc"></i><code>handleClient()</code> ทำงาน (HC)</span>' +
            '<span><i class="h3-legend-dot h3-tl-ready"></i>READY (<code>loop()</code> ต่อเนื่อง)</span>' +
            '<span><i class="h3-legend-dot h3-tl-led"></i><code>updateLed()</code> 500ms (LED)</span>' +
            '<span><i class="h3-legend-dot h3-tl-http"></i>HTTP 200 OK ทันที</span>' +
          '</div>' +

          '<div id="h3-sim-banner" class="callout" style="margin-top:12px;"></div>' +
          '<div id="h3-latency-takeaway" style="margin-top:10px;"></div>' +

          '<div style="margin-top:14px;">' +
            '<strong style="display:block; margin-bottom:2px; font-size:0.92rem;">Request Latency Log (6 รายการล่าสุด)</strong>' +
            '<div style="font-size:0.78rem; color:var(--text-muted); margin-bottom:6px;"><strong>คำศัพท์:</strong> <code>Latency</code> = เวลาหน่วงรอผลตั้งแต่ส่ง Request จนได้รับคำตอบ &bull; <code>Timeout</code> = หมดเวลารอเพราะ Server ตอบช้าเกินกำหนด</div>' +
            '<table class="data-table">' +
              '<thead>' +
                '<tr><th>#</th><th>โหมด</th><th>Latency</th><th>Status</th><th>ผลลัพธ์ / หมายเหตุ</th></tr>' +
              '</thead>' +
              '<tbody id="h3-log-tbody">' +
                '<tr><td colspan="5" style="text-align:center; color:var(--text-muted);">ยังไม่มี Request — กดปุ่ม &ldquo;ยิง HTTP Request&rdquo; ด้านบน</td></tr>' +
              '</tbody>' +
            '</table>' +
          '</div>' +
        '</div>' +
      '</div>' +

      buildCodeComparison();

    var btnModeDelay = document.getElementById("h3-btn-mode-delay");
    var btnModeMillis = document.getElementById("h3-btn-mode-millis");
    var btnToggleRun = document.getElementById("h3-btn-toggle-run");
    var btnResetSim = document.getElementById("h3-btn-reset-sim");
    var btnFireReq = document.getElementById("h3-btn-fire-req");

    var elCpuBadge = document.getElementById("h3-cpu-badge");
    var elLed = document.getElementById("h3-sim-led");
    var elLedText = document.getElementById("h3-led-state-text");
    var elPhaseMs = document.getElementById("h3-phase-ms");
    var elPhaseBar = document.getElementById("h3-phase-bar");
    var elLoopCount = document.getElementById("h3-loop-count");
    var elHcCount = document.getElementById("h3-hc-count");
    var elQueueBox = document.getElementById("h3-queue-box");
    var elQueueStatus = document.getElementById("h3-queue-status");
    var elSimClock = document.getElementById("h3-sim-clock");
    var elTimelineBar = document.getElementById("h3-timeline-bar");
    var elSimBanner = document.getElementById("h3-sim-banner");
    var elLatencyTakeaway = document.getElementById("h3-latency-takeaway");
    var elLogTbody = document.getElementById("h3-log-tbody");

    function initTimelineSlots() {
      state.timeline = [];
      for (var i = 0; i < MAX_SLOTS; i++) {
        state.timeline.push({ kind: "idle", label: "" });
      }
    }

    function pushTimelineSlot(kind, label) {
      state.timeline.push({ kind: kind, label: label || "" });
      if (state.timeline.length > MAX_SLOTS) {
        state.timeline.shift();
      }
    }

    function addLogEntry(modeLabel, latencyMs, statusText, noteText, isSlow) {
      state.logs.unshift({
        seq: state.reqSeq,
        mode: modeLabel,
        latency: latencyMs,
        status: statusText,
        note: noteText,
        isSlow: isSlow
      });
      if (state.logs.length > 6) {
        state.logs.length = 6;
      }
    }

    function setBanner(type, htmlContent) {
      state.lastBannerType = type;
      state.lastBannerHtml = htmlContent;
    }

    function formatNumber(n) {
      return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    }

    function renderSimUI() {
      // Mode buttons
      if (state.mode === "delay") {
        btnModeDelay.className = "btn btn-danger";
        btnModeMillis.className = "btn btn-outline";
      } else {
        btnModeDelay.className = "btn btn-outline";
        btnModeMillis.className = "btn btn-teal";
      }

      btnToggleRun.textContent = state.running ? "หยุดชั่วคราว" : "เล่นต่อ";

      // LED & Timer bar
      elLed.className = "led-bulb" + (state.ledOn ? " on" : "");
      elLedText.textContent = state.ledOn ? "HIGH (ON)" : "LOW (OFF)";
      elLedText.style.color = state.ledOn ? "#38bdf8" : "#94a3b8";

      var clampedPhase = Math.min(BLINK_INTERVAL_MS, Math.round(state.phaseElapsedMs));
      elPhaseMs.textContent = clampedPhase + " / " + BLINK_INTERVAL_MS + " ms";
      elPhaseBar.style.width = Math.min(100, (state.phaseElapsedMs / BLINK_INTERVAL_MS) * 100).toFixed(1) + "%";
      elPhaseBar.style.background = state.mode === "delay" ? "#ef4444" : "#22c55e";

      // CPU badge & stats
      if (!state.running) {
        elCpuBadge.className = "pill pill-amber";
        elCpuBadge.textContent = "PAUSED";
      } else if (state.mode === "delay") {
        elCpuBadge.className = "pill pill-red";
        elCpuBadge.textContent = "BLOCKED (delay)";
      } else {
        elCpuBadge.className = "pill pill-green";
        elCpuBadge.textContent = "READY (Non-blocking)";
      }

      elLoopCount.textContent = formatNumber(state.loopCount);
      elHcCount.textContent = formatNumber(state.handleClientCount) + " ครั้ง";
      elSimClock.textContent = "t = " + (state.simMs / 1000).toFixed(1) + " s";

      // Queue indicator
      if (state.pendingQueue.length > 0) {
        var remaining = Math.max(0, Math.round(BLINK_INTERVAL_MS - state.phaseElapsedMs));
        elQueueBox.className = "h3-stat-box h3-pulse-wait";
        elQueueBox.style.borderColor = "#f59e0b";
        elQueueStatus.innerHTML =
          '<span class="pill pill-amber">รอค้าง... (' + state.pendingQueue.length + " Request)</span> " +
          '<span style="color:#fde68a;">ต้องรอ delay(500) อีก ~' + remaining + " ms</span>";
      } else {
        elQueueBox.className = "h3-stat-box";
        elQueueBox.style.borderColor = "rgba(255, 255, 255, 0.14)";
        if (state.mode === "delay") {
          elQueueStatus.innerHTML = '<span style="color:#fca5a5;">Web Server ถูกบล็อกระหว่าง delay(500)</span>';
        } else {
          elQueueStatus.innerHTML = '<span style="color:#86efac;">server.handleClient() พร้อมรับคำขอทันที</span>';
        }
      }

      // Timeline blocks
      var tlHtml = [];
      var widthPct = (100 / MAX_SLOTS).toFixed(4) + "%";
      for (var i = 0; i < state.timeline.length; i++) {
        var slot = state.timeline[i];
        var bg = "#1e293b";
        var textColor = "#94a3b8";
        if (slot.kind === "blocked") {
          bg = "#dc2626";
          textColor = "#ffffff";
        } else if (slot.kind === "wait") {
          bg = "#d97706";
          textColor = "#ffffff";
        } else if (slot.kind === "hc") {
          bg = "#16a34a";
          textColor = "#ffffff";
        } else if (slot.kind === "ready") {
          bg = "#15803d";
          textColor = "#dcfce7";
        } else if (slot.kind === "led") {
          bg = "#0891b2";
          textColor = "#ffffff";
        } else if (slot.kind === "http") {
          bg = "#2563eb";
          textColor = "#ffffff";
        }
        tlHtml.push(
          '<div class="timeline-block" style="width:' + widthPct + "; background:" + bg + "; color:" + textColor + ';">' +
            escapeHtml(slot.label) +
          "</div>"
        );
      }
      elTimelineBar.innerHTML = tlHtml.join("");

      // Banner
      var bannerClass = "callout";
      if (state.lastBannerType === "red") bannerClass = "callout callout-red";
      else if (state.lastBannerType === "amber") bannerClass = "callout callout-amber";
      else if (state.lastBannerType === "teal") bannerClass = "callout callout-teal";
      elSimBanner.className = bannerClass;
      elSimBanner.innerHTML = state.lastBannerHtml;

      // Dynamic latency comparison takeaway badge
      if (elLatencyTakeaway) {
        var delayBadge = state.lastDelayLatency != null
          ? '<span class="pill pill-red">delay(500) ล่าสุด: ' + state.lastDelayLatency + " ms</span>"
          : '<span class="pill pill-blue">delay(500): ยังไม่ได้ยิงทดสอบ</span>';
        var millisBadge = state.lastMillisLatency != null
          ? '<span class="pill pill-green">millis() ล่าสุด: ' + state.lastMillisLatency + " ms</span>"
          : '<span class="pill pill-blue">millis(): ยังไม่ได้ยิงทดสอบ</span>';
        var compareNote = "";
        if (state.lastDelayLatency != null && state.lastMillisLatency != null) {
          var ratio = Math.max(1, Math.round(state.lastDelayLatency / Math.max(1, state.lastMillisLatency)));
          compareNote = '<span class="pill pill-teal">millis() เร็วกว่า ~' + ratio + " เท่า!</span> " +
            '<span style="font-size:0.84rem;color:var(--text);">เพราะ <code>loop()</code> ไม่ติดค้างจึงเรียก <code>server.handleClient()</code> ได้ทันที</span>';
        } else if (state.lastDelayLatency != null) {
          compareNote = '<span style="font-size:0.84rem;color:var(--text-muted);">ลองสลับเป็นโหมด <code>millis()</code> แล้วยิง Request เพื่อเทียบความต่าง</span>';
        } else if (state.lastMillisLatency != null) {
          compareNote = '<span style="font-size:0.84rem;color:var(--text-muted);">ลองสลับเป็นโหมด <code>delay(500)</code> แล้วยิง Request เพื่อเทียบอาการรอค้าง</span>';
        } else {
          compareNote = '<span style="font-size:0.84rem;color:var(--text-muted);">กดปุ่ม <strong>ยิง HTTP Request</strong> ในทั้ง 2 โหมดเพื่อเทียบค่า Latency จริง</span>';
        }
        elLatencyTakeaway.innerHTML =
          '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:10px 12px;border-radius:8px;border:1px solid var(--border);background:#ffffff;">' +
            '<strong style="font-size:0.84rem;color:var(--primary);">สรุปเทียบ Latency:</strong> ' +
            delayBadge + " " + millisBadge + " " + compareNote +
          "</div>";
      }

      // Request Log table
      if (state.logs.length === 0) {
        elLogTbody.innerHTML =
          '<tr><td colspan="5" style="text-align:center; color:var(--text-muted);">ยังไม่มี Request — กดปุ่ม &ldquo;ยิง HTTP Request&rdquo; ด้านบน</td></tr>';
      } else {
        var rows = [];
        for (var j = 0; j < state.logs.length; j++) {
          var item = state.logs[j];
          var latPill = item.isSlow ? "pill-red" : "pill-green";
          rows.push(
            "<tr>" +
              '<td class="mono">#' + item.seq + "</td>" +
              "<td><code>" + escapeHtml(item.mode) + "</code></td>" +
              '<td><span class="pill ' + latPill + '">' + item.latency + " ms</span></td>" +
              '<td><span class="pill pill-green">' + escapeHtml(item.status) + "</span></td>" +
              '<td style="font-size:0.84rem;">' + escapeHtml(item.note) + "</td>" +
            "</tr>"
          );
        }
        elLogTbody.innerHTML = rows.join("");
      }
    }

    function flushPendingInDelayMode() {
      if (state.pendingQueue.length === 0) return;
      for (var i = 0; i < state.pendingQueue.length; i++) {
        var req = state.pendingQueue[i];
        var totalLatency = Math.max(12, Math.round(state.simMs - req.queuedAtSimMs + 2));
        state.lastDelayLatency = totalLatency;
        addLogEntry(
          "delay(500)",
          totalLatency,
          "200 OK",
          'ตอบช้า! ติดคิวรอ delay(500) นาน ' + totalLatency + ' ms -> {"raw":2048,"voltage":1.65}',
          totalLatency > 50
        );
        setBanner(
          totalLatency > 100 ? "red" : "amber",
          "<strong>คำเตือน Latency สูง (" + totalLatency + " ms)!</strong> Request #" + req.id +
            " เพิ่งได้รับคำตอบหลังจาก <code>delay(500)</code> จบลง ถ้ามีผู้ใช้กดปุ่มรัวๆ หน้าเว็บจะกระตุกหรือ Timeout ได้"
        );
      }
      state.pendingQueue = [];
    }

    function stepSimulation(dtMs) {
      if (!state.running) return;

      state.simMs += dtMs;
      state.phaseElapsedMs += dtMs;
      state.slotAccumMs += dtMs;

      if (state.mode === "millis") {
        // Non-blocking loop runs ~24,000+ times/sec on ESP32; scale smoothly for display
        var loopsDelta = Math.max(1, Math.round(dtMs * 24));
        state.loopCount += loopsDelta;
        state.handleClientCount += loopsDelta;

        while (state.phaseElapsedMs >= BLINK_INTERVAL_MS) {
          state.phaseElapsedMs -= BLINK_INTERVAL_MS;
          state.ledOn = !state.ledOn;
          state.slotHadLed = true;
        }

        while (state.slotAccumMs >= SLOT_MS) {
          state.slotAccumMs -= SLOT_MS;
          if (state.slotHadHttp) {
            pushTimelineSlot("http", "200");
          } else if (state.slotHadLed) {
            pushTimelineSlot("led", "LED");
          } else {
            pushTimelineSlot("ready", "");
          }
          state.slotHadHttp = false;
          state.slotHadLed = false;
          state.slotHadWait = false;
        }
      } else {
        // Blocking delay(500) mode: CPU frozen until 500ms ends
        if (state.pendingQueue.length > 0) {
          state.slotHadWait = true;
        }

        var completedBlock = false;
        while (state.phaseElapsedMs >= BLINK_INTERVAL_MS) {
          state.phaseElapsedMs -= BLINK_INTERVAL_MS;
          state.ledOn = !state.ledOn;
          state.loopCount += 1;
          state.handleClientCount += 1;
          completedBlock = true;
          flushPendingInDelayMode();
        }

        while (state.slotAccumMs >= SLOT_MS) {
          state.slotAccumMs -= SLOT_MS;
          if (completedBlock) {
            pushTimelineSlot("hc", "HC");
            completedBlock = false;
          } else if (state.slotHadWait || state.pendingQueue.length > 0) {
            pushTimelineSlot("wait", "WAIT");
          } else {
            pushTimelineSlot("blocked", "DLY");
          }
          state.slotHadWait = false;
        }
      }
    }

    function switchMode(newMode) {
      if (state.mode === newMode) return;
      state.mode = newMode;
      state.pendingQueue = [];
      state.phaseElapsedMs = 0;
      state.slotAccumMs = 0;
      state.slotHadHttp = false;
      state.slotHadLed = false;
      state.slotHadWait = false;
      initTimelineSlots();

      if (newMode === "delay") {
        setBanner(
          "red",
          "<strong>โหมดมีปัญหา (<code>delay(500)</code>):</strong> สังเกตแถบสีแดงบนไทม์ไลน์ — ซีพียูหยุดรอครบ 500 ms ก่อนจึงเรียก <code>server.handleClient()</code> เพียงเสี้ยววินาที ลองกด <strong>ยิง HTTP Request</strong> เพื่อดูอาการรอค้าง!"
        );
      } else {
        setBanner(
          "teal",
          "<strong>โหมดแนะนำ (<code>millis()</code> Non-blocking):</strong> <code>loop()</code> หมุนต่อเนื่องตลอดเวลา (แถบสีเขียว) และ <code>updateLed()</code> สลับไฟทุก 500 ms โดยไม่ขวาง Web Server ลองกด <strong>ยิง HTTP Request</strong> แล้วดูเวลาตอบกลับ!"
        );
      }
      renderSimUI();
    }

    function fireHttpRequest() {
      if (!state.running) {
        state.running = true;
        state.lastTickWall = Date.now();
      }
      state.reqSeq += 1;

      if (state.mode === "millis") {
        var fastLatency = 2 + (state.reqSeq % 3); // 2-4 ms
        state.lastMillisLatency = fastLatency;
        state.slotHadHttp = true;
        addLogEntry(
          "millis()",
          fastLatency,
          "200 OK",
          'ตอบทันที! {"raw":2048,"voltage":1.65}',
          false
        );
        setBanner(
          "teal",
          "<strong>ตอบสนองทันทีภายใน " + fastLatency + " ms (<code>200 OK</code>)!</strong> เพราะในโหมด <code>millis()</code> ไม่มีคำสั่งหยุดรอ <code>server.handleClient()</code> จึงทำงานทุกมิลลิวินาที"
        );
      } else {
        var estRemain = Math.max(25, Math.round(BLINK_INTERVAL_MS - state.phaseElapsedMs));
        state.pendingQueue.push({
          id: state.reqSeq,
          queuedAtSimMs: state.simMs,
          remainingAtClickMs: estRemain
        });
        state.slotHadWait = true;
        setBanner(
          "red",
          "<strong>รอค้าง...!</strong> Request #" + state.reqSeq +
            " ถูกส่งเข้ามาขณะ CPU กำลังติดอยู่ใน <code>delay(500)</code> — ต้องรออีกประมาณ <strong>" + estRemain +
            " ms</strong> กว่า <code>server.handleClient()</code> จะตื่นมารับคำขอ!"
        );
      }
      renderSimUI();
    }

    function resetSim() {
      state.simMs = 0;
      state.ledOn = false;
      state.phaseElapsedMs = 0;
      state.slotAccumMs = 0;
      state.slotHadWait = false;
      state.slotHadLed = false;
      state.slotHadHttp = false;
      state.loopCount = 0;
      state.handleClientCount = 0;
      state.pendingQueue = [];
      state.reqSeq = 0;
      state.logs = [];
      state.lastDelayLatency = null;
      state.lastMillisLatency = null;
      initTimelineSlots();
      setBanner(
        state.mode === "delay" ? "red" : "teal",
        state.mode === "delay"
          ? "รีเซ็ตแล้ว — โหมด <code>delay(500)</code>: กดยิง HTTP Request เพื่อสังเกตอาการรอค้าง"
          : "รีเซ็ตแล้ว — โหมด <code>millis()</code>: กดยิง HTTP Request เพื่อสังเกตการตอบสนองทันที 2–4 ms"
      );
      renderSimUI();
    }

    btnModeDelay.addEventListener("click", function () { switchMode("delay"); });
    btnModeMillis.addEventListener("click", function () { switchMode("millis"); });
    btnToggleRun.addEventListener("click", function () {
      state.running = !state.running;
      state.lastTickWall = Date.now();
      renderSimUI();
    });
    btnResetSim.addEventListener("click", resetSim);
    btnFireReq.addEventListener("click", fireHttpRequest);

    initTimelineSlots();
    renderSimUI();

    setInterval(function () {
      var now = Date.now();
      var dt = now - state.lastTickWall;
      state.lastTickWall = now;
      if (dt < 0) dt = TICK_MS;
      if (dt > 120) dt = 120; // Clamp when browser tab was inactive
      if (state.running) {
        stepSimulation(dt);
        renderSimUI();
      }
    }, TICK_MS);
  }

  // ---------------------------------------------------------------------------
  // 2. #h3-hardware-guide : Zero-to-Board 5-Step Checklist + SVG Wiring Diagram
  // ---------------------------------------------------------------------------

  function initHardwareGuide() {
    var root = document.getElementById("h3-hardware-guide");
    if (!root) return;

    var STORAGE_KEY = "lab03_h3_checklist_v1";

    var STEPS = [
      {
        id: "step1",
        title: "ต่อ Potentiometer 10 kOhm เข้า 3.3V, GPIO 34, GND",
        detail: "ขาซ้ายเข้า 3.3V, ขากลาง (Wiper) เข้า GPIO 34 (ADC1_CH6), ขาขวาเข้า GND — ส่วน Onboard LED อยู่ที่ GPIO 2 บนบอร์ดแล้ว ไม่ต้องต่อ LED เพิ่ม"
      },
      {
        id: "step2",
        title: "ติดตั้งไลบรารี ArduinoJson (by Benoit Blanchon) เวอร์ชัน 7.0.0 ขึ้นไป",
        detail: "เปิด Arduino IDE -> กดไอคอนรูปหนังสือซ้ายมือ (Library Manager) หรือเมนู Sketch -> Include Library -> Manage Libraries... แล้วค้นหา \"ArduinoJson\" เลือกผู้แต่ง Benoit Blanchon เวอร์ชัน 7.x (ใช้คลาส JsonDocument)"
      },
      {
        id: "step3",
        title: "แก้ไข WIFI_SSID และ WIFI_PASS ในโค้ดให้ตรงกับ Wi-Fi วงเดียวกับคอมพิวเตอร์",
        detail: "ESP32 รองรับเฉพาะคลื่น 2.4 GHz (ไม่รองรับ 5 GHz) — แนะนำใช้ Hotspot มือถือ (2.4 GHz) แทน Wi-Fi มหาวิทยาลัย เพราะมักติดหน้าล็อกอิน (Captive Portal) หรือเปิด AP Isolation ที่บล็อกไม่ให้คอมพิวเตอร์และ ESP32 มองเห็นกัน"
      },
      {
        id: "step4",
        title: "อัปโหลดโค้ดและเปิด Serial Monitor ที่ Baud rate 115200 เพื่อจด IP Address",
        detail: "เปิด Serial Monitor แล้วเช็กเมนูมุมขวาล่างให้ตรงกับ 115200 (ต้องตรงกับ Serial.begin(115200) ไม่งั้นตัวหนังสือจะเพี้ยน) จากนั้นกดปุ่ม EN/RST บนบอร์ด 1 ครั้งเพื่อรีเซ็ตและเริ่มรันโค้ดใหม่ ดูบรรทัด [WIFI] Ready! Open http://192.168.x.x/ แล้วจด IP จริงไว้ (<ESP32_IP> ในคู่มือคือตัวยึดตำแหน่ง ให้แทนด้วย IP จริง เช่น 192.168.1.45 โดยไม่ต้องพิมพ์ < >)"
      },
      {
        id: "step5",
        title: "เปิดหน้าเว็บ http://<ESP32_IP>/ แล้วทดสอบด้วย Browser DevTools (F12 -> Network -> Fetch/XHR) และช่อง URL",
        detail: "กด F12 เปิดแท็บ Network แล้วเลือกตัวกรอง Fetch/XHR เพื่อสังเกตการดึงค่า GET /api/sensor ทุก 1 วินาทีและคำสั่ง POST /api/led จากปุ่มบนหน้าเว็บ จากนั้นลองพิมพ์ /api/sensor, /api/led และ /api/unknown ในช่อง URL ของเบราว์เซอร์เพื่อตรวจคำตอบ JSON (200 OK) และเคส 404 Not Found"
      }
    ];

    var checkedMap = {};
    var savedRaw = safeStorageGet(STORAGE_KEY);
    if (savedRaw) {
      try {
        var parsed = JSON.parse(savedRaw);
        if (parsed && typeof parsed === "object") {
          checkedMap = parsed;
        }
      } catch (e) {
        checkedMap = {};
      }
    }

    function saveChecklist() {
      safeStorageSet(STORAGE_KEY, JSON.stringify(checkedMap));
    }

    function buildWiringSvg() {
      return [
        '<svg class="h3-wiring-svg" viewBox="0 0 680 370" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="แผนภาพการต่อวงจร NodeMCU-32S กับ Potentiometer 10 kOhm">',
        '  <defs>',
        '    <linearGradient id="pcbGrad" x1="0" y1="0" x2="0" y2="1">',
        '      <stop offset="0%" stop-color="#1e293b"/>',
        '      <stop offset="100%" stop-color="#0f172a"/>',
        '    </linearGradient>',
        '    <linearGradient id="shieldGrad" x1="0" y1="0" x2="1" y2="1">',
        '      <stop offset="0%" stop-color="#cbd5e1"/>',
        '      <stop offset="100%" stop-color="#94a3b8"/>',
        '    </linearGradient>',
        '  </defs>',
        '  <rect x="0" y="0" width="680" height="370" rx="12" fill="#f8fafc"/>',
        '  <text x="340" y="26" text-anchor="middle" font-size="14" font-weight="700" fill="#14498a">NodeMCU-32S Wiring Reference (GPIO 2 LED + GPIO 34 Potentiometer)</text>',
        '',
        '  <!-- NodeMCU-32S Board -->',
        '  <rect x="44" y="48" width="248" height="296" rx="14" fill="url(#pcbGrad)" stroke="#334155" stroke-width="2.5"/>',
        '  <rect x="108" y="64" width="120" height="88" rx="6" fill="url(#shieldGrad)" stroke="#64748b" stroke-width="1.5"/>',
        '  <text x="168" y="102" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">ESP-WROOM-32</text>',
        '  <text x="168" y="120" text-anchor="middle" font-size="10" fill="#334155">Wi-Fi + MCU</text>',
        '  <text x="168" y="172" text-anchor="middle" font-size="11" font-weight="700" fill="#e2e8f0">NodeMCU-32S</text>',
        '',
        '  <!-- USB Port -->',
        '  <rect x="142" y="322" width="52" height="24" rx="4" fill="#94a3b8" stroke="#475569" stroke-width="1.5"/>',
        '  <text x="168" y="338" text-anchor="middle" font-size="9" font-weight="700" fill="#0f172a">USB</text>',
        '',
        '  <!-- Onboard LED (GPIO 2) -->',
        '  <circle cx="112" cy="256" r="14" fill="rgba(56,189,248,0.22)"/>',
        '  <circle cx="112" cy="256" r="7.5" fill="#38bdf8" stroke="#bae6fd" stroke-width="2"/>',
        '  <line x1="112" y1="264" x2="112" y2="296" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="3,2"/>',
        '  <rect x="64" y="294" width="114" height="22" rx="5" fill="#0c4a6e" stroke="#38bdf8" stroke-width="1"/>',
        '  <text x="121" y="309" text-anchor="middle" font-size="10" font-weight="700" fill="#e0f2fe">Onboard LED: GPIO 2</text>',
        '',
        '  <!-- Right Pin Headers on Board -->',
        '  <!-- 3.3V -->',
        '  <circle cx="274" cy="112" r="6" fill="#ef4444" stroke="#fecaca" stroke-width="1.5"/>',
        '  <text x="260" y="116" text-anchor="end" font-size="11" font-weight="700" fill="#fca5a5">3.3V</text>',
        '  <!-- GPIO 34 -->',
        '  <circle cx="274" cy="184" r="6" fill="#f59e0b" stroke="#fde68a" stroke-width="1.5"/>',
        '  <text x="260" y="188" text-anchor="end" font-size="11" font-weight="700" fill="#fde68a">GPIO 34 (ADC)</text>',
        '  <!-- GND -->',
        '  <circle cx="274" cy="256" r="6" fill="#475569" stroke="#cbd5e1" stroke-width="1.5"/>',
        '  <text x="260" y="260" text-anchor="end" font-size="11" font-weight="700" fill="#cbd5e1">GND</text>',
        '',
        '  <!-- Wires to Potentiometer -->',
        '  <path d="M 280 112 L 410 112 L 478 134" fill="none" stroke="#dc2626" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
        '  <path d="M 280 184 L 478 184" fill="none" stroke="#d97706" stroke-width="4" stroke-linecap="round"/>',
        '  <path d="M 280 256 L 410 256 L 478 234" fill="none" stroke="#1e293b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
        '',
        '  <!-- Wire Labels -->',
        '  <rect x="318" y="92" width="76" height="17" rx="4" fill="#fee2e2"/>',
        '  <text x="356" y="104" text-anchor="middle" font-size="10" font-weight="700" fill="#991b1b">สายไฟ +3.3V</text>',
        '  <rect x="312" y="164" width="102" height="17" rx="4" fill="#fef3c7"/>',
        '  <text x="363" y="176" text-anchor="middle" font-size="10" font-weight="700" fill="#92400e">สัญญาณอนาล็อก</text>',
        '  <rect x="320" y="263" width="72" height="17" rx="4" fill="#e2e8f0"/>',
        '  <text x="356" y="275" text-anchor="middle" font-size="10" font-weight="700" fill="#1e293b">สายกราวด์ GND</text>',
        '',
        '  <!-- Potentiometer 10k -->',
        '  <rect x="478" y="122" width="176" height="128" rx="14" fill="#ffffff" stroke="#0f766e" stroke-width="2.5"/>',
        '  <circle cx="596" cy="184" r="32" fill="#e6f7f5" stroke="#0f766e" stroke-width="2.5"/>',
        '  <circle cx="596" cy="184" r="16" fill="#0f766e"/>',
        '  <line x1="596" y1="184" x2="614" y2="164" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round"/>',
        '  <text x="566" y="106" text-anchor="middle" font-size="13" font-weight="700" fill="#0f766e">Potentiometer 10 kOhm</text>',
        '',
        '  <!-- Pot Pins -->',
        '  <circle cx="478" cy="134" r="5" fill="#dc2626"/>',
        '  <text x="490" y="138" font-size="10" font-weight="700" fill="#991b1b">1: VCC (3.3V)</text>',
        '  <circle cx="478" cy="184" r="5" fill="#d97706"/>',
        '  <text x="490" y="188" font-size="10" font-weight="700" fill="#92400e">2: Wiper</text>',
        '  <circle cx="478" cy="234" r="5" fill="#1e293b"/>',
        '  <text x="490" y="238" font-size="10" font-weight="700" fill="#1e293b">3: GND</text>',
        '',
        '  <!-- Note Badges -->',
        '  <rect x="444" y="266" width="210" height="44" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="1.2"/>',
        '  <text x="549" y="284" text-anchor="middle" font-size="10.5" font-weight="700" fill="#92400e">ข้อควรระวัง: ขา GPIO 34 เป็น Input-only</text>',
        '  <text x="549" y="300" text-anchor="middle" font-size="10" fill="#78350f">อ่าน ADC 12-bit (0-4095) -&gt; 0.00-3.30 V</text>',
        '</svg>'
      ].join("\n");
    }

    function renderGuide() {
      var doneCount = 0;
      var i;
      for (i = 0; i < STEPS.length; i++) {
        if (checkedMap[STEPS[i].id]) doneCount += 1;
      }
      var pct = Math.round((doneCount / STEPS.length) * 100);

      var stepsHtml = [];
      for (i = 0; i < STEPS.length; i++) {
        var st = STEPS[i];
        var isDone = !!checkedMap[st.id];
        stepsHtml.push(
          '<label class="h3-step-item' + (isDone ? " done" : "") + '" data-step-id="' + st.id + '">' +
            '<input type="checkbox" class="h3-step-check" data-step-check="' + st.id + '"' + (isDone ? " checked" : "") + ">" +
            '<span class="h3-step-num">' + (isDone ? "&#10003;" : String(i + 1)) + "</span>" +
            '<div>' +
              '<div style="font-weight:700; color:var(--text);">' + escapeHtml(st.title) + "</div>" +
              '<div style="font-size:0.86rem; color:var(--text-muted); margin-top:2px;">' + escapeHtml(st.detail) + "</div>" +
            "</div>" +
          "</label>"
        );
      }

      var completeBanner = doneCount === STEPS.length
        ? '<div class="callout callout-teal" style="margin-top:12px;"><strong>พร้อมลงสนามจริงครบ 5 ขั้นตอนแล้ว!</strong> ลองทำโจทย์ออกแบบ API และแบบทดสอบด้านล่างเพื่อทบทวนความเข้าใจอีกครั้ง</div>'
        : "";

      root.innerHTML =
        '<div class="card-header">' +
          '<div>' +
            '<span class="pill pill-teal">Zero-to-Board Practical Checklist</span>' +
            '<h3>จากหน้าจอสู่บอร์ดจริงใน 5 ขั้นตอน</h3>' +
            '<p class="card-desc">ติ๊กเช็กทีละขั้นตอนขณะต่อวงจรและอัปโหลดโค้ดลงบอร์ด ESP32 (NodeMCU-32S) จริง</p>' +
          '</div>' +
          '<div style="display:flex; align-items:center; gap:10px;">' +
            '<span class="pill ' + (doneCount === 5 ? "pill-green" : "pill-blue") + '">ความคืบหน้า: ' + doneCount + " / " + STEPS.length + "</span>" +
            '<button type="button" id="h3-btn-reset-guide" class="btn btn-sm btn-outline">รีเซ็ตเช็กลิสต์</button>' +
          '</div>' +
        '</div>' +

        '<div class="h3-guide-progress"><div class="h3-guide-progress-bar" style="width:' + pct + '%;"></div></div>' +

        '<div class="grid-1-2">' +
          '<div>' +
            '<div class="h3-checklist">' + stepsHtml.join("") + "</div>" +
            completeBanner +
          '</div>' +
          '<div class="h3-wiring-box">' +
            buildWiringSvg() +
            '<table class="data-table" style="margin-top:12px; text-align:left;">' +
              '<thead><tr><th>อุปกรณ์</th><th>ขาบน ESP32</th><th>บทบาทใน Lab 03</th></tr></thead>' +
              '<tbody>' +
                '<tr><td>Onboard LED</td><td><code>GPIO 2</code></td><td>Output (ควบคุม 4 โหมด: <code>off</code>, <code>on</code>, <code>blink</code>, <code>fast</code>)</td></tr>' +
                '<tr><td>Potentiometer 10 k&Omega;</td><td><code>3.3V</code> / <code>GPIO 34</code> / <code>GND</code></td><td>Analog Input 12-bit (อ่านค่า Raw 0–4095 และแปลงเป็น 0.00–3.30 V)</td></tr>' +
              '</tbody>' +
            '</table>' +
            '<div class="callout callout-amber" style="margin-top:10px; text-align:left; font-size:0.8rem; line-height:1.5;">' +
              '<strong>คำศัพท์ฮาร์ดแวร์:</strong> <code>VCC</code> = ไฟเลี้ยงบวก (+3.3V) &bull; <code>GND</code> = กราวด์ (0V อ้างอิง) &bull; <code>Wiper</code> = ขากลางที่หมุนปรับแรงดัน 0&ndash;3.3V &bull; <code>ADC1_CH6</code> = ช่องอ่านสัญญาณอนาล็อกช่องที่ 6 ของชุด ADC1 (ใช้คู่กับ Wi-Fi ได้)<br>' +
              '<strong>หมายเหตุ GPIO 34&ndash;39:</strong> เป็นขา <strong>Input-only</strong> (ภายในไม่มีวงจรขับเอาต์พุต) จึงใช้อ่านค่าได้อย่างเดียว <strong>ไม่สามารถขับ LED หรือ Relay ได้</strong>' +
            '</div>' +
          '</div>' +
        '</div>';
    }

    root.addEventListener("change", function (e) {
      var cb = e.target;
      if (!cb || !cb.hasAttribute("data-step-check")) return;
      var id = cb.getAttribute("data-step-check");
      checkedMap[id] = !!cb.checked;
      saveChecklist();
      renderGuide();
    });

    root.addEventListener("click", function (e) {
      if (e.target && e.target.id === "h3-btn-reset-guide") {
        checkedMap = {};
        saveChecklist();
        renderGuide();
      }
    });

    renderGuide();
  }

  // ---------------------------------------------------------------------------
  // 3. #h3-challenge-quiz : Part A (API Designer) + Part B (6-Question Quiz)
  // ---------------------------------------------------------------------------

  function initChallengeAndQuiz() {
    var root = document.getElementById("h3-challenge-quiz");
    if (!root) return;

    // --- State for Part A: Applied API Designer Sandbox ---
    var apiState = {
      task: "read_temp", // "read_temp" | "control_relay"
      method: "GET",
      endpoint: "/api/temp",
      body: "",
      feedbackHtml: ""
    };

    // --- Data & State for Part B: 6-Question Self-Check Quiz ---
    var QUIZ_QUESTIONS = [
      {
        id: "q1",
        topic: "1. HTTP GET vs POST",
        question: "ข้อใดอธิบายความแตกต่างระหว่าง HTTP Method <code>GET</code> และ <code>POST</code> ใน REST API ได้ถูกต้องที่สุด?",
        options: [
          "GET ใช้เพื่ออ่านข้อมูลโดยไม่ส่ง JSON Body ส่วน POST ใช้ส่งคำสั่งหรือข้อมูล (เช่น JSON Body) เพื่อเปลี่ยนสถานะอุปกรณ์",
          "GET เร็วกว่า POST เสมอ จึงใช้สั่งเปิด-ปิด LED ได้เหมือนกัน",
          "POST ใช้สำหรับเปิดหน้า HTML เท่านั้น ส่วน GET ใช้สำหรับ ArduinoJson",
          "GET และ POST ทำงานเหมือนกันทุกประการ ต่างกันแค่ชื่อเรียก"
        ],
        answerIdx: 0,
        explain: "ตามหลัก RESTful API: GET มีหน้าที่ 'อ่าน/ดึงข้อมูล' (เช่น GET /api/sensor) ไม่ควรมี Body ส่วน POST ใช้ 'ส่งคำสั่งหรือสร้าง/อัปเดตสถานะ' (เช่น POST /api/led พร้อม JSON {\"mode\":\"fast\"})"
      },
      {
        id: "q2",
        topic: "2. HTTP Status Code 400 vs 404",
        question: "เมื่อไหร่ที่ ESP32 ควรตอบกลับด้วย Status Code <code>400 Bad Request</code> แทนที่จะเป็น <code>404 Not Found</code>?",
        options: [
          "เมื่อผู้ใช้เปิดเบราว์เซอร์จากมือถือแทนคอมพิวเตอร์",
          "เมื่อ Endpoint มีอยู่จริง (เช่น POST /api/led) แต่ Client ส่ง JSON ผิดรูปแบบ หรือส่งค่า mode ที่ไม่รองรับ เช่น \"turbo\"",
          "เมื่อผู้ใช้พิมพ์ URL ผิดเป็น /api/unknown ที่ไม่ได้ลงทะเบียนไว้ใน setup()",
          "เมื่อบอร์ด ESP32 ยังไม่ได้เชื่อมต่อ Wi-Fi"
        ],
        answerIdx: 1,
        explain: "400 Bad Request หมายถึงเส้นทาง (Endpoint) ถูกต้อง แต่ข้อมูลที่ Client ส่งมาไม่สมบูรณ์/ผิดรูปแบบ (เช่น JSON พัง หรือ mode ไม่ใช่ off/on/blink/fast) ส่วน 404 Not Found ใช้เมื่อไม่พบ URL/Endpoint ที่เรียก (handleNotFound)"
      },
      {
        id: "q3",
        topic: "3. Full HTML Reload vs JSON fetch()",
        question: "เหตุใดในชั่วโมงที่ 2–3 จึงเปลี่ยนจากการใช้ <code>location.reload()</code> มาเป็นการเรียก REST API ด้วย <code>fetch()</code> รับ-ส่ง JSON?",
        options: [
          "เพราะเบราว์เซอร์สมัยใหม่ไม่รองรับแท็ก HTML อีกต่อไป",
          "เพราะ fetch() + JSON ส่งเฉพาะข้อมูลขนาดเล็ก อัปเดตตัวเลขเฉพาะจุดได้โดยหน้าเว็บไม่กระพริบ และแยกข้อมูลออกจากหน้าตา UI",
          "เพราะ JSON มีขนาดไฟล์ใหญ่กว่า HTML ทำให้ส่งสัญญาณ Wi-Fi ได้ไกลขึ้น",
          "เพราะ WebServer บน ESP32 ส่ง HTML ได้ไม่เกิน 10 บรรทัด"
        ],
        answerIdx: 1,
        explain: "การรีโหลดทั้งหน้า (location.reload) ต้องส่งโค้ด HTML ซ้ำทุกครั้งและหน้าจอกระพริบ แต่การใช้ fetch() ขอข้อมูล JSON (เช่น {\"raw\":2048,\"voltage\":1.65}) ส่งข้อมูลเพียงไม่กี่ไบต์ อัปเดตเฉพาะจุดที่ต้องการได้อย่างลื่นไหล"
      },
      {
        id: "q4",
        topic: "4. ArduinoJson v7 JsonDocument & การเว้นวรรค (Whitespace)",
        question: "ข้อใดกล่าวถูกต้องเกี่ยวกับการใช้ไลบรารี <code>ArduinoJson</code> เวอร์ชัน 7 ในการรับ-ส่ง JSON บน ESP32?",
        options: [
          "ต้องใช้ StaticJsonDocument<256> เท่านั้น มิฉะนั้นจะคอมไพล์ไม่ผ่าน",
          "ต้องต่อ String เองด้วย \"{\\\"mode\\\":\" + mode + \"}\" เพื่อความรวดเร็ว",
          "ใช้คลาส JsonDocument คลาสเดียว และ deserializeJson() สามารถแกะ JSON ที่มีช่องว่างหรือขึ้นบรรทัดใหม่ (Whitespace) ได้อย่างถูกต้อง",
          "ArduinoJson v7 ไม่สามารถตรวจสอบ Error หาก Client ส่ง JSON ที่ลืมเครื่องหมายคำพูดมา"
        ],
        answerIdx: 2,
        explain: "จุดเด่นของ ArduinoJson v7 คือรวมเหลือคลาสเดียวคือ JsonDocument (ไม่ต้องกำหนดขนาดตายตัวแบบ StaticJsonDocument ใน v6) และ deserializeJson() รองรับ whitespace ทุกรูปแบบ รวมถึงคืนค่า DeserializationError ให้ตรวจจับ JSON เสียได้ทันที"
      },
      {
        id: "q5",
        topic: "5. millis() vs delay() กับ server.handleClient()",
        question: "หากใส่ <code>delay(500);</code> ไว้ในฟังก์ชัน <code>loop()</code> เพื่อกระพริบ LED จะส่งผลกระทบต่อ Web Server อย่างไร?",
        options: [
          "ไม่มีผลกระทบ เพราะ WebServer ทำงานแยกขาดจาก loop() อัตโนมัติ",
          "ESP32 จะหยุดค้างใน delay(500) ทำให้ server.handleClient() ไม่ถูกเรียกชั่วคราว และตอบ HTTP Request ช้าหรือค้างรอ",
          "LED จะไม่ติดเลยจนกว่าจะมีคนเปิดหน้าเว็บ",
          "ทำให้ Wi-Fi ตัดการเชื่อมต่อทันทีทุกๆ 500 มิลลิวินาที"
        ],
        answerIdx: 1,
        explain: "ใน Arduino Sketch บน ESP32 ฟังก์ชัน server.handleClient() ต้องถูกเรียกซ้ำๆ ใน loop() อย่างต่อเนื่อง การใช้ delay(500) จะบล็อกซีพียูไม่ให้เรียก handleClient() จึงต้องใช้ millis() จับเวลาแบบ Non-blocking แทน"
      },
      {
        id: "q6",
        topic: "6. เรียก API จาก Mobile App / Python โดยไม่แก้ HTML_DASHBOARD",
        question: "ถ้าต้องการเขียนสคริปต์ Python หรือแอปมือถือมาอ่านค่า Potentiometer และสั่งเปิด LED จาก ESP32 ที่รัน Lab 03 อยู่แล้ว ต้องทำอย่างไร?",
        options: [
          "ต้องแก้ไขโค้ด HTML_DASHBOARD บน ESP32 ให้ส่งข้อมูลเฉพาะสำหรับ Python ใหม่",
          "ยิง HTTP GET ไปที่ /api/sensor และ POST JSON ไปที่ /api/led ได้โดยตรง โดยไม่ต้องแก้โค้ด HTML_DASHBOARD เลย",
          "ต้องถอด Potentiometer ออกจากขา GPIO 34 ก่อนจึงจะเรียก API ได้",
          "ไม่สามารถทำได้ เพราะ ESP32 WebServer คุยกับเว็บเบราว์เซอร์ได้อย่างเดียว"
        ],
        answerIdx: 1,
        explain: "นี่คือหัวใจของการแยก UI (HTML_DASHBOARD) ออกจากข้อมูล (RESTful API)! ไม่ว่าจะเป็นเว็บเบราว์เซอร์, แท็บ Console/Fetch ใน DevTools (F12), สคริปต์ Python (requests) หรือ Mobile App ก็สามารถเรียก /api/sensor และ /api/led ด้วยมาตรฐาน HTTP + JSON เดียวกันได้ทันที"
      }
    ];

    var quizAnswers = {}; // { qid: selectedIdx }

    function evaluateApiDesign() {
      var task = apiState.task;
      var method = apiState.method;
      var endpoint = apiState.endpoint;
      var bodyText = String(apiState.body || "").trim();

      var issues = [];
      var goods = [];
      var sampleResponse = "";
      var sampleCpp = "";

      if (task === "read_temp") {
        // Expected: GET /api/temp with NO body
        if (method === "GET") {
          goods.push("เลือก Method <strong>GET</strong> ถูกต้องสำหรับการอ่านค่าเซนเซอร์");
        } else {
          issues.push("ภารกิจนี้คือ <strong>อ่านค่าอุณหภูมิ</strong> ควรใช้ <code>GET</code> ไม่ใช่ <code>" + escapeHtml(method) + "</code> (เพราะไม่ได้แก้ไขสถานะอุปกรณ์)");
        }

        if (endpoint === "/api/temp") {
          goods.push("ตั้งชื่อ Endpoint <code>/api/temp</code> เป็นคำนาม (Resource) ตามหลัก RESTful API ได้ดีเยี่ยม");
        } else if (endpoint === "/getTemp") {
          issues.push("Endpoint <code>/getTemp</code> ใช้คำกริยา (Verb) ผิดหลัก REST — ควรใช้คำนาม <code>/api/temp</code> แล้วให้ HTTP Method (<code>GET</code>) เป็นตัวบอกกริยาแทน");
        } else if (endpoint === "/api/relay") {
          issues.push("Endpoint <code>/api/relay</code> เป็นทรัพยากรของหลอดไฟ Relay ไม่ตรงกับภารกิจอ่านอุณหภูมิ (ควรเป็น <code>/api/temp</code>)");
        } else if (endpoint === "/api/sensor") {
          issues.push("<code>/api/sensor</code> เป็น Endpoint เดิมของ Potentiometer — เพื่อไม่ให้ปนกันควรแยก Resource ใหม่เป็น <code>/api/temp</code> (หรือรวมไว้ใน <code>/api/sensors</code>)");
        } else {
          issues.push("<code>" + escapeHtml(endpoint) + "</code> ไม่เหมาะสำหรับอ่านอุณหภูมิแบบ RESTful ควรใช้ <code>/api/temp</code>");
        }

        if (bodyText === "") {
          goods.push("ไม่แนบ JSON Body ในคำขอ <code>GET</code> ถูกต้องตามมาตรฐาน HTTP");
        } else {
          issues.push("คำขอ <code>GET</code> ไม่ควรส่ง JSON Body (ควรปล่อยช่อง Body ให้ว่าง)");
        }

        sampleResponse = [
          "HTTP/1.1 200 OK",
          "Content-Type: application/json",
          "",
          '{"temp_c": 28.6, "unit": "C"}'
        ].join("\n");

        sampleCpp = [
          "// หมายเหตุ: readTemperatureC() เป็นฟังก์ชันตัวอย่างสมมติสำหรับอ่านค่าจากเซนเซอร์จริง",
          "void handleGetTemp() {",
          "  JsonDocument doc;",
          '  doc["temp_c"] = readTemperatureC();',
          '  doc["unit"] = "C";',
          "  sendJson(200, doc);",
          "}",
          "",
          "// ใน setup():",
          'server.on("/api/temp", HTTP_GET, handleGetTemp);'
        ].join("\n");
      } else {
        // Expected: POST /api/relay with valid JSON body controlling relay
        if (method === "POST") {
          goods.push("เลือก Method <strong>POST</strong> ถูกต้องสำหรับการส่งคำสั่งเปลี่ยนสถานะหลอดไฟ Relay");
        } else {
          issues.push("ภารกิจนี้คือ <strong>สั่งเปิด/ปิด Relay</strong> ซึ่งเปลี่ยนสถานะฮาร์ดแวร์ ควรใช้ <code>POST</code> แทน <code>" + escapeHtml(method) + "</code>");
        }

        if (endpoint === "/api/relay") {
          goods.push("เลือก Endpoint <code>/api/relay</code> ชัดเจนและเป็นคำนามตามหลัก RESTful API");
        } else if (endpoint === "/relay?cmd=on") {
          issues.push("<code>/relay?cmd=on</code> นำคำสั่งไปปนใน Query String — ใน RESTful API ควรใช้ <code>POST /api/relay</code> แล้วส่งคำสั่งใน JSON Body");
        } else if (endpoint === "/getTemp" || endpoint === "/api/temp") {
          issues.push("Endpoint <code>" + escapeHtml(endpoint) + "</code> เป็นของอุณหภูมิ ไม่ตรงกับภารกิจควบคุม Relay (ควรใช้ <code>/api/relay</code>)");
        } else {
          issues.push("Endpoint <code>" + escapeHtml(endpoint) + "</code> ไม่ตรงกับทรัพยากร Relay ควรใช้ <code>/api/relay</code>");
        }

        if (bodyText === "") {
          issues.push("ยังไม่ได้ใส่ JSON Body สำหรับสั่ง Relay เช่น <code>{\"state\":\"on\"}</code> หรือ <code>{\"relay\":true}</code>");
        } else {
          try {
            var parsedBody = JSON.parse(bodyText);
            if (!parsedBody || typeof parsedBody !== "object" || Array.isArray(parsedBody)) {
              issues.push("JSON Body ต้องเป็น JSON Object <code>{ ... }</code>");
            } else {
              var hasRelayField =
                Object.prototype.hasOwnProperty.call(parsedBody, "state") ||
                Object.prototype.hasOwnProperty.call(parsedBody, "relay") ||
                Object.prototype.hasOwnProperty.call(parsedBody, "mode");
              if (hasRelayField) {
                goods.push("JSON Body ถูกต้องตามไวยากรณ์ (Valid JSON) และมีคีย์ควบคุม Relay ที่สื่อความหมายชัดเจน");
              } else {
                issues.push("JSON ถูกต้องทางไวยากรณ์ แต่คีย์ยังไม่มี <code>\"state\"</code> หรือ <code>\"relay\"</code> สำหรับระบุคำสั่งเปิด/ปิด (เช่น <code>{\"state\":\"on\"}</code>)");
              }
            }
          } catch (err) {
            issues.push("JSON Body ผิดรูปแบบ (Syntax Error): <code>deserializeJson()</code> บน ESP32 จะคืนค่า Error และตอบ <code>400 Bad Request</code> — ตรวจว่าครอบ Key/String ด้วยเครื่องหมายคำพูดคู่ <code>\"...\"</code> ครบหรือไม่");
          }
        }

        sampleResponse = [
          "HTTP/1.1 200 OK",
          "Content-Type: application/json",
          "",
          '{"status": "ok", "relay": "on"}'
        ].join("\n");

        sampleCpp = [
          "// หมายเหตุ: PIN_RELAY เป็นขา GPIO ตัวอย่างสมมติ (เช่น #define PIN_RELAY 26)",
          "void handlePostRelay() {",
          '  if (!server.hasArg("plain")) {',
          '    JsonDocument err; err["error"] = "Missing JSON body"; sendJson(400, err); return;',
          "  }",
          "  JsonDocument req;",
          '  DeserializationError parseErr = deserializeJson(req, server.arg("plain"));',
          '  if (parseErr || !req["state"].is<const char*>()) {',
          '    JsonDocument err; err["error"] = "Invalid JSON or missing \'state\'"; sendJson(400, err); return;',
          "  }",
          '  String st = req["state"].as<String>();',
          '  digitalWrite(PIN_RELAY, (st == "on") ? HIGH : LOW);',
          '  JsonDocument res; res["status"] = "ok"; res["state"] = st;',
          "  sendJson(200, res);",
          "}",
          "",
          "// ใน setup():",
          'server.on("/api/relay", HTTP_POST, handlePostRelay);'
        ].join("\n");
      }

      var isPerfect = issues.length === 0;
      var calloutClass = isPerfect ? "callout callout-teal" : (goods.length > 0 ? "callout callout-amber" : "callout callout-red");
      var verdictTitle = isPerfect
        ? "ยอดเยี่ยม! ออกแบบตรงตามหลัก RESTful API 100%"
        : (goods.length > 0 ? "เกือบสมบูรณ์แล้ว — ลองปรับจุดแนะนำด้านล่าง" : "ยังมีจุดที่ต้องแก้ไขตามหลัก RESTful API");

      var listHtml = "";
      var i;
      if (goods.length > 0) {
        listHtml += '<ul style="margin:6px 0 6px; padding-left:20px;">';
        for (i = 0; i < goods.length; i++) {
          listHtml += '<li style="color:#14532d;">[ผ่าน] ' + goods[i] + "</li>";
        }
        listHtml += "</ul>";
      }
      if (issues.length > 0) {
        listHtml += '<ul style="margin:6px 0 0; padding-left:20px;">';
        for (i = 0; i < issues.length; i++) {
          listHtml += '<li style="color:#7f1d1d;">[ควรปรับ] ' + issues[i] + "</li>";
        }
        listHtml += "</ul>";
      }

      var reqPreview = method + " " + endpoint + " HTTP/1.1\nHost: <ESP32_IP>" +
        (bodyText ? "\nContent-Type: application/json\n\n" + bodyText : "");

      apiState.feedbackHtml =
        '<div class="' + calloutClass + '" style="margin-top:14px;">' +
          '<strong>' + verdictTitle + "</strong>" +
          listHtml +
        "</div>" +
        '<div class="grid-2" style="margin-top:12px;">' +
          '<div>' +
            '<div style="font-weight:700; font-size:0.86rem; margin-bottom:4px;">HTTP Request ที่ออกแบบ &rarr; Expected Response</div>' +
            '<div class="http-box">' + escapeHtml(reqPreview) + "\n\n--- ตอบกลับจาก ESP32 ---\n" + escapeHtml(sampleResponse) + "</div>" +
          "</div>" +
          '<div>' +
            '<div style="font-weight:700; font-size:0.86rem; margin-bottom:4px;">แนวทางโค้ด ESP32 (ArduinoJson v7)</div>' +
            '<div class="http-box">' + escapeHtml(sampleCpp) + "</div>" +
          "</div>" +
        "</div>";
    }

    function renderQuizAndChallenge() {
      var answeredCount = 0;
      var scoreCount = 0;
      var qIdx;
      for (qIdx = 0; qIdx < QUIZ_QUESTIONS.length; qIdx++) {
        var q = QUIZ_QUESTIONS[qIdx];
        if (Object.prototype.hasOwnProperty.call(quizAnswers, q.id)) {
          answeredCount += 1;
          if (quizAnswers[q.id] === q.answerIdx) {
            scoreCount += 1;
          }
        }
      }

      var quizItemsHtml = [];
      for (qIdx = 0; qIdx < QUIZ_QUESTIONS.length; qIdx++) {
        var item = QUIZ_QUESTIONS[qIdx];
        var hasAns = Object.prototype.hasOwnProperty.call(quizAnswers, item.id);
        var chosen = hasAns ? quizAnswers[item.id] : -1;

        var optsHtml = [];
        for (var oIdx = 0; oIdx < item.options.length; oIdx++) {
          var cls = "quiz-option";
          if (hasAns) {
            if (oIdx === item.answerIdx) {
              cls += " correct";
            } else if (oIdx === chosen) {
              cls += " wrong";
            }
          }
          optsHtml.push(
            '<button type="button" class="' + cls + '" data-quiz-id="' + item.id + '" data-opt-idx="' + oIdx + '"' +
            (hasAns ? " disabled" : "") + ">" +
              escapeHtml(item.options[oIdx]) +
            "</button>"
          );
        }

        var explainHtml = "";
        if (hasAns) {
          var isRight = chosen === item.answerIdx;
          explainHtml =
            '<div class="callout ' + (isRight ? "callout-teal" : "callout-amber") + '" style="margin-top:8px;">' +
              "<strong>" + (isRight ? "ถูกต้อง!" : "ยังไม่ถูก — คำตอบที่ถูกคือตัวเลือกที่ " + (item.answerIdx + 1)) + "</strong><br>" +
              escapeHtml(item.explain) +
            "</div>";
        }

        quizItemsHtml.push(
          '<div class="h3-quiz-card">' +
            '<div style="margin-bottom:6px;"><span class="pill pill-blue">' + escapeHtml(item.topic) + "</span></div>" +
            '<p class="h3-quiz-q">' + item.question + "</p>" +
            optsHtml.join("") +
            explainHtml +
          "</div>"
        );
      }

      var endpoints = ["/api/temp", "/api/relay", "/api/sensor", "/getTemp", "/relay?cmd=on"];
      var epOptions = [];
      for (var eIdx = 0; eIdx < endpoints.length; eIdx++) {
        var ep = endpoints[eIdx];
        epOptions.push(
          '<option value="' + escapeHtml(ep) + '"' + (apiState.endpoint === ep ? " selected" : "") + ">" +
            escapeHtml(ep) +
          "</option>"
        );
      }

      root.innerHTML =
        '<div class="card-header">' +
          '<div>' +
            '<span class="pill pill-purple">Post-Lab Challenge &amp; Self-Check</span>' +
            '<h3>ออกแบบ REST API ต่อยอด &amp; แบบทดสอบความเข้าใจ 6 ข้อ</h3>' +
            '<p class="card-desc">ฝึกออกแบบ Endpoint จากโจทย์จริง แล้ววัดความเข้าใจตั้งแต่พื้นฐาน HTTP จนถึงการใช้งานกับบอร์ด ESP32</p>' +
          '</div>' +
        '</div>' +

        '<!-- PART A: Applied API Designer Sandbox -->' +
        '<div class="concept-box">' +
          '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">' +
            '<h4 style="margin:0;">Part A &mdash; Applied API Designer Sandbox (ต่อยอดจาก Post-Lab Challenge)</h4>' +
            '<span class="pill pill-amber">สถานการณ์จำลอง</span>' +
          '</div>' +
          '<div class="callout callout-teal" style="margin:0 0 12px;">' +
            '<strong>1. จุดประสงค์:</strong> ฝึกออกแบบ RESTful Endpoint ใหม่สำหรับฮาร์ดแวร์เพิ่มเติม (เซนเซอร์อุณหภูมิและหลอดไฟ Relay) ตามหลักสากลก่อนนำไปเขียนโค้ดจริงบน ESP32<br>' +
            '<strong>2. วิธีทดลอง:</strong> เลือกภารกิจในข้อ 1 แล้วเลือก <strong>HTTP Method</strong>, <strong>Endpoint</strong> และกำหนด <strong>JSON Body</strong> (หรือปล่อยว่างสำหรับ <code>GET</code>) จากนั้นกดปุ่ม <strong>ตรวจการออกแบบ</strong><br>' +
            '<strong>3. สิ่งที่สังเกตได้ / อธิบายผล:</strong> ระบบจะตรวจความถูกต้องพร้อมแสดงตัวอย่าง HTTP Request/Response และโครงสร้างโค้ด <code>ArduinoJson v7</code> ที่นำไปต่อยอดบนบอร์ดได้ทันที' +
          '</div>' +
          '<p style="margin-top:0;"><strong>โจทย์:</strong> &ldquo;ต้องการเพิ่มเซนเซอร์วัดอุณหภูมิ (<code>temp</code>) และต่อหลอดไฟ Relay เพิ่มอีก 1 ดวง (<code>relay</code>)&rdquo; &mdash; ลองเลือกองค์ประกอบ API ให้ถูกต้องตามหลัก RESTful</p>' +
          '<div class="callout" style="margin:0 0 12px; padding:10px 12px; font-size:0.84rem; line-height:1.5;">' +
            '<strong>คำศัพท์ในโจทย์:</strong> <strong>Relay</strong> = สวิตช์แม่เหล็กไฟฟ้าที่ให้ ESP32 (<code>3.3V</code>) สั่งเปิด-ปิดไฟบ้านได้อย่างปลอดภัยโดยไม่ต่อไฟแรงสูงเข้าบอร์ด<br>' +
            '<strong>กติกา RESTful API:</strong> <code>Resource = คำนาม</code> (เช่น <code>/api/temp</code>, <code>/api/relay</code>) &bull; <code>Method = คำกริยา</code> (<code>GET</code> = อ่าน, <code>POST</code> = สั่งเปลี่ยนสถานะ)' +
          '</div>' +

          '<div class="grid-3">' +
            '<div class="h3-form-group">' +
              '<label class="h3-form-label" for="h3-api-task">1) เลือกภารกิจ (Task)</label>' +
              '<select id="h3-api-task" class="h3-select">' +
                '<option value="read_temp"' + (apiState.task === "read_temp" ? " selected" : "") + '>อ่านค่าอุณหภูมิ (temp)</option>' +
                '<option value="control_relay"' + (apiState.task === "control_relay" ? " selected" : "") + '>สั่งเปิด/ปิดหลอดไฟ Relay (relay)</option>' +
              '</select>' +
            '</div>' +
            '<div class="h3-form-group">' +
              '<label class="h3-form-label" for="h3-api-method">2) เลือก HTTP Method</label>' +
              '<select id="h3-api-method" class="h3-select">' +
                '<option value="GET"' + (apiState.method === "GET" ? " selected" : "") + '>GET (อ่านข้อมูล)</option>' +
                '<option value="POST"' + (apiState.method === "POST" ? " selected" : "") + '>POST (ส่งคำสั่ง / เปลี่ยนสถานะ)</option>' +
              '</select>' +
            '</div>' +
            '<div class="h3-form-group">' +
              '<label class="h3-form-label" for="h3-api-endpoint">3) เลือก Endpoint</label>' +
              '<select id="h3-api-endpoint" class="h3-select">' + epOptions.join("") + "</select>" +
            '</div>' +
          '</div>' +

          '<div class="h3-form-group">' +
            '<label class="h3-form-label" for="h3-api-body">4) กำหนด JSON Body (ปล่อยว่างหากเป็นคำขอ GET)</label>' +
            '<textarea id="h3-api-body" class="h3-textarea" placeholder="ตัวอย่างสำหรับ POST: {&quot;state&quot;:&quot;on&quot;}">' + escapeHtml(apiState.body) + "</textarea>" +
            '<div class="h3-chip-row">' +
              '<button type="button" class="btn btn-sm btn-outline" data-json-preset="">ปล่อยว่าง (ไม่มี Body)</button>' +
              '<button type="button" class="btn btn-sm btn-outline" data-json-preset=\'{"state":"on"}\'>{"state":"on"}</button>' +
              '<button type="button" class="btn btn-sm btn-outline" data-json-preset=\'{"state":"off"}\'>{"state":"off"}</button>' +
              '<button type="button" class="btn btn-sm btn-outline" data-json-preset=\'{"relay":true}\'>{"relay":true}</button>' +
              '<button type="button" class="btn btn-sm btn-outline" data-json-preset="{state: \'on\'}">ตัวอย่าง JSON ผิดรูปแบบ</button>' +
            '</div>' +
          '</div>' +

          '<button type="button" id="h3-btn-check-api" class="btn btn-primary">ตรวจการออกแบบ</button>' +
          (apiState.feedbackHtml || "") +
        '</div>' +

        '<hr class="h3-section-divider">' +

        '<!-- PART B: Self-Check Quiz -->' +
        '<div>' +
          '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">' +
            '<div>' +
              '<h4 style="margin:0; color:var(--primary); font-size:1.08rem;">Part B &mdash; Self-Check Quiz (6 ข้อ ครอบคลุมตั้งแต่ 0 ถึงใช้งานจริง)</h4>' +
              '<span style="font-size:0.86rem; color:var(--text-muted);">คลิกเลือกคำตอบที่ถูกต้องเพื่อดูคำอธิบายทันที</span>' +
            '</div>' +
            '<div style="display:flex; align-items:center; gap:10px;">' +
              '<span class="pill ' + (scoreCount === 6 ? "pill-green" : "pill-blue") + ' h3-quiz-score">คะแนน: ' + scoreCount + " / " + QUIZ_QUESTIONS.length + " (ตอบแล้ว " + answeredCount + "/6)</span>" +
              '<button type="button" id="h3-btn-reset-quiz" class="btn btn-sm btn-outline">ทำแบบทดสอบใหม่ (Reset Quiz)</button>' +
            '</div>' +
          '</div>' +
          quizItemsHtml.join("") +
        '</div>';
    }

    function syncInputsToState() {
      var taskEl = document.getElementById("h3-api-task");
      var methodEl = document.getElementById("h3-api-method");
      var epEl = document.getElementById("h3-api-endpoint");
      var bodyEl = document.getElementById("h3-api-body");
      if (taskEl) apiState.task = taskEl.value;
      if (methodEl) apiState.method = methodEl.value;
      if (epEl) apiState.endpoint = epEl.value;
      if (bodyEl) apiState.body = bodyEl.value;
    }

    root.addEventListener("change", function (e) {
      var id = e.target ? e.target.id : "";
      if (id === "h3-api-task" || id === "h3-api-method" || id === "h3-api-endpoint") {
        syncInputsToState();
      }
    });

    root.addEventListener("input", function (e) {
      if (e.target && e.target.id === "h3-api-body") {
        apiState.body = e.target.value;
      }
    });

    root.addEventListener("click", function (e) {
      var target = e.target;
      if (!target) return;

      if (target.id === "h3-btn-check-api") {
        syncInputsToState();
        evaluateApiDesign();
        renderQuizAndChallenge();
        return;
      }

      if (target.id === "h3-btn-reset-quiz") {
        quizAnswers = {};
        renderQuizAndChallenge();
        return;
      }

      var presetBtn = findParentWithAttr(target, "data-json-preset");
      if (presetBtn) {
        syncInputsToState();
        apiState.body = presetBtn.getAttribute("data-json-preset") || "";
        var bodyEl = document.getElementById("h3-api-body");
        if (bodyEl) bodyEl.value = apiState.body;
        return;
      }

      var optBtn = findParentWithAttr(target, "data-quiz-id");
      if (optBtn) {
        var qid = optBtn.getAttribute("data-quiz-id");
        var optIdx = parseInt(optBtn.getAttribute("data-opt-idx"), 10);
        if (qid && !isNaN(optIdx) && !Object.prototype.hasOwnProperty.call(quizAnswers, qid)) {
          syncInputsToState();
          quizAnswers[qid] = optIdx;
          renderQuizAndChallenge();
        }
      }
    });

    renderQuizAndChallenge();
  }

  // ---------------------------------------------------------------------------
  // Public API
  // ---------------------------------------------------------------------------

  function init() {
    injectScopedStyles();
    initMillisSim();
    initHardwareGuide();
    initChallengeAndQuiz();
  }

  window.SimHour3 = {
    init: init
  };
})();
