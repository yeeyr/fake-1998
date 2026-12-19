/* 가짜 1998 공용 스크립트: 가짜 브라우저 막대, 방문자 카운터, 커서 별, 배경음악 */
(function () {
  var me = document.currentScript || (function () { var s = document.getElementsByTagName('script'); return s[s.length - 1]; })();
  var BASE = me.src.replace(/assets\/common\.js.*$/, '');
  var F98 = window.F98 = { base: BASE };

  // 가짜 주소 → 실제 파일
  var ROUTES = [
    ['www.nurimoa.net/search', 'search.html'],
    ['www.nurimoa.net', 'index.html'],
    ['nurimoa.net', 'index.html'],
    ['news.nurimoa.net', 'news/index.html'],
    ['cafe.nurimoa.net/poemlove', 'cafe/poem/index.html'],
    ['cafe.nurimoa.net', 'cafe/index.html'],
    ['home.nurimoa.net/~pisces/secret', 'home/pisces/secret.html'],
    ['home.nurimoa.net/~pisces', 'home/pisces/index.html'],
    ['home.nurimoa.net/~blackcat', 'home/blackcat/index.html'],
    ['home.nurimoa.net/~minkyu', 'home/minkyu/index.html'],
    ['home.nurimoa.net/~dalmuri', 'home/dalmuri/index.html'],
    ['home.nurimoa.net/~eunha', 'home/eunha/index.html'],
    ['home.nurimoa.net/~htmlman', 'home/htmlman/index.html'],
    ['home.nurimoa.net', 'home/index.html'],
    ['saebyeok.net', 'telnet/index.html'],
    ['sbstar.net', 'telnet/index.html']
  ];
  F98.resolve = function (txt) {
    var t = String(txt || '').trim().toLowerCase()
      .replace(/^[a-z]+:\/\//, '').replace(/\/(index\.html?)?$/, '').replace(/\/+$/, '');
    t = t.replace(/\/%7e/g, '/~');
    for (var i = 0; i < ROUTES.length; i++) {
      var r = ROUTES[i][0];
      if (t === r || t.indexOf(r + '/') === 0) {
        if (t !== r) {
          // ~pisces/diary.html 처럼 하위 파일을 직접 친 경우
          var rest = t.slice(r.length + 1);
          var dir = ROUTES[i][1].replace(/[^\/]*$/, '');
          if (/^[a-z0-9_\-]+\.html?$/.test(rest)) return BASE + dir + rest.replace(/\.htm$/, '.html');
        }
        return BASE + ROUTES[i][1];
      }
    }
    return null;
  };

  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (html != null) e.innerHTML = html;
    return e;
  }

  function fakeUrl() {
    var m = document.querySelector('meta[name="fake-url"]');
    if (!m) return '';
    var u = m.getAttribute('content');
    // 쿼리 문자열을 이어 붙이기 (게시판 글 번호 등)
    if (m.getAttribute('data-q') && location.search) u += location.search;
    return u;
  }
  F98.fakeUrl = fakeUrl;

  function buildBar() {
    if (document.body.hasAttribute('data-nobar')) return;
    var title = document.title || '';
    var bar = el('div', { 'class': 'fb loading', id: 'fb' });
    bar.innerHTML =
      '<table><tr>' +
      '<td><a class="btn98" href="javascript:history.back()" title="뒤로">◀</a></td>' +
      '<td><a class="btn98" href="' + BASE + 'index.html" title="누리모아 첫 화면">누리모아</a></td>' +
      '<td class="label">주소</td>' +
      '<td class="addr"><form id="fbgo" style="margin:0"><input type="text" id="fbaddr" spellcheck="false" autocomplete="off"></form></td>' +
      '<td><a class="btn98" href="#" id="fbgobtn">이동</a></td>' +
      '<td class="hide-m"><span class="throb">e</span></td>' +
      '</tr></table>';
    document.body.insertBefore(bar, document.body.firstChild);
    var inp = document.getElementById('fbaddr');
    inp.value = fakeUrl();
    function go(ev) {
      if (ev) ev.preventDefault();
      var dest = F98.resolve(inp.value);
      if (dest) { location.href = dest; return; }
      var q = inp.value.trim();
      if (!q) return;
      if (/[\.\/:]/.test(q) && !/\s/.test(q)) {
        alert('페이지를 찾을 수 없습니다.\n\n' + q + '\n\n서버가 응답하지 않거나 주소가 잘못되었습니다.\n(HTTP 404 - 파일 없음)');
      } else {
        location.href = BASE + 'search.html?q=' + encodeURIComponent(q);
      }
    }
    document.getElementById('fbgo').addEventListener('submit', go);
    document.getElementById('fbgobtn').addEventListener('click', go);
    setTimeout(function () { bar.className = 'fb'; }, 700);
  }

  // 카운터: <span class="counter" data-key="pisces" data-start="4021"></span>
  function counters() {
    var cs = document.querySelectorAll('.counter[data-key]');
    for (var i = 0; i < cs.length; i++) {
      var c = cs[i], key = 'f98cnt_' + c.getAttribute('data-key');
      var start = parseInt(c.getAttribute('data-start') || '0', 10);
      var n;
      try {
        n = parseInt(localStorage.getItem(key) || '0', 10) + 1;
        localStorage.setItem(key, String(n));
      } catch (e) { n = 1; }
      var s = String(start + n), w = parseInt(c.getAttribute('data-width') || '6', 10);
      while (s.length < w) s = '0' + s;
      var out = '';
      for (var j = 0; j < s.length; j++) out += '<b>' + s.charAt(j) + '</b>';
      c.innerHTML = out;
    }
  }

  // 커서를 따라오는 별 (body data-trail="★")
  function trail() {
    var ch = document.body.getAttribute('data-trail');
    if (!ch || window.matchMedia && window.matchMedia('(pointer: coarse)').matches) return;
    var dots = [], N = 6;
    for (var i = 0; i < N; i++) {
      var d = el('div', { 'class': 'trail' }, ch);
      d.style.opacity = String(1 - i / N);
      d.style.left = '-50px';
      document.body.appendChild(d);
      dots.push({ e: d, x: -50, y: -50 });
    }
    var mx = -50, my = -50;
    document.addEventListener('mousemove', function (ev) { mx = ev.pageX + 8; my = ev.pageY + 8; });
    (function step() {
      var px = mx, py = my;
      for (var i = 0; i < N; i++) {
        var p = dots[i];
        p.x += (px - p.x) * 0.45; p.y += (py - p.y) * 0.45;
        p.e.style.left = p.x + 'px'; p.e.style.top = p.y + 'px';
        px = p.x; py = p.y;
      }
      requestAnimationFrame(step);
    })();
  }

  // 배경음악: 직접 지은 짧은 곡을 사각파로. <a data-bgm="pisces">
  var SONGS = {
    // 음표: [반음(C4=0), 박]
    pisces: { bpm: 92, wave: 'triangle', notes: [[7,1],[12,1],[11,0.5],[9,0.5],[7,1],[4,1],[5,0.5],[7,0.5],[9,2],[7,1],[12,1],[14,0.5],[12,0.5],[11,1],[7,1],[9,0.5],[11,0.5],[12,2],[16,1],[14,0.5],[12,0.5],[11,1],[9,1],[7,0.5],[9,0.5],[11,1],[4,2],[5,1],[7,1],[9,1],[11,0.5],[9,0.5],[7,3],[null,1]] },
    eunha: { bpm: 138, wave: 'square', notes: [[12,0.5],[12,0.5],[16,0.5],[19,0.5],[21,1],[19,1],[16,0.5],[17,0.5],[19,1],[12,1],[null,0.5],[14,0.5],[16,0.5],[17,0.5],[19,0.5],[17,0.5],[16,0.5],[14,0.5],[12,2],[12,0.5],[12,0.5],[16,0.5],[19,0.5],[24,1],[21,1],[19,0.5],[21,0.5],[19,0.5],[16,0.5],[14,1],[16,0.5],[14,0.5],[12,2],[null,1]] },
    dalmuri: { bpm: 70, wave: 'sine', notes: [[0,1.5],[4,0.5],[7,1],[9,1],[7,2],[4,1],[2,1],[0,1.5],[2,0.5],[4,1],[7,1],[2,3],[null,1],[0,1.5],[4,0.5],[7,1],[12,1],[9,2],[7,1],[4,1],[2,1.5],[4,0.5],[2,1],[-1,1],[0,3],[null,1]] }
  };
  var ctx = null, playing = null, timer = null;
  function stopSong() {
    if (timer) clearTimeout(timer);
    timer = null; playing = null;
  }
  function playSong(name, onState) {
    var song = SONGS[name]; if (!song) return;
    if (!ctx) { var AC = window.AudioContext || window.webkitAudioContext; if (!AC) { alert('이 탐색기는 배경음악을 지원하지 않습니다.'); return; } ctx = new AC(); }
    if (ctx.state === 'suspended') ctx.resume();
    playing = name;
    var beat = 60 / song.bpm;
    function loop() {
      if (playing !== name) return;
      var t = ctx.currentTime + 0.05, total = 0;
      song.notes.forEach(function (n) {
        var dur = n[1] * beat;
        if (n[0] !== null) {
          var o = ctx.createOscillator(), g = ctx.createGain();
          o.type = song.wave;
          o.frequency.value = 261.63 * Math.pow(2, n[0] / 12);
          g.gain.setValueAtTime(0.0001, t);
          g.gain.exponentialRampToValueAtTime(0.09, t + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.95);
          o.connect(g); g.connect(ctx.destination);
          o.start(t); o.stop(t + dur);
        }
        t += dur; total += dur;
      });
      timer = setTimeout(loop, total * 1000);
    }
    loop();
  }
  function bgm() {
    var bs = document.querySelectorAll('[data-bgm]');
    for (var i = 0; i < bs.length; i++) (function (b) {
      var name = b.getAttribute('data-bgm');
      b.addEventListener('click', function (ev) {
        ev.preventDefault();
        if (playing === name) { stopSong(); b.innerHTML = '♬ 배경음악 켜기'; }
        else { stopSong(); playSong(name); b.innerHTML = '♬ 배경음악 끄기'; }
      });
    })(bs[i]);
  }

  // 쿼리 문자열
  F98.q = function (k) {
    var m = new RegExp('[?&]' + k + '=([^&]*)').exec(location.search);
    return m ? decodeURIComponent(m[1].replace(/\+/g, ' ')) : null;
  };
  F98.esc = function (s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  };

  // 1998 느낌 경고창 (브라우저 alert 대신)
  F98.alert = function (msg) {
    var old = document.getElementById('f98dlg'); if (old) old.parentNode.removeChild(old);
    var d = el('div', { id: 'f98dlg', role: 'alertdialog', 'aria-modal': 'true' });
    d.style.cssText = 'position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,0.15)';
    d.innerHTML = '<div style="background:#c0c0c0;border:2px outset #fff;min-width:260px;max-width:90vw;font:12px Gulim,굴림,Dotum,sans-serif;color:#000;box-shadow:2px 2px 0 #000">' +
      '<div style="background:linear-gradient(90deg,#000080,#1084d0);color:#fff;font-weight:bold;padding:3px 6px">Microsoft Internet Explorer</div>' +
      '<div style="padding:14px 16px;display:flex;gap:12px;align-items:flex-start"><span style="display:inline-block;width:28px;height:28px;border-radius:50%;background:#ffd400;border:2px solid #000;text-align:center;font:bold 18px/28px Arial;flex:none">!</span>' +
      '<div style="white-space:pre-wrap;line-height:1.6">' + F98.esc(String(msg)) + '</div></div>' +
      '<div style="text-align:center;padding:0 0 12px"><a href="#" class="btn98" id="f98ok" style="min-width:60px;text-align:center">확인</a></div></div>';
    document.body.appendChild(d);
    var ok = document.getElementById('f98ok');
    function close(e) { if (e) e.preventDefault(); if (d.parentNode) d.parentNode.removeChild(d); document.removeEventListener('keydown', key); }
    function key(e) { if (e.key === 'Enter' || e.key === 'Escape') close(e); }
    ok.addEventListener('click', close);
    document.addEventListener('keydown', key);
    ok.focus();
  };
  window.alert = F98.alert;

  function init() { buildBar(); counters(); trail(); bgm(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
