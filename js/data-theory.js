(function (global) {
  "use strict";

  var Lab03Data = global.Lab03Data || {};

  // ============================================================================
  // Shared Helpers (HTML Escaping, Clipboard, Code Shell Builder)
  // ============================================================================

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function copyText(text, btnEl) {
    var originalLabel = btnEl ? btnEl.textContent : "";

    function showCopied() {
      if (!btnEl) return;
      btnEl.textContent = "คัดลอกแล้ว!";
      btnEl.disabled = true;
      setTimeout(function () {
        btnEl.textContent = originalLabel;
        btnEl.disabled = false;
      }, 1400);
    }

    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(text).then(showCopied, function () {
        fallbackCopy(text, showCopied);
      });
      return;
    }
    fallbackCopy(text, showCopied);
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

  /**
   * Build a clean dark code container with line numbers.
   * @param {Object} opts
   * @param {string} opts.title - Toolbar title
   * @param {string} opts.code - Raw source text
   * @param {string} [opts.id] - Optional element id for code-lines container
   * @param {boolean} [opts.showCopy=true] - Show copy button in toolbar
   * @param {number[]} [opts.highlightRange] - Optional [startLine, endLine] (1-based)
   */
  function buildCodeShell(opts) {
    var title = escapeHtml(opts.title || "Source Code");
    var code = String(opts.code || "");
    var lines = code.split("\n");
    var showCopy = opts.showCopy !== false;
    var hl = Array.isArray(opts.highlightRange) ? opts.highlightRange : null;
    var idAttr = opts.id ? ' id="' + escapeHtml(opts.id) + '"' : "";

    var rows = [];
    for (var i = 0; i < lines.length; i++) {
      var ln = i + 1;
      var selected = hl && ln >= hl[0] && ln <= hl[1] ? " selected" : "";
      rows.push(
        '<div class="code-line' + selected + '" data-line="' + ln + '">' +
          '<span class="code-ln">' + ln + "</span>" +
          '<span class="code-text">' + (lines[i].length ? escapeHtml(lines[i]) : " ") + "</span>" +
        "</div>"
      );
    }

    return (
      '<div class="code-shell">' +
        '<div class="code-toolbar">' +
          "<span>" + title + "</span>" +
          (showCopy
            ? '<button type="button" class="btn btn-sm btn-outline js-copy-code" data-copy-target="' +
              escapeHtml(opts.id || "") + '">คัดลอกโค้ด</button>'
            : "") +
        "</div>" +
        '<div class="code-lines"' + idAttr + ">" + rows.join("") + "</div>" +
      "</div>"
    );
  }

  // ============================================================================
  // Exact C++ Code & Browser/DevTools Examples Matching Lab03.tex
  // ============================================================================

  // Listing 1: lst:lab03_basic (Lines 1-52)
  var listing1Code = [
    '#include <WiFi.h>',
    '#include <WebServer.h>',
    '',
    'const char* WIFI_SSID = "YOUR_WIFI_NAME";',
    'const char* WIFI_PASS = "YOUR_WIFI_PASSWORD";',
    '',
    'const int PIN_POT = 34;',
    'WebServer server(80);',
    '',
    'const char HTML_TEMPLATE[] PROGMEM = R"rawliteral(',
    '<!DOCTYPE html>',
    '<html>',
    '<head>',
    '  <meta charset="UTF-8">',
    '  <meta name="viewport" content="width=device-width, initial-scale=1">',
    '  <title>ESP32 Basic Web Server</title>',
    '</head>',
    '<body style="font-family: sans-serif; text-align: center; margin-top: 40px;">',
    '  <h1>ESP32 Basic Web Server</h1>',
    '  <p>Sensor (ADC Raw): <b>{{RAW}}</b></p>',
    '  <p>Voltage: <b>{{VOLT}} V</b></p>',
    '  <button onclick="location.reload()">Refresh</button>',
    '</body>',
    '</html>',
    ')rawliteral";',
    '',
    'void handleRoot() {',
    '  int raw = analogRead(PIN_POT);',
    '  float volt = raw * (3.3f / 4095.0f);',
    '',
    '  String html = FPSTR(HTML_TEMPLATE);',
    '  html.replace("{{RAW}}", String(raw));',
    '  html.replace("{{VOLT}}", String(volt, 2));',
    '  server.send(200, "text/html", html);',
    '}',
    '',
    'void setup() {',
    '  Serial.begin(115200);',
    '  WiFi.begin(WIFI_SSID, WIFI_PASS);',
    '  while (WiFi.status() != WL_CONNECTED) {',
    '    delay(500);',
    '    Serial.print(".");',
    '  }',
    '  Serial.printf("\\n[WIFI] Ready! Open http://%s/\\n", WiFi.localIP().toString().c_str());',
    '',
    '  server.on("/", HTTP_GET, handleRoot);',
    '  server.begin();',
    '}',
    '',
    'void loop() {',
    '  server.handleClient();',
    '}'
  ].join("\n");

  // Listing 2: lst:lab03_rest (Lines 1-180)
  var listing2Code = [
    '#include <WiFi.h>',
    '#include <WebServer.h>',
    '#include <ArduinoJson.h>',
    '',
    'const char* WIFI_SSID = "YOUR_WIFI_NAME";',
    'const char* WIFI_PASS = "YOUR_WIFI_PASSWORD";',
    '',
    'const int PIN_LED = 2;   // Onboard LED',
    'const int PIN_POT = 34;  // Potentiometer',
    '',
    'WebServer server(80);',
    '',
    '// สถานะและตัวจับเวลาสำหรับ LED (Non-blocking)',
    'String ledMode = "off";  // "off", "on", "blink", "fast"',
    'bool ledPinState = false;',
    'unsigned long lastBlinkMs = 0;',
    '',
    '// หน้า Web Dashboard ที่เรียกใช้งาน REST API ด้วย JavaScript fetch()',
    'const char HTML_DASHBOARD[] PROGMEM = R"rawliteral(',
    '<!DOCTYPE html>',
    '<html>',
    '<head>',
    '  <meta charset="UTF-8">',
    '  <meta name="viewport" content="width=device-width, initial-scale=1">',
    '  <title>ESP32 REST API Dashboard</title>',
    '  <style>',
    '    body { font-family: sans-serif; max-width: 420px; margin: 30px auto; text-align: center; }',
    '    .card { border: 1px solid #ddd; border-radius: 10px; padding: 16px; margin-bottom: 16px; }',
    '    button { padding: 10px 14px; margin: 4px; border-radius: 6px; border: 1px solid #888; cursor: pointer; }',
    '  </style>',
    '</head>',
    '<body>',
    '  <h2>ESP32 IoT Dashboard</h2>',
    '  <div class="card">',
    '    <h3>Sensor (Potentiometer)</h3>',
    '    <p>Raw: <b id="raw">--</b> | Voltage: <b id="volt">--</b> V</p>',
    '  </div>',
    '  <div class="card">',
    '    <h3>Onboard LED Mode: <b id="mode">--</b></h3>',
    '    <button onclick="setLed(\'off\')">OFF</button>',
    '    <button onclick="setLed(\'on\')">ON</button>',
    '    <button onclick="setLed(\'blink\')">BLINK</button>',
    '    <button onclick="setLed(\'fast\')">FAST</button>',
    '  </div>',
    '  <script>',
    '    async function loadSensor() {',
    '      const res = await fetch(\'/api/sensor\');',
    '      const data = await res.json();',
    '      document.getElementById(\'raw\').textContent = data.raw;',
    '      document.getElementById(\'volt\').textContent = data.voltage.toFixed(2);',
    '    }',
    '    async function loadLed() {',
    '      const res = await fetch(\'/api/led\');',
    '      const data = await res.json();',
    '      document.getElementById(\'mode\').textContent = data.mode.toUpperCase();',
    '    }',
    '    async function setLed(mode) {',
    '      const res = await fetch(\'/api/led\', {',
    '        method: \'POST\',',
    '        headers: { \'Content-Type\': \'application/json\' },',
    '        body: JSON.stringify({ mode: mode })',
    '      });',
    '      const data = await res.json();',
    '      document.getElementById(\'mode\').textContent = data.mode.toUpperCase();',
    '    }',
    '    loadSensor(); loadLed();',
    '    setInterval(loadSensor, 1000);',
    '  </script>',
    '</body>',
    '</html>',
    ')rawliteral";',
    '',
    '// Helper ส่ง JSON Response เพื่อลดโค้ดซ้ำซ้อน',
    'void sendJson(int statusCode, const JsonDocument& doc) {',
    '  String out;',
    '  serializeJson(doc, out);',
    '  server.sendHeader("Access-Control-Allow-Origin", "*");',
    '  server.send(statusCode, "application/json", out);',
    '}',
    '',
    'void handleRoot() {',
    '  server.send_P(200, "text/html", HTML_DASHBOARD);',
    '}',
    '',
    'void handleGetSensor() {',
    '  int raw = analogRead(PIN_POT);',
    '  float volt = raw * (3.3f / 4095.0f);',
    '',
    '  JsonDocument doc;',
    '  doc["raw"] = raw;',
    '  doc["voltage"] = round(volt * 100.0f) / 100.0f;',
    '  sendJson(200, doc);',
    '}',
    '',
    'void handleGetLed() {',
    '  JsonDocument doc;',
    '  doc["mode"] = ledMode;',
    '  sendJson(200, doc);',
    '}',
    '',
    'void handlePostLed() {',
    '  if (!server.hasArg("plain")) {',
    '    JsonDocument err;',
    '    err["error"] = "Missing JSON body";',
    '    sendJson(400, err);',
    '    return;',
    '  }',
    '',
    '  JsonDocument req;',
    '  DeserializationError parseErr = deserializeJson(req, server.arg("plain"));',
    '  if (parseErr || !req["mode"].is<const char*>()) {',
    '    JsonDocument err;',
    '    err["error"] = "Invalid JSON or missing \'mode\'";',
    '    sendJson(400, err);',
    '    return;',
    '  }',
    '',
    '  String mode = req["mode"].as<String>();',
    '  if (mode != "off" && mode != "on" && mode != "blink" && mode != "fast") {',
    '    JsonDocument err;',
    '    err["error"] = "Unsupported mode. Use: off, on, blink, fast";',
    '    sendJson(400, err);',
    '    return;',
    '  }',
    '',
    '  ledMode = mode;',
    '  JsonDocument res;',
    '  res["status"] = "ok";',
    '  res["mode"] = ledMode;',
    '  sendJson(200, res);',
    '}',
    '',
    'void handleNotFound() {',
    '  JsonDocument err;',
    '  err["error"] = "Endpoint not found";',
    '  err["uri"] = server.uri();',
    '  sendJson(404, err);',
    '}',
    '',
    'void updateLed() {',
    '  if (ledMode == "off") {',
    '    digitalWrite(PIN_LED, LOW);',
    '    return;',
    '  }',
    '  if (ledMode == "on") {',
    '    digitalWrite(PIN_LED, HIGH);',
    '    return;',
    '  }',
    '  unsigned long interval = (ledMode == "fast") ? 100 : 500;',
    '  if (millis() - lastBlinkMs >= interval) {',
    '    lastBlinkMs = millis();',
    '    ledPinState = !ledPinState;',
    '    digitalWrite(PIN_LED, ledPinState ? HIGH : LOW);',
    '  }',
    '}',
    '',
    'void setup() {',
    '  Serial.begin(115200);',
    '  pinMode(PIN_LED, OUTPUT);',
    '  digitalWrite(PIN_LED, LOW);',
    '',
    '  WiFi.begin(WIFI_SSID, WIFI_PASS);',
    '  while (WiFi.status() != WL_CONNECTED) {',
    '    delay(500);',
    '    Serial.print(".");',
    '  }',
    '  Serial.printf("\\n[WIFI] Ready! Open http://%s/\\n", WiFi.localIP().toString().c_str());',
    '',
    '  server.on("/", HTTP_GET, handleRoot);',
    '  server.on("/api/sensor", HTTP_GET, handleGetSensor);',
    '  server.on("/api/led", HTTP_GET, handleGetLed);',
    '  server.on("/api/led", HTTP_POST, handlePostLed);',
    '  server.onNotFound(handleNotFound);',
    '  server.begin();',
    '}',
    '',
    'void loop() {',
    '  server.handleClient();',
    '  updateLed();',
    '}'
  ].join("\n");

  // Browser-first testing examples (Address bar, F12 Network, and Browser Console fetch())
  var browserTestExamples = [
    {
      id: "bt-root",
      title: "1. เปิดหน้าเว็บหลัก (/) ใน Browser",
      method: "GET",
      endpoint: "/",
      expectedStatus: "200 OK",
      snippet: "http://<ESP32_IP>/",
      desc: "พิมพ์ URL นี้ในช่อง Address Bar ของ Chrome/Edge แล้วกด F12 เปิดแท็บ Network (เลือก All/Doc) เพื่อยืนยันว่าบอร์ดส่งหน้า HTML Dashboard กลับมาด้วย Status 200 OK"
    },
    {
      id: "bt-sensor",
      title: "2. ดูค่าเซนเซอร์ (/api/sensor) ในแท็บ Network หรือช่อง URL",
      method: "GET",
      endpoint: "/api/sensor",
      expectedStatus: "200 OK",
      snippet: "http://<ESP32_IP>/api/sensor",
      desc: "ในหน้า Dashboard ให้เปิด F12 → แท็บ Network → ตัวกรอง Fetch/XHR เพื่อดูการดึง JSON ทุก 1 วินาที (Status 200, ขนาด ~30 B) หรือเปิด URL นี้ในแท็บใหม่เพื่อดูค่า JSON ดิบโดยตรง"
    },
    {
      id: "bt-led-fast",
      title: "3. กดปุ่ม FAST บนหน้าเว็บ แล้วดู POST /api/led ในแท็บ Network",
      method: "POST",
      endpoint: "/api/led",
      expectedStatus: "200 OK",
      snippet: "fetch('http://<ESP32_IP>/api/led', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode: 'fast' }) }).then(r => r.json()).then(console.log);",
      desc: "เปิด F12 → Network → Fetch/XHR แล้วกดปุ่ม FAST บนหน้า Dashboard จากนั้นคลิกรายการ /api/led เพื่อตรวจดู Request Payload ({\"mode\":\"fast\"}) และ Response (หรือคัดลอกโค้ดด้านล่างไปรันในแท็บ Console)"
    },
    {
      id: "bt-404",
      title: "4. เปิด /api/unknown เพื่อดู Status 404 Not Found ในช่อง URL",
      method: "GET",
      endpoint: "/api/unknown",
      expectedStatus: "404 Not Found",
      snippet: "http://<ESP32_IP>/api/unknown",
      desc: "พิมพ์ URL ที่ไม่ได้ลงทะเบียนไว้ในช่อง Address Bar (เปิด F12 → Network ค้างไว้) เพื่อทดสอบการทำงานของ handleNotFound() ว่าตอบ Status 404 Not Found กลับมาถูกต้อง"
    },
    {
      id: "bt-console-400",
      title: "5. ตัวอย่างโค้ด fetch() ใน Browser Console (ทดสอบ 400 Bad Request)",
      method: "POST",
      endpoint: "/api/led",
      expectedStatus: "400 Bad Request",
      snippet: "fetch('http://<ESP32_IP>/api/led', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode: 'turbo' }) }).then(r => r.json().then(d => console.log('Status:', r.status, d)));",
      desc: "เปิดแท็บ F12 → Console (ทำงานได้แม้เปิดจากเว็บอื่นด้วยสิทธิ์ CORS) แล้ววางโค้ดนี้เพื่อส่งโหมด \"turbo\" ที่ไม่ได้รองรับ ดู Status 400 และ JSON error ใน Console/Network"
    }
  ];

  var browserTestScript = [
    "// 1. เปิดหน้า Dashboard ผ่าน Address Bar: http://<ESP32_IP>/",
    "// 2. อ่านค่าเซนเซอร์ผ่าน Address Bar หรือ Fetch/XHR: http://<ESP32_IP>/api/sensor",
    "// 3. ทดสอบสั่ง LED โหมด fast ผ่าน Browser Console (F12 -> Console):",
    "fetch('http://<ESP32_IP>/api/led', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode: 'fast' }) }).then(r => r.json()).then(console.log);",
    "",
    "// 4. ทดสอบ 404 Not Found ผ่าน Address Bar: http://<ESP32_IP>/api/unknown",
    "// 5. ทดสอบ Validation 400 Bad Request ผ่าน Browser Console:",
    "fetch('http://<ESP32_IP>/api/led', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode: 'turbo' }) }).then(r => r.json().then(d => console.log('Status:', r.status, d)));"
  ].join("\n");

  // ============================================================================
  // Line-by-Line Walkthrough Annotations (Zero-to-Ready)
  // ============================================================================

  var listing1Walkthrough = [
    {
      id: "l1-includes",
      label: "บรรทัด 1–2: นำเข้าไลบรารี",
      lines: [1, 2],
      title: "นำเข้าความสามารถ Wi-Fi และ Web Server ให้ ESP32",
      summary:
        "คำสั่ง #include เปรียบเหมือนการหยิบกล่องเครื่องมือสำเร็จรูปมาใช้ โดยไม่ต้องเขียนโปรโตคอลเครือข่ายเองตั้งแต่ศูนย์",
      params: [
        { name: "#include <WiFi.h>", desc: "ไลบรารีเชื่อมต่อ Wi-Fi ของบอร์ด ESP32 (สั่งเชื่อมต่อ Router และรับ IP Address)" },
        { name: "#include <WebServer.h>", desc: "ไลบรารีสร้าง Web Server บน ESP32 สำหรับรับ HTTP Request และส่งหน้าเว็บกลับไปให้เบราว์เซอร์" },
        { name: "ไฟล์ .ino (Arduino Sketch)", desc: "นามสกุลไฟล์โปรแกรมมาตรฐานของ Arduino IDE สำหรับเขียนโค้ดภาษา C/C++ อัปโหลดลงบอร์ด ESP32 (ในไฟล์มี setup() และ loop() เป็นแกนหลัก)" }
      ]
    },
    {
      id: "l1-config",
      label: "บรรทัด 4–8: ตั้งค่า Wi-Fi, ขา GPIO และ Port 80",
      lines: [4, 8],
      title: "กำหนดชื่อ Wi-Fi, ขา Potentiometer (GPIO 34) และสร้าง Server ที่พอร์ต 80",
      summary:
        "ส่วนนี้คือค่าตั้งต้นของโปรแกรม ก่อนอัปโหลดลงบอร์ดจริงต้องแก้ WIFI_SSID และ WIFI_PASS ให้ตรงกับ Wi-Fi ที่ใช้งาน",
      params: [
        { name: "const char* WIFI_SSID / WIFI_PASS", desc: "const char* คือชนิดข้อมูลเก็บข้อความแบบค่าคงที่ที่ใช้ RAM น้อย; SSID (Service Set Identifier) คือชื่อ Wi-Fi และรหัสผ่าน โดย ESP32 รองรับเฉพาะ Wi-Fi คลื่น 2.4 GHz (ไม่รองรับ 5 GHz)" },
        { name: "const int PIN_POT = 34", desc: "int (Integer) คือตัวแปรเลขจำนวนเต็ม กำหนดว่าต่อขากลางของ Potentiometer 10 kΩ เข้ากับขา GPIO 34 (ขาอ่านค่า Analog Input)" },
        { name: "WebServer server(80)", desc: "สร้างออบเจกต์ server ให้เปิดรอรับการเชื่อมต่อที่ Port 80 ซึ่งเป็นพอร์ตมาตรฐานของ HTTP (พิมพ์ http://IP/ ได้เลยไม่ต้องใส่ :80)" }
      ]
    },
    {
      id: "l1-html",
      label: "บรรทัด 10–25: แม่แบบหน้าเว็บ (PROGMEM + Raw String)",
      lines: [10, 25],
      title: "เก็บโค้ด HTML ไว้ในหน่วยความจำ Flash เพื่อประหยัด RAM",
      summary:
        "เราเขียนหน้าเว็บ HTML ทั้งหน้าเก็บเป็นตัวแปร HTML_TEMPLATE โดยใส่ป้าย {{RAW}} และ {{VOLT}} ไว้เป็นช่องว่างสำหรับเติมตัวเลขทีหลัง",
      params: [
        { name: "PROGMEM", desc: "สั่งให้เก็บข้อความ HTML ยาวๆ ไว้ใน Flash Memory (ที่เก็บโค้ด) แทน RAM ของ ESP32 ที่มีจำกัด" },
        { name: 'R"rawliteral( ... )rawliteral"', desc: "Raw String Literal ของ C++ ช่วยให้วางโค้ด HTML ที่มี \" และขึ้นบรรทัดใหม่ได้โดยไม่ต้องใส่ \\\" ทีละตัว" },
        { name: "{{RAW}} / {{VOLT}}", desc: "Placeholder (ช่องว่างที่เรากำหนดชื่อขึ้นเอง) เพื่อแทนที่ด้วยค่าเซนเซอร์จริงก่อนส่งให้เบราว์เซอร์" },
        { name: "location.reload()", desc: "คำสั่ง JavaScript เมื่อกดปุ่ม Refresh เพื่อสั่งให้เบราว์เซอร์โหลดหน้าเว็บใหม่ทั้งหน้า" }
      ]
    },
    {
      id: "l1-handler",
      label: "บรรทัด 27–35: ฟังก์ชัน handleRoot() อ่านค่าและส่ง HTML",
      lines: [27, 35],
      title: "สิ่งที่ ESP32 ทำทุกครั้งที่มีคนเปิด http://<ESP32_IP>/",
      summary:
        "เมื่อเบราว์เซอร์เรียกหน้าหลัก (/) ฟังก์ชันนี้จะอ่านแรงดันจากขา GPIO 34 นำไปแทนที่ลงในแม่แบบ HTML แล้วส่งกลับไปพร้อมสถานะ 200 OK",
      params: [
        { name: "void handleRoot()", desc: "คำว่า void แปลว่าฟังก์ชันนี้ทำงานจบแล้วไม่ต้องคืนค่า (return) กลับไปให้ผู้เรียก" },
        { name: "analogRead(PIN_POT)", desc: "อ่านค่าจากวงจร ADC 12-bit ของ ESP32 เก็บในตัวแปร int (จำนวนเต็มไม่มีจุดทศนิยม: 0 ถึง 4095)" },
        { name: "float volt = raw * (3.3f / 4095.0f)", desc: "float คือตัวแปรเลขทศนิยม (ต่างจาก int ที่เก็บได้เฉพาะจำนวนเต็ม) ใช้แปลงค่าดิบเป็นแรงดัน 0.00–3.30 V โดยเติม f ท้ายเลขเพื่อให้คำนวณแบบทศนิยมอย่างถูกต้อง" },
        { name: "FPSTR(HTML_TEMPLATE)", desc: "FPSTR (Flash Pointer String) ดึงแม่แบบ HTML จาก Flash (PROGMEM) มาสร้างเป็น String ชั่วคราวใน RAM เพื่อนำไปแก้ไขข้อความ" },
        { name: "html.replace(...)", desc: "ค้นหาคำว่า {{RAW}} และ {{VOLT}} แล้วแทนด้วยตัวเลขจริง โดย String(volt, 2) คือการแปลงเลข float เป็นข้อความทศนิยม 2 ตำแหน่ง (เช่น 1.65)" },
        { name: 'server.send(200, "text/html", html)', desc: "ส่ง HTTP Response Status 200 OK ชนิด text/html พร้อมเนื้อหาหน้าเว็บกลับไปยัง Client" }
      ]
    },
    {
      id: "l1-setup",
      label: "บรรทัด 37–48: setup() ต่อ Wi-Fi และเริ่ม Server",
      lines: [37, 48],
      title: "ขั้นตอนเตรียมความพร้อมครั้งเดียวตอนเปิดเครื่อง",
      summary:
        "setup() ทำงาน 1 รอบตอน ESP32 บูต: เปิด Serial Monitor ที่ 115200, รอต่อ Wi-Fi จนสำเร็จ, พิมพ์ IP และลงทะเบียนเส้นทาง /",
      params: [
        { name: "Serial.begin(115200)", desc: "ตั้งความเร็วสื่อสารกับคอมพิวเตอร์ที่ 115200 bps (ใน Serial Monitor ต้องเลือก 115200 ให้ตรงกัน)" },
        { name: "WiFi.begin(...) + while", desc: "เริ่มเชื่อม Wi-Fi และวนรอทุก 500 ms จนกว่าสถานะจะเท่ากับ WL_CONNECTED (ค่าคงที่จาก WiFi.h ที่แปลว่าเชื่อมต่อ Wi-Fi สำเร็จแล้ว)" },
        { name: "WiFi.localIP()", desc: "อ่านเลข IP Address ที่ Router แจกให้บอร์ดอัตโนมัติผ่านระบบ DHCP (Dynamic Host Configuration Protocol)" },
        { name: "Serial.printf(...)", desc: "พิมพ์ข้อความจัดรูปแบบลง Serial Monitor: \\n คือขึ้นบรรทัดใหม่, %s คือช่องแทรกข้อความ และ .toString().c_str() คือแปลงเลข IP เป็นข้อความ C-string เพื่อใส่ใน %s" },
        { name: 'server.on("/", HTTP_GET, handleRoot)', desc: "ผูกเส้นทาง: ถ้ามีคนส่ง GET มาที่ / ให้เรียกฟังก์ชัน handleRoot()" },
        { name: "server.begin()", desc: "เปิดประตูรับคำขอ HTTP Request อย่างเป็นทางการ" }
      ]
    },
    {
      id: "l1-loop",
      label: "บรรทัด 50–52: loop() คอยรับแขกตลอดเวลา",
      lines: [50, 52],
      title: "วนตรวจรับคำขอ HTTP ที่เข้ามาอย่างต่อเนื่อง",
      summary:
        "loop() จะทำงานซ้ำๆ ตลอดเวลาเพื่อคอยตรวจว่ามี Client ส่ง HTTP Request เข้ามาหรือไม่",
      params: [
        { name: "server.handleClient()", desc: "ตรวจสอบคิวคำขอ HTTP ที่เข้ามาและเรียกฟังก์ชัน handler ที่ตรงกัน (ต้องถูกเรียกถี่ๆ ห้ามมี delay() ยาวมาขวาง)" }
      ]
    }
  ];

  var listing2Walkthrough = [
    {
      id: "l2-includes",
      label: "บรรทัด 1–3: เพิ่ม ArduinoJson.h",
      lines: [1, 3],
      title: "นำเข้าไลบรารี Wi-Fi, WebServer และ ArduinoJson v7",
      summary:
        "นอกจาก WiFi.h และ WebServer.h แล้ว ตอนที่ 2 เพิ่ม ArduinoJson.h (ต้องติดตั้งเวอร์ชัน 7.0.0 ขึ้นไป) เพื่อสร้างและแกะข้อมูล JSON อย่างปลอดภัย",
      params: [
        { name: "#include <ArduinoJson.h>", desc: "ไลบรารีจัดการ JSON ยอดนิยมบน ESP32 เวอร์ชัน 7 ใช้คลาส JsonDocument แบบจัดการหน่วยความจำอัตโนมัติ" }
      ]
    },
    {
      id: "l2-pins-state",
      label: "บรรทัด 5–16: กำหนดขา GPIO 2/34 และตัวแปร Non-blocking",
      lines: [5, 16],
      title: "ตั้งค่าขา Onboard LED (GPIO 2), Potentiometer (GPIO 34) และตัวแปรจับเวลา",
      summary:
        "เพิ่มขา Onboard LED ที่ GPIO 2 พร้อมตัวแปรเก็บโหมดปัจจุบันและเวลาที่กระพริบล่าสุด เพื่อใช้กับ millis() แทน delay()",
      params: [
        { name: "const int PIN_LED = 2", desc: "ขาควบคุม Onboard LED สีฟ้าบนบอร์ด ESP32 (NodeMCU-32S)" },
        { name: "const int PIN_POT = 34", desc: "ขา Analog Input สำหรับอ่านค่าแรงดันจาก Potentiometer" },
        { name: 'String ledMode = "off"', desc: "เก็บโหมดปัจจุบันของไฟ LED มี 4 ค่าที่รองรับ: off, on, blink, fast" },
        { name: "bool ledPinState / unsigned long lastBlinkMs", desc: "bool เก็บสถานะไฟติด/ดับล่าสุด (true/false); ส่วน unsigned long คือตัวแปรจำนวนเต็มบวก 32-bit (0 ถึง 4,294,967,295 ไม่ติดลบ) ใช้เก็บเวลา ms จาก millis()" }
      ]
    },
    {
      id: "l2-dashboard-html",
      label: "บรรทัด 18–44: หน้า Web Dashboard (HTML + CSS)",
      lines: [18, 44],
      title: "หน้า Dashboard ที่มีช่อง id ให้ JavaScript เติมค่าอัตโนมัติ",
      summary:
        "แทนที่จะฝัง {{RAW}} แล้วโหลดใหม่ทั้งหน้า หน้านี้ใช้ id=\"raw\", id=\"volt\", id=\"mode\" และปุ่ม 4 โหมดที่เรียกฟังก์ชัน setLed(...)",
      params: [
        { name: 'id="raw", id="volt", id="mode"', desc: "ป้ายชื่อของแต่ละช่องบนหน้าเว็บ เพื่อให้ JavaScript ค้นหาแล้วเปลี่ยนเฉพาะตัวเลขได้โดยไม่ต้องรีเฟรชทั้งหน้า" },
        { name: 'onclick="setLed(\'fast\')"', desc: "เมื่อผู้ใช้คลิกปุ่ม จะเรียกฟังก์ชัน JavaScript setLed() ส่งคำสั่ง POST ไปยัง API" }
      ]
    },
    {
      id: "l2-dashboard-js",
      label: "บรรทัด 45–71: JavaScript fetch() ดึงค่าและสั่งงานเบื้องหลัง",
      lines: [45, 71],
      title: "หัวใจของหน้าเว็บยุคใหม่: fetch() คุยกับ REST API แบบไม่ต้องรีเฟรชหน้า",
      summary:
        "เบราว์เซอร์รันโค้ด JavaScript นี้เพื่อยิง GET /api/sensor ทุก 1 วินาที และยิง POST /api/led + JSON เมื่อผู้ใช้กดปุ่ม",
      params: [
        { name: "await fetch('/api/sensor')", desc: "ส่ง HTTP GET Request เบื้องหลัง (Asynchronous) ไปขอ JSON จาก ESP32 โดยหน้าเว็บไม่กระพริบ" },
        { name: "await res.json()", desc: "แปลงข้อความ JSON ที่ได้รับกลับมาเป็น Object ของ JavaScript เพื่ออ่าน data.raw และ data.voltage" },
        { name: "method: 'POST' + headers + body", desc: "ส่งคำสั่งเปลี่ยนโหมดพร้อมระบุ Content-Type: application/json และแปลงข้อมูลด้วย JSON.stringify({ mode: mode })" },
        { name: "setInterval(loadSensor, 1000)", desc: "ตั้งเวลาให้เรียก loadSensor() อัตโนมัติทุกๆ 1,000 มิลลิวินาที (1 วินาที)" }
      ]
    },
    {
      id: "l2-sendjson",
      label: "บรรทัด 73–79: Helper sendJson() ลดโค้ดซ้ำซ้อน",
      lines: [73, 79],
      title: "ฟังก์ชันกลางสำหรับส่ง JSON Response พร้อม CORS Header",
      summary:
        "ทุก Endpoint ที่ตอบกลับเป็น JSON จะเรียก sendJson() เพื่อแปลง JsonDocument เป็นข้อความและตั้ง Header ให้ถูกต้องเหมือนกันทุกจุด",
      params: [
        { name: "const JsonDocument& doc", desc: "รับออบเจกต์ JSON แบบส่งอ้างอิง (&) เพื่อไม่ต้องคัดลอกข้อมูลทั้งก้อน" },
        { name: "serializeJson(doc, out)", desc: "แปลงโครงสร้าง JsonDocument ให้กลายเป็นข้อความ JSON มาตรฐานเก็บในตัวแปร String out" },
        { name: 'Access-Control-Allow-Origin: *', desc: "อนุญาตให้เว็บหรือเครื่องมือที่เปิดจากโดเมน/ไฟล์อื่น (เช่นไฟล์ HTML บนคอมพิวเตอร์) เรียก API บน ESP32 ได้ไม่ติด CORS" },
        { name: '"application/json"', desc: "MIME type มาตรฐานที่บอก Client ว่าข้อมูลที่ส่งกลับไปคือ JSON" }
      ]
    },
    {
      id: "l2-root",
      label: "บรรทัด 81–83: handleRoot() ส่งหน้า Dashboard จาก Flash",
      lines: [81, 83],
      title: "ส่งหน้า Dashboard โดยอ่านจาก Flash Memory โดยตรง",
      summary:
        "เนื่องจากหน้า Dashboard ไม่ต้องแทนที่ {{...}} ในฝั่ง ESP32 แล้ว จึงส่งจาก PROGMEM ออกไปตรงๆ ได้เลย ประหยัด RAM มากขึ้น",
      params: [
        { name: "server.send_P(200, ...)", desc: "เวอร์ชันประหยัด RAM ของ server.send() ที่ส่งข้อมูลจาก PROGMEM (Flash) ออกไปยัง Client โดยตรง" }
      ]
    },
    {
      id: "l2-get-sensor",
      label: "บรรทัด 85–93: handleGetSensor() — GET /api/sensor",
      lines: [85, 93],
      title: "อ่านค่า Potentiometer แล้วแพ็กเป็น JSON ส่งกลับ",
      summary:
        "อ่านค่า Analog จาก GPIO 34 คำนวณแรงดันและปัดเศษทศนิยม 2 ตำแหน่ง แล้วใส่ลงใน JsonDocument เพื่อส่งตอบ 200 OK",
      params: [
        { name: "JsonDocument doc;", desc: "ประกาศเอกสาร JSON เปล่าด้วยสไตล์ ArduinoJson v7 (ไม่ต้องระบุขนาดหน่วยความจำแบบ StaticJsonDocument ของ v6)" },
        { name: 'doc["raw"] = raw;', desc: "เพิ่มคีย์ \"raw\" เป็นตัวเลขจำนวนเต็มลงใน JSON" },
        { name: "round(volt * 100.0f) / 100.0f", desc: "ปัดค่าแรงดันให้เหลือทศนิยม 2 ตำแหน่งก่อนใส่ใน doc[\"voltage\"]" }
      ]
    },
    {
      id: "l2-get-led",
      label: "บรรทัด 95–99: handleGetLed() — GET /api/led",
      lines: [95, 99],
      title: "รายงานโหมด LED ปัจจุบันในรูปแบบ JSON",
      summary:
        "สร้าง JSON ที่มีคีย์ \"mode\" เช่น {\"mode\":\"off\"} แล้วส่งกลับด้วย Status 200 OK",
      params: [
        { name: 'doc["mode"] = ledMode;', desc: "ส่งค่าตัวแปร ledMode ปัจจุบันกลับไปให้ผู้เรียกตรวจสอบสถานะ" }
      ]
    },
    {
      id: "l2-post-led",
      label: "บรรทัด 101–131: handlePostLed() — POST /api/led + Validation",
      lines: [101, 131],
      title: "รับคำสั่ง JSON, ตรวจสอบความถูกต้อง (400) และอัปเดตโหมด LED (200)",
      summary:
        "หัวใจของ API ที่ปลอดภัย: ตรวจ 3 ด่านก่อนยอมเปลี่ยนค่า ledMode คือ 1) มี body ไหม 2) เป็น JSON ที่มี mode เป็น string ไหม 3) ค่าอยู่ใน 4 โหมดที่รองรับไหม",
      params: [
        { name: 'server.hasArg("plain")', desc: "เช็กว่า HTTP POST ที่ส่งมามี Body แนบมาด้วยหรือไม่ (ใน WebServer.h ตัว Body ดิบถูกเก็บใน arg ชื่อ \"plain\")" },
        { name: "deserializeJson(req, ...)", desc: "แกะข้อความ JSON จาก Request Body เข้าสู่ req แล้วคืนค่า DeserializationError หาก JSON พิมพ์ผิดไวยากรณ์" },
        { name: '!req["mode"].is<const char*>()', desc: "ตรวจสอบว่ามีคีย์ \"mode\" และมีชนิดเป็นข้อความ (string) จริงหรือไม่ ป้องกันแอปพังเมื่อส่งเลขหรือส่งคีย์ผิด" },
        { name: 'req["mode"].as<String>()', desc: "แปลงค่าจากฟิลด์ JSON \"mode\" ให้เป็นตัวแปรชนิด String ของ Arduino เพื่อนำไปเปรียบเทียบกับค่าที่อนุญาตได้สะดวก" },
        { name: "mode != off/on/blink/fast", desc: "Whitelist Validation: ถ้าส่ง \"turbo\" หรือค่าอื่นที่ไม่รองรับ จะตอบ 400 Bad Request พร้อมข้อความ error" },
        { name: "ledMode = mode; sendJson(200, res)", desc: "เมื่อผ่านทุกด่าน จึงอัปเดตสถานะและตอบ 200 OK พร้อม {\"status\":\"ok\",\"mode\":\"...\"}" }
      ]
    },
    {
      id: "l2-notfound",
      label: "บรรทัด 133–138: handleNotFound() — ตอบ 404 เป็น JSON",
      lines: [133, 138],
      title: "จัดการ URL ที่ไม่มีอยู่จริงให้ตอบกลับเป็น JSON มาตรฐาน",
      summary:
        "หากผู้ใช้เรียกเส้นทางผิด เช่น /api/unknown แทนที่จะได้หน้า Error เปล่าๆ ESP32 จะส่ง Status 404 พร้อมบอก URI ที่เรียกผิดเป็น JSON",
      params: [
        { name: "server.uri()", desc: "ดึงชื่อเส้นทาง (Endpoint) ที่ Client พิมพ์เรียกเข้ามา เพื่อส่งกลับไปช่วยดีบักในคีย์ \"uri\"" },
        { name: "sendJson(404, err)", desc: "ตอบกลับด้วยรหัส 404 Not Found เพื่อบอก Client ชัดเจนว่าไม่มี Endpoint นี้" }
      ]
    },
    {
      id: "l2-updateled",
      label: "บรรทัด 140–155: updateLed() — กระพริบไฟแบบ Non-blocking",
      lines: [140, 155],
      title: "ควบคุมไฟ LED 4 โหมดด้วย millis() โดยไม่หยุดการทำงานของ Web Server",
      summary:
        "ฟังก์ชันนี้ถูกเรียกใน loop() นับพันครั้งต่อวินาที เมื่อถึงรอบเวลาที่กำหนด (100 ms สำหรับ fast หรือ 500 ms สำหรับ blink) จึงค่อยสลับไฟ",
      params: [
        { name: "digitalWrite(PIN_LED, LOW/HIGH)", desc: "สำหรับโหมด \"off\" และ \"on\" จะสั่งปิดหรือเปิดไฟทันทีแล้ว return" },
        { name: "(ledMode == \"fast\") ? 100 : 500", desc: "Ternary Operator (? :) คือรูปย่อของ if-else ในบรรทัดเดียว (เงื่อนไข ? ค่าเมื่อจริง : ค่าเมื่อเท็จ): ถ้าเป็น fast ใช้คาบ 100 ms ไม่เช่นนั้นใช้ 500 ms (บรรทัดถัดมาใช้ ledPinState ? HIGH : LOW แบบเดียวกัน)" },
        { name: "millis() - lastBlinkMs >= interval", desc: "หัวใจของ Non-blocking Timer: เช็กว่าเวลาผ่านไปครบหรือยัง ถ้ายังไม่ครบก็ผ่านไปเลย ไม่นั่งรอเหมือน delay()" },
        { name: "ledPinState = !ledPinState", desc: "การใช้เครื่องหมาย ! (NOT) หน้าตัวแปร bool คือการสลับค่า (Toggle) จาก false เป็น true และจาก true เป็น false เพื่อให้ไฟสลับติด–ดับทุกครั้งที่ครบรอบ" }
      ]
    },
    {
      id: "l2-setup",
      label: "บรรทัด 157–175: setup() ลงทะเบียน 4 Endpoints + onNotFound",
      lines: [157, 175],
      title: "ตั้งค่าขา GPIO 2 เป็น OUTPUT, ต่อ Wi-Fi และผูก Route ทั้งหมด",
      summary:
        "สังเกตว่า /api/led สามารถลงทะเบียนซ้ำ URL เดียวกันได้ แต่แยกตาม HTTP Method (GET vs POST) ซึ่งเป็นหลักการของ RESTful API",
      params: [
        { name: "pinMode(PIN_LED, OUTPUT)", desc: "ตั้งค่าขา GPIO 2 ให้เป็น Output เพื่อจ่ายไฟให้หลอด Onboard LED (เริ่มต้นสั่ง LOW ให้ดับก่อน)" },
        { name: "server.on(\"/api/led\", HTTP_GET / HTTP_POST)", desc: "URL เดียวกันคือ /api/led แต่ถ้าส่ง GET จะไป handleGetLed() ส่วนถ้าส่ง POST จะไป handlePostLed()" },
        { name: "server.onNotFound(handleNotFound)", desc: "กำหนดฟังก์ชันจับกรณีเรียก Endpoint อื่นๆ ที่ไม่ได้ลงทะเบียนไว้ทั้งหมด" }
      ]
    },
    {
      id: "l2-loop",
      label: "บรรทัด 177–180: loop() ทำงานควบคู่ 2 หน้าที่พร้อมกัน",
      lines: [177, 180],
      title: "รับคำขอเว็บและอัปเดตไฟกระพริบพร้อมกันอย่างลื่นไหล",
      summary:
        "เพราะไม่มี delay() ขวางทางใน loop() ทั้ง server.handleClient() และ updateLed() จึงทำงานสลับกันได้ภายในเสี้ยวไมโครวินาที",
      params: [
        { name: "server.handleClient()", desc: "ตอบสนอง API/หน้าเว็บได้ทันทีตลอดเวลา" },
        { name: "updateLed()", desc: "ตรวจเวลา millis() เพื่อสลับไฟ LED ในโหมด blink/fast อย่างสม่ำเสมอ" }
      ]
    }
  ];

  // ============================================================================
  // Theory Section Renderers (#h1-theory-root, #h2-theory-root, #h3-theory-root, #cs-root)
  // ============================================================================

  function renderHour1Theory() {
    var root = document.getElementById("h1-theory-root");
    if (!root) return;

    root.innerHTML =
      '<div class="card">' +
        '<div class="card-header">' +
          '<div>' +
            '<span class="pill pill-blue">พื้นฐานที่ 1</span>' +
            '<h3>ปูพื้นฐาน: คำศัพท์สำคัญ IP, Port 80, HTTP, URL และสถาปัตยกรรม Client–Server</h3>' +
            '<p class="card-desc">เข้าใจภาพรวมและคำศัพท์พื้นฐานการสื่อสารผ่าน Wi-Fi แม้ไม่เคยเรียนมาก่อนก็อ่านเข้าใจได้</p>' +
          '</div>' +
        '</div>' +
        '<div class="callout" style="margin-bottom: 14px;">' +
          '<strong>ศัพท์พื้นฐาน 3 คำที่ต้องรู้จักก่อนเริ่ม:</strong>' +
          '<ul style="margin: 6px 0 0 18px;">' +
            '<li><strong>HTTP (Hypertext Transfer Protocol):</strong> คือ <em>"กติกาหรือภาษาสากล"</em> ที่เบราว์เซอร์และ ESP32 ใช้ส่งคำขอ-ตอบกลับหากันผ่านเครือข่าย</li>' +
            '<li><strong>URL &amp; Endpoint:</strong> เช่น <code>http://192.168.1.45/api/sensor</code> แบ่งเป็น <code>192.168.1.45</code> (ที่อยู่บอร์ด) + <code>/api/sensor</code> (เรียกว่า <strong>Endpoint</strong> หรือชื่อประตูบริการย่อยบนบอร์ด)</li>' +
            '<li><strong>HTML (HyperText Markup Language):</strong> คือภาษาสร้างหน้าเว็บ (เช่น <code>&lt;h1&gt;</code>, <code>&lt;button&gt;</code>) ที่เบราว์เซอร์อ่านแล้ววาดเป็นปุ่มและข้อความให้คนใช้งาน</li>' +
          '</ul>' +
        '</div>' +
        '<div class="grid-3">' +
          '<div class="concept-box">' +
            '<h4>1. Client กับ Server คือใคร?</h4>' +
            '<p><strong>Client (ผู้ขอใช้บริการ):</strong> คือเว็บเบราว์เซอร์ (Chrome/Edge), แอปมือถือ หรือสคริปต์โปรแกรมต่างๆ ที่เป็นฝ่ายเริ่มต้นส่งคำขอ</p>' +
            '<p><strong>Server (ผู้ให้บริการ):</strong> ในแล็บนี้คือบอร์ด <strong>ESP32</strong> ที่เปิดรอรับคำขอและส่งข้อมูลหรือตอบรับคำสั่งกลับไป</p>' +
          '</div>' +
          '<div class="concept-box">' +
            '<h4>2. IP Address &amp; Port 80</h4>' +
            '<p><strong>IP Address</strong> เปรียบเหมือน <em>"บ้านเลขที่"</em> ของบอร์ด ESP32 ในวง Wi-Fi เดียวกัน เช่น <code>192.168.1.45</code> (ดูได้จาก Serial Monitor)</p>' +
            '<p><strong>Port 80</strong> เปรียบเหมือน <em>"ประตูร้าน"</em> มาตรฐานสำหรับโปรโตคอล HTTP ดังนั้นเวลาเปิด <code>http://192.168.1.45/</code> เบราว์เซอร์จะวิ่งไปที่พอร์ต 80 อัตโนมัติ</p>' +
          '</div>' +
          '<div class="concept-box">' +
            '<h4>3. ฮาร์ดแวร์ใน Lab 03</h4>' +
            '<p><strong>Onboard LED (<code>GPIO 2</code>):</strong> หลอดไฟบนบอร์ด ESP32 ใช้แสดงสถานะ 4 โหมด (<code>off</code>, <code>on</code>, <code>blink</code>, <code>fast</code>)</p>' +
            '<p><strong>Potentiometer 10 k&Omega; (<code>GPIO 34</code>):</strong> ตัวต้านทานปรับค่าได้ (3.3V – GPIO 34 – GND) สำหรับอ่านแรงดัน Analog 0–3.3V (ADC 0–4095)</p>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="card">' +
        '<div class="card-header">' +
          '<div>' +
            '<span class="pill pill-teal">คลังคำศัพท์ก่อนเริ่ม</span>' +
            '<h3>คำศัพท์ฮาร์ดแวร์และเครื่องมือที่ต้องรู้ (Hardware &amp; Tools Glossary)</h3>' +
            '<p class="card-desc">ปูพื้นฐานคำศัพท์ฮาร์ดแวร์และซอฟต์แวร์ทั้งหมดให้เข้าใจตรงกันก่อนเข้าสู่ Simulator และโค้ดจริง</p>' +
          '</div>' +
        '</div>' +
        '<div class="grid-2">' +
          '<div class="concept-box">' +
            '<h4>ฝั่งฮาร์ดแวร์ (ESP32 &amp; สัญญาณไฟฟ้า)</h4>' +
            '<ul>' +
              '<li><strong>GPIO (General-Purpose Input/Output):</strong> ขาอเนกประสงค์รอบตัวบอร์ดสำหรับรับสัญญาณเข้า (Input) หรือจ่ายไฟออก (Output) โดยสัญญาณดิจิทัลมี 2 ค่าคือ <code>HIGH (3.3V = ไฟติด)</code> และ <code>LOW (0V = ไฟดับ)</code></li>' +
              '<li><strong>ทำไม ESP32 ใช้ไฟ 3.3V (ไม่ใช่ 5V):</strong> ชิป ESP32 ทำงานที่แรงดันลอจิก <strong>3.3V</strong> เท่านั้น ห้ามป้อนไฟ 5V เข้าขา GPIO โดยตรงเพราะอาจทำให้ขาพินหรือชิปเสียหายถาวรได้</li>' +
              '<li><strong>ADC 12-bit (Analog-to-Digital Converter):</strong> วงจรแปลงแรงดันต่อเนื่อง <code>0–3.3V</code> ให้เป็นตัวเลขดิจิทัล <code>0–4095</code> เพราะความละเอียด 12 บิตแทนค่าได้ทั้งหมด <code>2<sup>12</sup> = 4096</code> ระดับ</li>' +
              '<li><strong>Serial Monitor &amp; Baud rate 115200:</strong> หน้าต่างรับข้อความแจ้งสถานะจากบอร์ดผ่านสาย USB โดยต้องตั้งความเร็วสื่อสาร (Baud rate) ที่ <code>115200</code> ให้ตรงกับโค้ด <code>Serial.begin(115200)</code> มิฉะนั้นจะเห็นอักษรขยะ</li>' +
            '</ul>' +
          '</div>' +
          '<div class="concept-box">' +
            '<h4>ฝั่งข้อมูลและเครื่องมือในบทเรียน</h4>' +
            '<ul>' +
              '<li><strong>Bytes (B):</strong> หน่วยวัดขนาดข้อมูลดิจิทัล (ตัวอักษรภาษาอังกฤษ 1 ตัวใช้ประมาณ <strong>1 Byte</strong>) เช่น หน้าเว็บ HTML ยาว ~530 B เทียบกับข้อมูล JSON สั้นๆ เพียง ~30 B</li>' +
              '<li><strong>JSON (ตัวอย่างล่วงหน้า):</strong> รูปแบบข้อความสั้นๆ สำหรับแพ็กข้อมูลสื่อสารกัน เช่น <code>{"mode":"blink"}</code> เพื่อสั่งให้ไฟกระพริบ (จะได้เจาะลึกเต็มรูปแบบในชั่วโมงที่ 2)</li>' +
              '<li><strong>Browser (Chrome/Edge):</strong> เว็บเบราว์เซอร์หลักสำหรับเปิดหน้าเว็บ ทดสอบเรียก URL (<code>GET</code>) โดยตรง และแสดงผลหน้า Dashboard</li>' +
              '<li><strong>F12 DevTools (แท็บ Network):</strong> เครื่องมือตรวจสอบที่ติดมากับเบราว์เซอร์ (กดปุ่ม <code>F12</code>) สำหรับดูคำขอ <code>GET</code>/<code>POST</code>, Status Code, ข้อมูล JSON และขนาด Bytes แบบเรียลไทม์โดยไม่ต้องลงโปรแกรมเพิ่ม</li>' +
              '<li><strong>JavaScript <code>fetch()</code>:</strong> คำสั่งในหน้าเว็บยุคใหม่ที่ช่วยให้เบราว์เซอร์ดึงข้อมูล JSON หรือส่งคำสั่งไปที่ ESP32 เบื้องหลังได้โดยไม่ต้องกด Refresh</li>' +
            '</ul>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="card">' +
        '<div class="card-header">' +
          '<div>' +
            '<span class="pill pill-blue">พื้นฐานที่ 2</span>' +
            '<h3>โครงสร้างข้อความ HTTP Request / Response, GET vs POST และ Status Codes</h3>' +
            '<p class="card-desc">ทุกครั้งที่คลิกเว็บหรือยิง API คอมพิวเตอร์กับ ESP32 จะคุยกันด้วยข้อความ 3 ส่วนเสมอ</p>' +
          '</div>' +
        '</div>' +
        '<div class="grid-2">' +
          '<div class="concept-box">' +
            '<h4>ข้อความ HTTP มี 3 ส่วนหลัก</h4>' +
            '<ol>' +
              '<li><strong>บรรทัดแรก (Request Line / Status Line):</strong> ฝั่งขอจะระบุ Method + Endpoint เช่น <code>POST /api/led HTTP/1.1</code> ส่วนฝั่งตอบจะส่งผลลัพธ์ เช่น <code>HTTP/1.1 200 OK</code></li>' +
              '<li><strong>ส่วนหัว (Headers):</strong> ข้อมูลกำกับ เช่น <code>Content-Type: application/json</code> เพื่อบอกว่าเนื้อหาที่แนบมาเป็นรูปแบบใด</li>' +
              '<li><strong>เนื้อหา (Body):</strong> ข้อมูลจริง เช่น โค้ดหน้าเว็บ HTML หรือข้อความ JSON (สำหรับคำสั่ง <code>GET</code> ปกติจะไม่มี Request Body)</li>' +
            '</ol>' +
          '</div>' +
          '<div class="concept-box">' +
            '<h4>GET vs POST ใช้ต่างกันอย่างไร?</h4>' +
            '<table class="data-table">' +
              '<thead><tr><th>Method</th><th>หน้าที่หลักในงาน IoT</th><th>ตัวอย่างใน Lab 03</th></tr></thead>' +
              '<tbody>' +
                '<tr><td><code>GET</code></td><td><strong>อ่านค่า / ดึงข้อมูล</strong> โดยไม่เปลี่ยนแปลงสถานะอุปกรณ์</td><td><code>GET /</code>, <code>GET /api/sensor</code>, <code>GET /api/led</code></td></tr>' +
                '<tr><td><code>POST</code></td><td><strong>ส่งคำสั่ง / ส่งข้อมูล</strong> เพื่อเปลี่ยนสถานะอุปกรณ์</td><td><code>POST /api/led</code> พร้อม JSON <code>{"mode":"fast"}</code></td></tr>' +
              '</tbody>' +
            '</table>' +
          '</div>' +
        '</div>' +
        '<div style="margin-top: 16px;">' +
          '<table class="data-table">' +
            '<thead><tr><th>Status Code</th><th>ความหมาย</th><th>เมื่อไหร่ที่ ESP32 ใน Lab 03 ส่งรหัสนี้กลับมา?</th></tr></thead>' +
            '<tbody>' +
              '<tr><td><span class="pill pill-green">200 OK</span></td><td>ประมวลผลสำเร็จ</td><td>เปิดหน้าเว็บได้, อ่านค่าเซนเซอร์สำเร็จ หรือสั่งเปลี่ยนโหมด LED สำเร็จ</td></tr>' +
              '<tr><td><span class="pill pill-amber">400 Bad Request</span></td><td>คำขอหรือข้อมูลที่ส่งมาผิดรูปแบบ</td><td>ไม่ได้แนบ JSON body, รูปแบบ JSON พิมพ์ผิด หรือสั่งโหมดที่ไม่มีอยู่จริง (เช่น <code>"turbo"</code>)</td></tr>' +
              '<tr><td><span class="pill pill-red">404 Not Found</span></td><td>ไม่พบ URL (Endpoint) ที่เรียก</td><td>Client เรียกเส้นทางที่ไม่ได้ลงทะเบียนไว้บน ESP32 เช่น <code>/api/unknown</code></td></tr>' +
            '</tbody>' +
          '</table>' +
        '</div>' +
        '<div class="callout" style="margin-top: 14px;">' +
          '<strong>ข้อจำกัดของ Web Server ตอนที่ 1:</strong> โค้ดตอนที่ 1 ส่งหน้า HTML ทั้งหน้ากลับมาทุกครั้งที่กด Refresh ทำให้เปลืองแบนด์วิดท์ หน้าเว็บกระพริบ และแอปมือถือหรือ Python นำค่าไปใช้ต่อยาก จึงต้องยกระดับเป็น <strong>RESTful API + JSON</strong> ในชั่วโมงที่ 2' +
        '</div>' +
      '</div>';
  }

  function renderHour2Theory() {
    var root = document.getElementById("h2-theory-root");
    if (!root) return;

    root.innerHTML =
      '<div class="card">' +
        '<div class="card-header">' +
          '<div>' +
            '<span class="pill pill-teal">ปูพื้นฐานคำศัพท์</span>' +
            '<h3>API, RESTful API และ JSON คืออะไร? (อ่านจบเข้าใจทันที)</h3>' +
            '<p class="card-desc">คำอธิบายสำหรับผู้เริ่มต้นที่ยังไม่เคยรู้จักคำเหล่านี้มาก่อน</p>' +
          '</div>' +
        '</div>' +
        '<div class="grid-3">' +
          '<div class="concept-box">' +
            '<h4>1. API คืออะไร?</h4>' +
            '<p><strong>API (Application Programming Interface)</strong> คือ <strong>"ช่องทางหรือตัวกลางรับ-ส่งคำสั่งระหว่างโปรแกรม"</strong></p>' +
            '<p>เปรียบเหมือน <em>บริกรร้านอาหาร</em>: ลูกค้า (เว็บ/แอปมือถือ) ไม่ต้องเดินเข้าครัวไปกดขาไฟเอง แค่สั่งผ่านเมนูของ API แล้ว ESP32 จะจัดการฮาร์ดแวร์ให้แล้วส่งผลลัพธ์กลับมา</p>' +
          '</div>' +
          '<div class="concept-box">' +
            '<h4>2. RESTful API คืออะไร?</h4>' +
            '<p><strong>RESTful API</strong> คือ <strong>"มาตรฐานการจัดระเบียบ API บนเว็บให้เข้าใจง่ายตรงกัน"</strong> โดยยึดหลัก 3 ข้อ:</p>' +
            '<ul>' +
              '<li>ตั้งชื่อ Endpoint ตามอุปกรณ์ เช่น <code>/api/sensor</code>, <code>/api/led</code></li>' +
              '<li>ใช้ Method ให้ตรงงาน (<code>GET</code> = อ่านค่า, <code>POST</code> = สั่งงาน)</li>' +
              '<li>ตอบ Status Code ตามจริง (<code>200</code>, <code>400</code>, <code>404</code>)</li>' +
            '</ul>' +
          '</div>' +
          '<div class="concept-box">' +
            '<h4>3. JSON คืออะไร?</h4>' +
            '<p><strong>JSON (JavaScript Object Notation)</strong> คือ <strong>"รูปแบบข้อความมาตรฐานสำหรับแพ็กข้อมูลส่งหากัน"</strong> หน้าตาเป็นคู่ <code>"ชื่อข้อมูล": ค่า</code></p>' +
            '<p>เช่น <code>{"raw":2048,"voltage":1.65}</code> แม้ชื่อจะมีคำว่า JavaScript แต่ <strong>ใช้ได้กับทุกภาษา</strong> (C++, Python, แอปมือถือ) เพราะขนาดเล็ก อ่านง่ายทั้งคนและเครื่อง</p>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="card">' +
        '<div class="card-header">' +
          '<div>' +
            '<span class="pill pill-teal">แนวคิด RESTful API</span>' +
            '<h3>ทำไม Web Server แบบเดิมไม่พอ? เปรียบเทียบ HTML ทั้งหน้า vs JSON API</h3>' +
            '<p class="card-desc">แยก "หน้าตาแสดงผล (Frontend)" ออกจาก "ข้อมูลและคำสั่ง (API)" เพื่อให้เชื่อมต่อได้ทุกแพลตฟอร์ม</p>' +
          '</div>' +
        '</div>' +
        '<div class="grid-2">' +
          '<div class="concept-box">' +
            '<h4>แบบเดิม (ตอนที่ 1: ส่ง HTML ทั้งหน้า)</h4>' +
            '<ul>' +
              '<li>ทุกครั้งที่อยากได้ค่าเซนเซอร์ใหม่ ผู้ใช้ต้องกดปุ่ม Refresh เพื่อโหลดไฟล์ HTML ยาว ~500+ Bytes ใหม่ทั้งหมด</li>' +
              '<li>ข้อมูลตัวเลขปนอยู่กับแท็ก <code>&lt;h1&gt;</code>, <code>&lt;p&gt;</code>, <code>&lt;b&gt;</code> ทำให้โปรแกรมอื่น (เช่น Mobile App หรือ Python) แกะค่าไปใช้ยาก</li>' +
            '</ul>' +
          '</div>' +
          '<div class="concept-box">' +
            '<h4>แบบ RESTful API (ตอนที่ 2: ส่งเฉพาะ JSON)</h4>' +
            '<ul>' +
              '<li>ESP32 ส่งหน้า Dashboard ให้เบราว์เซอร์แค่ <strong>1 ครั้ง</strong> ตอนเปิดเว็บ จากนั้นเบราว์เซอร์ใช้ JavaScript <code>fetch()</code> ขอเฉพาะ JSON สั้นๆ เช่น <code>{"raw":2048,"voltage":1.65}</code> (~30 Bytes)</li>' +
              '<li>หน้าเว็บ Dashboard, เว็บจากเครื่องอื่น (ผ่าน Browser), แอปมือถือ หรือสคริปต์ Python สามารถคุยกับ API ชุดเดียวกันได้ทันทีโดยไม่ต้องแก้โค้ด HTML บน ESP32</li>' +
            '</ul>' +
          '</div>' +
        '</div>' +
        '<div class="callout callout-teal" style="margin-top: 14px;">' +
          '<strong>กฎการออกแบบ RESTful API (REST Design Rule):</strong> ' +
          'ตั้งชื่อ <strong>Resource เป็นคำนาม (Noun)</strong> เช่น <code>/api/sensor</code>, <code>/api/led</code> (ระบุว่าคุยกับอุปกรณ์ใด) และใช้ <strong>HTTP Method เป็นคำกริยา (Verb)</strong> เช่น <code>GET</code> (อ่าน) หรือ <code>POST</code> (สั่งเปลี่ยนแปลง)<br>' +
          '<small><strong>ทำไมใช้ JSON Body แทน Query String (<code>/relay?cmd=on</code>):</strong> เพราะ JSON Body รองรับข้อมูลหลายฟิลด์และแยกชนิดข้อมูล (ข้อความ/ตัวเลข/บูลีน) ได้ชัดเจน ตรวจสอบความถูกต้องด้วย ArduinoJson ได้เป็นระบบ และไม่ทิ้งคำสั่งควบคุมไว้ในประวัติ URL</small>' +
        '</div>' +
        '<div style="margin-top: 16px;">' +
          '<table class="data-table">' +
            '<thead><tr><th>Method</th><th>Endpoint</th><th>หน้าที่การทำงานในตอนที่ 2</th></tr></thead>' +
            '<tbody>' +
              '<tr><td><code>GET</code></td><td><code>/</code></td><td>ส่งหน้า Web Dashboard (ใช้ JS <code>fetch()</code> เรียก API อัตโนมัติทุก 1 วินาที)</td></tr>' +
              '<tr><td><code>GET</code></td><td><code>/api/sensor</code></td><td>อ่านค่าเซนเซอร์ Potentiometer (<code>raw</code>, <code>voltage</code>) ในรูปแบบ JSON</td></tr>' +
              '<tr><td><code>GET</code></td><td><code>/api/led</code></td><td>อ่านโหมดการทำงานปัจจุบันของ Onboard LED ในรูปแบบ JSON</td></tr>' +
              '<tr><td><code>POST</code></td><td><code>/api/led</code></td><td>รับ JSON <code>{"mode":"..."}</code> เพื่อสั่งงาน LED (<code>off</code>, <code>on</code>, <code>blink</code>, <code>fast</code>)</td></tr>' +
            '</tbody>' +
          '</table>' +
        '</div>' +
      '</div>' +

      '<div class="card">' +
        '<div class="card-header">' +
          '<div>' +
            '<span class="pill pill-teal">รูปแบบข้อมูลมาตรฐาน</span>' +
            '<h3>รู้จักโครงสร้าง JSON และเหตุผลที่ต้องใช้ไลบรารี ArduinoJson v7</h3>' +
            '<p class="card-desc">กติกาไวยากรณ์ JSON ที่มือใหม่ต้องรู้ เพื่อไม่ให้เจอ 400 Bad Request</p>' +
          '</div>' +
        '</div>' +
        '<div class="grid-2">' +
          '<div class="concept-box">' +
            '<h4>ชนิดข้อมูลพื้นฐานใน JSON</h4>' +
            '<ul>' +
              '<li><strong>Object <code>{ ... }</code>:</strong> กลุ่มคู่ <code>"key": value</code> โดยชื่อ Key ต้องครอบด้วย <strong>เครื่องหมายคำพูดคู่ <code>"..."</code> เสมอ</strong></li>' +
              '<li><strong>String <code>"fast"</code>:</strong> ข้อความ ต้องครอบด้วย <code>"..."</code> (ห้ามใช้ Single quote <code>\'...\'</code>)</li>' +
              '<li><strong>Number <code>2048</code>, <code>1.65</code>:</strong> ตัวเลขจำนวนเต็มหรือทศนิยม ไม่ต้องใส่เครื่องหมายคำพูด</li>' +
              '<li><strong>Boolean <code>true</code> / <code>false</code>:</strong> ค่าจริงหรือเท็จ (ตัวพิมพ์เล็กทั้งหมด)</li>' +
              '<li><strong>Array <code>[ ... ]</code> &amp; <code>null</code>:</strong> <code>Array</code> คือรายการข้อมูลหลายค่าเรียงในวงเล็บก้ามปู เช่น <code>["off","on","blink","fast"]</code> ส่วน <code>null</code> คือค่าว่าง (และ <strong>ห้ามมีลูกน้ำ <code>,</code> ปิดท้ายรายการสุดท้าย</strong>)</li>' +
            '</ul>' +
          '</div>' +
          '<div class="concept-box">' +
            '<h4>ทำไมต้องใช้ ArduinoJson v7 (<code>JsonDocument</code>)?</h4>' +
            '<ul>' +
              '<li><strong>ไม่ต่อ String เอง:</strong> การเขียน <code>"{\\"raw\\":" + String(raw) + "}"</code> เสี่ยงลืมเครื่องหมายคำพูดหรือเว้นวรรคจน JSON พัง</li>' +
              '<li><strong>ปลอดภัยและอ่านง่าย:</strong> <code>doc["raw"] = raw;</code> แล้วเรียก <code>serializeJson(doc, out);</code> การันตี JSON ถูกต้อง 100%</li>' +
              '<li><strong>ตรวจสอบข้อผิดพลาดในตัว:</strong> ฝั่งรับใช้ <code>deserializeJson(req, body)</code> เช็กได้ทันทีว่า Client ส่ง JSON เสียหรือไม่</li>' +
              '<li><strong>Whitelist Validation:</strong> ตรวจเช็กให้รับเฉพาะรายชื่อค่าที่อนุญาตเท่านั้น (เช่น <code>off</code>, <code>on</code>, <code>blink</code>, <code>fast</code>) หากส่งคำอื่นมาให้ตอบ <code>400 Bad Request</code> ทันที</li>' +
              '<li><strong>จุดเปลี่ยนสำคัญของ v7:</strong> ใช้คลาสเดียวคือ <code>JsonDocument</code> แทน <code>StaticJsonDocument</code> / <code>DynamicJsonDocument</code> ของ v6</li>' +
            '</ul>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="card">' +
        '<div class="card-header">' +
          '<div>' +
            '<span class="pill pill-purple">เครื่องมือบน Browser &amp; Dashboard Frontend</span>' +
            '<h3>รู้จักเครื่องมือตรวจสอบบน Browser, CORS และ JavaScript <code>fetch()</code></h3>' +
            '<p class="card-desc">คำอธิบายภาษาคนสำหรับการตรวจสอบ API ผ่านเบราว์เซอร์ (F12), สิทธิ์ CORS และคำสั่ง JavaScript ในหน้า Dashboard</p>' +
          '</div>' +
        '</div>' +
        '<div class="grid-2">' +
          '<div class="concept-box">' +
            '<h4>การตรวจสอบการทำงานผ่าน Browser (<code>F12 &rarr; Network</code>) และ <code>CORS</code></h4>' +
            '<ul>' +
              '<li><strong>ทำไม <code>F12 &rarr; Network &rarr; Fetch/XHR</code> ถึงครบจบในตัว:</strong> ไม่ต้องลงโปรแกรมเสริม เพียงกด <code>F12</code> เปิดแท็บ <strong>Network</strong> แล้วกรอง <strong>Fetch/XHR</strong> ก็ตรวจดูได้ทั้งคำขอ <code>GET</code>/<code>POST</code>, <code>Status 200</code>/<code>400</code>/<code>404</code>, ข้อมูล <strong>JSON Payload</strong> และขนาดเป็น <strong>Bytes</strong></li>' +
              '<li><strong>ทดสอบ <code>GET</code> และ <code>404</code> ในช่อง URL ของ Browser ได้ทันที:</strong> พิมพ์ <code>http://&lt;ESP32_IP&gt;/api/sensor</code> หรือ <code>/api/led</code> เพื่ออ่านค่า JSON และลองพิมพ์ <code>/api/unknown</code> เพื่อดูการตอบ <code>404 Not Found</code></li>' +
              '<li><strong>ทดสอบ <code>POST</code> ผ่านหน้าเว็บและ Console:</strong> กดปุ่มคุมไฟบน Dashboard เพื่อดูคำขอ <code>POST /api/led</code> ในแท็บ Network หรือลองรัน <code>fetch()</code> ในแท็บ <strong>Console</strong></li>' +
              '<li><strong><code>CORS</code> (<code>Access-Control-Allow-Origin: *</code>):</strong> ป้ายอนุญาตจาก ESP32 ที่ทำให้เว็บ HTML/JS บนเครื่องอื่นสามารถเรียก <code>fetch(\'http://&lt;ESP32_IP&gt;/api/sensor\')</code> ข้ามเครื่องได้โดยไม่ถูกเบราว์เซอร์บล็อก</li>' +
            '</ul>' +
          '</div>' +
          '<div class="concept-box">' +
            '<h4>สรุปคำสั่ง JavaScript <code>fetch()</code> ใน Dashboard</h4>' +
            '<ul>' +
              '<li><strong><code>async / await</code>:</strong> คำสั่งบอกให้ JavaScript รอผลลัพธ์จากเครือข่ายให้เสร็จทีละขั้นแบบอ่านง่าย โดยไม่ทำให้หน้าเว็บค้างระหว่างรอ</li>' +
              '<li><strong><code>fetch()</code>:</strong> คำสั่งยิง HTTP Request (<code>GET</code> หรือ <code>POST</code>) ออกไปคุยกับ ESP32 เบื้องหลังโดยไม่ต้องรีเฟรชหน้าเว็บ</li>' +
              '<li><strong><code>res.json()</code>:</strong> แกะข้อความ JSON ที่ ESP32 ส่งกลับมาให้เป็นข้อมูล Object ใน JavaScript เพื่อดึงค่า <code>data.raw</code> หรือ <code>data.mode</code></li>' +
              '<li><strong><code>JSON.stringify()</code>:</strong> แปลงข้อมูล Object ใน JavaScript (เช่น <code>{ mode: "fast" }</code>) ให้เป็นข้อความ JSON มาตรฐานก่อนแนบส่งไปกับ <code>POST</code></li>' +
              '<li><strong><code>setInterval()</code>:</strong> ตั้งเวลาให้เรียกฟังก์ชันเดิมซ้ำอัตโนมัติ (เช่น <code>setInterval(loadSensor, 1000)</code> = ดึงค่าเซนเซอร์ใหม่ทุก 1 วินาที)</li>' +
              '<li><strong><code>document.getElementById()</code>:</strong> ค้นหาตำแหน่งแท็ก HTML บนหน้าเว็บตามชื่อ <code>id</code> (เช่น <code>id="raw"</code>) เพื่อเปลี่ยนตัวเลขเฉพาะจุดทันที</li>' +
            '</ul>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  function renderHour3Theory() {
    var root = document.getElementById("h3-theory-root");
    if (!root) return;

    root.innerHTML =
      '<div class="card">' +
        '<div class="card-header">' +
          '<div>' +
            '<span class="pill pill-amber">หัวใจความเสถียรของระบบฝังตัว</span>' +
            '<h3>ทำไม <code>delay()</code> ถึงทำเว็บค้าง และ <code>millis()</code> แก้ปัญหาอย่างไร?</h3>' +
            '<p class="card-desc">เข้าใจความแตกต่างระหว่าง Blocking vs Non-blocking ด้วยภาพเปรียบเทียบในชีวิตจริง</p>' +
          '</div>' +
        '</div>' +
        '<div class="grid-2">' +
          '<div class="concept-box">' +
            '<h4>แบบ Blocking: ใช้ <code>delay(500)</code> (เว็บค้าง!)</h4>' +
            '<p>เปรียบเหมือน <strong>พนักงานร้านกาแฟที่เอาขนมเข้าเตาอบ แล้วมายืนจ้องนาฬิกาจับเวลา 500 ms ไม่ขยับไปไหนเลย</strong></p>' +
            '<ul>' +
              '<li>ระหว่างที่ ESP32 ติดอยู่ใน <code>delay(500)</code> ซีพียูจะหยุดทำทุกอย่าง</li>' +
              '<li><code>server.handleClient()</code> ไม่ถูกเรียก ลูกค้าที่กดปุ่มหน้าเว็บหรือดึงค่าจาก API เข้ามาจะรู้สึกว่าเว็บหน่วง ตอบช้า หรือหลุดการเชื่อมต่อ</li>' +
            '</ul>' +
          '</div>' +
          '<div class="concept-box">' +
            '<h4>แบบ Non-blocking: ใช้ <code>millis()</code> (ลื่นไหล!)</h4>' +
            '<p>เปรียบเหมือน <strong>พนักงานที่จดเวลาเริ่มอบไว้ แล้วหันมารับออเดอร์ลูกค้าต่อ โดยเหลือบมองนาฬิกาเป็นระยะ</strong></p>' +
            '<ul>' +
              '<li><code>millis()</code> คืนค่าเวลาที่ผ่านไปตั้งแต่บอร์ดเปิดเครื่อง (หน่วยมิลลิวินาที)</li>' +
              '<li>สูตร <code>if (millis() - lastBlinkMs &gt;= interval)</code> ใช้เวลาเช็กไม่ถึงเสี้ยวไมโครวินาที ถ้ายังไม่ถึงรอบก็ข้ามไปทำ <code>server.handleClient()</code> ต่อทันที</li>' +
            '</ul>' +
          '</div>' +
        '</div>' +
        '<div class="callout callout-teal" style="margin-top: 14px;">' +
          '<strong>ข้อดีของการใช้เครื่องหมายลบ <code>millis() - lastBlinkMs &gt;= interval</code>:</strong> นอกจากจะไม่ขวาง Web Server แล้ว การใช้รูปแบบลบกับตัวแปร <code>unsigned long</code> (เก็บค่าได้ถึง 4,294,967,295 ms หรือประมาณ <strong>49.7 วัน</strong> ก่อนนับวนกลับเป็น 0 ใหม่ — เรียกว่า <em>Overflow</em>) ยังคำนวณส่วนต่างเวลาได้ถูกต้องเสมอแม้เปิดบอร์ดต่อเนื่องเกิน 49.7 วันก็ตาม' +
        '</div>' +
        '<div class="callout callout-amber" style="margin-top: 12px;">' +
          '<strong>คำศัพท์สำคัญในการทดสอบประสิทธิภาพ:</strong> ' +
          '<strong>Latency (เวลาหน่วงในการรอตอบกลับ)</strong> คือระยะเวลานับตั้งแต่ Client ส่ง Request ไปจนถึงตอนได้รับ Response กลับมาจาก ESP32 (ยิ่งใช้ <code>delay()</code> นาน Latency ยิ่งพุ่งสูง); และ ' +
          '<strong>Timeout (หมดเวลารอ)</strong> คืออาการที่ Client รอคำตอบนานเกินกำหนด (เช่น ESP32 ติด <code>delay()</code> ยาว) จนเบราว์เซอร์หรือโปรแกรม Client ยอมแพ้และตัดการเชื่อมต่อพร้อมแจ้ง Error' +
        '</div>' +
      '</div>';
  }

  function renderCheatSheet() {
    var root = document.getElementById("cs-root");
    if (!root) return;

    var browserTestCardsHtml = [];
    for (var i = 0; i < browserTestExamples.length; i++) {
      var ex = browserTestExamples[i];
      var badgeClass = ex.method === "POST" ? "pill-amber" : "pill-blue";
      var statusClass = ex.expectedStatus.indexOf("200") === 0
        ? "pill-green"
        : (ex.expectedStatus.indexOf("400") === 0 ? "pill-amber" : "pill-red");

      browserTestCardsHtml.push(
        '<div class="concept-box">' +
          '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:6px;">' +
            '<strong>' + escapeHtml(ex.title) + '</strong>' +
            '<div>' +
              '<span class="pill ' + badgeClass + '">' + escapeHtml(ex.method) + '</span> ' +
              '<span class="pill ' + statusClass + '">' + escapeHtml(ex.expectedStatus) + '</span>' +
            '</div>' +
          '</div>' +
          '<p style="margin:4px 0 8px; font-size:0.9rem; color:var(--text-muted);">' + escapeHtml(ex.desc) + '</p>' +
          '<div class="http-box" style="display:flex; justify-content:space-between; align-items:center; gap:10px;">' +
            '<code style="background:transparent; color:#e2e8f0; padding:0; word-break:break-all;">' + escapeHtml(ex.snippet) + '</code>' +
            '<button type="button" class="btn btn-sm btn-outline js-copy-inline" style="flex-shrink:0;" data-copy-text="' + escapeHtml(ex.snippet) + '">คัดลอก</button>' +
          '</div>' +
        '</div>'
      );
    }

    var jsonCreateSnippet = [
      "JsonDocument doc;",
      'doc["raw"] = raw;',
      'doc["voltage"] = round(volt * 100.0f) / 100.0f;',
      "sendJson(200, doc);"
    ].join("\n");

    var jsonParseSnippet = [
      "JsonDocument req;",
      'DeserializationError err = deserializeJson(req, server.arg("plain"));',
      'if (err || !req["mode"].is<const char*>()) {',
      "  // ตอบ 400 Bad Request",
      "}",
      'String mode = req["mode"].as<String>();'
    ].join("\n");

    root.innerHTML =
      '<div class="grid-2">' +
        '<div class="card">' +
          '<div class="card-header">' +
            '<div>' +
              '<span class="pill pill-blue">HTTP Reference</span>' +
              '<h3>ตารางสรุป HTTP Methods &amp; Status Codes</h3>' +
            '</div>' +
          '</div>' +
          '<table class="data-table">' +
            '<thead><tr><th>Method / Code</th><th>ชื่อ / หน้าที่</th><th>การใช้งานจริงใน Lab 03</th></tr></thead>' +
            '<tbody>' +
              '<tr><td><code>GET</code></td><td>อ่านข้อมูล</td><td>เปิดหน้าเว็บ <code>/</code>, อ่านค่า <code>/api/sensor</code> และ <code>/api/led</code></td></tr>' +
              '<tr><td><code>POST</code></td><td>ส่งคำสั่ง</td><td>ส่ง JSON <code>{"mode":"fast"}</code> ไปยัง <code>/api/led</code></td></tr>' +
              '<tr><td><code>200 OK</code></td><td>สำเร็จ</td><td>คืนค่าหน้า HTML หรือ JSON ผลลัพธ์</td></tr>' +
              '<tr><td><code>400 Bad Request</code></td><td>ข้อมูลผิดพลาด</td><td>ไม่มี JSON body, JSON ผิดรูปแบบ หรือส่งโหมดที่ไม่รองรับ</td></tr>' +
              '<tr><td><code>404 Not Found</code></td><td>ไม่พบเส้นทาง</td><td>เรียก Endpoint ที่ไม่ได้ลงทะเบียนไว้ เช่น <code>/api/unknown</code></td></tr>' +
            '</tbody>' +
          '</table>' +
          '<div class="callout callout-teal" style="margin-top:14px;">' +
            '<strong>สรุปขาฮาร์ดแวร์ ESP32 (NodeMCU-32S):</strong><br>' +
            '&bull; <code>GPIO 2</code> = Onboard LED (ตั้งเป็น <code>OUTPUT</code>, 4 โหมด: <code>off</code>, <code>on</code>, <code>blink</code>, <code>fast</code>)<br>' +
            '&bull; <code>GPIO 34</code> = Potentiometer 10 k&Omega; (Input-only ADC 12-bit: 0–4095 &rarr; 0.00–3.30 V)' +
          '</div>' +
        '</div>' +

        '<div class="card">' +
          '<div class="card-header">' +
            '<div>' +
              '<span class="pill pill-teal">ArduinoJson v7 Quick Patterns</span>' +
              '<h3>รูปแบบโค้ด ArduinoJson v7 ที่ใช้บ่อย</h3>' +
            '</div>' +
          '</div>' +
          '<p style="margin-top:0;"><strong>1) การสร้าง JSON เพื่อส่งออก (Serialize):</strong></p>' +
          buildCodeShell({ id: "cs-json-create", title: "ArduinoJson v7 — สร้างและส่ง JSON", code: jsonCreateSnippet }) +
          '<p style="margin-top:14px;"><strong>2) การแกะและตรวจ JSON ที่รับเข้ามา (Deserialize + Validate):</strong></p>' +
          buildCodeShell({ id: "cs-json-parse", title: "ArduinoJson v7 — แกะและตรวจ JSON", code: jsonParseSnippet }) +
        '</div>' +
      '</div>' +

      '<div class="card">' +
        '<div class="card-header">' +
          '<div>' +
            '<span class="pill pill-purple">Browser &amp; DevTools Testing</span>' +
            '<h3>คู่มือทดสอบและตรวจสอบผ่าน Browser &amp; DevTools (<code>F12</code>)</h3>' +
            '<p class="card-desc">แทนที่ <code>&lt;ESP32_IP&gt;</code> ด้วยเลข IP ที่เห็นใน Serial Monitor (เช่น <code>192.168.1.45</code>) ก่อนเปิดในเบราว์เซอร์หรือวางใน Console</p>' +
          '</div>' +
          '<button type="button" class="btn btn-sm btn-primary js-copy-inline" data-copy-text="' + escapeHtml(browserTestScript) + '">คัดลอกชุดทดสอบทั้งหมด</button>' +
        '</div>' +
        '<div class="stack-lg">' + browserTestCardsHtml.join("") + '</div>' +
      '</div>' +

      '<div class="card">' +
        '<div class="card-header">' +
          '<div>' +
            '<span class="pill pill-red">Troubleshooting</span>' +
            '<h3>6 ปัญหาที่มือใหม่เจอบ่อย + วิธีแก้ทันที</h3>' +
            '<p class="card-desc">เช็กลิสต์แก้ปัญหาหน้างานตอนทดลองกับบอร์ด ESP32 จริง</p>' +
          '</div>' +
        '</div>' +
        '<div class="grid-2">' +
          '<div class="callout callout-red">' +
            '<strong>1. คอมไพล์ไม่ผ่าน: <code>StaticJsonDocument was not declared</code></strong><br>' +
            '<strong>สาเหตุ:</strong> ใช้โค้ดตัวอย่างของ ArduinoJson เวอร์ชัน 6 หรือติดตั้งไลบรารีผิดเวอร์ชัน<br>' +
            '<strong>วิธีแก้:</strong> ใน Library Manager ให้ติดตั้ง <strong>ArduinoJson</strong> (by Benoit Blanchon) <strong>เวอร์ชัน 7.0.0 ขึ้นไป</strong> และใช้ <code>JsonDocument</code> แทน' +
          '</div>' +
          '<div class="callout callout-amber">' +
            '<strong>2. ค่าบนหน้า Dashboard ไม่ยอมอัปเดต หรือกดปุ่มแล้วไฟไม่เปลี่ยน (ตรวจดูแท็บ <code>F12 &rarr; Network / Console</code>)</strong><br>' +
            '<strong>สาเหตุ:</strong> คำสั่ง <code>fetch()</code> ล้มเหลว, ESP32 หลุด Wi-Fi/ค้าง, ส่ง JSON ผิดรูปแบบจนได้ <code>400</code> หรือเบราว์เซอร์จำหน้าเว็บเก่า (Cache)<br>' +
            '<strong>วิธีแก้:</strong> กด <code>F12</code> เปิดแท็บ <strong>Network &rarr; Fetch/XHR</strong> ดูว่า <code>/api/sensor</code> หรือ <code>/api/led</code> ขึ้นสีแดง/รหัส <code>400</code> หรือไม่ และเช็ก Error ในแท็บ <strong>Console</strong> จากนั้นกด <code>Ctrl+F5</code>' +
          '</div>' +
          '<div class="callout callout-amber">' +
            '<strong>3. ได้ IP แล้ว แต่เปิดเบราว์เซอร์ไม่ได้ (หมุนค้าง / Timeout)</strong><br>' +
            '<strong>สาเหตุ:</strong> Wi-Fi มหาวิทยาลัย/หอพักมีหน้า Login (Captive Portal) หรือเปิด <strong>AP Isolation</strong> ห้ามอุปกรณ์ในวงคุยกัน, หรือคอมกับ ESP32 อยู่คนละวง (เช่น 5 GHz vs 2.4 GHz)<br>' +
            '<strong>วิธีแก้:</strong> แชร์ <strong>Hotspot มือถือ (ย่าน 2.4 GHz)</strong> แล้วให้ทั้งคอมพิวเตอร์และ ESP32 เกาะ Hotspot เดียวกัน' +
          '</div>' +
          '<div class="callout callout-red">' +
            '<strong>4. Serial Monitor ขึ้นตัวอักษรขยะ (เช่น <code>???x!#</code>) อ่าน IP ไม่ได้</strong><br>' +
            '<strong>สาเหตุ:</strong> อัตราความเร็ว (Baud rate) ของ Serial Monitor ไม่ตรงกับ <code>Serial.begin(115200)</code><br>' +
            '<strong>วิธีแก้:</strong> เปลี่ยนช่องมุมขวาล่างของ Serial Monitor เป็น <strong>115200 baud</strong> แล้วกดปุ่ม EN/RST บนบอร์ด ESP32 1 ครั้ง' +
          '</div>' +
          '<div class="callout callout-amber">' +
            '<strong>5. ค่า Potentiometer ค้างที่ 0 หรือ 4095 หรือสั่ง <code>GPIO 34</code> เป็น Output ไม่ได้</strong><br>' +
            '<strong>สาเหตุ:</strong> ขา <code>GPIO 34–39</code> ของ ESP32 เป็นขา <strong>Input-only</strong> ไม่สามารถสั่ง <code>digitalWrite</code> ได้ หรือสาย 3.3V/GND/ขากลางหลวม<br>' +
            '<strong>วิธีแก้:</strong> ตรวจสาย 3 เส้น (ซ้าย 3.3V, กลาง GPIO 34, ขวา GND) และใช้ <code>GPIO 2</code> สำหรับ Output (LED) เท่านั้น' +
          '</div>' +
          '<div class="callout callout-teal">' +
            '<strong>6. ยิง API จากเว็บอื่นแล้วเบราว์เซอร์บล็อก (CORS Error)</strong><br>' +
            '<strong>สาเหตุ:</strong> เบราว์เซอร์ไม่อนุญาตให้เว็บจากโดเมนอื่นอ่านค่า หาก Server ไม่ส่ง Header อนุญาตกลับมา<br>' +
            '<strong>วิธีแก้:</strong> ตรวจสอบว่าในฟังก์ชัน <code>sendJson()</code> มีบรรทัด <code>server.sendHeader("Access-Control-Allow-Origin", "*");</code> ก่อนเรียก <code>server.send(...)</code>' +
          '</div>' +
        '</div>' +
      '</div>';

    bindCopyButtons(root);
  }

  function bindCopyButtons(container) {
    var inlineBtns = container.querySelectorAll(".js-copy-inline");
    for (var i = 0; i < inlineBtns.length; i++) {
      inlineBtns[i].addEventListener("click", function () {
        var text = this.getAttribute("data-copy-text") || "";
        copyText(text, this);
      });
    }

    var codeBtns = container.querySelectorAll(".js-copy-code");
    for (var j = 0; j < codeBtns.length; j++) {
      codeBtns[j].addEventListener("click", function () {
        var targetId = this.getAttribute("data-copy-target");
        var codeBox = targetId ? document.getElementById(targetId) : null;
        if (!codeBox) return;
        var textEls = codeBox.querySelectorAll(".code-text");
        var lines = [];
        for (var k = 0; k < textEls.length; k++) {
          lines.push(textEls[k].textContent === " " ? "" : textEls[k].textContent);
        }
        copyText(lines.join("\n"), this);
      });
    }
  }

  function renderTheorySections() {
    renderHour1Theory();
    renderHour2Theory();
    renderHour3Theory();
    renderCheatSheet();
  }

  // ============================================================================
  // Export to window.Lab03Data
  // ============================================================================

  Lab03Data.escapeHtml = escapeHtml;
  Lab03Data.copyText = copyText;
  Lab03Data.buildCodeShell = buildCodeShell;
  Lab03Data.bindCopyButtons = bindCopyButtons;

  Lab03Data.listing1Code = listing1Code;
  Lab03Data.listing2Code = listing2Code;
  Lab03Data.browserTestExamples = browserTestExamples;
  Lab03Data.browserTestScript = browserTestScript;

  Lab03Data.listing1Walkthrough = listing1Walkthrough;
  Lab03Data.listing2Walkthrough = listing2Walkthrough;

  Lab03Data.renderTheorySections = renderTheorySections;

  global.Lab03Data = Lab03Data;
})(window);
