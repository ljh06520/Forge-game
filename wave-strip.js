/* 波次横条补丁 · 复刻 Slotbound 战场顶部波次条的表示效果：
   一排波次号从左到右，当前波在正中放大成白色大字，过去的波变暗，
   未来的波小字排队；首领波不显示数字，显示骷髅头图标（当前波时放大）。
   换波时整排向左滑入 + 当前数字弹跳。
   用法：
     WaveStrip.init({ total: 5, boss: [5], theme: 'forest' });  // boss=哪几波是首领波
     WaveStrip.setWave(1);
     WaveStrip.setTheme('night');  // 第二关换配色
*/
(function () {
  var S = { total: 5, boss: [], cur: 1, theme: 'forest', el: null };

  function slotHTML(n) {
    var cls = n < S.cur ? 'past' : (n === S.cur ? 'cur' : 'next');
    if (S.boss.indexOf(n) >= 0) {
      var img = n === S.cur
        ? '<img class="boss-big" src="assets/boss.png" alt="BOSS">'
        : '<img class="boss-sm" src="assets/boss.png" alt="">';
      return '<div class="ws-slot ' + cls + '">' + img + '</div>';
    }
    return '<div class="ws-slot ' + cls + '">' + n + '</div>';
  }

  function render() {
    if (!S.el) return;
    // 以当前波为中心最多显示 5 格，靠边时窗口平移
    var start = Math.max(1, Math.min(S.cur - 2, S.total - 4));
    if (S.total <= 5) start = 1;
    var end = Math.min(S.total, start + 4);
    var html = '';
    for (var n = start; n <= end; n++) html += slotHTML(n);
    S.el.querySelector('.ws-track').innerHTML = html;
    place();
  }

  // 把横条摆到战场画布 #cv 的顶部正中
  function place() {
    var cv = document.getElementById('cv');
    if (!cv || !S.el) return;
    var parent = cv.offsetParent || document.body;
    var px = cv.offsetLeft, py = cv.offsetTop;
    S.el.style.left = (px + cv.offsetWidth / 2) + 'px';
    S.el.style.top = (py + 10) + 'px';
    S.el.style.transform = 'translateX(-50%)';
    if (getComputedStyle(parent).position === 'static') parent.style.position = 'relative';
  }

  window.WaveStrip = {
    init: function (opts) {
      opts = opts || {};
      S.total = opts.total || 5;
      S.boss = opts.boss || [];
      S.theme = opts.theme || 'forest';
      S.cur = opts.startAt || 1;
      var el = document.getElementById('waveStrip');
      if (!el) {
        el = document.createElement('div');
        el.id = 'waveStrip';
        el.innerHTML = '<div class="ws-cap left"></div><div class="ws-bar"><div class="ws-track"></div></div><div class="ws-cap right"></div>';
        // 注意：body 是 flex 居中，#stage 并不在文档原点；place() 用的是
        // cv.offsetLeft/offsetTop（相对 #stage），所以横条必须挂在 #stage
        // 下面，坐标才对得上。挂 body 上会偏左 47px、偏上 30px。
        var _cv = document.getElementById('cv');
        var _host = (_cv && _cv.offsetParent) ? _cv.offsetParent : document.body;
        _host.appendChild(el);
      }
      S.el = el;
      el.setAttribute('data-theme', S.theme);
      render();
      window.addEventListener('resize', place);
    },
    setWave: function (n) {
      if (!S.el) return;
      S.cur = n;
      S.el.classList.remove('sliding');
      void S.el.offsetWidth; // 重启动画
      render();
      S.el.classList.add('sliding');
    },
    setTheme: function (t) {
      S.theme = t;
      if (S.el) S.el.setAttribute('data-theme', t);
    }
  };
})();
