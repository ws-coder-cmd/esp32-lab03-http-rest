(function () {
  "use strict";

  // ---------------------------------------------------------------------------
  // Shared Helpers & Scoped Styles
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

  function copyWithFeedback(text, btnEl) {
    if (window.Lab03Data && typeof window.Lab03Data.copyText === "function") {
      window.Lab03Data.copyText(text, btnEl);
      return;
    }
    var original = btnEl ? btnEl.textContent : "";
    function done() {
      if (!btnEl) return;
      btnEl.textContent = "คัดลอกแล้ว!";
      btnEl.disabled = true;
      setTimeout(function () {
        btnEl.textContent = original;
        btnEl.disabled = false;
      }, 1400);
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(text).then(done, function () {
        fallbackCopy(text, done);
      });
    } else {
      fallbackCopy(text, done);
    }
  }

  function fallbackCopy(text, onDone) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      if (typeof onDone === "function") onDone();
    } catch (e) {
      // Ignore copy failure on restricted environments
    }
    document.body.removeChild(ta);
  }

  function byteLengthUtf8(str) {
    var s = String(str || "");
    if (typeof TextEncoder !== "undefined") {
      return new TextEncoder().encode(s).length;
    }
    return unescape(encodeURIComponent(s)).length;
  }

  function injectScopedStyles() {
    if (document.getElementById("sim-hour2-styles")) return;
    var style = document.createElement("style");
    style.id = "sim-hour2-styles";
    style.textContent = [
      ".h2-btn-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 12px; }",
      ".h2-textarea { width: 100%; min-height: 92px; padding: 10px 12px; font-family: var(--font-mono); font-size: 0.9rem; border: 1px solid var(--border); border-radius: 8px; background: #0f172a; color: #e2e8f0; resize: vertical; }",
      ".h2-textarea:disabled { opacity: 0.5; cursor: not-allowed; }",
      ".h2-input { width: 100%; padding: 8px 11px; font-family: var(--font-mono); font-size: 0.9rem; border: 1px solid var(--border); border-radius: 8px; background: #ffffff; color: var(--text); }",
      ".h2-select { padding: 8px 12px; font-family: var(--font-mono); font-weight: 700; font-size: 0.9rem; border: 1px solid var(--border); border-radius: 8px; background: #ffffff; color: var(--primary); }",
      ".h2-step-card { border: 1px solid var(--border); border-radius: 8px; padding: 10px 12px; background: #ffffff; margin-bottom: 8px; }",
      ".h2-step-card.pass { border-left: 4px solid var(--green); }",
      ".h2-step-card.fail { border-left: 4px solid var(--red); background: #fffafa; }",
      ".h2-step-card.skip { border-left: 4px solid #cbd5e1; opacity: 0.65; }",
      ".h2-pot-presets { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }",
      ".h2-pot-presets .btn { background: rgba(255,255,255,0.1); color: #e2e8f0; border-color: rgba(255,255,255,0.2); }",
      ".h2-pot-presets .btn:hover { background: rgba(56, 189, 248, 0.25); }",
      ".h2-dash-card { border: 1px solid var(--border); border-radius: 10px; padding: 14px; background: #f8fafc; margin-bottom: 12px; text-align: center; }",
      ".h2-dash-card h4 { margin: 0 0 8px; color: var(--primary); font-size: 1rem; }",
      ".h2-dash-metric { font-family: var(--font-mono); font-size: 1.25rem; font-weight: 700; color: var(--text); }",
      ".h2-net-scroll { max-height: 270px; overflow-y: auto; border: 1px solid var(--border); border-radius: 8px; }",
      ".h2-net-scroll .data-table th { position: sticky; top: 0; z-index: 2; }",
      ".h2-bw-track { width: 100%; height: 22px; background: #e2e8f0; border-radius: 999px; overflow: hidden; margin: 6px 0; }",
      ".h2-bw-fill { height: 100%; border-radius: 999px; transition: width 0.25s ease; display: flex; align-items: center; padding-left: 10px; font-size: 0.75rem; font-family: var(--font-mono); font-weight: 700; color: #ffffff; }",
      ".h2-param-list { margin: 6px 0 0; padding-left: 18px; display: flex; flex-direction: column; gap: 6px; font-size: 0.92rem; }",
      ".h2-line-badge { font-family: var(--font-mono); font-size: 0.8rem; background: var(--primary-light); color: var(--primary); padding: 2px 8px; border-radius: 6px; font-weight: 700; }"
    ].join("\n");
    document.head.appendChild(style);
  }

  // ---------------------------------------------------------------------------
  // 1. #h2-json-lab : Interactive JSON & ArduinoJson v7 Playground
  // ---------------------------------------------------------------------------

  var JSON_PRESETS = [
    {
      id: "valid-compact",
      label: "1) Valid JSON",
      payload: '{"mode":"fast"}',
      note: "รูปแบบมาตรฐานที่ถูกต้องทั้งโครงสร้าง ชนิดข้อมูล (string) และค่าที่รองรับ"
    },
    {
      id: "valid-spaces",
      label: "2) Valid มีช่องว่าง (ชนะ indexOf)",
      payload: '{"mode": "blink"}',
      note: "มีช่องว่างหลังเครื่องหมาย : — ถ้าเขียนโค้ดค้นหาด้วย indexOf(\"\\\"mode\\\":\\\"blink\\\"\") จะพังทันที แต่ ArduinoJson แกะได้ปกติ!"
    },
    {
      id: "bad-mode",
      label: "3) Unsupported mode (400)",
      payload: '{"mode":"turbo"}',
      note: "JSON ถูกต้องตามไวยากรณ์ แต่ค่า \"turbo\" ไม่อยู่ในรายการที่อนุญาต (off, on, blink, fast)"
    },
    {
      id: "broken-syntax",
      label: "4) Broken JSON (400)",
      payload: '{mode: "on"}',
      note: "ลืมใส่เครื่องหมายคำพูดคู่ \"...\" รอบชื่อคีย์ mode ทำให้ผิดกฎไวยากรณ์ JSON"
    },
    {
      id: "wrong-type",
      label: "5) Wrong type (400)",
      payload: '{"mode": 123}',
      note: "ใส่ค่า 123 เป็นตัวเลขแทนที่จะเป็นข้อความ (string) ฟังก์ชัน req[\"mode\"].is<const char*>() จะปฏิเสธทันที"
    }
  ];

  var ALLOWED_MODES = ["off", "on", "blink", "fast"];

  function evaluateArduinoJsonV7(rawText) {
    var trimmed = String(rawText == null ? "" : rawText).trim();
    var steps = [];
    var status = 200;
    var responseObj = null;
    var summary = "";

    // Step 1: server.hasArg("plain")
    if (!trimmed.length) {
      steps.push({
        state: "fail",
        code: 'server.hasArg("plain") == false',
        title: "ด่านที่ 1: ตรวจสอบว่ามี Request Body หรือไม่",
        detail: "ไม่พบข้อมูลใน Body (ว่างเปล่า) จึงหยุดทำงานและตอบ 400 Bad Request"
      });
      steps.push({ state: "skip", code: "deserializeJson(req, body)", title: "ด่านที่ 2: แกะโครงสร้าง JSON", detail: "ข้าม (ไม่ผ่านด่านที่ 1)" });
      steps.push({ state: "skip", code: 'req["mode"].is<const char*>()', title: "ด่านที่ 3: ตรวจสอบคีย์ \"mode\" และชนิด String", detail: "ข้าม" });
      steps.push({ state: "skip", code: "Whitelist: off / on / blink / fast", title: "ด่านที่ 4: ตรวจสอบค่าโหมดที่รองรับ", detail: "ข้าม" });
      return {
        status: 400,
        responseJson: JSON.stringify({ error: "Missing JSON body" }),
        steps: steps,
        summary: "คำขอไม่มีเนื้อหา JSON แนบมาด้วย (เช่น กดส่ง Body ว่าง)"
      };
    }

    steps.push({
      state: "pass",
      code: 'server.hasArg("plain") == true',
      title: "ด่านที่ 1: พบ Request Body",
      detail: "ได้รับข้อความความยาว " + byteLengthUtf8(rawText) + " bytes"
    });

    // Step 2: deserializeJson(req, body)
    var parsed;
    var parseOk = false;
    var parseErrMsg = "";
    try {
      parsed = JSON.parse(rawText);
      parseOk = true;
    } catch (err) {
      parseErrMsg = err && err.message ? err.message : "Syntax error";
    }

    if (!parseOk) {
      steps.push({
        state: "fail",
        code: "DeserializationError parseErr = deserializeJson(req, body); // != Ok",
        title: "ด่านที่ 2: แกะโครงสร้าง JSON ไม่สำเร็จ (InvalidInput)",
        detail: "JSON ผิดไวยากรณ์ (" + parseErrMsg + ") — ใน JSON ชื่อ Key และข้อความต้องครอบด้วย \"...\" และห้ามมีลูกน้ำเกินท้ายรายการ"
      });
      steps.push({ state: "skip", code: 'req["mode"].is<const char*>()', title: "ด่านที่ 3: ตรวจสอบคีย์ \"mode\" และชนิด String", detail: "ข้าม (JSON พังตั้งแต่ด่าน 2)" });
      steps.push({ state: "skip", code: "Whitelist: off / on / blink / fast", title: "ด่านที่ 4: ตรวจสอบค่าโหมดที่รองรับ", detail: "ข้าม" });
      return {
        status: 400,
        responseJson: JSON.stringify({ error: "Invalid JSON or missing 'mode'" }),
        steps: steps,
        summary: "ArduinoJson ตรวจพบไวยากรณ์ผิดพลาดตั้งแต่ขั้นตอน deserializeJson() จึงปฏิเสธคำขอด้วย 400 Bad Request"
      };
    }

    var hasSpacesDemo = rawText.indexOf(": ") >= 0 || rawText.indexOf(" :") >= 0 || rawText.indexOf("\n") >= 0;
    steps.push({
      state: "pass",
      code: "deserializeJson(req, body) == DeserializationError::Ok",
      title: "ด่านที่ 2: แกะโครงสร้าง JSON สำเร็จ",
      detail: hasSpacesDemo
        ? "สังเกตว่ามีช่องว่างหรือขึ้นบรรทัดใหม่ แต่ ArduinoJson แกะได้อย่างแม่นยำ (ต่างจากการใช้ String.indexOf() แบบดิบๆ ที่พังง่ายมาก)"
        : "โครงสร้าง JSON ถูกต้องครบถ้วน พร้อมให้โค้ดอ่านค่าตามชื่อคีย์ได้ทันที"
    });

    // Step 3: !req["mode"].is<const char*>()
    var isObject = parsed !== null && typeof parsed === "object" && !Array.isArray(parsed);
    var hasModeKey = isObject && Object.prototype.hasOwnProperty.call(parsed, "mode");
    var isStringMode = hasModeKey && typeof parsed.mode === "string";

    if (!isStringMode) {
      var foundDesc = !isObject
        ? "ข้อมูลชั้นนอกไม่ใช่ JSON Object { ... }"
        : (!hasModeKey
          ? "ไม่พบคีย์ชื่อ \"mode\" ภายใน Object"
          : "พบคีย์ \"mode\" แต่ค่าเป็นชนิด " + (parsed.mode === null ? "null" : typeof parsed.mode) + " (ไม่ใช่ string)");
      steps.push({
        state: "fail",
        code: '!req["mode"].is<const char*>() == true',
        title: "ด่านที่ 3: ไม่พบ \"mode\" หรือชนิดข้อมูลไม่ใช่ String",
        detail: foundDesc + " — โค้ดจึงไม่ยอมแปลงค่าต่อและส่ง 400 Bad Request"
      });
      steps.push({ state: "skip", code: "Whitelist: off / on / blink / fast", title: "ด่านที่ 4: ตรวจสอบค่าโหมดที่รองรับ", detail: "ข้าม (ไม่ผ่านการตรวจชนิดข้อมูล)" });
      return {
        status: 400,
        responseJson: JSON.stringify({ error: "Invalid JSON or missing 'mode'" }),
        steps: steps,
        summary: "แม้ไวยากรณ์ JSON จะถูก แต่ขาดคีย์ \"mode\" หรือส่งค่าที่ไม่ใช่ข้อความ (เช่น ตัวเลข 123) ด่านตรวจชนิดข้อมูลจึงบล็อกไว้"
      };
    }

    var modeVal = parsed.mode;
    steps.push({
      state: "pass",
      code: 'req["mode"].is<const char*>() == true  ->  mode = "' + modeVal + '"',
      title: "ด่านที่ 3: พบคีย์ \"mode\" และเป็น String ถูกต้อง",
      detail: "อ่านค่าออกมาเป็น String mode = \"" + modeVal + "\""
    });

    // Step 4: Whitelist check
    if (ALLOWED_MODES.indexOf(modeVal) < 0) {
      steps.push({
        state: "fail",
        code: 'mode != "off" && mode != "on" && mode != "blink" && mode != "fast"',
        title: "ด่านที่ 4: ค่า \"" + modeVal + "\" ไม่อยู่ในรายการที่รองรับ",
        detail: "ESP32 รองรับเฉพาะ 4 ค่าคือ off, on, blink, fast เพื่อป้องกันสถานะแปลกปลอม"
      });
      return {
        status: 400,
        responseJson: JSON.stringify({ error: "Unsupported mode. Use: off, on, blink, fast" }),
        steps: steps,
        summary: "โครงสร้างและชนิดข้อมูลถูกต้อง แต่ค่า \"" + modeVal + "\" ไม่อยู่ใน Whitelist จึงตอบ 400 Bad Request"
      };
    }

    steps.push({
      state: "pass",
      code: 'ledMode = "' + modeVal + '"; sendJson(200, res);',
      title: "ด่านที่ 4: ผ่าน Whitelist! อัปเดต ledMode และส่ง 200 OK",
      detail: "อัปเดตตัวแปร ledMode = \"" + modeVal + "\" และสร้าง JsonDocument ตอบกลับสำเร็จ"
    });

    status = 200;
    responseObj = { status: "ok", mode: modeVal };
    summary = "ผ่านครบทั้ง 4 ด่านใน handlePostLed() — บอร์ด ESP32 เปลี่ยนโหมดเป็น \"" + modeVal + "\" ทันที!";

    return {
      status: status,
      responseJson: JSON.stringify(responseObj),
      steps: steps,
      summary: summary
    };
  }

  function initJsonLab() {
    var root = document.getElementById("h2-json-lab");
    if (!root) return;

    root.innerHTML = [
      '<div class="card-header">',
      '  <div>',
      '    <span class="pill pill-teal">กิจกรรมที่ 2.1 &bull; JSON &amp; ArduinoJson v7 Playground</span>',
      '    <h3>ทดลองแกะและตรวจสอบ JSON แบบเดียวกับ <code>handlePostLed()</code></h3>',
      '    <p class="card-desc">ลองกดเลือกตัวอย่างด้านล่าง หรือแก้ข้อความ JSON ด้วยตัวเอง แล้วกด <strong>Parse ด้วย ArduinoJson v7</strong> เพื่อดูผลลัพธ์ทีละด่าน</p>',
      '  </div>',
      '</div>',
      '<div class="h2-btn-row" id="h2-json-presets"></div>',
      '<div class="grid-2">',
      '  <div>',
      '    <label for="h2-json-input" style="display:block;font-weight:700;margin-bottom:6px;">Request Body ที่ส่งเข้า <code>POST /api/led</code></label>',
      '    <textarea id="h2-json-input" class="h2-textarea" spellcheck="false"></textarea>',
      '    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:10px;flex-wrap:wrap;">',
      '      <button type="button" class="btn btn-primary" id="h2-btn-parse-json">Parse ด้วย ArduinoJson v7</button>',
      '      <span id="h2-json-preset-note" style="font-size:0.86rem;color:var(--text-muted);"></span>',
      '    </div>',
      '    <div class="callout callout-amber" style="margin-top:12px;font-size:0.88rem;">',
      '      <strong>ทำไมห้ามใช้ <code>body.indexOf("\\"mode\\":\\"blink\\"")</code>?</strong><br>',
      '      ลองกดปุ่ม <strong>2) Valid มีช่องว่าง</strong> ดู! แค่มีเว้นวรรคหลัง <code>:</code> เพียง 1 เคาะ การค้นหาข้อความแบบ <code>indexOf()</code> ก็พังแล้ว แต่ <code>deserializeJson()</code> จัดการได้สมบูรณ์',
      '    </div>',
      '    <div class="callout" style="margin-top:10px;font-size:0.84rem;">',
      '      <strong>คำศัพท์ C++ ที่เห็นใน 4 ด่านนี้:</strong>',
      '      <ul style="margin:6px 0 0;padding-left:18px;display:flex;flex-direction:column;gap:4px;">',
      '        <li><code>server.hasArg("plain")</code> : ตรวจว่า Client ส่งเนื้อหา Body ดิบๆ แนบมาในคำขอ POST ด้วยหรือไม่ (ถ้าไม่มีเลยจะเป็น <code>false</code>)</li>',
      '        <li><code>DeserializationError</code> : ชนิดตัวแปรเก็บผลลัพธ์จาก <code>deserializeJson()</code> ถ้าแกะ JSON สำเร็จจะได้ <code>Ok</code> แต่ถ้า JSON พังจะได้รหัส Error</li>',
      '        <li><code>.is&lt;const char*&gt;()</code> : ตรวจว่าค่าของคีย์นั้นเป็นชนิดข้อความ (String) จริงๆ ป้องกันกรณีส่งตัวเลข (เช่น <code>123</code>) หรือ <code>null</code> เข้ามา</li>',
      '        <li><strong>ทำไม <code>indexOf("\\"mode\\":\\"blink\\"")</code> ถึงพังเมื่อมีช่องว่าง?</strong> เพราะ <code>indexOf()</code> เทียบตัวอักษรตรงๆ แบบเป๊ะทุกช่องไฟ ถ้ามีเว้นวรรคเป็น <code>{"mode": "blink"}</code> ก็หาไม่เจอแล้ว ต่างจาก <code>ArduinoJson</code> ที่เข้าใจไวยากรณ์ JSON จริง</li>',
      '      </ul>',
      '    </div>',
      '  </div>',
      '  <div id="h2-json-result"></div>',
      '</div>'
    ].join("");

    var presetsEl = document.getElementById("h2-json-presets");
    var inputEl = document.getElementById("h2-json-input");
    var parseBtn = document.getElementById("h2-btn-parse-json");
    var noteEl = document.getElementById("h2-json-preset-note");
    var resultEl = document.getElementById("h2-json-result");

    var activePresetId = JSON_PRESETS[0].id;
    inputEl.value = JSON_PRESETS[0].payload;
    noteEl.textContent = JSON_PRESETS[0].note;

    function renderPresetButtons() {
      presetsEl.innerHTML = JSON_PRESETS.map(function (p) {
        var cls = p.id === activePresetId ? "btn btn-sm active-toggle" : "btn btn-sm btn-outline";
        return '<button type="button" class="' + cls + '" data-preset="' + escapeHtml(p.id) + '">' + escapeHtml(p.label) + "</button>";
      }).join("");
    }

    function runEvaluation() {
      var res = evaluateArduinoJsonV7(inputEl.value);
      var statusBadge = res.status === 200
        ? '<span class="pill pill-green">HTTP/1.1 200 OK</span>'
        : '<span class="pill pill-red">HTTP/1.1 400 Bad Request</span>';

      var stepsHtml = res.steps.map(function (st) {
        return [
          '<div class="h2-step-card ' + st.state + '">',
          '  <div style="font-weight:700;font-size:0.9rem;">' + escapeHtml(st.title) + "</div>",
          '  <div style="font-family:var(--font-mono);font-size:0.78rem;color:var(--primary);margin:2px 0;">' + escapeHtml(st.code) + "</div>",
          '  <div style="font-size:0.86rem;color:var(--text-muted);">' + escapeHtml(st.detail) + "</div>",
          "</div>"
        ].join("");
      }).join("");

      resultEl.innerHTML = [
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap;">',
        '  <strong>ผลการประเมินฝั่ง ESP32 (<code>handlePostLed()</code>)</strong>',
        '  ' + statusBadge,
        "</div>",
        stepsHtml,
        '<div style="font-weight:700;font-size:0.86rem;margin:8px 0 4px;">HTTP JSON Output ที่ส่งกลับให้ Client:</div>',
        '<pre class="http-box" style="margin:0 0 8px;">' + escapeHtml(res.responseJson) + "</pre>",
        '<div class="callout ' + (res.status === 200 ? "callout-teal" : "callout-red") + '" style="padding:10px 12px;font-size:0.88rem;">' +
          escapeHtml(res.summary) +
        "</div>"
      ].join("");
    }

    presetsEl.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-preset]");
      if (!btn) return;
      var pid = btn.getAttribute("data-preset");
      for (var i = 0; i < JSON_PRESETS.length; i++) {
        if (JSON_PRESETS[i].id === pid) {
          activePresetId = pid;
          inputEl.value = JSON_PRESETS[i].payload;
          noteEl.textContent = JSON_PRESETS[i].note;
          break;
        }
      }
      renderPresetButtons();
      runEvaluation();
    });

    inputEl.addEventListener("input", function () {
      activePresetId = "";
      noteEl.textContent = "แก้ไขข้อความเอง — กด Parse ด้วย ArduinoJson v7 เพื่อดูผล";
      renderPresetButtons();
    });

    parseBtn.addEventListener("click", runEvaluation);

    renderPresetButtons();
    runEvaluation();
  }

  // ---------------------------------------------------------------------------
  // 2. #h2-esp32-sim : Virtual NodeMCU-32S Board + 3-in-1 REST API Client
  // ---------------------------------------------------------------------------

  var h2LedTimer = null;
  var h2PollTimer = null;

  var SIMULATED_HTML_DASHBOARD = [
    "<!DOCTYPE html>",
    "<html>",
    "<head>",
    '  <meta charset="UTF-8">',
    '  <meta name="viewport" content="width=device-width, initial-scale=1">',
    "  <title>ESP32 REST API Dashboard</title>",
    "  <style>",
    "    body { font-family: sans-serif; max-width: 420px; margin: 30px auto; text-align: center; }",
    "    .card { border: 1px solid #ddd; border-radius: 10px; padding: 16px; margin-bottom: 16px; }",
    "    button { padding: 10px 14px; margin: 4px; border-radius: 6px; border: 1px solid #888; cursor: pointer; }",
    "  </style>",
    "</head>",
    "<body>",
    "  <h2>ESP32 IoT Dashboard</h2>",
    '  <div class="card">',
    "    <h3>Sensor (Potentiometer)</h3>",
    '    <p>Raw: <b id="raw">--</b> | Voltage: <b id="volt">--</b> V</p>',
    "  </div>",
    '  <div class="card">',
    '    <h3>Onboard LED Mode: <b id="mode">--</b></h3>',
    '    <button onclick="setLed(\'off\')">OFF</button>',
    '    <button onclick="setLed(\'on\')">ON</button>',
    '    <button onclick="setLed(\'blink\')">BLINK</button>',
    '    <button onclick="setLed(\'fast\')">FAST</button>',
    "  </div>",
    "  <script>",
    "    async function loadSensor() {",
    "      const res = await fetch('/api/sensor');",
    "      const data = await res.json();",
    "      document.getElementById('raw').textContent = data.raw;",
    "      document.getElementById('volt').textContent = data.voltage.toFixed(2);",
    "    }",
    "    async function loadLed() {",
    "      const res = await fetch('/api/led');",
    "      const data = await res.json();",
    "      document.getElementById('mode').textContent = data.mode.toUpperCase();",
    "    }",
    "    async function setLed(mode) {",
    "      const res = await fetch('/api/led', {",
    "        method: 'POST',",
    "        headers: { 'Content-Type': 'application/json' },",
    "        body: JSON.stringify({ mode: mode })",
    "      });",
    "      const data = await res.json();",
    "      document.getElementById('mode').textContent = data.mode.toUpperCase();",
    "    }",
    "    loadSensor(); loadLed();",
    "    setInterval(loadSensor, 1000);",
    "  </script>",
    "</body>",
    "</html>"
  ].join("\n");

  var HTML_DASHBOARD_BYTES = byteLengthUtf8(SIMULATED_HTML_DASHBOARD);

  function buildCurlCommand(method, endpoint, bodyText) {
    var cleanMethod = String(method || "GET").toUpperCase();
    var cleanEndpoint = String(endpoint || "/api/sensor").trim();
    if (cleanEndpoint.charAt(0) !== "/") {
      cleanEndpoint = "/" + cleanEndpoint;
    }
    var url = "http://192.168.1.45" + cleanEndpoint;
    if (cleanMethod === "GET") {
      return "curl.exe -i " + url;
    }
    var compactBody = String(bodyText || "").replace(/\r?\n/g, " ").trim();
    var escapedBody = compactBody.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
    return 'curl.exe -i -X POST ' + url + ' -H "Content-Type: application/json" -d "' + escapedBody + '"';
  }

  function initEsp32Sim() {
    var root = document.getElementById("h2-esp32-sim");
    if (!root) return;

    if (h2LedTimer) {
      clearInterval(h2LedTimer);
      h2LedTimer = null;
    }
    if (h2PollTimer) {
      clearInterval(h2PollTimer);
      h2PollTimer = null;
    }

    var state = {
      potRaw: 2048,
      ledMode: "off",
      ledPinState: false,
      lastBlinkMs: Date.now(),
      autoPoll: true,
      activeTab: "dashboard",
      dashRaw: 2048,
      dashVolt: 1.65,
      dashMode: "off",
      postmanMethod: "POST",
      postmanEndpoint: "/api/led",
      postmanBody: '{"mode":"fast"}',
      lastHttpExchange: null,
      serialLogs: [
        "[WIFI] Connecting to YOUR_WIFI_NAME....",
        "[WIFI] Ready! Open http://192.168.1.45/"
      ],
      networkLogs: [],
      nextReqId: 1
    };

    root.innerHTML = [
      '<div class="card-header">',
      '  <div>',
      '    <span class="pill pill-teal">กิจกรรมที่ 2.2 &bull; ศูนย์จำลองบอร์ด NodeMCU-32S + REST API Playground</span>',
      '    <h3>จำลอง ESP32 RESTful API Server และเครื่องมือทดสอบ 3-in-1</h3>',
      '    <p class="card-desc">ทดลองปรับ <strong>Potentiometer (GPIO 34)</strong> และสั่งงาน <strong>Onboard LED (GPIO 2)</strong> ผ่านทั้ง Web Dashboard, Postman/curl และดูทราฟฟิกจริงใน DevTools Network</p>',
      '  </div>',
      '</div>',
      '<div class="grid-1-2">',
      '  <div class="esp-board">',
      '    <div class="esp-board-top">',
      '      <div>',
      '        <strong style="font-size:1.05rem;color:#f8fafc;">NodeMCU-32S (Virtual)</strong>',
      '        <div style="font-size:0.8rem;color:#94a3b8;">WebServer(80) + ArduinoJson v7</div>',
      '      </div>',
      '      <div class="esp-chip">192.168.1.45</div>',
      '    </div>',
      '    <div class="led-indicator-wrap">',
      '      <div class="led-bulb" id="h2-led-bulb"></div>',
      '      <div style="flex:1;">',
      '        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">',
      '          <strong>Onboard LED (<code>GPIO 2</code>)</strong>',
      '          <span class="pill pill-blue" id="h2-led-mode-badge">OFF</span>',
      '        </div>',
      '        <div style="font-size:0.8rem;color:#94a3b8;margin-top:3px;">',
      '          Pin State: <span id="h2-led-pin-text" class="mono">LOW</span> &bull; <span id="h2-led-timing-text">ปิดสนิท</span>',
      '        </div>',
      '        <div style="font-size:0.74rem;color:#cbd5e1;margin-top:3px;">',
      '          <code>HIGH</code> = 3.3V (ติด), <code>LOW</code> = 0V (ดับ) &bull; 500 ms สลับติด-ดับ = 1 Hz (ครบรอบ 1 วินาที), 100 ms = 5 Hz',
      '        </div>',
      '      </div>',
      '    </div>',
      '    <div class="pot-panel">',
      '      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">',
      '        <strong>Potentiometer (<code>GPIO 34</code>)</strong>',
      '        <span style="font-size:0.8rem;color:#93c5fd;">12-bit ADC (0&ndash;4095)</span>',
      '      </div>',
      '      <input id="h2-pot-slider" type="range" min="0" max="4095" value="2048">',
      '      <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:0.94rem;margin-top:4px;">',
      '        <span>ADC Raw: <strong id="h2-board-raw" style="color:#38bdf8;">2048</strong></span>',
      '        <span>Voltage: <strong id="h2-board-volt" style="color:#4ade80;">1.65 V</strong></span>',
      '      </div>',
      '      <div class="h2-pot-presets" id="h2-pot-presets">',
      '        <button type="button" class="btn btn-sm" data-raw="0">0 (0.00 V)</button>',
      '        <button type="button" class="btn btn-sm" data-raw="1024">1024 (0.83 V)</button>',
      '        <button type="button" class="btn btn-sm" data-raw="2048">2048 (1.65 V)</button>',
      '        <button type="button" class="btn btn-sm" data-raw="4095">4095 (3.30 V)</button>',
      '      </div>',
      '    </div>',
      '    <div style="font-size:0.8rem;color:#94a3b8;margin-bottom:4px;">Serial Monitor (115200 baud)</div>',
      '    <div class="serial-monitor" id="h2-serial-monitor"></div>',
      '  </div>',
      '  <div>',
      '    <div class="subtab-bar" id="h2-client-subtabs">',
      '      <button type="button" class="btn btn-sm active-toggle" data-subtab="dashboard">1. Web Dashboard (GET /)</button>',
      '      <button type="button" class="btn btn-sm btn-outline" data-subtab="postman">2. Postman / curl.exe Tester</button>',
      '      <button type="button" class="btn btn-sm btn-outline" data-subtab="network">3. DevTools Network (F12) <span id="h2-net-count-badge" class="pill pill-blue" style="margin-left:4px;">0</span></button>',
      '    </div>',
      '    <div id="h2-subtab-dashboard"></div>',
      '    <div id="h2-subtab-postman" style="display:none;"></div>',
      '    <div id="h2-subtab-network" style="display:none;"></div>',
      '  </div>',
      '</div>'
    ].join("");

    var ledBulbEl = document.getElementById("h2-led-bulb");
    var ledModeBadgeEl = document.getElementById("h2-led-mode-badge");
    var ledPinTextEl = document.getElementById("h2-led-pin-text");
    var ledTimingTextEl = document.getElementById("h2-led-timing-text");
    var potSliderEl = document.getElementById("h2-pot-slider");
    var boardRawEl = document.getElementById("h2-board-raw");
    var boardVoltEl = document.getElementById("h2-board-volt");
    var potPresetsEl = document.getElementById("h2-pot-presets");
    var serialEl = document.getElementById("h2-serial-monitor");
    var subtabBarEl = document.getElementById("h2-client-subtabs");
    var netCountBadgeEl = document.getElementById("h2-net-count-badge");

    var dashPaneEl = document.getElementById("h2-subtab-dashboard");
    var postmanPaneEl = document.getElementById("h2-subtab-postman");
    var networkPaneEl = document.getElementById("h2-subtab-network");

    function pushSerial(line) {
      state.serialLogs.push(line);
      if (state.serialLogs.length > 80) {
        state.serialLogs = state.serialLogs.slice(state.serialLogs.length - 80);
      }
      serialEl.textContent = state.serialLogs.join("\n");
      serialEl.scrollTop = serialEl.scrollHeight;
    }

    function applyLedDom() {
      if (state.ledPinState) {
        ledBulbEl.classList.add("on");
      } else {
        ledBulbEl.classList.remove("on");
      }
      ledPinTextEl.textContent = state.ledPinState ? "HIGH" : "LOW";

      var modeUpper = state.ledMode.toUpperCase();
      ledModeBadgeEl.textContent = modeUpper;
      ledModeBadgeEl.className = "pill " + (
        state.ledMode === "off"
          ? "pill-blue"
          : (state.ledMode === "on" ? "pill-green" : (state.ledMode === "blink" ? "pill-amber" : "pill-teal"))
      );

      var timingDesc = "ปิดสนิท";
      if (state.ledMode === "on") timingDesc = "ติดค้างตลอด (HIGH)";
      else if (state.ledMode === "blink") timingDesc = "สลับทุก 500 ms (1 Hz)";
      else if (state.ledMode === "fast") timingDesc = "สลับทุก 100 ms (5 Hz)";
      ledTimingTextEl.textContent = timingDesc;
    }

    function updateLedTick() {
      if (state.ledMode === "off") {
        if (state.ledPinState !== false) {
          state.ledPinState = false;
        }
        applyLedDom();
        return;
      }
      if (state.ledMode === "on") {
        if (state.ledPinState !== true) {
          state.ledPinState = true;
        }
        applyLedDom();
        return;
      }
      var interval = state.ledMode === "fast" ? 100 : 500;
      var now = Date.now();
      if (now - state.lastBlinkMs >= interval) {
        state.lastBlinkMs = now;
        state.ledPinState = !state.ledPinState;
        applyLedDom();
      }
    }

    function renderBoardPot() {
      var volt = (state.potRaw * (3.3 / 4095.0)).toFixed(2);
      potSliderEl.value = String(state.potRaw);
      boardRawEl.textContent = String(state.potRaw);
      boardVoltEl.textContent = volt + " V";
    }

    // Virtual ESP32 WebServer Request Router (mirrors listing2Code)
    function handleApiRequest(source, method, endpoint, rawBody) {
      var cleanMethod = String(method || "GET").toUpperCase();
      var cleanUri = String(endpoint || "/").trim();
      if (!cleanUri) cleanUri = "/";
      if (cleanUri.charAt(0) !== "/") cleanUri = "/" + cleanUri;

      var statusCode = 200;
      var statusText = "OK";
      var contentType = "application/json";
      var bodyOut = "";
      var headersOut = [
        "Content-Type: application/json",
        "Access-Control-Allow-Origin: *"
      ];

      if (cleanMethod === "GET" && cleanUri === "/") {
        statusCode = 200;
        statusText = "OK";
        contentType = "text/html";
        bodyOut = SIMULATED_HTML_DASHBOARD;
        headersOut = [
          "Content-Type: text/html; charset=utf-8",
          "Content-Length: " + byteLengthUtf8(bodyOut),
          "Connection: close"
        ];
        pushSerial("[HTTP] (" + source + ") GET / -> 200 OK (" + byteLengthUtf8(bodyOut) + " B HTML)");
      } else if (cleanMethod === "GET" && cleanUri === "/api/sensor") {
        var raw = state.potRaw;
        var volt = Math.round((raw * (3.3 / 4095.0)) * 100) / 100;
        bodyOut = JSON.stringify({ raw: raw, voltage: volt });
        headersOut.push("Content-Length: " + byteLengthUtf8(bodyOut));
        headersOut.push("Connection: close");
        pushSerial("[API]  (" + source + ") GET /api/sensor -> 200 " + bodyOut);
      } else if (cleanMethod === "GET" && cleanUri === "/api/led") {
        bodyOut = JSON.stringify({ mode: state.ledMode });
        headersOut.push("Content-Length: " + byteLengthUtf8(bodyOut));
        headersOut.push("Connection: close");
        pushSerial("[API]  (" + source + ") GET /api/led -> 200 " + bodyOut);
      } else if (cleanMethod === "POST" && cleanUri === "/api/led") {
        var evalRes = evaluateArduinoJsonV7(rawBody == null ? "" : rawBody);
        statusCode = evalRes.status;
        statusText = statusCode === 200 ? "OK" : "Bad Request";
        bodyOut = evalRes.responseJson;
        headersOut.push("Content-Length: " + byteLengthUtf8(bodyOut));
        headersOut.push("Connection: close");

        if (statusCode === 200) {
          var parsedOk = JSON.parse(bodyOut);
          state.ledMode = parsedOk.mode;
          state.dashMode = state.ledMode;
          state.lastBlinkMs = Date.now();
          if (state.ledMode === "blink" || state.ledMode === "fast") {
            state.ledPinState = true;
          }
          updateLedTick();
          pushSerial("[LED]  (" + source + ") POST /api/led -> 200 mode=" + state.ledMode);
        } else {
          pushSerial("[ERR]  (" + source + ") POST /api/led -> 400 " + bodyOut);
        }
      } else {
        statusCode = 404;
        statusText = "Not Found";
        bodyOut = JSON.stringify({ error: "Endpoint not found", uri: cleanUri });
        headersOut.push("Content-Length: " + byteLengthUtf8(bodyOut));
        headersOut.push("Connection: close");
        pushSerial("[404]  (" + source + ") " + cleanMethod + " " + cleanUri + " -> 404 Not Found");
      }

      var sizeBytes = byteLengthUtf8(bodyOut);
      state.networkLogs.push({
        id: state.nextReqId++,
        source: source,
        method: cleanMethod,
        endpoint: cleanUri,
        status: statusCode,
        statusText: statusText,
        contentType: contentType,
        size: sizeBytes,
        body: bodyOut
      });
      if (state.networkLogs.length > 100) {
        state.networkLogs = state.networkLogs.slice(state.networkLogs.length - 100);
      }
      netCountBadgeEl.textContent = String(state.networkLogs.length);

      var reqLines = [cleanMethod + " " + cleanUri + " HTTP/1.1", "Host: 192.168.1.45"];
      if (cleanMethod === "POST") {
        reqLines.push("Content-Type: application/json");
        reqLines.push("Content-Length: " + byteLengthUtf8(rawBody || ""));
        reqLines.push("");
        reqLines.push(String(rawBody || ""));
      }

      var resLines = ["HTTP/1.1 " + statusCode + " " + statusText].concat(headersOut).concat(["", bodyOut]);

      return {
        status: statusCode,
        statusText: statusText,
        contentType: contentType,
        size: sizeBytes,
        body: bodyOut,
        rawRequest: reqLines.join("\n"),
        rawResponse: resLines.join("\n")
      };
    }

    // --- Subtab 1: Web Dashboard (GET /) ---
    function renderDashboardPane() {
      var modeBtns = ALLOWED_MODES.map(function (m) {
        var cls = state.dashMode === m ? "btn btn-sm active-toggle" : "btn btn-sm btn-outline";
        return '<button type="button" class="' + cls + '" data-led-cmd="' + m + '">' + m.toUpperCase() + "</button>";
      }).join("");

      var pollBtnClass = state.autoPoll ? "btn btn-sm btn-outline" : "btn btn-sm btn-teal";
      var pollBtnLabel = state.autoPoll ? "หยุดดึงค่าอัตโนมัติ (Pause Auto-Poll)" : "เปิดดึงค่าอัตโนมัติ";

      dashPaneEl.innerHTML = [
        '<div class="browser-mockup">',
        '  <div class="browser-bar">',
        '    <span style="color:#ef4444;">&bull;</span><span style="color:#f59e0b;">&bull;</span><span style="color:#22c55e;">&bull;</span>',
        '    <div class="browser-url">http://192.168.1.45/</div>',
        '    <button type="button" class="btn btn-sm btn-outline" id="h2-btn-reload-page" title="จำลองการเปิดหน้าเว็บ GET /">GET / (Reload)</button>',
        '  </div>',
        '  <div class="browser-body">',
        '    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">',
        '      <strong style="color:var(--primary);font-size:1.05rem;">ESP32 IoT Dashboard</strong>',
        '      <button type="button" class="' + pollBtnClass + '" id="h2-btn-toggle-poll">' + escapeHtml(pollBtnLabel) + "</button>",
        '    </div>',
        '    <div style="font-size:0.78rem;color:var(--text-muted);margin-bottom:10px;">',
        '      <strong>Polling</strong> คือการที่หน้าเว็บส่งคำขอ <code>GET /api/sensor</code> ไปถามบอร์ดซ้ำอัตโนมัติทุกๆ 1 วินาที เพื่ออัปเดตตัวเลขล่าสุดโดยไม่ต้องรีเฟรชหน้า',
        '    </div>',
        '    <div class="h2-dash-card">',
        '      <h4>Sensor (Potentiometer)</h4>',
        '      <div class="h2-dash-metric">Raw: <span id="h2-dash-raw">' + escapeHtml(state.dashRaw) + '</span> &nbsp;|&nbsp; Voltage: <span id="h2-dash-volt">' + escapeHtml(Number(state.dashVolt).toFixed(2)) + '</span> V</div>',
        '      <div style="font-size:0.8rem;color:var(--text-muted);margin-top:4px;">อัปเดตด้วย <code>fetch(\'/api/sensor\')</code> โดยหน้าเว็บไม่กระพริบ</div>',
        '    </div>',
        '    <div class="h2-dash-card" style="margin-bottom:0;">',
        '      <h4>Onboard LED Mode: <span id="h2-dash-mode" class="pill pill-teal">' + escapeHtml(state.dashMode.toUpperCase()) + '</span></h4>',
        '      <div id="h2-dash-led-btns" style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin-top:10px;">' + modeBtns + "</div>",
        '      <div style="font-size:0.8rem;color:var(--text-muted);margin-top:8px;">กดปุ่มเพื่อส่ง <code>POST /api/led</code> พร้อม JSON <code>{"mode":"..."}</code></div>',
        '    </div>',
        '  </div>',
        '</div>'
      ].join("");

      var togglePollBtn = document.getElementById("h2-btn-toggle-poll");
      var reloadPageBtn = document.getElementById("h2-btn-reload-page");
      var ledBtnsWrap = document.getElementById("h2-dash-led-btns");

      togglePollBtn.addEventListener("click", function () {
        state.autoPoll = !state.autoPoll;
        renderDashboardPane();
      });

      reloadPageBtn.addEventListener("click", function () {
        handleApiRequest("Dashboard", "GET", "/", "");
        dashLoadSensor();
        dashLoadLed();
        renderNetworkPane();
      });

      ledBtnsWrap.addEventListener("click", function (e) {
        var btn = e.target.closest("button[data-led-cmd]");
        if (!btn) return;
        var mode = btn.getAttribute("data-led-cmd");
        var res = handleApiRequest("Dashboard", "POST", "/api/led", JSON.stringify({ mode: mode }));
        if (res.status === 200) {
          var data = JSON.parse(res.body);
          state.dashMode = data.mode;
        }
        renderDashboardPane();
        renderNetworkPane();
      });
    }

    function updateDashboardSensorDom() {
      var rawEl = document.getElementById("h2-dash-raw");
      var voltEl = document.getElementById("h2-dash-volt");
      var modeEl = document.getElementById("h2-dash-mode");
      if (rawEl) rawEl.textContent = String(state.dashRaw);
      if (voltEl) voltEl.textContent = Number(state.dashVolt).toFixed(2);
      if (modeEl) modeEl.textContent = state.dashMode.toUpperCase();
    }

    function dashLoadSensor() {
      var res = handleApiRequest("Dashboard", "GET", "/api/sensor", "");
      if (res.status === 200) {
        var data = JSON.parse(res.body);
        state.dashRaw = data.raw;
        state.dashVolt = data.voltage;
        updateDashboardSensorDom();
      }
    }

    function dashLoadLed() {
      var res = handleApiRequest("Dashboard", "GET", "/api/led", "");
      if (res.status === 200) {
        var data = JSON.parse(res.body);
        state.dashMode = data.mode;
        updateDashboardSensorDom();
      }
    }

    // --- Subtab 2: Postman / curl.exe Tester ---
    var POSTMAN_BODY_PRESETS = [
      { label: '{"mode":"fast"}', body: '{"mode":"fast"}' },
      { label: '{"mode":"blink"}', body: '{"mode":"blink"}' },
      { label: '{"mode":"on"}', body: '{"mode":"on"}' },
      { label: '{"mode":"off"}', body: '{"mode":"off"}' },
      { label: '{"mode":"turbo"} (400)', body: '{"mode":"turbo"}' },
      { label: '{mode:"on"} (400)', body: '{mode: "on"}' }
    ];

    function renderPostmanPane() {
      var isPost = state.postmanMethod === "POST";
      var curlCmd = buildCurlCommand(state.postmanMethod, state.postmanEndpoint, state.postmanBody);

      var exchange = state.lastHttpExchange;
      var statusBadge = "";
      if (exchange) {
        var badgeCls = exchange.status === 200 ? "pill-green" : (exchange.status === 400 ? "pill-amber" : "pill-red");
        statusBadge = '<span class="pill ' + badgeCls + '">' + exchange.status + " " + escapeHtml(exchange.statusText) + " (" + exchange.size + " B)</span>";
      }

      var bodyPresetHtml = POSTMAN_BODY_PRESETS.map(function (p) {
        return '<button type="button" class="btn btn-sm btn-outline" data-pm-body="' + escapeHtml(p.body) + '">' + escapeHtml(p.label) + "</button>";
      }).join("");

      postmanPaneEl.innerHTML = [
        '<div class="concept-box">',
        '  <div style="display:flex;gap:8px;align-items:center;margin-bottom:8px;flex-wrap:wrap;">',
        '    <select id="h2-pm-method" class="h2-select">',
        '      <option value="GET"' + (!isPost ? " selected" : "") + '>GET</option>',
        '      <option value="POST"' + (isPost ? " selected" : "") + '>POST</option>',
        '    </select>',
        '    <input id="h2-pm-endpoint" class="h2-input" style="flex:1;min-width:160px;" type="text" value="' + escapeHtml(state.postmanEndpoint) + '" placeholder="/api/sensor หรือ /api/led">',
        '    <button type="button" class="btn btn-primary" id="h2-pm-send">Send Request</button>',
        '  </div>',
        '  <div class="h2-btn-row" id="h2-pm-quick-ep" style="margin-bottom:10px;">',
        '    <span style="font-size:0.82rem;color:var(--text-muted);">ทางลัด:</span>',
        '    <button type="button" class="btn btn-sm btn-outline" data-pm-ep="/api/sensor" data-pm-m="GET">GET /api/sensor</button>',
        '    <button type="button" class="btn btn-sm btn-outline" data-pm-ep="/api/led" data-pm-m="GET">GET /api/led</button>',
        '    <button type="button" class="btn btn-sm btn-outline" data-pm-ep="/api/led" data-pm-m="POST">POST /api/led</button>',
        '    <button type="button" class="btn btn-sm btn-outline" data-pm-ep="/api/unknown" data-pm-m="GET">GET /api/unknown (404)</button>',
        '  </div>',
        '  <div style="margin-bottom:10px;">',
        '    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;flex-wrap:wrap;gap:6px;">',
        '      <label for="h2-pm-body" style="font-weight:700;font-size:0.88rem;">JSON Body ' + (isPost ? "(สำหรับ POST)" : "(ปิดใช้งานเมื่อเลือก GET)") + "</label>",
        '    </div>',
        '    <textarea id="h2-pm-body" class="h2-textarea" style="min-height:66px;" spellcheck="false"' + (isPost ? "" : " disabled") + ">" + escapeHtml(state.postmanBody) + "</textarea>",
        (isPost ? '    <div class="h2-btn-row" id="h2-pm-body-presets" style="margin-top:8px;margin-bottom:0;">' + bodyPresetHtml + "</div>" : ""),
        '  </div>',
        '  <div style="margin-bottom:10px;">',
        '    <div style="font-weight:700;font-size:0.84rem;margin-bottom:4px;">คำสั่ง Windows <code>curl.exe</code> เทียบเท่า (ใช้ใน PowerShell/CMD ได้ทันที):</div>',
        '    <div class="http-box" style="display:flex;justify-content:space-between;align-items:center;gap:10px;">',
        '      <code id="h2-pm-curl-text" style="background:transparent;color:#93c5fd;padding:0;word-break:break-all;">' + escapeHtml(curlCmd) + "</code>",
        '      <button type="button" class="btn btn-sm btn-outline" id="h2-pm-copy-curl" style="flex-shrink:0;">Copy</button>',
        '    </div>',
        '    <div style="font-size:0.78rem;color:var(--text-muted);margin-top:4px;line-height:1.45;">',
        '      <strong>คำอธิบาย Flag:</strong> <code>-i</code> แสดง Headers, <code>-X POST</code> ระบุ Method, <code>-H</code> แนบ Header, <code>-d</code> แนบข้อมูล, <code>\\"</code> สำหรับเครื่องหมายคำพูดบน Windows &bull; บน PowerShell ต้องใช้ <code>curl.exe</code> (เพราะ <code>curl</code> เฉยๆ จะไปเรียก <code>Invoke-WebRequest</code> แทน)',
        '    </div>',
        '  </div>',
        '  <div class="grid-2">',
        '    <div>',
        '      <div style="font-weight:700;font-size:0.84rem;color:var(--primary);margin-bottom:4px;">HTTP Request ที่ส่งออกไป</div>',
        '      <pre class="http-box" style="margin:0;min-height:110px;">' + escapeHtml(exchange ? exchange.rawRequest : "กด Send Request เพื่อดู HTTP Request ดิบ") + "</pre>",
        '    </div>',
        '    <div>',
        '      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px;flex-wrap:wrap;">',
        '        <span style="font-weight:700;font-size:0.84rem;color:var(--teal);">HTTP Response จาก ESP32</span>',
        '        ' + statusBadge,
        '      </div>',
        '      <pre class="http-box" style="margin:0;min-height:110px;">' + escapeHtml(exchange ? exchange.rawResponse : "กด Send Request เพื่อดู HTTP Response จากบอร์ดจำลอง") + "</pre>",
        '      <div style="font-size:0.76rem;color:var(--text-muted);margin-top:4px;">',
        '        <strong>CORS:</strong> Header <code>Access-Control-Allow-Origin: *</code> อนุญาตให้เว็บหรือแอปจากแหล่งอื่นเรียก API ของ ESP32 ได้โดยไม่ถูกเบราว์เซอร์บล็อก',
        '      </div>',
        '    </div>',
        '  </div>',
        '</div>'
      ].join("");

      var methodEl = document.getElementById("h2-pm-method");
      var endpointEl = document.getElementById("h2-pm-endpoint");
      var bodyEl = document.getElementById("h2-pm-body");
      var sendBtn = document.getElementById("h2-pm-send");
      var quickEpWrap = document.getElementById("h2-pm-quick-ep");
      var bodyPresetsWrap = document.getElementById("h2-pm-body-presets");
      var curlTextEl = document.getElementById("h2-pm-curl-text");
      var copyCurlBtn = document.getElementById("h2-pm-copy-curl");

      function syncCurlPreview() {
        curlTextEl.textContent = buildCurlCommand(state.postmanMethod, state.postmanEndpoint, state.postmanBody);
      }

      methodEl.addEventListener("change", function () {
        state.postmanMethod = methodEl.value;
        renderPostmanPane();
      });

      endpointEl.addEventListener("input", function () {
        state.postmanEndpoint = endpointEl.value;
        syncCurlPreview();
      });

      if (bodyEl) {
        bodyEl.addEventListener("input", function () {
          state.postmanBody = bodyEl.value;
          syncCurlPreview();
        });
      }

      quickEpWrap.addEventListener("click", function (e) {
        var btn = e.target.closest("button[data-pm-ep]");
        if (!btn) return;
        state.postmanEndpoint = btn.getAttribute("data-pm-ep");
        state.postmanMethod = btn.getAttribute("data-pm-m");
        renderPostmanPane();
      });

      if (bodyPresetsWrap) {
        bodyPresetsWrap.addEventListener("click", function (e) {
          var btn = e.target.closest("button[data-pm-body]");
          if (!btn) return;
          state.postmanBody = btn.getAttribute("data-pm-body");
          renderPostmanPane();
        });
      }

      copyCurlBtn.addEventListener("click", function () {
        copyWithFeedback(buildCurlCommand(state.postmanMethod, state.postmanEndpoint, state.postmanBody), copyCurlBtn);
      });

      sendBtn.addEventListener("click", function () {
        state.lastHttpExchange = handleApiRequest(
          "Postman",
          state.postmanMethod,
          state.postmanEndpoint,
          state.postmanMethod === "POST" ? state.postmanBody : ""
        );
        renderDashboardPane();
        renderPostmanPane();
        renderNetworkPane();
      });
    }

    // --- Subtab 3: DevTools Network Tab (F12) ---
    function renderNetworkPane() {
      if (state.activeTab !== "network") {
        netCountBadgeEl.textContent = String(state.networkLogs.length);
        return;
      }

      var rowsHtml = state.networkLogs.slice().reverse().map(function (item) {
        var pillCls = item.status === 200 ? "pill-green" : (item.status === 400 ? "pill-amber" : "pill-red");
        return [
          "<tr>",
          "  <td>" + item.id + "</td>",
          '  <td><span class="pill ' + (item.method === "POST" ? "pill-amber" : "pill-blue") + '">' + escapeHtml(item.method) + "</span></td>",
          '  <td class="mono">' + escapeHtml(item.endpoint) + ' <small style="color:var(--text-muted);">(' + escapeHtml(item.source) + ")</small></td>",
          '  <td><span class="pill ' + pillCls + '">' + item.status + " " + escapeHtml(item.statusText) + "</span></td>",
          '  <td class="mono">' + escapeHtml(item.contentType) + "</td>",
          '  <td class="mono"><strong>' + item.size + "</strong></td>",
          "</tr>"
        ].join("");
      }).join("");

      if (!rowsHtml) {
        rowsHtml = '<tr><td colspan="6" style="text-align:center;color:var(--text-muted);">ยังไม่มีรายการ Request — ลองสลับไปกดปุ่มใน Web Dashboard หรือ Postman Tester</td></tr>';
      }

      var sampleJsonBytes = byteLengthUtf8(JSON.stringify({ raw: state.potRaw, voltage: Math.round((state.potRaw * (3.3 / 4095.0)) * 100) / 100 }));
      var savedPct = Math.round(((HTML_DASHBOARD_BYTES - sampleJsonBytes) / HTML_DASHBOARD_BYTES) * 100);
      var jsonBarPct = Math.max(3, Math.round((sampleJsonBytes / HTML_DASHBOARD_BYTES) * 100));

      networkPaneEl.innerHTML = [
        '<div class="concept-box">',
        '  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">',
        '    <div>',
        '      <strong>DevTools Network Log (จำลองแท็บ Network เมื่อกด F12)</strong>',
        '      <div style="font-size:0.82rem;color:var(--text-muted);">บันทึกทุก Request จากทั้ง Web Dashboard (Auto-Poll / ปุ่ม LED) และ Postman Tester</div>',
        '      <div style="font-size:0.78rem;color:var(--primary);margin-top:2px;">ทิปใช้งานจริง: บน Chrome/Edge จริง กด <code>F12</code> (หรือคลิกขวา &rarr; Inspect) &rarr; แท็บ <strong>Network</strong> &rarr; กรอง <strong>Fetch/XHR</strong></div>',
        '    </div>',
        '    <div style="display:flex;gap:6px;flex-wrap:wrap;">',
        '      <button type="button" class="btn btn-sm btn-outline" id="h2-net-sim-html">จำลอง GET / (HTML)</button>',
        '      <button type="button" class="btn btn-sm btn-danger" id="h2-net-clear">Clear Log</button>',
        '    </div>',
        '  </div>',
        '  <div class="h2-net-scroll">',
        '    <table class="data-table">',
        '      <thead><tr><th>#</th><th>Method</th><th>Endpoint</th><th>Status</th><th>Content-Type</th><th>Size (B)</th></tr></thead>',
        '      <tbody>' + rowsHtml + "</tbody>",
        '    </table>',
        '  </div>',
        '  <div class="callout callout-teal" style="margin-top:12px;">',
        '    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:6px;">',
        '      <strong>เปรียบเทียบปริมาณข้อมูล: HTML (<code>/</code>) vs JSON (<code>/api/sensor</code>)</strong>',
        '      <span class="pill pill-green">ประหยัดข้อมูล ~' + savedPct + "%</span>",
        '    </div>',
        '    <div style="font-size:0.84rem;"><code>GET /</code> (ส่งหน้าเว็บ HTML ทั้งหน้า): <strong>~' + HTML_DASHBOARD_BYTES.toLocaleString() + " B</strong></div>",
        '    <div class="h2-bw-track"><div class="h2-bw-fill" style="width:100%;background:var(--amber);">' + HTML_DASHBOARD_BYTES + " B</div></div>",
        '    <div style="font-size:0.84rem;"><code>GET /api/sensor</code> (ส่งเฉพาะข้อมูล JSON): <strong>~' + sampleJsonBytes + " B</strong></div>",
        '    <div class="h2-bw-track"><div class="h2-bw-fill" style="width:' + jsonBarPct + '%;background:var(--teal);min-width:54px;">' + sampleJsonBytes + " B</div></div>",
        '    <div style="font-size:0.82rem;color:var(--text-muted);margin-top:4px;">',
        '      ถ้าดึงข้อมูลทุก 1 วินาทีเป็นเวลา 1 นาที (60 ครั้ง): โหลด HTML ใหม่ทั้งหน้าใช้ ~' + ((HTML_DASHBOARD_BYTES * 60) / 1024).toFixed(1) + ' KB แต่ REST API JSON ใช้เพียง ~' + ((sampleJsonBytes * 60) / 1024).toFixed(1) + " KB!",
        '    </div>',
        '  </div>',
        '</div>'
      ].join("");

      document.getElementById("h2-net-clear").addEventListener("click", function () {
        state.networkLogs = [];
        state.nextReqId = 1;
        renderNetworkPane();
      });

      document.getElementById("h2-net-sim-html").addEventListener("click", function () {
        handleApiRequest("Browser", "GET", "/", "");
        renderNetworkPane();
      });
    }

    function switchClientTab(tabKey) {
      state.activeTab = tabKey;
      var btns = subtabBarEl.querySelectorAll("button[data-subtab]");
      for (var i = 0; i < btns.length; i++) {
        var key = btns[i].getAttribute("data-subtab");
        if (key === tabKey) {
          btns[i].classList.add("active-toggle");
          btns[i].classList.remove("btn-outline");
        } else {
          btns[i].classList.remove("active-toggle");
          btns[i].classList.add("btn-outline");
        }
      }
      dashPaneEl.style.display = tabKey === "dashboard" ? "block" : "none";
      postmanPaneEl.style.display = tabKey === "postman" ? "block" : "none";
      networkPaneEl.style.display = tabKey === "network" ? "block" : "none";

      if (tabKey === "dashboard") renderDashboardPane();
      if (tabKey === "postman") renderPostmanPane();
      if (tabKey === "network") renderNetworkPane();
    }

    // Bind board hardware controls
    potSliderEl.addEventListener("input", function () {
      state.potRaw = parseInt(potSliderEl.value, 10) || 0;
      renderBoardPot();
    });

    potPresetsEl.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-raw]");
      if (!btn) return;
      state.potRaw = parseInt(btn.getAttribute("data-raw"), 10) || 0;
      renderBoardPot();
    });

    subtabBarEl.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-subtab]");
      if (!btn) return;
      switchClientTab(btn.getAttribute("data-subtab"));
    });

    // Initial state render & initial dashboard fetch (mirrors loadSensor(); loadLed();)
    renderBoardPot();
    applyLedDom();
    dashLoadSensor();
    dashLoadLed();
    switchClientTab("dashboard");

    // Non-blocking LED update loop (mirrors loop() -> updateLed())
    h2LedTimer = setInterval(updateLedTick, 50);

    // Dashboard 1000 ms Auto-Poll (mirrors setInterval(loadSensor, 1000))
    // Only ticks while Hour 2 panel is visible (or if panel-hour2 wrapper does not exist)
    h2PollTimer = setInterval(function () {
      if (!state.autoPoll) return;
      var hour2Panel = document.getElementById("panel-hour2");
      if (hour2Panel && !hour2Panel.classList.contains("active")) return;
      dashLoadSensor();
      if (state.activeTab === "network") {
        renderNetworkPane();
      }
    }, 1000);
  }

  // ---------------------------------------------------------------------------
  // 3. #h2-code-walkthrough : Interactive Walkthrough of Listing 2
  // ---------------------------------------------------------------------------

  function normalizeWalkthrough(rawList) {
    var list = Array.isArray(rawList) ? rawList : [];
    return list.map(function (item, idx) {
      var start = 1;
      var end = 1;
      if (Array.isArray(item.lines) && item.lines.length >= 1) {
        start = Number(item.lines[0]) || 1;
        end = Number(item.lines[1] != null ? item.lines[1] : item.lines[0]) || start;
      }
      var rawParams = item.params || [];
      var params = Array.isArray(rawParams) ? rawParams.map(function (p) {
        return { name: p.name || "", desc: p.desc || "" };
      }) : [];
      return {
        index: idx,
        chipLabel: item.label || item.title || ("หัวข้อที่ " + (idx + 1)),
        title: item.title || item.label || ("หัวข้อที่ " + (idx + 1)),
        startLine: start,
        endLine: end,
        explain: item.summary || item.explain || "",
        params: params
      };
    });
  }

  function initCodeWalkthrough() {
    var root = document.getElementById("h2-code-walkthrough");
    if (!root) return;

    var data = window.Lab03Data || {};
    var codeText = String(data.listing2Code || "").replace(/\r\n/g, "\n");
    var codeLines = codeText.split("\n");
    var walkthrough = normalizeWalkthrough(data.listing2Walkthrough);

    var selectedIdx = 0;
    var clickedLine = walkthrough[0] ? walkthrough[0].startLine : 1;

    var codeShellHtml = typeof data.buildCodeShell === "function"
      ? data.buildCodeShell({
          id: "h2-code-lines",
          title: "Lab03_Part2_REST_API.ino (" + codeLines.length + " บรรทัด)",
          code: codeText,
          showCopy: false
        })
      : (
        '<div class="code-shell">' +
          '<div class="code-toolbar"><span>Lab03_Part2_REST_API.ino (' + codeLines.length + ' บรรทัด)</span></div>' +
          '<div class="code-lines" id="h2-code-lines">' +
            codeLines.map(function (lineText, i) {
              var ln = i + 1;
              return '<div class="code-line" data-line="' + ln + '"><span class="code-ln">' + ln + '</span><span class="code-text">' + (lineText.length ? escapeHtml(lineText) : " ") + "</span></div>";
            }).join("") +
          "</div>" +
        "</div>"
      );

    root.innerHTML = [
      '<div class="card-header">',
      '  <div>',
      '    <span class="pill pill-purple">กิจกรรมที่ 2.3 &bull; เจาะลึกโค้ด Listing 2 ทีละบรรทัด</span>',
      '    <h3>Line-by-Line Code Walkthrough: ตอนที่ 2 (RESTful API + ArduinoJson v7)</h3>',
      '    <p class="card-desc">คลิกที่ปุ่มหัวข้อด้านล่าง หรือคลิกบรรทัดโค้ดฝั่งซ้ายโดยตรง เพื่อดูคำอธิบายการทำงานของ <code>HTML_DASHBOARD</code>, <code>handlePostLed()</code> และ <code>updateLed()</code></p>',
      '  </div>',
      '</div>',
      '<div class="explain-chip-list" id="h2-wt-chips" style="margin-bottom:14px;"></div>',
      '<div class="grid-1-2">',
      '  ' + codeShellHtml,
      '  <div class="explain-panel" id="h2-wt-explain"></div>',
      '</div>'
    ].join("");

    var toolbarEl = root.querySelector(".code-toolbar");
    var copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "btn btn-sm btn-outline";
    copyBtn.id = "h2-btn-copy-code";
    copyBtn.textContent = "Copy โค้ด (.ino)";
    if (toolbarEl) {
      toolbarEl.appendChild(copyBtn);
    }

    var chipsWrap = document.getElementById("h2-wt-chips");
    var linesWrap = document.getElementById("h2-code-lines");
    var explainWrap = document.getElementById("h2-wt-explain");

    function findTopicForLine(lineNo) {
      for (var i = 0; i < walkthrough.length; i++) {
        if (lineNo >= walkthrough[i].startLine && lineNo <= walkthrough[i].endLine) {
          return i;
        }
      }
      var best = 0;
      for (var j = 0; j < walkthrough.length; j++) {
        if (walkthrough[j].startLine <= lineNo) {
          best = j;
        }
      }
      return best;
    }

    function renderWalkthrough(scrollIntoView) {
      var topic = walkthrough[selectedIdx] || walkthrough[0];
      if (!topic) return;

      chipsWrap.innerHTML = walkthrough.map(function (item, idx) {
        var active = idx === selectedIdx ? "btn btn-sm active-toggle" : "btn btn-sm btn-outline";
        return '<button type="button" class="' + active + '" data-topic="' + idx + '">' + escapeHtml(item.chipLabel) + "</button>";
      }).join("");

      var lineRows = linesWrap.querySelectorAll(".code-line");
      for (var i = 0; i < lineRows.length; i++) {
        var ln = parseInt(lineRows[i].getAttribute("data-line"), 10) || (i + 1);
        if (ln >= topic.startLine && ln <= topic.endLine) {
          lineRows[i].classList.add("selected");
        } else {
          lineRows[i].classList.remove("selected");
        }
      }

      if (scrollIntoView) {
        var targetEl = linesWrap.querySelector('.code-line[data-line="' + topic.startLine + '"]');
        if (targetEl) {
          var offsetTop = targetEl.offsetTop - linesWrap.offsetTop - 24;
          linesWrap.scrollTop = Math.max(0, offsetTop);
        }
      }

      var rangeLabel = topic.startLine === topic.endLine
        ? ("บรรทัดที่ " + topic.startLine)
        : ("บรรทัดที่ " + topic.startLine + " &ndash; " + topic.endLine);

      var paramsHtml = topic.params.length
        ? '<div class="concept-box" style="background:#ffffff;"><div style="font-weight:700;color:var(--teal);margin-bottom:4px;">เจาะลึกคำสั่งและพารามิเตอร์</div><ul class="h2-param-list">' +
          topic.params.map(function (p) {
            return "<li>" + (p.name ? "<code>" + escapeHtml(p.name) + "</code> : " : "") + escapeHtml(p.desc) + "</li>";
          }).join("") +
          "</ul></div>"
        : "";

      explainWrap.innerHTML = [
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">',
        '  <span class="h2-line-badge">' + rangeLabel + "</span>",
        '  <span style="font-size:0.82rem;color:var(--text-muted);">คลิกที่บรรทัดโค้ดด้านซ้ายเพื่อเปลี่ยนหัวข้อได้ทันที</span>',
        "</div>",
        '<h4 style="margin:2px 0 0;color:var(--primary);font-size:1.1rem;">' + escapeHtml(topic.title) + "</h4>",
        '<div class="concept-box" style="background:#ffffff;">',
        '  <div style="font-weight:700;color:var(--primary);margin-bottom:4px;">การทำงานของช่วงโค้ดนี้</div>',
        "  <div>" + escapeHtml(topic.explain) + "</div>",
        "</div>",
        paramsHtml,
        '<div class="callout" style="font-size:0.88rem;">',
        "  <strong>จุดสังเกตขณะนี้:</strong> เลือกอยู่ที่บรรทัด <code>" + clickedLine + "</code> (อยู่ในช่วง " + rangeLabel + ")",
        "</div>"
      ].join("");
    }

    chipsWrap.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-topic]");
      if (!btn) return;
      selectedIdx = parseInt(btn.getAttribute("data-topic"), 10) || 0;
      clickedLine = walkthrough[selectedIdx] ? walkthrough[selectedIdx].startLine : 1;
      renderWalkthrough(true);
    });

    linesWrap.addEventListener("click", function (e) {
      var row = e.target.closest(".code-line[data-line]");
      if (!row) return;
      clickedLine = parseInt(row.getAttribute("data-line"), 10) || 1;
      selectedIdx = findTopicForLine(clickedLine);
      renderWalkthrough(false);
    });

    copyBtn.addEventListener("click", function () {
      copyWithFeedback(codeText, copyBtn);
    });

    renderWalkthrough(false);
  }

  // ---------------------------------------------------------------------------
  // Public API
  // ---------------------------------------------------------------------------

  function init() {
    injectScopedStyles();
    initJsonLab();
    initEsp32Sim();
    initCodeWalkthrough();
  }

  window.SimHour2 = {
    init: init
  };
})();
