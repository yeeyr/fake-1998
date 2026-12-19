/* 비밀의 방 자물쇠: 비밀번호로 열쇠 흐름을 만들어 글을 잠그고 연다 (브라우저와 node 둘 다) */
(function (root) {
  function seed(pw, salt) {
    var s = salt + '|' + String(pw).normalize('NFC').replace(/\s+/g, '').toLowerCase();
    var h1 = 0x811c9dc5 | 0, h2 = 0x1b873593 | 0, h3 = 0x85ebca6b | 0, h4 = 0xc2b2ae35 | 0;
    for (var r = 0; r < 4000; r++) {
      for (var i = 0; i < s.length; i++) {
        var c = (s.charCodeAt(i) + r) | 0;
        h1 = Math.imul(h1 ^ c, 16777619);
        h2 = Math.imul(h2 ^ h1, 0x5bd1e995);
        h3 = (h3 + Math.imul(h2, 31) + c) | 0;
        h4 = Math.imul(h4 ^ (h3 >>> 13), 0x27d4eb2d);
      }
    }
    return [(h1 >>> 0) || 1, h2 >>> 0, h3 >>> 0, h4 >>> 0];
  }
  function stream(st) {
    // xoshiro128**
    var a = st[0], b = st[1], c = st[2], d = st[3];
    return function () {
      var t = b << 9, r = Math.imul(b * 5, 1);
      r = Math.imul((r << 7) | (r >>> 25), 9);
      c ^= a; d ^= b; b ^= c; a ^= d; c ^= t;
      d = (d << 11) | (d >>> 21);
      return r >>> 0;
    };
  }
  function xor(bytes, pw, salt) {
    var next = stream(seed(pw, salt)), out = new Uint8Array(bytes.length), w = 0;
    for (var i = 0; i < bytes.length; i++) {
      if ((i & 3) === 0) w = next();
      out[i] = bytes[i] ^ ((w >>> ((i & 3) * 8)) & 255);
    }
    return out;
  }
  function toB64(u8) {
    if (typeof Buffer !== 'undefined') return Buffer.from(u8).toString('base64');
    var s = ''; for (var i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]); return btoa(s);
  }
  function fromB64(b) {
    if (typeof Buffer !== 'undefined') return new Uint8Array(Buffer.from(b, 'base64'));
    var s = atob(b), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u;
  }
  var LOCK = {
    seal: function (text, pw, salt) { return toB64(xor(new TextEncoder().encode(text), pw, salt)); },
    open: function (b64, pw, salt) {
      try { return new TextDecoder('utf-8', { fatal: true }).decode(xor(fromB64(b64), pw, salt)); }
      catch (e) { return null; }
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = LOCK; else root.LOCK = LOCK;
})(this);
