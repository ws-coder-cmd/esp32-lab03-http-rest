(function () {
  "use strict";

  // ---------------------------------------------------------------------------
  // Shared Utilities
  // ---------------------------------------------------------------------------

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function injectScopedStyles() {
    if (document.getElementById("sim-hour1-styles")) return;
    var style = document.createElement("style");
    style.id = "sim-hour1-styles";
    style.textContent = [
      ".h1-badge-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 12px; }",
      ".h1-token { cursor: pointer; border-radius: 4px; padding: 1px 4px; transition: background 0.15s, outline 0.15s; border: 1px solid transparent; }",
      ".h1-token:hover { background: rgba(56, 189, 248, 0.22); border-color: rgba(56, 189, 248, 0.45); }",
      ".h1-token.active { background: rgba(56, 189, 248, 0.34); border-color: #38bdf8; color: #ffffff; box-shadow: 0 0 0 1px #38bdf8; }",
      ".h1-step-list { margin: 0; padding-left: 18px; display: flex; flex-direction: column; gap: 8px; font-size: 0.93rem; }",
      ".h1-browser-page { font-family: sans-serif; text-align: center; padding: 18px 12px; border: 1px dashed #cbd5e1; border-radius: 8px; background: #fafcff; }",
      ".h1-browser-page h4 { margin: 0 0 12px; font-size: 1.2rem; color: #0f172a; }",
      ".h1-browser-page p { margin: 6px 0; color: #1e293b; }",
      ".h1-pot-presets { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }",
      ".h1-pot-presets .btn { background: rgba(255,255,255,0.1); color: #e2e8f0; border-color: rgba(255,255,255,0.2); }",
      ".h1-pot-presets .btn:hover { background: rgba(56, 189, 248, 0.25); }",
      ".h1-raw-html-wrap { margin-top: 12px; }",
      ".h1-param-list { margin: 6px 0 0; padding-left: 18px; display: flex; flex-direction: column; gap: 6px; font-size: 0.92rem; }",
      ".h1-line-badge { font-family: var(--font-mono); font-size: 0.8rem; background: var(--primary-light); color: var(--primary); padding: 2px 8px; border-radius: 6px; font-weight: 700; }",
      ".h1-stale-pulse { animation: h1PulseBorder 1.6s infinite; }",
      "@keyframes h1PulseBorder { 0%, 100% { box-shadow: 0 0 0 0 rgba(180,83,9,0.25); } 50% { box-shadow: 0 0 0 5px rgba(180,83,9,0.08); } }"
    ].join("\n");
    document.head.appendChild(style);
  }

  function copyToClipboard(text, onSuccess) {
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        onSuccess();
      } catch (e) {
        // Ignore copy failure if blocked by browser policy
      }
      document.body.removeChild(ta);
    }

    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(text).then(onSuccess, fallback);
    } else {
      fallback();
    }
  }

  function triggerPacketAnimation(reqEl, resEl, timerRef, reqText, resText, onComplete) {
    if (!reqEl || !resEl) return;
    if (timerRef.req) clearTimeout(timerRef.req);
    if (timerRef.res) clearTimeout(timerRef.res);

    reqEl.classList.remove("animate-req");
    resEl.classList.remove("animate-res");
    reqEl.textContent = reqText;
    resEl.textContent = resText;

    // Force reflow so CSS keyframe animation restarts cleanly
    void reqEl.offsetWidth;
    void resEl.offsetWidth;

    reqEl.classList.add("animate-req");
    timerRef.req = setTimeout(function () {
      resEl.classList.add("animate-res");
      timerRef.res = setTimeout(function () {
        if (typeof onComplete === "function") onComplete();
      }, 850);
    }, 450);
  }

  // ---------------------------------------------------------------------------
  // 1. #h1-analogy-sim : Restaurant Analogy vs HTTP Client-Server
  // ---------------------------------------------------------------------------

  var ANALOGY_SCENARIOS = {
    get_home: {
      id: "get_home",
      btnLabel: "สั่งขอดูหน้าเว็บ (GET /)",
      pillClass: "pill-green",
      statusBadge: "200 OK",
      reqDot: "GET / HTTP/1.1",
      resDot: "200 OK (HTML)",
      restaurantSteps: [
        "<strong>1. ลูกค้า (Client):</strong> เดินเข้าร้านแล้วบอกพนักงานว่า <em>\"ขอดูหน้าเมนูหลักหน่อยครับ\"</em> (ไม่ได้แก้ไขอะไรในครัว แค่ขอดูข้อมูล)",
        "<strong>2. พนักงานรับออเดอร์ (HTTP Request):</strong> จดคำสั่ง <code>GET /</code> ส่งต่อให้ห้องครัว",
        "<strong>3. ห้องครัว (ESP32 Server):</strong> ค้นหาเมนูหลักที่ลงทะเบียนไว้ (ในโค้ด ESP32 คือฟังก์ชันเตรียมหน้าเว็บ) แล้วอ่านค่าเซนเซอร์มาจัดจานเป็นหน้าเว็บ HTML",
        "<strong>4. เสิร์ฟกลับโต๊ะ (HTTP Response):</strong> ส่งกลับมาพร้อมป้าย <strong>200 OK</strong> แปลว่า <em>\"ทำสำเร็จแล้ว นี่คือหน้าที่ขอครับ\"</em>"
      ],
      rawReq: "GET / HTTP/1.1\r\nHost: 192.168.1.45\r\nUser-Agent: Chrome/120\r\nAccept: text/html",
      rawRes: "HTTP/1.1 200 OK\r\nContent-Type: text/html; charset=utf-8\r\nConnection: close\r\n\r\n<!DOCTYPE html><html>...<h1>ESP32 Basic Web Server</h1>...</html>",
      takeaway: "เมื่อ Client ขอเปิดหน้าแรก (<code>/</code>) และ ESP32 ลงทะเบียนเส้นทางนี้ไว้แล้ว (ผ่านคำสั่งกำหนดเส้นทางในโค้ด) ระบบจะตอบกลับด้วยรหัส <strong>200 OK</strong> เสมอ"
    },
    get_404: {
      id: "get_404",
      btnLabel: "สั่งดูเมนูที่ไม่มี (GET /pizza -> 404)",
      pillClass: "pill-red",
      statusBadge: "404 Not Found",
      reqDot: "GET /pizza HTTP/1.1",
      resDot: "404 Not Found",
      restaurantSteps: [
        "<strong>1. ลูกค้า (Client):</strong> พิมพ์ URL แปลกๆ แล้วสั่งว่า <em>\"ขอพิซซ่า 1 ถาดครับ\"</em>",
        "<strong>2. พนักงานรับออเดอร์ (HTTP Request):</strong> ส่งคำขอ <code>GET /pizza</code> เข้าไปเช็กในครัว",
        "<strong>3. ห้องครัว (ESP32 Server):</strong> เปิดดูรายการเส้นทางที่ลงทะเบียนไว้ (มีแค่ <code>/</code> ไม่มี <code>/pizza</code> เลย!)",
        "<strong>4. แจ้งกลับโต๊ะ (HTTP Response):</strong> พนักงานเดินกลับมาบอกว่า <strong>404 Not Found</strong> แปลว่า <em>\"ขออภัย ร้านเราไม่มีเมนูนี้ครับ\"</em>"
      ],
      rawReq: "GET /pizza HTTP/1.1\r\nHost: 192.168.1.45\r\nUser-Agent: Chrome/120\r\nAccept: text/html",
      rawRes: "HTTP/1.1 404 Not Found\r\nContent-Type: text/plain\r\nConnection: close\r\n\r\nFile Not Found\nURI: /pizza\nMethod: GET",
      takeaway: "ถ้าผู้ใช้พิมพ์ URL ผิด หรือเรียก Endpoint ที่ไม่ได้ลงทะเบียนไว้บน ESP32 บอร์ดจะตอบกลับด้วยรหัส <strong>404 Not Found</strong> ทันที"
    },
    post_led: {
      id: "post_led",
      btnLabel: "สั่งปรับไฟที่โต๊ะ (POST /api/led)",
      pillClass: "pill-teal",
      statusBadge: "200 OK (เปลี่ยนสถานะ)",
      reqDot: "POST /api/led",
      resDot: "200 OK (JSON)",
      restaurantSteps: [
        "<strong>1. ลูกค้า (Client):</strong> ส่งใบคำสั่งเฉพาะเจาะจงพร้อมแนบรายละเอียด: <em>\"ช่วยปรับไฟโต๊ะนี้ให้กระพริบหน่อย (blink)\"</em>",
        "<strong>2. พนักงานรับออเดอร์ (HTTP Request):</strong> ส่งคำขอแบบ <code>POST /api/led</code> พร้อมแนบโน้ตข้อมูล <code>{\"mode\":\"blink\"}</code> (ตัวอย่างรูปแบบข้อมูล <strong>JSON</strong> ที่จะได้เรียนเจาะลึกในชั่วโมงที่ 2)",
        "<strong>3. ห้องครัว (ESP32 Server):</strong> อ่านโน้ตข้อมูลคำสั่งที่แนบมา แล้วเปลี่ยนโหมดไฟ LED บนบอร์ดเป็นกระพริบจริง",
        "<strong>4. ยืนยันผล (HTTP Response):</strong> ตอบกลับด้วย <strong>200 OK</strong> พร้อมข้อความสั้นๆ ยืนยันว่าเปลี่ยนโหมดเรียบร้อยแล้ว"
      ],
      rawReq: "POST /api/led HTTP/1.1\r\nHost: 192.168.1.45\r\nContent-Type: application/json\r\nContent-Length: 16\r\n\r\n{\"mode\":\"blink\"}",
      rawRes: "HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nConnection: close\r\n\r\n{\"ok\":true,\"mode\":\"blink\"}",
      takeaway: "<code>GET</code> ใช้สำหรับ<strong>ขอดู/อ่านข้อมูล</strong> (ไม่แก้สถานะอุปกรณ์) ส่วน <code>POST</code> ใช้สำหรับ<strong>ส่งคำสั่งไปเปลี่ยนแปลงสถานะ</strong> พร้อมแนบข้อมูลใน Body"
    }
  };

  function initAnalogySim() {
    var root = document.getElementById("h1-analogy-sim");
    if (!root) return;

    var currentKey = "get_home";
    var animTimers = { req: null, res: null };

    root.innerHTML = [
      '<div class="card-header">',
      '  <div>',
      '    <span class="pill pill-blue">กิจกรรมที่ 1.1 &bull; เห็นภาพก่อนเขียนโค้ด</span>',
      '    <h3>เปรียบเทียบการสั่งอาหารในร้าน vs HTTP Client&ndash;Server</h3>',
      '    <p class="card-desc">ลองกดปุ่มคำสั่งด้านล่างเพื่อดูการวิ่งของแพ็กเก็ต <strong>Request &rarr; Response</strong> พร้อมคำอธิบายแบบร้านอาหารเทียบกับภาษาเทคนิค</p>',
      '  </div>',
      '</div>',
      '<div class="callout callout-teal" style="margin-bottom:14px;">',
      '  <strong>1. จุดประสงค์:</strong> เห็นภาพลำดับการสื่อสารแบบ Request &rarr; Response ระหว่าง Client (เบราว์เซอร์) กับ Server (ESP32) ผ่านการเปรียบเทียบกับร้านอาหาร<br>',
      '  <strong>2. วิธีทดลอง:</strong> กดสลับปุ่มสถานการณ์ทั้ง 3 แบบด้านล่าง (<code>GET /</code>, <code>GET /pizza</code>, <code>POST /api/led</code>) แล้วสังเกตการวิ่งของแพ็กเก็ตและข้อความทางขวา<br>',
      '  <strong>3. สิ่งที่สังเกตได้ / อธิบายผล:</strong> เส้นทางที่ลงทะเบียนไว้จะตอบ <code>200 OK</code>, เส้นทางที่ไม่มีจะตอบ <code>404 Not Found</code> และคำสั่ง <code>POST</code> จะแนบข้อมูลไปในส่วน Body ด้วย',
      '</div>',
      '<div class="h1-badge-row" id="h1-analogy-btns"></div>',
      '<div class="packet-stage">',
      '  <div class="packet-node">Client<br><small style="font-weight:400;color:var(--text-muted)">ลูกค้า / เบราว์เซอร์</small></div>',
      '  <div class="packet-lane">',
      '    <div class="packet-track"><span class="packet-dot req" id="h1-an-req-dot">GET /</span></div>',
      '    <div class="packet-track"><span class="packet-dot res" id="h1-an-res-dot">200 OK</span></div>',
      '  </div>',
      '  <div class="packet-node" style="border-color:var(--teal)">Server<br><small style="font-weight:400;color:var(--text-muted)">ห้องครัว / ESP32 (:80)</small></div>',
      '</div>',
      '<div class="grid-2" id="h1-analogy-cols"></div>',
      '<div class="callout" id="h1-analogy-takeaway" style="margin-top:14px"></div>'
    ].join("");

    var btnsWrap = document.getElementById("h1-analogy-btns");
    var colsWrap = document.getElementById("h1-analogy-cols");
    var takeawayEl = document.getElementById("h1-analogy-takeaway");
    var reqDot = document.getElementById("h1-an-req-dot");
    var resDot = document.getElementById("h1-an-res-dot");

    function renderAnalogy(animate) {
      var sc = ANALOGY_SCENARIOS[currentKey];

      btnsWrap.innerHTML = Object.keys(ANALOGY_SCENARIOS).map(function (k) {
        var item = ANALOGY_SCENARIOS[k];
        var cls = k === currentKey ? "btn btn-primary" : "btn btn-outline";
        return '<button type="button" class="' + cls + '" data-scenario="' + escapeHtml(k) + '">' + escapeHtml(item.btnLabel) + '</button>';
      }).join("");

      colsWrap.innerHTML = [
        '<div class="concept-box">',
        '  <h4>ฝั่งร้านอาหาร (Restaurant Analogy)</h4>',
        '  <ol class="h1-step-list">' + sc.restaurantSteps.map(function (s) { return "<li>" + s + "</li>"; }).join("") + '</ol>',
        '</div>',
        '<div class="concept-box">',
        '  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">',
        '    <h4 style="margin:0;">ฝั่งเทคนิค (Technical HTTP Packet)</h4>',
        '    <span class="pill ' + sc.pillClass + '">' + escapeHtml(sc.statusBadge) + '</span>',
        '  </div>',
        '  <div style="font-size:0.82rem;font-weight:700;color:var(--primary);margin-bottom:4px;">1) HTTP Request (Client &rarr; ESP32)</div>',
        '  <pre class="http-box" style="margin:0 0 10px;">' + escapeHtml(sc.rawReq) + '</pre>',
        '  <div style="font-size:0.82rem;font-weight:700;color:var(--teal);margin-bottom:4px;">2) HTTP Response (ESP32 &rarr; Client)</div>',
        '  <pre class="http-box" style="margin:0;">' + escapeHtml(sc.rawRes) + '</pre>',
        '</div>'
      ].join("");

      takeawayEl.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">' +
          '<strong>อธิบายผลสถานการณ์ที่เลือก (' + escapeHtml(sc.reqDot) + '):</strong>' +
          '<span class="pill ' + sc.pillClass + '">' + escapeHtml(sc.statusBadge) + '</span>' +
        '</div>' +
        '<div>' + sc.takeaway + '</div>';

      if (animate) {
        triggerPacketAnimation(reqDot, resDot, animTimers, sc.reqDot, sc.resDot);
      }
    }

    btnsWrap.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-scenario]");
      if (!btn) return;
      currentKey = btn.getAttribute("data-scenario");
      renderAnalogy(true);
    });

    renderAnalogy(true);
  }

  // ---------------------------------------------------------------------------
  // 2. #h1-anatomy-sim : HTTP Request & Response Inspector
  // ---------------------------------------------------------------------------

  var ANATOMY_PART_EXPLANATIONS = {
    request_line: {
      title: "Request Line (บรรทัดแรกของคำขอ)",
      badge: "HTTP Request &bull; บรรทัดที่ 1",
      meaning: "เป็นบรรทัดเปิดหัวที่บอกว่า <strong>\"จะทำอะไร\"</strong> (Method), <strong>\"กับที่อยู่ไหน\"</strong> (URI) และ <strong>\"ใช้ภาษา HTTP เวอร์ชันใด\"</strong> แบ่งด้วยช่องว่าง 1 เคาะ",
      why: "ESP32 จะอ่านบรรทัดแรกนี้ก่อนเพื่อนเพื่อตัดสินใจว่าต้องเรียกฟังก์ชันไหนขึ้นมาทำงาน ถ้าบรรทัดนี้ผิดรูป Server จะไม่เข้าใจคำขอเลย",
      exampleGet: "<code>GET / HTTP/1.1</code> &rarr; ขอดูหน้าแรกด้วยโปรโตคอล HTTP/1.1",
      examplePost: "<code>POST /api/led HTTP/1.1</code> &rarr; ส่งคำสั่งไปที่เส้นทาง <code>/api/led</code>"
    },
    method: {
      title: "HTTP Method (ชนิดของคำสั่ง)",
      badge: "Request Line &bull; ส่วนที่ 1",
      meaning: "คำกริยาที่บอกเจตนาของ Client เช่น <code>GET</code> = ขออ่าน/ดูข้อมูล และ <code>POST</code> = ส่งข้อมูลหรือคำสั่งใหม่เข้าไปทำงาน",
      why: "ทำให้เส้นทาง URL เดียวกันทำงานต่างกันได้ และแยกหน้าที่ชัดเจนใน REST API (อ่านใช้ GET, สั่งงานใช้ POST) ในโค้ด ESP32 จะกำหนดผ่าน <code>server.on(\"...\", HTTP_GET, ...)</code>",
      exampleGet: "<code>GET</code> &rarr; ใช้เปิดหน้าเว็บหรืออ่านค่า Potentiometer โดยไม่แก้สถานะบอร์ด",
      examplePost: "<code>POST</code> &rarr; ใช้สั่งเปลี่ยนโหมด LED บนบอร์ด โดยแนบ JSON ไว้ใน Body"
    },
    uri: {
      title: "URI / Path (เส้นทางหรือ Endpoint)",
      badge: "Request Line &bull; ส่วนที่ 2",
      meaning: "ชื่อเส้นทางย่อยต่อท้าย IP ของ ESP32 เช่น <code>/</code> (หน้าแรก) หรือ <code>/api/led</code> (จุดรับคำสั่งคุมไฟ)",
      why: "เปรียบเหมือนชื่อเมนูในร้านอาหาร บอร์ด ESP32 ใช้ URI นี้จับคู่กับฟังก์ชันที่ลงทะเบียนไว้ใน <code>server.on(...)</code> หากไม่มีตรงกันจะคืน <code>404 Not Found</code>",
      exampleGet: "<code>/</code> &rarr; จับคู่กับ <code>server.on(\"/\", HTTP_GET, handleRoot)</code>",
      examplePost: "<code>/api/led</code> &rarr; จับคู่กับฟังก์ชันควบคุม Onboard LED"
    },
    version: {
      title: "HTTP Version (เวอร์ชันโปรโตคอล)",
      badge: "Request Line &bull; ส่วนที่ 3",
      meaning: "ระบุเวอร์ชันมาตรฐานของข้อความ HTTP ที่คุยกัน ซึ่งในงาน Embedded/IoT นิยมใช้ <code>HTTP/1.1</code> เพราะเบา เรียบง่าย และรองรับ Header มาตรฐานครบ",
      why: "ทำให้ทั้งเบราว์เซอร์ (Chrome/Edge), สคริปต์ <code>fetch()</code>, แอปมือถือ และไลบรารี <code>WebServer</code> บน ESP32 เข้าใจรูปแบบ Header และ Body ตรงกัน",
      exampleGet: "<code>HTTP/1.1</code> &rarr; มาตรฐานสากลของเว็บและ ESP32 WebServer",
      examplePost: "<code>HTTP/1.1</code> &rarr; รองรับการส่ง <code>Content-Length</code> และ JSON Body"
    },
    req_headers: {
      title: "Request Headers (ข้อมูลกำกับคำขอ)",
      badge: "HTTP Request &bull; ส่วนหัว",
      meaning: "คู่ของ <code>ชื่อ: ค่า</code> ที่แนบข้อมูลเมตาไปบอก Server เช่น <code>Host</code> (IP ปลายทาง), <code>User-Agent</code> (บอกว่าโปรแกรมใดส่งมา เช่น เบราว์เซอร์ Chrome/Edge), <code>Accept</code> (บอกว่าอยากได้ผลลัพธ์ชนิดใด เช่น <code>text/html</code>), <code>Content-Type</code> (ชนิดข้อมูลใน Body) และ <code>Content-Length</code> (ขนาดกี่ไบต์)",
      why: "สำคัญมากเวลาส่ง <code>POST</code>! ถ้าลืมใส่ <code>Content-Type: application/json</code> บางระบบหรือ Server อาจตีความข้อมูลผิดพลาดได้ ส่วน <code>User-Agent</code> และ <code>Accept</code> ช่วยให้ Server รู้ว่าผู้ขอเป็นเบราว์เซอร์หรือโปรแกรมอื่น",
      exampleGet: "<code>Host: 192.168.1.45</code>, <code>User-Agent: Mozilla/5.0</code>, <code>Accept: text/html</code>",
      examplePost: "<code>Content-Type: application/json</code> บอก ESP32 ว่าข้อมูลใน Body เป็นรูปแบบ JSON"
    },
    req_body: {
      title: "Request Body / Payload (เนื้อหาข้อมูลที่ส่งไป)",
      badge: "HTTP Request &bull; เนื้อหา (Payload)",
      meaning: "<strong>Payload</strong> (น้ำหนักบรรทุก) คือข้อมูลจริงที่ Client แนบส่งไปให้ Server ประมวลผล อยู่ถัดจาก Header โดยคั่นด้วย<strong>บรรทัดว่าง 1 บรรทัด</strong>",
      why: "สำหรับ <code>GET</code> มักปล่อยว่าง (ไม่มี Body) เพราะแค่ขอดูข้อมูล แต่สำหรับ <code>POST</code> ต้องใส่คำสั่งจริงใน Body เช่น JSON <code>{\"mode\":\"blink\"}</code> เพื่อให้ ESP32 ดึงข้อความดิบส่วนนี้ไปทำงานต่อ (ในชั่วโมงที่ 2 จะอ่านด้วย <code>server.arg(\"plain\")</code>)",
      exampleGet: "<em>(ว่างเปล่า — GET ไม่นิยมส่ง Request Body)</em>",
      examplePost: "<code>{\"mode\":\"blink\"}</code> &rarr; ส่งคำสั่งให้ไฟ LED กระพริบ"
    },
    status_code: {
      title: "Status Code 200 OK (รหัสสถานะคำตอบ)",
      badge: "HTTP Response &bull; Status Line",
      meaning: "ตัวเลข 3 หลักที่ Server ตอบกลับมาในบรรทัดแรกของ Response เพื่อบอกว่า <em>\"คำขอนี้สำเร็จหรือพังตรงไหน\"</em> โดย <code>200 OK</code> หมายถึงสำเร็จสมบูรณ์",
      why: "เบราว์เซอร์และโปรแกรม Client (เช่น JavaScript <code>fetch()</code> หรือแท็บ Status ในแท็บ F12 &rarr; Network) ใช้รหัสนี้ตรวจสอบก่อนอ่านเนื้อหา: <code>2xx</code> = สำเร็จ, <code>400</code> = ข้อมูลที่ส่งมาผิด, <code>404</code> = ไม่พบเส้นทาง",
      exampleGet: "<code>HTTP/1.1 200 OK</code> &rarr; ESP32 อ่านเซนเซอร์และสร้าง HTML สำเร็จ",
      examplePost: "<code>HTTP/1.1 200 OK</code> &rarr; ESP32 รับ JSON ถูกต้องและสั่งงาน LED แล้ว"
    },
    res_headers: {
      title: "Response Headers (ข้อมูลกำกับคำตอบ)",
      badge: "HTTP Response &bull; ส่วนหัว",
      meaning: "ส่วนหัวที่ ESP32 ส่งกลับมาบอก Client ได้แก่ <code>Content-Type</code> (ชนิดของเนื้อหา), <code>charset=UTF-8</code> (ระบุรหัสอักขระสากลให้อ่านภาษาไทยและสัญลักษณ์ได้ไม่เพี้ยน) และ <code>Connection: close</code> (แจ้งว่าส่งเสร็จแล้วให้ปิดการเชื่อมต่อชั่วคราวได้เลย เพื่อคืนหน่วยความจำให้ ESP32 ไปรับลูกค้ารายถัดไป)",
      why: "ถ้า ESP32 ส่ง <code>text/html; charset=utf-8</code> เบราว์เซอร์จะนำมาวาดเป็นหน้าเว็บและแสดงภาษาไทยได้ถูกต้อง แต่ถ้าส่ง <code>application/json</code> Client จะรู้ว่าเป็นข้อมูลดิบแบบ JSON",
      exampleGet: "<code>Content-Type: text/html; charset=utf-8</code> และ <code>Connection: close</code>",
      examplePost: "<code>Content-Type: application/json</code> และ <code>Connection: close</code>"
    },
    res_body: {
      title: "Response Body (เนื้อหาที่ ESP32 ส่งกลับ)",
      badge: "HTTP Response &bull; เนื้อหา",
      meaning: "ผลลัพธ์จริงที่อยู่ใต้บรรทัดว่างของ Response: ในตอนที่ 1 คือโค้ด HTML ทั้งหน้า ส่วนตอนที่ 2 คือข้อความ JSON สั้นๆ",
      why: "นี่คือส่วนที่แสดงผลบนหน้าจอเบราว์เซอร์ หรือส่วนที่แอปมือถือแกะไปแสดงกราฟ/ตัวเลข",
      exampleGet: "โค้ด HTML <code>&lt;h1&gt;ESP32 Basic Web Server&lt;/h1&gt;...</code>",
      examplePost: "ข้อความ JSON <code>{\"ok\":true,\"mode\":\"blink\"}</code>"
    }
  };

  var ANATOMY_PART_BUTTONS = [
    { key: "request_line", label: "Request Line" },
    { key: "method", label: "Method" },
    { key: "uri", label: "URI" },
    { key: "version", label: "HTTP Version" },
    { key: "req_headers", label: "Headers (Request)" },
    { key: "req_body", label: "Body (Request)" },
    { key: "status_code", label: "Status Code 200 OK" },
    { key: "res_headers", label: "Headers (Response)" },
    { key: "res_body", label: "Body (Response)" }
  ];

  function initAnatomySim() {
    var root = document.getElementById("h1-anatomy-sim");
    if (!root) return;

    var preset = "get";
    var selectedPart = "method";

    root.innerHTML = [
      '<div class="card-header">',
      '  <div>',
      '    <span class="pill pill-teal">กิจกรรมที่ 1.2 &bull; ผ่าโครงสร้างข้อความ HTTP</span>',
      '    <h3>ผ่าโครงสร้าง HTTP Request &amp; HTTP Response</h3>',
      '    <p class="card-desc">สลับดูระหว่าง <code>GET /</code> และ <code>POST /api/led</code> แล้วคลิกที่ส่วนใดก็ได้ในกล่องข้อความ (หรือปุ่มด้านล่าง) เพื่อดูความหมายสำหรับมือใหม่</p>',
      '  </div>',
      '  <div style="display:flex;gap:8px;flex-wrap:wrap;" id="h1-an-presets">',
      '    <button type="button" class="btn btn-primary" data-preset="get">Preset: GET / (ขอหน้าเว็บ)</button>',
      '    <button type="button" class="btn btn-outline" data-preset="post">Preset: POST /api/led (สั่งงาน LED)</button>',
      '  </div>',
      '</div>',
      '<div class="callout callout-teal" style="margin-bottom:14px;">',
      '  <strong>1. จุดประสงค์:</strong> แยกแยะองค์ประกอบทั้ง 3 ส่วนของข้อความ HTTP (บรรทัดแรก, Headers, Body) ทั้งฝั่ง Request และ Response<br>',
      '  <strong>2. วิธีทดลอง:</strong> กดสลับ Preset ระหว่าง <code>GET /</code> กับ <code>POST /api/led</code> แล้วคลิกที่ส่วนต่างๆ ในกล่องข้อความ (หรือปุ่มด้านบน) เพื่อเจาะดูความหมาย<br>',
      '  <strong>3. สิ่งที่สังเกตได้ / อธิบายผล:</strong> <code>GET</code> ใช้ขอดูข้อมูลจึงไม่มี Request Body ส่วน <code>POST</code> ใช้ส่งคำสั่งจึงต้องระบุ <code>Content-Type</code> และแนบ JSON Body',
      '</div>',
      '<div class="explain-chip-list" id="h1-an-chips" style="margin-bottom:14px;"></div>',
      '<div class="grid-1-2">',
      '  <div style="display:flex;flex-direction:column;gap:12px;" id="h1-an-packets"></div>',
      '  <div class="explain-panel" id="h1-an-explain"></div>',
      '</div>'
    ].join("");

    var presetsWrap = document.getElementById("h1-an-presets");
    var chipsWrap = document.getElementById("h1-an-chips");
    var packetsWrap = document.getElementById("h1-an-packets");
    var explainWrap = document.getElementById("h1-an-explain");

    function tok(partKey, text, extraCheck) {
      var isActive = selectedPart === partKey || (extraCheck && selectedPart === extraCheck);
      return '<span class="h1-token' + (isActive ? " active" : "") + '" data-part="' + escapeHtml(partKey) + '">' + escapeHtml(text) + "</span>";
    }

    function renderAnatomy() {
      var pBtns = presetsWrap.querySelectorAll("button[data-preset]");
      for (var i = 0; i < pBtns.length; i++) {
        var isP = pBtns[i].getAttribute("data-preset") === preset;
        pBtns[i].className = isP ? "btn btn-primary" : "btn btn-outline";
      }

      chipsWrap.innerHTML = ANATOMY_PART_BUTTONS.map(function (b) {
        var active = b.key === selectedPart ? "btn btn-sm active-toggle" : "btn btn-sm btn-outline";
        return '<button type="button" class="' + active + '" data-part="' + escapeHtml(b.key) + '">' + escapeHtml(b.label) + "</button>";
      }).join("");

      var isGet = preset === "get";
      var reqLineHtml = isGet
        ? [
            tok("method", "GET", "request_line"),
            " ",
            tok("uri", "/", "request_line"),
            " ",
            tok("version", "HTTP/1.1", "request_line")
          ].join("")
        : [
            tok("method", "POST", "request_line"),
            " ",
            tok("uri", "/api/led", "request_line"),
            " ",
            tok("version", "HTTP/1.1", "request_line")
          ].join("");

      var reqHeadersHtml = isGet
        ? tok("req_headers", "Host: 192.168.1.45\nUser-Agent: Mozilla/5.0\nAccept: text/html")
        : tok("req_headers", "Host: 192.168.1.45\nContent-Type: application/json\nContent-Length: 16");

      var reqBodyHtml = isGet
        ? tok("req_body", "(ว่างเปล่า — GET ไม่ส่ง Body)")
        : tok("req_body", '{"mode":"blink"}');

      var resStatusHtml = tok("version", "HTTP/1.1") + " " + tok("status_code", "200 OK");
      var resHeadersHtml = isGet
        ? tok("res_headers", "Content-Type: text/html; charset=utf-8\nConnection: close")
        : tok("res_headers", "Content-Type: application/json\nConnection: close");

      var resBodyHtml = isGet
        ? tok("res_body", "<!DOCTYPE html>\n<html>\n  <body>\n    <h1>ESP32 Basic Web Server</h1>\n    <p>Sensor (ADC Raw): <b>2048</b></p>\n  </body>\n</html>")
        : tok("res_body", '{\n  "ok": true,\n  "mode": "blink"\n}');

      packetsWrap.innerHTML = [
        '<div class="concept-box" style="padding:14px;">',
        '  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">',
        '    <strong style="color:var(--primary);">HTTP Request (ฝั่ง Client ส่งไป)</strong>',
        '    <button type="button" class="btn btn-sm btn-outline" data-part="request_line">เลือกทั้ง Request Line</button>',
        '  </div>',
        '  <pre class="http-box" style="margin:0;line-height:1.7;">' +
             reqLineHtml + "\n" +
             reqHeadersHtml + "\n\n" +
             reqBodyHtml +
        '  </pre>',
        '</div>',
        '<div class="concept-box" style="padding:14px;">',
        '  <strong style="color:var(--teal);display:block;margin-bottom:6px;">HTTP Response (ฝั่ง ESP32 ตอบกลับ)</strong>',
        '  <pre class="http-box" style="margin:0;line-height:1.7;">' +
             resStatusHtml + "\n" +
             resHeadersHtml + "\n\n" +
             resBodyHtml +
        '  </pre>',
        '</div>'
      ].join("");

      var info = ANATOMY_PART_EXPLANATIONS[selectedPart] || ANATOMY_PART_EXPLANATIONS.method;
      explainWrap.innerHTML = [
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">',
        '  <span class="pill pill-blue">' + info.badge + '</span>',
        '  <span class="pill ' + (isGet ? "pill-green" : "pill-teal") + '">' + (isGet ? "กำลังดู: GET /" : "กำลังดู: POST /api/led") + '</span>',
        '</div>',
        '<h4 style="margin:4px 0 0;color:var(--primary);font-size:1.1rem;">' + escapeHtml(info.title) + '</h4>',
        '<div class="concept-box" style="background:#ffffff;">',
        '  <div style="font-weight:700;color:var(--primary);margin-bottom:4px;">ส่วนนี้คืออะไร?</div>',
        '  <div>' + info.meaning + '</div>',
        '</div>',
        '<div class="concept-box" style="background:#ffffff;">',
        '  <div style="font-weight:700;color:var(--teal);margin-bottom:4px;">ทำไมส่วนนี้จึงสำคัญ?</div>',
        '  <div>' + info.why + '</div>',
        '</div>',
        '<div class="callout callout-teal">',
        '  <strong>ตัวอย่างใน Preset ปัจจุบัน:</strong><br>' + (isGet ? info.exampleGet : info.examplePost),
        '</div>',
        '<div class="callout" style="font-size:0.88rem;">',
        '  <strong>อธิบายผลจากการเลือก (' + (isGet ? 'GET /' : 'POST /api/led') + ' &bull; ' + escapeHtml(info.title) + '):</strong><br>' +
             (isGet
               ? 'เมื่อเบราว์เซอร์เปิดหน้าแรก <code>GET /</code> ข้อความส่วนนี้ช่วยให้ ESP32 รู้ว่าต้องเรียก <code>handleRoot()</code> และส่งหน้าเว็บ HTML กลับมาแสดงผลในแท็บ Network ของ F12'
               : 'เมื่อหน้า Dashboard สั่งงาน <code>POST /api/led</code> ข้อความส่วนนี้ทำงานร่วมกับ <code>Content-Type: application/json</code> และ Body เพื่อส่งคำสั่งเปลี่ยนโหมดไฟเข้าสู่ ESP32 อย่างถูกต้อง'),
        '</div>'
      ].join("");
    }

    presetsWrap.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-preset]");
      if (!btn) return;
      preset = btn.getAttribute("data-preset");
      renderAnatomy();
    });

    root.addEventListener("click", function (e) {
      var target = e.target.closest("[data-part]");
      if (!target) return;
      selectedPart = target.getAttribute("data-part");
      renderAnatomy();
    });

    renderAnatomy();
  }

  // ---------------------------------------------------------------------------
  // 3. #h1-webserver-sim : Basic Web Server Simulator (Part 1 / Listing 1)
  // ---------------------------------------------------------------------------

  function buildListing1HtmlResponse(rawVal) {
    var voltStr = (rawVal * (3.3 / 4095.0)).toFixed(2);
    return [
      "<!DOCTYPE html>",
      "<html>",
      "<head>",
      '  <meta charset="UTF-8">',
      '  <meta name="viewport" content="width=device-width, initial-scale=1">',
      "  <title>ESP32 Basic Web Server</title>",
      "</head>",
      '<body style="font-family: sans-serif; text-align: center; margin-top: 40px;">',
      "  <h1>ESP32 Basic Web Server</h1>",
      "  <p>Sensor (ADC Raw): <b>" + rawVal + "</b></p>",
      "  <p>Voltage: <b>" + voltStr + " V</b></p>",
      '  <button onclick="location.reload()">Refresh</button>',
      "</body>",
      "</html>"
    ].join("\n");
  }

  function initWebServerSim() {
    var root = document.getElementById("h1-webserver-sim");
    if (!root) return;

    var boardRaw = 2048;
    var browserRaw = 2048;
    var showRawHtml = false;
    var hasInteracted = false;
    var refreshCount = 0;
    var animTimers = { req: null, res: null };
    var serialLogs = [
      "[WIFI] Connecting to YOUR_WIFI_NAME....",
      "[WIFI] Ready! Open http://192.168.1.45/"
    ];

    root.innerHTML = [
      '<div class="card-header">',
      '  <div>',
      '    <span class="pill pill-blue">กิจกรรมที่ 1.3 &bull; จำลองการทำงานจริงของตอนที่ 1 (Listing 1)</span>',
      '    <h3>Basic Web Server Simulator (ส่งหน้าเว็บ HTML ทั้งหน้า)</h3>',
      '    <p class="card-desc">ทดลองเลื่อนตัวต้านทานปรับค่าได้ (Potentiometer) บนบอร์ด ESP32 จำลอง แล้วสังเกตว่าทำไมหน้าเว็บบนเบราว์เซอร์จึงไม่เปลี่ยนจนกว่าจะ<strong>กดปุ่ม Refresh (หรือกด F5 บนคีย์บอร์ด)</strong></p>',
      '  </div>',
      '</div>',
      '<div class="callout callout-teal" style="margin-bottom:14px;">',
      '  <strong>1. จุดประสงค์:</strong> เข้าใจข้อจำกัดของ Web Server แบบดั้งเดิม (ตอนที่ 1) ที่ส่งหน้า HTML ทั้งหน้า และเห็นเหตุผลที่ต้องเปลี่ยนเป็น REST API + JSON ในชั่วโมงที่ 2<br>',
      '  <strong>2. วิธีทดลอง:</strong> เลื่อนแถบ <strong>Potentiometer</strong> บนบอร์ด ESP32 ทางซ้าย สังเกตตัวเลขบนเบราว์เซอร์ทางขวา จากนั้นกดปุ่ม <strong>Refresh (F5)</strong> เพื่อดูการส่งข้อมูล<br>',
      '  <strong>3. สิ่งที่สังเกตได้ / อธิบายผล:</strong> เมื่อบอร์ดเปลี่ยนค่า หน้าเว็บจะยังค้างค่าเดิมจนกว่าจะกด Refresh เพราะ ESP32 อ่านเซนเซอร์และสร้าง HTML ใหม่เฉพาะตอนได้รับคำขอ <code>GET /</code> เท่านั้น',
      '</div>',
      '<div class="packet-stage">',
      '  <div class="packet-node">Virtual Browser<br><small style="font-weight:400;color:var(--text-muted)">http://192.168.1.45/</small></div>',
      '  <div class="packet-lane">',
      '    <div class="packet-track"><span class="packet-dot req" id="h1-ws-req-dot">GET /</span></div>',
      '    <div class="packet-track"><span class="packet-dot res" id="h1-ws-res-dot">200 OK + text/html ~530 B</span></div>',
      '  </div>',
      '  <div class="packet-node" style="border-color:var(--teal)">Virtual ESP32<br><small style="font-weight:400;color:var(--text-muted)">handleRoot() (:80)</small></div>',
      '</div>',
      '<div class="grid-2">',
      '  <div class="esp-board">',
      '    <div class="esp-board-top">',
      '      <div>',
      '        <strong style="font-size:1.05rem;color:#f8fafc;">ESP32 DevKit (Virtual)</strong>',
      '        <div style="font-size:0.8rem;color:#94a3b8;">WiFi Connected &bull; WebServer server(80)</div>',
      '      </div>',
      '      <div class="esp-chip">IP: 192.168.1.45</div>',
      '    </div>',
      '    <div class="pot-panel">',
      '      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">',
      '        <strong>Potentiometer (<code>GPIO 34</code>)</strong>',
      '        <span style="font-size:0.82rem;color:#93c5fd;">12-bit ADC (0 &ndash; 4095)</span>',
      '      </div>',
      '      <input id="h1-pot-slider" type="range" min="0" max="4095" value="2048">',
      '      <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:0.95rem;margin-top:4px;">',
      '        <span>ADC Raw: <strong id="h1-board-raw" style="color:#38bdf8;">2048</strong></span>',
      '        <span>Voltage: <strong id="h1-board-volt" style="color:#4ade80;">1.65 V</strong></span>',
      '      </div>',
      '      <div class="h1-pot-presets" id="h1-pot-presets">',
      '        <button type="button" class="btn btn-sm" data-raw="0">0 (0.00 V)</button>',
      '        <button type="button" class="btn btn-sm" data-raw="1024">1024 (0.83 V)</button>',
      '        <button type="button" class="btn btn-sm" data-raw="2048">2048 (1.65 V)</button>',
      '        <button type="button" class="btn btn-sm" data-raw="4095">4095 (3.30 V)</button>',
      '      </div>',
      '    </div>',
      '    <div style="font-size:0.8rem;color:#94a3b8;margin-bottom:4px;">Serial Monitor (115200 baud)</div>',
      '    <div class="serial-monitor" id="h1-serial-monitor"></div>',
      '  </div>',
      '  <div>',
      '    <div class="browser-mockup">',
      '      <div class="browser-bar">',
      '        <span style="color:#ef4444;">&bull;</span><span style="color:#f59e0b;">&bull;</span><span style="color:#22c55e;">&bull;</span>',
      '        <div class="browser-url">http://192.168.1.45/</div>',
      '        <button type="button" class="btn btn-sm btn-primary" id="h1-btn-refresh">Refresh (F5)</button>',
      '      </div>',
      '      <div class="browser-body">',
      '        <div id="h1-stale-banner" style="margin-bottom:12px;"></div>',
      '        <div class="h1-browser-page" id="h1-browser-page"></div>',
      '      </div>',
      '    </div>',
      '    <div class="h1-raw-html-wrap">',
      '      <button type="button" class="btn btn-sm btn-outline" id="h1-toggle-raw-html"></button>',
      '      <div id="h1-raw-html-panel" style="display:none;margin-top:8px;">',
      '        <pre class="http-box" id="h1-raw-html-box" style="margin:0;"></pre>',
      '        <div class="callout" style="margin-top:8px;font-size:0.86rem;">',
      '          <strong>จุดสำคัญในโค้ด HTML ที่ควรสังเกต:</strong>',
      '          <ul style="margin:6px 0 0 18px;">',
      '            <li><code>&lt;!DOCTYPE html&gt;</code> : ประกาศบอกเบราว์เซอร์ว่าไฟล์นี้ใช้มาตรฐาน HTML5 สมัยใหม่</li>',
      '            <li><code>&lt;meta charset="UTF-8"&gt;</code> : กำหนดรหัสอักขระสากล UTF-8 เพื่อให้อ่านภาษาไทยและสัญลักษณ์ต่างๆ ได้ถูกต้องไม่เป็นภาษาต่างดาว</li>',
      '            <li><code>onclick="location.reload()"</code> : คำสั่ง JavaScript เมื่อคลิกปุ่ม Refresh เพื่อสั่งให้เบราว์เซอร์ส่งคำขอ <code>GET /</code> โหลดหน้าเว็บใหม่ทั้งหน้า</li>',
      '          </ul>',
      '        </div>',
      '      </div>',
      '    </div>',
      '  </div>',
      '</div>',
      '<div class="callout" id="h1-ws-dynamic-result" style="margin-top:14px;"></div>'
    ].join("");

    var sliderEl = document.getElementById("h1-pot-slider");
    var boardRawEl = document.getElementById("h1-board-raw");
    var boardVoltEl = document.getElementById("h1-board-volt");
    var presetsEl = document.getElementById("h1-pot-presets");
    var serialEl = document.getElementById("h1-serial-monitor");
    var refreshBtn = document.getElementById("h1-btn-refresh");
    var staleBannerEl = document.getElementById("h1-stale-banner");
    var browserPageEl = document.getElementById("h1-browser-page");
    var toggleRawBtn = document.getElementById("h1-toggle-raw-html");
    var rawHtmlPanelEl = document.getElementById("h1-raw-html-panel");
    var rawHtmlBoxEl = document.getElementById("h1-raw-html-box");
    var dynamicResultEl = document.getElementById("h1-ws-dynamic-result");
    var reqDot = document.getElementById("h1-ws-req-dot");
    var resDot = document.getElementById("h1-ws-res-dot");

    function renderBoardSide() {
      var volt = (boardRaw * (3.3 / 4095.0)).toFixed(2);
      sliderEl.value = String(boardRaw);
      boardRawEl.textContent = String(boardRaw);
      boardVoltEl.textContent = volt + " V";
      serialEl.textContent = serialLogs.join("\n");
      serialEl.scrollTop = serialEl.scrollHeight;
    }

    function renderBrowserSide() {
      var browserVolt = (browserRaw * (3.3 / 4095.0)).toFixed(2);
      var boardVolt = (boardRaw * (3.3 / 4095.0)).toFixed(2);
      var isStale = boardRaw !== browserRaw;

      if (isStale) {
        staleBannerEl.innerHTML =
          '<div class="callout callout-amber h1-stale-pulse">' +
          '<strong>ค่าบนบอร์ดเปลี่ยนแล้ว แต่หน้าเว็บยังไม่อัปเดตจนกว่าจะกดปุ่ม Refresh (หรือกด F5 บนคีย์บอร์ด)!</strong><br>' +
          '<small>ค่าบน ESP32 ตอนนี้: <code>' + boardRaw + " (" + boardVolt + " V)</code> &ne; ค่าที่ค้างบนเบราว์เซอร์: <code>" + browserRaw + " (" + browserVolt + " V)</code> — เพราะ Server แบบดั้งเดิมจะอ่านค่าใหม่เฉพาะตอนได้รับคำขอ <code>GET /</code> เท่านั้น</small>" +
          "</div>";
      } else {
        staleBannerEl.innerHTML =
          '<div class="callout callout-teal" style="padding:10px 14px;">' +
          '<strong>สถานะตรงกันกับบอร์ด:</strong> ลองขยับ Potentiometer ทางซ้ายเพื่อดูพฤติกรรมหน้าเว็บแบบดั้งเดิม' +
          "</div>";
      }

      browserPageEl.innerHTML = [
        "<h4>ESP32 Basic Web Server</h4>",
        "<p>Sensor (ADC Raw): <b>" + escapeHtml(browserRaw) + "</b></p>",
        "<p>Voltage: <b>" + escapeHtml(browserVolt) + " V</b></p>",
        '<button type="button" class="btn btn-sm btn-outline" id="h1-inner-refresh">Refresh</button>'
      ].join("");

      var innerBtn = document.getElementById("h1-inner-refresh");
      if (innerBtn) {
        innerBtn.addEventListener("click", handleRefresh);
      }

      toggleRawBtn.textContent = showRawHtml
        ? "ซ่อนโค้ด HTML ดิบที่ ESP32 ส่งกลับมา"
        : "ดูโค้ด HTML ดิบที่ ESP32 ส่งกลับมา (HTML Response)";
      if (rawHtmlPanelEl) {
        rawHtmlPanelEl.style.display = showRawHtml ? "block" : "none";
      }
      rawHtmlBoxEl.textContent = buildListing1HtmlResponse(browserRaw);

      if (dynamicResultEl) {
        if (isStale) {
          dynamicResultEl.className = "callout callout-amber";
          dynamicResultEl.innerHTML =
            "<strong>อธิบายผลขณะนี้ (ค่าบนบอร์ดกับหน้าเว็บไม่ตรงกัน):</strong> " +
            "บอร์ด ESP32 อ่านค่า Potentiometer ใหม่ได้ <code>" + boardRaw + " (" + boardVolt + " V)</code> แล้ว " +
            "แต่หน้าเว็บยังค้างอยู่ที่ <code>" + browserRaw + " (" + browserVolt + " V)</code> เพราะเบราว์เซอร์ยังไม่ได้ส่งคำขอ <code>GET /</code> รอบใหม่ไปหาบอร์ด " +
            "<strong>ลองกดปุ่ม Refresh (F5)</strong> เพื่อดูการส่งหน้า HTML ใหม่ทั้งหน้า!";
        } else if (refreshCount > 0) {
          dynamicResultEl.className = "callout callout-teal";
          dynamicResultEl.innerHTML =
            "<strong>อธิบายผลหลังกด Refresh (ครั้งที่ " + refreshCount + "):</strong> " +
            "เบราว์เซอร์ส่ง <code>GET /</code> ไปยัง ESP32 &rarr; ฟังก์ชัน <code>handleRoot()</code> อ่านค่า <code>analogRead(34)</code> ได้ <code>" + browserRaw + " (" + browserVolt + " V)</code> " +
            "แล้วสร้างและส่งหน้า HTML ใหม่ทั้งหน้า (~530 Bytes) กลับมาทับหน้าเดิม จึงเห็นค่าตรงกันแล้ว " +
            "(ข้อจำกัดคือต้องโหลดใหม่ทั้งหน้าทุกครั้งและกินข้อมูล ~530 B ต่อรอบ แทนที่จะส่งแค่ JSON ~30 B)";
        } else if (hasInteracted) {
          dynamicResultEl.className = "callout";
          dynamicResultEl.innerHTML =
            "<strong>อธิบายผลขณะนี้:</strong> ค่าบนบอร์ดกลับมาตรงกับหน้าเว็บที่ <code>" + boardRaw + " (" + boardVolt + " V)</code> แล้ว ลองปรับไปค่าอื่นแล้วสังเกตพฤติกรรมอีกครั้ง";
        } else {
          dynamicResultEl.className = "callout";
          dynamicResultEl.innerHTML =
            "<strong>พร้อมทดลอง:</strong> ลองลากแถบ Potentiometer ทางซ้าย หรือกดปุ่มค่าที่ตั้งไว้ (<code>0</code>, <code>1024</code>, <code>4095</code>) เพื่อดูผลลัพธ์บนหน้าเบราว์เซอร์";
        }
      }
    }

    function handleRefresh() {
      var snapshotAtRequest = boardRaw;
      triggerPacketAnimation(
        reqDot,
        resDot,
        animTimers,
        "GET /",
        "200 OK + text/html ~530 B",
        function () {
          browserRaw = snapshotAtRequest;
          refreshCount += 1;
          serialLogs.push("[HTTP] GET / -> 200 OK (530 B)");
          renderBoardSide();
          renderBrowserSide();
        }
      );
    }

    sliderEl.addEventListener("input", function () {
      boardRaw = parseInt(sliderEl.value, 10) || 0;
      hasInteracted = true;
      renderBoardSide();
      renderBrowserSide();
    });

    presetsEl.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-raw]");
      if (!btn) return;
      boardRaw = parseInt(btn.getAttribute("data-raw"), 10) || 0;
      hasInteracted = true;
      renderBoardSide();
      renderBrowserSide();
    });

    refreshBtn.addEventListener("click", handleRefresh);

    toggleRawBtn.addEventListener("click", function () {
      showRawHtml = !showRawHtml;
      renderBrowserSide();
    });

    renderBoardSide();
    renderBrowserSide();
  }

  // ---------------------------------------------------------------------------
  // 4. #h1-code-walkthrough : Interactive Line-by-Line Walkthrough
  // ---------------------------------------------------------------------------

  var DEFAULT_LISTING1_CODE = [
    "#include <WiFi.h>",
    "#include <WebServer.h>",
    "",
    'const char* WIFI_SSID = "YOUR_WIFI_NAME";',
    'const char* WIFI_PASS = "YOUR_WIFI_PASSWORD";',
    "",
    "const int PIN_POT = 34;",
    "WebServer server(80);",
    "",
    'const char HTML_TEMPLATE[] PROGMEM = R"rawliteral(',
    "<!DOCTYPE html>",
    "<html>",
    "<head>",
    '  <meta charset="UTF-8">',
    '  <meta name="viewport" content="width=device-width, initial-scale=1">',
    "  <title>ESP32 Basic Web Server</title>",
    "</head>",
    '<body style="font-family: sans-serif; text-align: center; margin-top: 40px;">',
    "  <h1>ESP32 Basic Web Server</h1>",
    "  <p>Sensor (ADC Raw): <b>{{RAW}}</b></p>",
    "  <p>Voltage: <b>{{VOLT}} V</b></p>",
    '  <button onclick="location.reload()">Refresh</button>',
    "</body>",
    "</html>",
    ')rawliteral";',
    "",
    "void handleRoot() {",
    "  int raw = analogRead(PIN_POT);",
    "  float volt = raw * (3.3f / 4095.0f);",
    "",
    "  String html = FPSTR(HTML_TEMPLATE);",
    '  html.replace("{{RAW}}", String(raw));',
    '  html.replace("{{VOLT}}", String(volt, 2));',
    '  server.send(200, "text/html", html);',
    "}",
    "",
    "void setup() {",
    "  Serial.begin(115200);",
    "  WiFi.begin(WIFI_SSID, WIFI_PASS);",
    "  while (WiFi.status() != WL_CONNECTED) {",
    "    delay(500);",
    '    Serial.print(".");',
    "  }",
    '  Serial.printf("\\n[WIFI] Ready! Open http://%s/\\n", WiFi.localIP().toString().c_str());',
    "",
    '  server.on("/", HTTP_GET, handleRoot);',
    "  server.begin();",
    "}",
    "",
    "void loop() {",
    "  server.handleClient();",
    "}"
  ].join("\n");

  var DEFAULT_LISTING1_WALKTHROUGH = [
    {
      title: "1. ไลบรารี Wi-Fi & WebServer",
      startLine: 1,
      endLine: 2,
      explain: "นำเข้าไลบรารีมาตรฐานของ ESP32 สำหรับเชื่อมต่อเครือข่าย Wi-Fi และสร้าง Web Server รับ-ส่ง HTTP โดยไม่ต้องเขียนโปรโตคอล TCP ดิบเอง",
      params: [
        { name: "<WiFi.h>", desc: "ใช้เชื่อมต่อ Router และดึง IP Address (WiFi.localIP())" },
        { name: "<WebServer.h>", desc: "คลาสสำหรับเปิดพอร์ต 80 และจับคู่ URL (Routing)" }
      ]
    },
    {
      title: "2. ตั้งค่า Wi-Fi และพอร์ต 80",
      startLine: 4,
      endLine: 8,
      explain: "กำหนดชื่อ Wi-Fi, รหัสผ่าน, ขา ADC ที่ต่อ Potentiometer (GPIO 34) และสร้างอ็อบเจกต์ server บนพอร์ต 80 ซึ่งเป็นพอร์ตมาตรฐานของ HTTP",
      params: [
        { name: "PIN_POT = 34", desc: "ขา ADC1 ของ ESP32 (ใช้งานได้ปกติแม้เปิด Wi-Fi ต่างจาก ADC2)" },
        { name: "server(80)", desc: "เปิดพอร์ต 80 ทำให้พิมพ์ http://<IP>/ ได้เลยไม่ต้องต่อท้าย :80" }
      ]
    },
    {
      title: "3. เก็บแม่แบบ HTML ใน PROGMEM",
      startLine: 10,
      endLine: 25,
      explain: "เก็บหน้าเว็บ HTML ไว้ในหน่วยความจำ Flash (PROGMEM) เพื่อประหยัด RAM ของ ESP32 และใช้ Raw String R\"rawliteral(...)rawliteral\" เพื่อเขียนเครื่องหมาย \" ได้โดยไม่ต้องใส่ \\",
      params: [
        { name: "{{RAW}} / {{VOLT}}", desc: "ป้าย Placeholder ที่จะถูกแทนที่ด้วยค่าจริงใน handleRoot()" },
        { name: "location.reload()", desc: "สั่งเบราว์เซอร์โหลดหน้าเว็บใหม่อีกครั้งเมื่อกดปุ่ม Refresh" }
      ]
    },
    {
      title: "4. ฟังก์ชัน handleRoot()",
      startLine: 27,
      endLine: 35,
      explain: "ทำงานทุกครั้งที่มีผู้ใช้เข้า http://<IP>/ โดยอ่านค่า ADC แปลงเป็นแรงดันไฟฟ้า จากนั้นคัดลอก HTML แม่แบบมาแทนที่ตัวเลข แล้วส่งกลับด้วยรหัส 200 OK",
      params: [
        { name: "analogRead(PIN_POT)", desc: "อ่านค่าจากวงจร ADC 12-bit (ได้เลขจำนวนเต็ม int ตั้งแต่ 0 ถึง 4095)" },
        { name: "raw * (3.3f / 4095.0f)", desc: "แปลงค่าดิจิทัลเป็นแรงดันทศนิยม (float) 0.00 – 3.30 V" },
        { name: "FPSTR(HTML_TEMPLATE)", desc: "FPSTR (Flash Pointer String) ดึงแม่แบบ HTML จาก Flash (PROGMEM) มาสร้างเป็น String ชั่วคราวใน RAM เพื่อนำไปแทนที่ข้อความ" },
        { name: "String(volt, 2)", desc: "แปลงเลขทศนิยม volt ให้เป็นข้อความที่มีทศนิยม 2 ตำแหน่ง (เช่น 1.65) เพื่อนำไปแทนที่ {{VOLT}}" },
        { name: "server.send(200, \"text/html\", html)", desc: "ส่ง HTTP Status 200, Content-Type text/html และเนื้อหา HTML" }
      ]
    },
    {
      title: "5. setup(): ต่อ Wi-Fi & ลงทะเบียน Route",
      startLine: 37,
      endLine: 48,
      explain: "เริ่มต้น Serial ที่ 115200 รอจนเชื่อมต่อ Wi-Fi สำเร็จ แล้วพิมพ์ IP Address ออกทาง Serial Monitor ก่อนผูกเส้นทาง \"/\" กับ handleRoot และเริ่มเปิดเซิร์ฟเวอร์",
      params: [
        { name: "server.on(\"/\", HTTP_GET, handleRoot)", desc: "บอกว่าถ้ามีคนส่ง GET มาที่ / ให้เรียก handleRoot()" },
        { name: "server.begin()", desc: "เปิดรับคำขอ HTTP อย่างเป็นทางการ" }
      ]
    },
    {
      title: "6. loop(): คอยรับคำขอจาก Client",
      startLine: 50,
      endLine: 52,
      explain: "ฟังก์ชัน loop() จะวนทำงานซ้ำตลอดเวลาและเรียก server.handleClient() เพื่อตรวจจับคำขอที่วิ่งเข้ามาแล้วส่งต่อให้ฟังก์ชันที่ลงทะเบียนไว้",
      params: [
        { name: "server.handleClient()", desc: "ห้ามใช้ delay() นานๆ ใน loop() เพราะจะทำให้ค้างรับคำขอช้า" }
      ]
    }
  ];

  function normalizeWalkthrough(rawList) {
    var list = Array.isArray(rawList) && rawList.length > 0 ? rawList : DEFAULT_LISTING1_WALKTHROUGH;
    return list.map(function (item, idx) {
      var start = 1;
      var end = 1;
      if (Array.isArray(item.lines) && item.lines.length >= 1) {
        start = Number(item.lines[0]) || 1;
        end = Number(item.lines[1] != null ? item.lines[1] : item.lines[0]) || start;
      } else if (Array.isArray(item.range) && item.range.length >= 1) {
        start = Number(item.range[0]) || 1;
        end = Number(item.range[1] != null ? item.range[1] : item.range[0]) || start;
      } else if (item.startLine != null || item.endLine != null) {
        start = Number(item.startLine || item.endLine) || 1;
        end = Number(item.endLine || item.startLine) || start;
      } else if (item.lineStart != null || item.lineEnd != null) {
        start = Number(item.lineStart || item.lineEnd) || 1;
        end = Number(item.lineEnd || item.lineStart) || start;
      } else if (item.start != null || item.end != null) {
        start = Number(item.start || item.end) || 1;
        end = Number(item.end || item.start) || start;
      } else if (item.line != null) {
        start = Number(item.line) || 1;
        end = start;
      }

      var rawParams = item.params || item.parameters || item.breakdown || item.details || item.bullets || [];
      var params = Array.isArray(rawParams) ? rawParams.map(function (p) {
        if (typeof p === "string") {
          return { name: "", desc: p };
        }
        return {
          name: p.name || p.key || p.param || p.label || "",
          desc: p.desc || p.description || p.meaning || p.value || ""
        };
      }) : [];

      return {
        index: idx,
        chipLabel: item.label || item.topic || item.title || item.name || ("หัวข้อที่ " + (idx + 1)),
        title: item.title || item.topic || item.label || item.name || ("หัวข้อที่ " + (idx + 1)),
        startLine: start,
        endLine: end,
        explain: item.summary || item.explain || item.explanation || item.desc || item.description || item.body || "",
        params: params
      };
    });
  }

  function initCodeWalkthrough() {
    var root = document.getElementById("h1-code-walkthrough");
    if (!root) return;

    var data = window.Lab03Data || {};
    var rawCode = data.listing1Code || DEFAULT_LISTING1_CODE;
    var codeText = Array.isArray(rawCode) ? rawCode.join("\n") : String(rawCode).replace(/\r\n/g, "\n");
    var codeLines = codeText.split("\n");
    var walkthrough = normalizeWalkthrough(data.listing1Walkthrough);

    var selectedIdx = 0;
    var clickedLine = walkthrough[0] ? walkthrough[0].startLine : 1;

    root.innerHTML = [
      '<div class="card-header">',
      '  <div>',
      '    <span class="pill pill-purple">กิจกรรมที่ 1.4 &bull; เจาะลึกโค้ด Listing 1 ทีละบรรทัด</span>',
      '    <h3>Line-by-Line Code Walkthrough: ตอนที่ 1 (Basic Web Server)</h3>',
      '    <p class="card-desc">คลิกที่ปุ่มหัวข้อด้านล่าง หรือคลิกที่บรรทัดโค้ดฝั่งซ้ายโดยตรง เพื่อดูคำอธิบายและหน้าที่ของพารามิเตอร์ทุกตัว</p>',
      '  </div>',
      '</div>',
      '<div class="explain-chip-list" id="h1-wt-chips" style="margin-bottom:14px;"></div>',
      '<div class="grid-1-2">',
      '  <div class="code-shell">',
      '    <div class="code-toolbar">',
      '      <span>Lab03_Part1_BasicWebServer.ino (' + codeLines.length + ' บรรทัด)</span>',
      '      <button type="button" class="btn btn-sm btn-outline" id="h1-btn-copy-code">Copy โค้ด (.ino)</button>',
      '    </div>',
      '    <div class="code-lines" id="h1-code-lines"></div>',
      '  </div>',
      '  <div class="explain-panel" id="h1-wt-explain"></div>',
      '</div>'
    ].join("");

    var chipsWrap = document.getElementById("h1-wt-chips");
    var linesWrap = document.getElementById("h1-code-lines");
    var explainWrap = document.getElementById("h1-wt-explain");
    var copyBtn = document.getElementById("h1-btn-copy-code");

    function findTopicForLine(lineNo) {
      for (var i = 0; i < walkthrough.length; i++) {
        if (lineNo >= walkthrough[i].startLine && lineNo <= walkthrough[i].endLine) {
          return i;
        }
      }
      // If blank line between sections, find nearest previous topic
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

      chipsWrap.innerHTML = walkthrough.map(function (item, idx) {
        var active = idx === selectedIdx ? "btn btn-sm active-toggle" : "btn btn-sm btn-outline";
        return '<button type="button" class="' + active + '" data-topic="' + idx + '">' + escapeHtml(item.chipLabel) + "</button>";
      }).join("");

      linesWrap.innerHTML = codeLines.map(function (lineText, i) {
        var ln = i + 1;
        var inRange = topic && ln >= topic.startLine && ln <= topic.endLine;
        return [
          '<div class="code-line' + (inRange ? " selected" : "") + '" data-line="' + ln + '">',
          '  <span class="code-ln">' + ln + "</span>",
          '  <span class="code-text">' + (lineText.length ? escapeHtml(lineText) : " ") + "</span>",
          "</div>"
        ].join("");
      }).join("");

      if (scrollIntoView && topic) {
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
        ? '<div class="concept-box" style="background:#ffffff;"><div style="font-weight:700;color:var(--teal);margin-bottom:4px;">เจาะลึกคำสั่งและพารามิเตอร์</div><ul class="h1-param-list">' +
          topic.params.map(function (p) {
            return "<li>" + (p.name ? "<code>" + escapeHtml(p.name) + "</code> : " : "") + escapeHtml(p.desc) + "</li>";
          }).join("") +
          "</ul></div>"
        : "";

      explainWrap.innerHTML = [
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">',
        '  <span class="h1-line-badge">' + rangeLabel + "</span>",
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

    var copyTimer = null;
    copyBtn.addEventListener("click", function () {
      copyToClipboard(codeText, function () {
        if (copyTimer) clearTimeout(copyTimer);
        copyBtn.textContent = "คัดลอกแล้ว!";
        copyBtn.classList.remove("btn-outline");
        copyBtn.classList.add("btn-teal");
        copyTimer = setTimeout(function () {
          copyBtn.textContent = "Copy โค้ด (.ino)";
          copyBtn.classList.remove("btn-teal");
          copyBtn.classList.add("btn-outline");
        }, 1800);
      });
    });

    renderWalkthrough(false);
  }

  // ---------------------------------------------------------------------------
  // Public API
  // ---------------------------------------------------------------------------

  function init() {
    injectScopedStyles();
    initAnalogySim();
    initAnatomySim();
    initWebServerSim();
    initCodeWalkthrough();
  }

  window.SimHour1 = {
    init: init
  };
})();
