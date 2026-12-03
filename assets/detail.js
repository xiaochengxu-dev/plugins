(function () {
  "use strict";
  var inShell = !!(window.__XSHELL__ || window.XSHELL);
  function toast(msg) {
    var t = document.getElementById("toast");
    t.textContent = msg; t.classList.add("show");
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove("show"); }, 2200);
  }
  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy") ? resolve() : reject(new Error("copy failed")); }
      catch (e) { reject(e); }
      finally { document.body.removeChild(ta); }
    });
  }
  /* 动作体系见 assets/app.css 的 .btn 注释：安装 = 复制 + 唤起（协议没注册时浏览器静默失败，
     复制是唯一后路）；复制安装地址 = [data-url] 工具按钮。用委托，卡片和详情页共用这一份。 */
  document.addEventListener("click", function (event) {
    var target = event.target;
    if (!target || !target.closest) return;

    var copyBtn = target.closest("[data-url]");
    if (copyBtn) {
      copy(copyBtn.dataset.url).then(function () { toast("已复制安装地址"); })
        .catch(function () { toast("复制失败：" + copyBtn.dataset.url); });
      return;
    }

    var install = target.closest("[data-install]");
    if (install) {
      var url = install.dataset.install;
      var link = install.dataset.xshell;
      copy(url).then(function () {
        if (link && !inShell) {
          window.location.href = link;
          toast("正在唤起 XShell；没反应就粘贴已复制的安装地址");
        } else {
          toast(inShell ? "已复制安装地址，在壳面板「安装应用」里粘贴" : "已复制安装地址");
        }
      }).catch(function () { toast("复制失败，请手动选择：" + url); });
    }
  });
  var themeBtn = document.getElementById("theme-toggle");
  function currentTheme() {
    return document.documentElement.dataset.theme || "dark";
  }
  function applyTheme(t) {
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem("xcx-theme", t); } catch (e) {}
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", t === "light" ? "#F4F6FA" : "#0B0C0E");
    if (themeBtn) themeBtn.title = t === "light" ? "切换到深色" : "切换到浅色";
  }
  applyTheme(currentTheme());
  if (themeBtn) themeBtn.addEventListener("click", function () { applyTheme(currentTheme() === "light" ? "dark" : "light"); });
})();
