/*
 * Vietnamese typography helper
 * - Keeps place names, addresses, brand names and "number + unit" together
 *   by replacing the inner spaces with non-breaking spaces (U+00A0).
 * - Prevents a single orphan word on the last line of headings & short texts.
 * Works for static HTML and for content injected later (API / modal).
 */
(function () {
  'use strict';

  var NBSP = '\u00A0';

  // Phrases that must never be split across lines (longest first is applied automatically)
  var PHRASES = [
    'The Saigon Lumière',
    'THE SAIGON LUMIÈRE',
    'TP. Hồ Chí Minh',
    'TP. HỒ CHÍ MINH',
    'Hồ Chí Minh',
    'HỒ CHÍ MINH',
    'TP. Thủ Đức',
    'Thủ Đức',
    'P. Thủ Thiêm',
    'Thủ Thiêm 2',
    'Thủ Thiêm',
    'THỦ THIÊM',
    'Đại lộ Vòng Cung',
    'Vòng Cung',
    'Cầu Ba Son',
    'Ba Son',
    'Sài Gòn',
    'SÀI GÒN',
    'Sông Sài Gòn',
    'sông Sài Gòn',
    'Bản Sắc',
    'Thượng Lưu',
    'Đương Đại',
    'đương đại',
    'Hòa Quyện',
    'hòa quyện',
    'Tại Gia',
    'tại gia',
    'Giữa Lòng',
    'Khoản Vay',
    'khoản vay',
    'Ngân Hàng',
    'ngân hàng',
    'Tham Quan',
    'tham quan',
    'Căn hộ',
    'căn hộ',
    'An ninh',
    'an ninh',
    'Tiêu chuẩn',
    'Hồ bơi vô cực',
    'hồ bơi vô cực',
    'Sky Penthouse',
    'Thương Mại',
    'Thương mại',
    'Công Viên',
    'Công viên',
    'Ven Sông',
    'ven sông',
    'Tâm Điểm',
    'Kết Nối',
    'Biểu Tượng',
    'Trực diện',
    'Toàn cảnh',
    'trẻ em',
    'chuẩn Olympic',
    'Nguyễn Huệ',
    'Phố đi bộ',
    'Landmark 81',
    'Vinhomes Central Park',
    'Central Park',
    'Phú Mỹ Hưng',
    'Bình Thạnh',
    'Tân Sơn Nhất',
    'Sân bay',
    'Metro số 1',
    'Sales Gallery',
    'Nhà mẫu',
    'Sky Club',
    'SKY CLUB',
    'Sky Gym',
    'Wellness Spa',
    'Cigar Lounge',
    'Walk-in Closet',
    'Duplex Penthouse',
    'Penthouse Duplex',
    'Standard Chartered',
    'Google Maps',
    'Node.js',
    'Sổ Hồng',
    'Sổ hồng',
    'Đông Nam',
    'Tây Nam',
    'Đông Bắc',
    'Tây Bắc',
    'Quốc tế',
    'Quốc Tế',
    'Anh – Mỹ',
    'gốc + lãi',
    'Ân hạn gốc',
    'Lãi suất 0%',
    'Phòng ngủ',
    'phòng ngủ',
    'Chủ đầu tư',
    '24/7',
    '0909 888 668',
    '0909 123 456',
    'Q4/2027',
    'Quý IV / 2027'
  ];

  // number + unit, e.g. "03 Phút", "2,2 km", "4,2 ha", "40 tầng", "11,2 tỷ VNĐ", "8,0% / năm"
  var UNIT_RE = new RegExp(
    '(\\d[\\d.,]*%?)\\s+(phút|Phút|km|m²|m|ha|tầng|Tầng|tháp|Tháp|tỷ|triệu|năm|tháng|căn|Căn|lớp|sao|Sao|SAO|PN|giờ|mùa|tiện|VNĐ|đồng|\\/\\s*năm|\\/\\s*tháng)(?![\\p{L}])',
    'gu'
  );
  // prefix + number, e.g. "Quận 1", "Tầng 21", "Tháp A", "Thứ 7", "Đợt 1"
  var PREFIX_RE = /(Quận|Q\.|Tầng|TẦNG|Tháp|Thứ|Đợt|đợt|Metro số|số|Ga)\s+(\d+|[A-Z]\b)/gu;
  // "tỷ VNĐ", "triệu đồng"
  var CURRENCY_RE = /(tỷ|triệu)\s+(VNĐ|đồng)/gu;
  // Abbreviations followed by a word: "TP. HCM", "P. Thủ", "VD: ..."
  var ABBR_RE = /\b(TP\.|P\.|Q\.|VD:)\s+/gu;
  // Bullet / dash separators should stick to the previous word, not start a new line
  var SEP_RE = /\s+([•–—&])\s+/gu;

  function escapeRe(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  var phraseList = PHRASES.slice().sort(function (a, b) {
    return b.length - a.length;
  });
  var PHRASE_RE = new RegExp(
    '(^|[^\\p{L}\\p{N}])(' + phraseList.map(escapeRe).join('|') + ')(?=[^\\p{L}\\p{N}]|$)',
    'gu'
  );

  function glue(str) {
    return str.replace(/ +/g, NBSP);
  }

  function fixText(text) {
    if (!text || !/\S/.test(text)) return text;
    var out = text;
    out = out.replace(PHRASE_RE, function (_m, pre, phrase) {
      return pre + glue(phrase);
    });
    out = out.replace(UNIT_RE, function (_m, num, unit) {
      return num + NBSP + glue(unit);
    });
    out = out.replace(PREFIX_RE, function (_m, pre, num) {
      return glue(pre) + NBSP + num;
    });
    out = out.replace(CURRENCY_RE, function (_m, a, b) {
      return a + NBSP + b;
    });
    out = out.replace(ABBR_RE, function (_m, abbr) {
      return abbr + NBSP;
    });
    out = out.replace(SEP_RE, function (_m, sep) {
      return NBSP + sep + ' ';
    });
    // Do not break inside number ranges "28–35", "Tầng 1–2" or "triệu/tháng", "1PN / 2PN"
    out = out.replace(/(\d)([–-])(\d)/gu, '$1\u2060$2\u2060$3');
    out = out.replace(/([\p{L}\p{N}])\/([\p{L}\p{N}])/gu, '$1\u2060/\u2060$2');
    return out;
  }

  var SKIP_TAGS = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, CODE: 1, PRE: 1, NOSCRIPT: 1 };

  function processNode(root) {
    if (!root) return;
    if (root.nodeType === 3) {
      var fixed = fixText(root.data);
      if (fixed !== root.data) root.data = fixed;
      return;
    }
    if (root.nodeType !== 1 || SKIP_TAGS[root.tagName]) return;

    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        var p = node.parentNode;
        while (p && p !== root.parentNode) {
          if (p.nodeType === 1 && SKIP_TAGS[p.tagName]) return NodeFilter.FILTER_REJECT;
          p = p.parentNode;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (n) {
      var f = fixText(n.data);
      if (f !== n.data) n.data = f;
    });
    preventOrphans(root);
  }

  // Elements whose last two words should always stay together (no single orphan word)
  var ORPHAN_SELECTOR = [
    'h1', 'h2', 'h3', 'h4',
    'p', 'li', 'strong', 'label', 'blockquote', 'span', 'a', 'em', 'option',
    '.btn', '.section-tag', '.hero-eyebrow span', '.metric-label', '.spec-value',
    '.badge-txt', '.connect-detail span', '.map-caption span', '.pill-card span',
    '.amenity-kicker', '.summary-kicker', '.monthly-sub', '.unit-meta', '.unit-highlight',
    '.direct-box span', '.footer-bottom span', '.brand-sub', '.form-note'
  ].join(',');

  function preventOrphans(root) {
    var els = [];
    if (root.nodeType === 1) {
      if (root.matches && root.matches(ORPHAN_SELECTOR)) els.push(root);
      els = els.concat(Array.prototype.slice.call(root.querySelectorAll(ORPHAN_SELECTOR)));
    }
    els.forEach(function (el) {
      // find last non-empty text node inside the element
      var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
      var last = null;
      while (walker.nextNode()) {
        if (/\S/.test(walker.currentNode.data)) last = walker.currentNode;
      }
      if (!last) return;
      var data = last.data;
      var trimmed = data.replace(/\s+$/, '');
      var trailing = data.slice(trimmed.length);
      var idx = trimmed.lastIndexOf(' ');
      if (idx > 0) {
        // only glue if the resulting chunk stays short (avoid huge unbreakable chunks / overflow)
        var lastWord = trimmed.slice(idx + 1);
        var prevStart = trimmed.lastIndexOf(' ', idx - 1);
        var prevWord = trimmed.slice(prevStart + 1, idx);
        if (lastWord.length + prevWord.length <= 20) {
          last.data = trimmed.slice(0, idx) + NBSP + lastWord + trailing;
        }
      } else if (idx === -1 && trimmed.indexOf(NBSP) === -1 && last.previousSibling === null && last.parentNode !== el) {
        // text is a single word inside an inline child (e.g. <em>Gòn</em>): glue to preceding text
        var prev = previousTextNode(el, last);
        if (prev) {
          prev.data = prev.data.replace(/\s+$/, NBSP);
        }
      }
    });
  }

  function previousTextNode(container, node) {
    var walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, null);
    var prev = null;
    while (walker.nextNode()) {
      if (walker.currentNode === node) return prev;
      if (/\S/.test(walker.currentNode.data)) prev = walker.currentNode;
    }
    return null;
  }

  function run() {
    processNode(document.body);
    document.title = fixText(document.title).replace(/\u00A0/g, ' ');

    if ('MutationObserver' in window) {
      var mo = new MutationObserver(function (mutations) {
        mutations.forEach(function (m) {
          m.addedNodes.forEach(function (n) {
            if (n.nodeType === 3) {
              var f = fixText(n.data);
              if (f !== n.data) n.data = f;
              if (n.parentNode) preventOrphans(n.parentNode);
            } else {
              processNode(n);
            }
          });
        });
      });
      mo.observe(document.body, { childList: true, subtree: true });
    }
  }

  window.viTypography = { fixText: fixText, process: processNode };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
})();
