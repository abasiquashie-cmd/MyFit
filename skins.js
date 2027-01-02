/* Rep Your World 7.38.0: looks (skins). Colours: nothing works differently, and every button stays in its place.
   Every colour in the app is written as var(--k-<colour>,<colour>): the second half is the original, so with no look
   chosen nothing is set here and the app is drawn exactly as before. A look sets every --k- name to its own version of
   that colour, worked out from its palette below. NAMES is written by tools/skin-colours.cjs; run it after adding colours.
   - Dark greys and greens follow the look's page and card colours; the soft green follows its accent; blue (water) its blue.
   - Amber and red mean "careful", so they stay amber and red. The body map keeps green, blue and amber, which mean
     build up, tone and slim down.
   - Light looks: words on top of photos stay light on dark (nights), and shadows stay shadows (--s-).
   - Maya's welcome photo (.arrival) is the same in every look (ART).
   This file loads first, so the app opens in the right colours. looks.js has the page where people choose. */
(function () {
  'use strict';
  // pic: comes with a photo and its own meter (themes.css, themes.js). Light looks can keep some parts dark: chrome is the bar on
  // top and the tabs, nav only the tabs. split: the photo is a block beside the words. paper: today's card is light, with dark words.
  var LOOKS = [
    { id: '', name: 'Original', say: 'Deep green', bg: '#101714', card: '#1b2721', acc: '#a5ef91', hyd: '#7cc8ef', text: '#eef5ef' },
    { id: 'boxing', name: 'Boxing', say: 'Maroon and gold', group: 'Sports', pic: 1, bg: '#29121a', card: '#36212a', acc: '#f6cc82', hyd: '#a9cfdc', text: '#fff3dc' },
    { id: 'hockey', name: 'Ice Hockey', say: 'Navy and ice blue', group: 'Sports', pic: 1, light: 1, bg: '#eaf4fb', card: '#fbfeff', acc: '#14567a', hyd: '#1c7690', text: '#12283c', night: ['#0c2238', '#14304a', '#b6e8fa', '#b5dbe6'] },
    { id: 'skate', name: 'Skateboarding', say: 'Cream, teal and sunset red', group: 'Sports', pic: 1, light: 1, nav: 1, split: 1, paper: 1, bg: '#f5e5cc', card: '#fef1da', acc: '#17524a', hyd: '#2c6577', text: '#1d3430', night: ['#17332e', '#24453e', '#f3d9b0', '#b5dbe6'] },
    { id: 'basketball', name: 'Basketball', say: 'Orange and cream', group: 'Sports', pic: 1, light: 1, chrome: 1, bg: '#f9e8cf', card: '#fff4e0', acc: '#a53a10', hyd: '#2d6a7c', text: '#33201a', night: ['#2a1a13', '#3b261b', '#ffb455', '#b5dbe6'] },
    { id: 'soccer', name: 'Soccer', say: 'Pitch green and chalk', group: 'Sports', pic: 1, light: 1, chrome: 1, bg: '#eef0e0', card: '#fbfbec', acc: '#1f5138', hyd: '#2c6577', text: '#1e392b', night: ['#1b3b2c', '#28503d', '#dcebc3', '#b5dbe6'] },
    { id: 'football', name: 'Football', say: 'Night turf and stadium gold', group: 'Sports', pic: 1, bg: '#191c16', card: '#262b21', acc: '#ffd27a', hyd: '#a9d3e0', text: '#f9f3e1' },
    { id: 'mma', name: 'MMA', say: 'Black and neon green', group: 'Sports', pic: 1, bg: '#0c1614', card: '#15241f', acc: '#8dffc0', hyd: '#a5d8ea', text: '#eefcf4' },
    { id: 'baseball', name: 'Baseball', say: 'Navy and stitch red', group: 'Sports', pic: 1, light: 1, chrome: 1, split: 1, bg: '#f7ecd9', card: '#fffaec', acc: '#96302f', hyd: '#2c5d7c', text: '#24304a', night: ['#22304a', '#2d3d5a', '#f3d9a4', '#b5dbe6'] },
    { id: 'cricket', name: 'Cricket', say: 'Pavilion green and cream', group: 'Sports', pic: 1, light: 1, chrome: 1, bg: '#f5ecd9', card: '#fff9ea', acc: '#285240', hyd: '#2c6577', text: '#23382e', night: ['#223f33', '#2d4e40', '#ecd9a4', '#b5dbe6'] },
    { id: 'boombap', name: 'Boom Bap', say: 'Sand, navy and orange', group: 'Music', pic: 1, scene: 1, light: 1, nav: 1, split: 1, paper: 1, bg: '#f0dfc2', card: '#fbedd2', acc: '#8a3d22', hyd: '#2c5f73', text: '#232b45', night: ['#232d47', '#303b58', '#ffb45e', '#b5dbe6'] },
    { id: 'metal', name: 'Death Metal', say: 'Charcoal and crimson', group: 'Music', pic: 1, bg: '#171415', card: '#272022', acc: '#ff7468', hyd: '#b5cbe0', text: '#f5eeec' },
    { id: 'trap', name: 'Trap', say: 'Black and purple', group: 'Music', pic: 1, bg: '#150f22', card: '#21182f', acc: '#cfa9ff', hyd: '#a9c8ff', text: '#f6f0ff' },
    { id: 'garage', name: 'Garage Rock', say: 'Black, cream and red', group: 'Music', pic: 1, light: 1, chrome: 1, bg: '#f1e7da', card: '#faf0e4', acc: '#942b2c', hyd: '#2b6074', text: '#26221f', night: ['#262220', '#34302c', '#f0d9ae', '#b5dbe6'] },
    { id: 'arena', name: 'Arena Rock', say: 'Stage blue and gold', group: 'Music', pic: 1, bg: '#112040', card: '#1a2d51', acc: '#ffd07c', hyd: '#a5ccf5', text: '#fdf1da' },
    { id: 'roots', name: 'Roots Reggae', say: 'Forest green and wood', group: 'Music', pic: 1, light: 1, chrome: 1, bg: '#f3e9d3', card: '#fcf3dc', acc: '#25523f', hyd: '#2c6577', text: '#23382e', night: ['#264738', '#315545', '#efcd83', '#b5dbe6'] },
    { id: 'dub', name: 'Dub', say: 'Deep teal and mint', group: 'Music', pic: 1, split: 1, bg: '#12272b', card: '#1b363a', acc: '#a9e9cf', hyd: '#a3d0ea', text: '#e9f9f1' },
    { id: 'quiet', name: 'Quiet Storm', say: 'Plum and rose', group: 'Music', pic: 1, bg: '#231821', card: '#33232f', acc: '#f5b9a8', hyd: '#b5c9ea', text: '#fdf0e6' },
    { id: 'neosoul', name: 'Neo-Soul', say: 'Cream, green and wood', group: 'Music', pic: 1, light: 1, nav: 1, split: 1, paper: 1, bg: '#f2e6d3', card: '#fdf3df', acc: '#2f5643', hyd: '#2c6577', text: '#233c30', night: ['#2c4a3c', '#385848', '#f0cb8e', '#b5dbe6'] },
    { id: 'house', name: 'House', say: 'Berry and coral', group: 'Music', pic: 1, bg: '#35182f', card: '#442039', acc: '#ffb3a1', hyd: '#b9c6ff', text: '#fff1e6' },
    { id: 'techno', name: 'Techno', say: 'Graphite and lime', group: 'Music', pic: 1, bg: '#161a18', card: '#232826', acc: '#dcf57c', hyd: '#a9d3e6', text: '#f3f5ec' },
    { id: 'honky', name: 'Honky-Tonk', say: 'Wood brown and amber', group: 'Music', pic: 1, light: 1, chrome: 1, bg: '#f3e4c8', card: '#fef0d8', acc: '#8c3823', hyd: '#2c6073', text: '#43271f', night: ['#4a2b24', '#5a3930', '#f8c97c', '#b5dbe6'] },
    { id: 'americana', name: 'Americana', say: 'Barn blue and rust', group: 'Music', pic: 1, light: 1, chrome: 1, bg: '#f1e8d6', card: '#fffae9', acc: '#2f5a6d', hyd: '#2c6577', text: '#263a45', night: ['#2d4956', '#38596a', '#ecdcb8', '#b5dbe6'] },
    { id: 'nightshift', name: 'Night Shift', say: 'Steel blue and lamplight', group: 'Lifestyle', pic: 1, bg: '#141f2a', card: '#1e303d', acc: '#ffc48a', hyd: '#a5cfe4', text: '#fbf1e4' },
    { id: 'homebase', name: 'Home Base', say: 'Sage and cream', group: 'Lifestyle', pic: 1, light: 1, chrome: 1, bg: '#f1e9d9', card: '#fdf5e1', acc: '#3a5c48', hyd: '#28707a', text: '#25392e', night: ['#34513f', '#415f4d', '#dcebd6', '#b5dbe6'] },
    { id: 'trailhead', name: 'Trailhead', say: 'Pine green and moss', group: 'Lifestyle', pic: 1, light: 1, chrome: 1, bg: '#edead9', card: '#f8f3df', acc: '#365f47', hyd: '#2c6577', text: '#23382c', night: ['#2d4a3c', '#38594a', '#dfe7c0', '#b5dbe6'] },
    { id: 'road', name: 'On the Road', say: 'Airline blue and paper', group: 'Lifestyle', pic: 1, light: 1, chrome: 1, bg: '#ecede6', card: '#fcfaf0', acc: '#2f5b8f', hyd: '#1f6f86', text: '#22334b', night: ['#243a59', '#2f4a6e', '#cfe0f2', '#b5dbe6'] },
    { id: 'sunday', name: 'Slow Sunday', say: 'Blush and cream', group: 'Lifestyle', pic: 1, light: 1, split: 1, paper: 1, bg: '#f5eadb', card: '#fdf4e5', acc: '#86564a', hyd: '#4d6f74', text: '#432f2a', night: ['#4a332e', '#5b423c', '#f7d4c6', '#b5dbe6'] },
    { id: 'prairie', name: 'Prairie Mornings', say: 'Sky blue and wheat', group: 'Places and styles', pic: 1, light: 1, chrome: 1, bg: '#f1ead9', card: '#fdf8e8', acc: '#335c70', hyd: '#23708a', text: '#25404f', night: ['#2f5163', '#3c6073', '#f5dca8', '#b5dbe6'] },
    { id: 'citynights', name: 'City Nights', say: 'Slate and window gold', group: 'Places and styles', pic: 1, bg: '#1a232c', card: '#25313d', acc: '#fdd07f', hyd: '#a9cfe6', text: '#fbf4e6' },
    { id: 'y2k', name: 'Y2K', say: 'Silver blue and glass', group: 'Places and styles', pic: 1, light: 1, paper: 1, bg: '#e4effa', card: '#f5fafe', acc: '#2d609c', hyd: '#1c7187', text: '#1d3552', night: ['#1c3454', '#294670', '#cfe4fb', '#b5dbe6'] },
    { id: 'seventies', name: '\u201970s Print', say: 'Rust, mustard and cream', group: 'Places and styles', pic: 1, light: 1, chrome: 1, split: 1, paper: 1, bg: '#f1dfc5', card: '#fbe8c8', acc: '#943a22', hyd: '#2f6670', text: '#4a2a20', night: ['#56362a', '#6a4637', '#f6c77e', '#b5dbe6'] },
    { id: 'denim', name: 'Denim', say: 'Indigo and brass', group: 'Places and styles', pic: 1, bg: '#1f2e45', card: '#293a55', acc: '#f7cd8c', hyd: '#a9cfe6', text: '#fdf3e0' },
    { id: 'steel', name: 'Brushed Steel', say: 'Silver grey and teal', group: 'Places and styles', pic: 1, light: 1, chrome: 1, paper: 1, bg: '#e5e8e9', card: '#f7f8f8', acc: '#2a5a66', hyd: '#22647f', text: '#26353d', night: ['#3a474e', '#4a5a62', '#cde4ea', '#b5dbe6'] },
    { id: 'terrazzo', name: 'Terrazzo', say: 'Clay, mint and stone', group: 'Places and styles', pic: 1, light: 1, split: 1, paper: 1, bg: '#f6ebe0', card: '#fff6e8', acc: '#9d4633', hyd: '#2f6a66', text: '#24443f', night: ['#24443f', '#325751', '#f7d2bd', '#b5dbe6'] }
  ];
  /* scene (7.69.0): a look that keeps its cards light, but whose words sit on a whole scene at the top of Today (scenes764.js) */
  function nights(p) { return (p.scene ? '.scene764-on .rd-today-wo,.scene764-on .wn-band,.scene764-on main>header,' : '') + '.rd-hero,.lu-wo,.th-dark' + (p.paper ? '' : ',.rd-today-wo,.wn-band') + (p.chrome ? ',main>header' : '') + (p.chrome || p.nav ? ',#nav' : ''); }
  var ART = '.arrival';
  // colour variables the stylesheets set higher up the page: said again on photos, or they would bring the light look's words with them
  var OWN = { 'rd-card': '1b2721', 'rd-line': '2d3d33', 'rd-tile': '22302a', 'rd-text': 'eef5ef', 'rd-muted': 'a9bcb0', 'rd-accent': 'a5ef91', 'rd-ink': '101714',
    'btn2-line': 'a5ef9199', 'btn2-fill': 'a5ef9114', 'btn2-ink': 'd4f5c9', 'visual-surface': '18241e', 'visual-border': '304239', 'visual-accent': 'a7ef93' };
  var NAMES = 'k-00000099 k-032033 k-07110ba3 k-0a181200 k-0a1812b8 k-0a1812f0 k-0b1518 k-0b18160a k-0b18166e k-0b1816d9 k-0b1a10 k-0b2233 k-0c161100 k-0c161126 k-0c1611b3 k-0c1611bf k-0c1611eb k-0d1a10 k-0d1a11 k-0d1a12 k-0d1f12 k-0e16111a k-0e1611c7 k-0e1611f5 k-0e1a12 k-0f1612 k-0f1a12 k-0f1a13 k-101710 k-101714 k-10171400 k-101714b8 k-101714d9 k-101714e6 k-101a15 k-101b1d k-10200a k-102015 k-102317 k-111111 k-11200a k-12201a k-131c18 k-142019 k-14201940 k-1420196e k-142019cf k-142019d9 k-14210d k-14211a k-14211dfc k-14231a k-151e19 k-15231efc k-152622 k-16201b k-16211b k-16283a k-17201a k-17211c k-17221c k-17221c00 k-17231c k-17231cf2 k-17241d k-17261c k-172b22 k-18221d k-18241e k-18241e40 k-18241e75 k-18241ec9 k-182629 k-182820 k-192921 k-1a1200 k-1a251f k-1b2721 k-1b272100 k-1b2722 k-1d2c25 k-1d3031 k-1f3326 k-1f3327 k-1f7a3a k-203027 k-20352b k-222222 k-22301f k-22302a k-223128 k-223329 k-22372a k-22382a k-22382b k-223b2a k-23322a k-243229 k-24322a k-24332b k-243630 k-243a2c k-25342b k-26352d k-26361f k-26362d k-26362f k-26392b k-263d2e k-27382f k-293e33 k-2a1700 k-2a2416 k-2a2a14 k-2a2a1c k-2a3a20 k-2a3a31 k-2b2a17 k-2b3a33 k-2b4a33 k-2c3a32 k-2c3d27 k-2c3d34 k-2c3d36 k-2d3d33 k-2d3f34 k-2e2610 k-2e3d35 k-2f4439 k-2f4a3c k-2f9e6e k-304238 k-304239 k-314038 k-33463b k-33473a k-33493f k-34443b k-34473b k-344c3d k-35463b k-35503c k-36463e k-365044 k-38494c k-3a2a12 k-3a4f42 k-3a4f44 k-3a5446 k-3a5545 k-3b2e1d k-3c5545 k-3d5246 k-3d5a46 k-3d5a49 k-3d6b8f k-3f6b49 k-3f8f4e k-42564a k-49614e k-4b6252 k-4d6a54 k-4d6b3e k-526164 k-578565 k-5a4a22 k-5c7a63 k-64796b k-65bdf5 k-678175 k-6b5f2a k-6cb6ff k-6cc7f0 k-6f8a74 k-6f8a78 k-74ba32 k-77777755 k-7cc4f0 k-7cc4ff k-7cc8ef k-7d8c82 k-7d9a88 k-7f7f7f2e k-7f9187 k-7f9387 k-7f9686 k-8080804d k-82c74124 k-89958b k-89958b66 k-8db79a k-8fa596 k-98d784 k-9db3a8 k-9fb0a5 k-9fb3a4 k-9fb3a5 k-9fd3b0 k-a4f52b k-a5c9a0 k-a5ef91 k-a5ef9112 k-a5ef9114 k-a5ef911f k-a5ef9126 k-a5ef9129 k-a5ef912e k-a5ef9133 k-a5ef9140 k-a5ef9147 k-a5ef9166 k-a5ef9173 k-a5ef9199 k-a6b9ad k-a6fe8230 k-a6fe82aa k-a7ef86 k-a7ef93 k-a8c1b5 k-a9bcb0 k-acf13a k-aebfb4 k-aff492 k-b3c2b8 k-b7c5bc k-b8ff9766 k-b9cabe k-b9cfbc k-b9ff88 k-bcd7ee k-bfe3ff k-c3cfcc k-c5d5cc k-c5d6c9 k-c9922e k-c9d6cc k-c9d6cd k-c9dccb k-cfdcd3 k-cfe0d3 k-cfe6cf k-d3ddd5 k-d3e0d8 k-d4f5c9 k-d5e3d9 k-d5f5cc k-d6e2d9 k-d6e6d8 k-d8ecd9 k-d9eddf k-dbe6dd k-dbe7dd k-dbe7de k-dce6df k-dfe9e0 k-dfe9e1 k-dfe9e2 k-dfeae2 k-e0776a k-e1ebe4 k-e2ece4 k-e3f8dc k-e4eee7 k-e5484d k-e6c35c k-e6efe8 k-e6f3ff k-e8d36a k-e8f0ea k-e8f3e9 k-e9f3ec k-e9ffe3 k-eaf3ea k-eef5ec k-eef5ef k-eef6ee k-eef7ef k-f0a35e k-f0b46c k-f0b66e k-f0d29a k-f0d6a8 k-f0e2a8 k-f2c58b k-f2c58b99 k-f2f6f3 k-f2f7f3 k-f3b562 k-f3d36b k-f3e7a0 k-f3f7f4 k-f4f6f5 k-f4f8f5 k-f5a742 k-f5a83a k-f5b45f k-f5faf6 k-f6fff7 k-f7c98f k-f7d9b0 k-ff5d4d k-ff8a7a k-ff9b8a k-ffb347 k-ffb84d k-ffb84d1f k-ffb84d4d k-ffb85c k-ffc35c k-ffd27a k-ffd28a k-ffd58a k-ffe2a8 k-ffe2b0 k-fff5d9 k-ffffff k-ffffff0a k-ffffff0d k-ffffff0f k-ffffff12 k-ffffff14 k-ffffff1a k-ffffff24 s-0000002b s-00000059 s-00000066 s-00000073 s-00000080 s-00000088 s-00000099 s-000000aa s-030b08a6 s-08141077 s-101714 s-1017148c s-17221c';

  function hex(h) { return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
  function lin(v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
  function gam(v) { return Math.round(255 * Math.min(1, Math.max(0, v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055))); }
  /* OKLab: equal steps look equal, so a grey keeps its place between the page and the words. */
  function lab(c) {
    var r = lin(c[0]), g = lin(c[1]), b = lin(c[2]);
    var l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  }
  function rgb(q) {
    var l = Math.pow(q[0] + 0.3963377774 * q[1] + 0.2158037573 * q[2], 3), m = Math.pow(q[0] - 0.1055613458 * q[1] - 0.0638541728 * q[2], 3), s = Math.pow(q[0] - 0.0894841775 * q[1] - 1.291485548 * q[2], 3);
    return [gam(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s), gam(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s), gam(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)];
  }
  function mix(a, b, t) { return a.map(function (v, i) { return v + (b[i] - v) * t; }); }

  function ink(p) { return p.text ? hex(p.text.slice(1)) : p.light ? [27, 32, 44] : [241, 244, 246]; }
  function painter(p) {
    var bg = hex(p.bg.slice(1)), card = hex(p.card.slice(1)), acc = hex(p.acc.slice(1)), hyd = hex(p.hyd.slice(1)), text = ink(p);
    var at = function (h) { return lab(hex(h))[0]; };
    // where each of the original greys falls between the page, the cards and the words
    var line = p.light ? mix(text, acc, 0.7) : text, steps = [[0, mix(bg, p.light ? [255, 255, 255] : [0, 0, 0], 0.25)], [at('111815'), bg], [at('1b2721'), card], [at('2d3d33'), mix(card, line, p.light ? 0.13 : 0.115)], [at('42564a'), mix(card, line, p.light ? 0.24 : 0.22)], [at('6f8377'), mix(card, text, p.light ? 0.62 : 0.58)], [at('a6b9ad'), mix(card, text, 0.78)], [at('eef5ef'), text], [1.01, text]];
    function grey(l) { for (var i = 1; i < steps.length; i++) if (l <= steps[i][0]) return mix(steps[i - 1][1], steps[i][1], (l - steps[i - 1][0]) / (steps[i][0] - steps[i - 1][0])); return text; }
    return function (c) {
      var q = lab(c), l = q[0], ch = Math.sqrt(q[1] * q[1] + q[2] * q[2]), hue = (Math.atan2(q[2], q[1]) * 180 / Math.PI + 360) % 360;
      if (ch < 0.035) return grey(l);
      var w = Math.min(1, (ch - 0.035) / 0.09), tint = hue > 112 && hue < 185 ? acc : hue >= 185 && hue < 300 ? hyd : null;
      if (!tint) { // amber and red
        if (!p.light) return l < 0.42 ? mix(grey(l), c, 0.6) : c;
        var k = Math.min(1.25, 0.13 / ch); tint = rgb([0.47, q[1] * k, q[2] * k]);
      }
      if (l < 0.42) return p.light ? mix(card, tint, 0.05 + 0.45 * Math.max(0, l - at('1b2721')) + 0.1 * w) : mix(grey(l), tint, w * 0.24);
      return mix(grey(l), tint, Math.min(1, w * 1.4));
    };
  }
  function values(p) {
    var f = painter(p);
    return NAMES.split(' ').map(function (n) {
      var h = n.slice(2), c = hex(h), a = h.length > 6 ? parseInt(h.slice(6), 16) / 255 : 1;
      if (n.charAt(0) === 's' && h.slice(0, 6) === '000000') { if (!p.light) return ''; c = [24, 30, 44]; a *= 0.32; }
      else if (n.charAt(0) === 's' && a < 1) return ''; // the dark screen behind the tour's light; solid ones fade into the page
      else c = f(c).map(Math.round);
      return '--' + n + ':' + (a < 1 ? 'rgba(' + c.join(',') + ',' + Math.round(a * 1000) / 1000 + ')' : 'rgb(' + c.join(',') + ')');
    }).filter(Boolean).join(';');
  }
  function own() { return Object.keys(OWN).map(function (k) { return '--' + k + ':var(--k-' + OWN[k] + ',#' + OWN[k] + ')!important'; }).join(';'); }
  function find(id) { return LOOKS.filter(function (x) { return x.id === (id || ''); })[0] || LOOKS[0]; }
  function css(id) {
    var p = find(id); if (!p.id) return '';
    var out = ':root{' + (p.light ? 'color-scheme:light;' : '') + 'accent-color:' + p.acc + ';' + values(p) + '}';
    out += ART + '{' + NAMES.split(' ').map(function (n) { return '--' + n + ':initial'; }).join(';') + '}';
    if (p.light) out += nights(p) + '{color-scheme:dark;color:rgb(241,244,246);' + values({ bg: p.night[0], card: p.night[1], acc: p.night[2], hyd: p.night[3] }) + ';' + own() + '}';
    return out;
  }
  var KEY = 'myfit-look-v1', now = null;
  function apply(id) {
    var p = find(id); if (now === p.id) return; now = p.id;
    var st = document.getElementById('skin738'); if (!st) { st = document.createElement('style'); st.id = 'skin738'; (document.head || document.documentElement).appendChild(st); }
    st.textContent = css(p.id); var root = document.documentElement, on = { look738: p.id, light738: p.light, pic738: p.pic, chrome738: p.chrome, split738: p.split, paper738: p.paper };
    Object.keys(on).forEach(function (k) { root.classList.toggle(k, !!on[k]); }); root.setAttribute('data-look', p.id);
    var m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = p.chrome ? p.night[0] : p.bg;
    try { if (p.id) localStorage.setItem(KEY, p.id); else localStorage.removeItem(KEY); } catch (e) { }
  }
  var first = ''; try { first = localStorage.getItem(KEY) || ''; } catch (e) { }
  window.skins738 = { list: LOOKS, find: find, css: css, ink: function (p) { return 'rgb(' + ink(p).join(',') + ')'; }, apply: apply, now: function () { return now; }, names: function () { return NAMES.split(' '); } };
  apply(first);
})();
