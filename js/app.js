(function () {
  "use strict";

  function switchTab(targetId) {
    var tabs = document.querySelectorAll(".nav-tab");
    var panels = document.querySelectorAll(".tab-panel");
    var i;

    for (i = 0; i < tabs.length; i++) {
      if (tabs[i].getAttribute("data-target") === targetId) {
        tabs[i].classList.add("active");
      } else {
        tabs[i].classList.remove("active");
      }
    }

    for (i = 0; i < panels.length; i++) {
      if (panels[i].id === targetId) {
        panels[i].classList.add("active");
      } else {
        panels[i].classList.remove("active");
      }
    }

    window.scrollTo(0, 0);
  }

  function initNavigation() {
    var tabs = document.querySelectorAll(".nav-tab");
    var i;
    for (i = 0; i < tabs.length; i++) {
      tabs[i].addEventListener("click", function () {
        var target = this.getAttribute("data-target");
        if (target) {
          switchTab(target);
        }
      });
    }

    var gotos = document.querySelectorAll("[data-goto]");
    for (i = 0; i < gotos.length; i++) {
      gotos[i].addEventListener("click", function () {
        var target = this.getAttribute("data-goto");
        if (target) {
          switchTab(target);
        }
      });
    }
  }

  function initProjectorMode() {
    var btn = document.getElementById("btn-projector-mode");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var isOn = document.body.classList.toggle("projector-mode");
      btn.textContent = isOn ? "โหมดโปรเจกเตอร์: เปิด" : "โหมดโปรเจกเตอร์: ปิด";
      btn.classList.toggle("active-toggle", isOn);
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initNavigation();
    initProjectorMode();

    if (window.Lab03Data && typeof window.Lab03Data.renderTheorySections === "function") {
      window.Lab03Data.renderTheorySections();
    }
    if (window.SimHour1 && typeof window.SimHour1.init === "function") {
      window.SimHour1.init();
    }
    if (window.SimHour2 && typeof window.SimHour2.init === "function") {
      window.SimHour2.init();
    }
    if (window.SimHour3 && typeof window.SimHour3.init === "function") {
      window.SimHour3.init();
    }
    if (window.Lab03Data && typeof window.Lab03Data.bindCopyButtons === "function") {
      window.Lab03Data.bindCopyButtons(document);
    }
  });
})();
