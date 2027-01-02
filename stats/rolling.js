// The rolling chart: at every hour, how many times the site was opened in the 24 hours before it. The dates are marked underneath.
// One drawing, used twice: tools/readers.mjs draws it into the page, and the page draws it again each time the live count moves, so its end is always the number on the tile.
function rollingChart(start, hours, live, now, mail) {
  var H = 36e5, all = hours.slice(), i, t, sum, points = [], readTo = start + hours.length * H;
  live.forEach(function (x) { var k = Math.floor((x.t - start) / H); if (x.t >= readTo) all[k] = (all[k] || 0) + x.views; });
  function back(at) { var from = at - 24 * H, s = 0; for (var k = Math.max(0, Math.floor((from - start) / H)); k < all.length; k++) { var a = start + k * H, v = all[k] || 0; if (a >= at) break; if (a + H > from) s += a >= from ? v : v * (a + H - from) / H; } return Math.round(s); }
  for (t = start + H; t < now; t += H) points.push([t, back(t)]);
  points.push([now, back(now)]);
  var top = points.reduce(function (m, p) { return Math.max(m, p[1]); }, 1), X = function (at) { return 8 + (at - start) / (now - start) * 336; }, Y = function (v) { return 290 - v / (top * 1.1) * 250; };
  var f = function (n) { return n.toFixed(1); }, short = function (v) { return v < 1000 ? String(v) : v < 99950 ? (v / 1000).toFixed(1) + "K" : Math.round(v / 1000) + "K"; }, say = function (v) { return v.toLocaleString("en-US"); };
  var out = '<defs><linearGradient id="rollfill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6fb5" stop-opacity=".75"/><stop offset="1" stop-color="#a78bfa" stop-opacity=".08"/></linearGradient><linearGradient id="rollline" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5fe3d6"/><stop offset=".45" stop-color="#b6f24a"/><stop offset=".7" stop-color="#ffd86b"/><stop offset="1" stop-color="#ff6fb5"/></linearGradient></defs>';
  var step = top > 120000 ? 50000 : top > 40000 ? 20000 : 5000;
  for (i = 0; i <= top * 1.05; i += step) out += '<line x1="6" x2="354" y1="' + f(Y(i)) + '" y2="' + f(Y(i)) + '" stroke="rgba(207,195,245,.22)"/>' + (i ? '<text x="8" y="' + f(Y(i) - 4) + '" class="ax">' + i / 1000 + "K</text>" : "");
  var days = [], W = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  for (t = start; t < now; t += 24 * H) days.push(t);
  days.forEach(function (at, n) {
    var d = new Date(at - 8 * H), key = d.toISOString().slice(0, 10), end = Math.min(now, at + 24 * H), mid = (X(at) + X(end)) / 2, room = X(end) - X(at);
    out += '<line x1="' + f(X(at)) + '" x2="' + f(X(at)) + '" y1="40" y2="298" stroke="rgba(207,195,245,.28)" stroke-dasharray="2 5"/>';
    if (room > 20) out += '<text x="' + f(mid) + '" y="312" text-anchor="middle" class="ax">' + W[d.getUTCDay()] + '</text><text x="' + f(mid) + '" y="329" text-anchor="middle" class="dn">' + d.getUTCDate() + "</text>" + (mail[key] ? '<text x="' + f(mid) + '" y="350" text-anchor="middle" class="mail">&#9993;' + mail[key] + "</text>" : "");
  });
  var line = points.map(function (p) { return f(X(p[0])) + "," + f(Y(p[1])); }).join(" "), peak = points.reduce(function (m, p) { return p[1] > m[1] ? p : m; }), last = points[points.length - 1];
  out += '<polygon fill="url(#rollfill)" points="' + f(X(points[0][0])) + ",290 " + line + " " + f(X(now)) + ',290"/><polyline fill="none" stroke="url(#rollline)" stroke-width="3" stroke-linejoin="round" points="' + line + '"/>';
  days.slice(1).forEach(function (at) { var v = back(at), d = new Date(at - 8 * H); out += '<circle cx="' + f(X(at)) + '" cy="' + f(Y(v)) + '" r="3.5" fill="#fff" tabindex="0"><title>Midnight, the start of ' + W[d.getUTCDay()] + " " + d.getUTCDate() + ": " + say(v) + " views in the 24 hours before.</title></circle>"; });
  out += '<text x="' + f(Math.min(320, Math.max(40, X(peak[0])))) + '" y="' + f(Y(peak[1]) - 10) + '" text-anchor="middle" class="tot">' + short(peak[1]) + "</text>";
  out += '<circle cx="' + f(X(now)) + '" cy="' + f(Y(last[1])) + '" r="6" fill="#ff6fb5" stroke="#fff" stroke-width="2"><title id="roll-now">The last 24 hours: ' + say(last[1]) + ' views.</title></circle><text id="roll-end" x="' + f(X(now) - 13) + '" y="' + f(Y(last[1]) + 6) + '" text-anchor="end" class="tot">' + short(last[1]) + "</text>";
  return out + '<text x="6" y="376" class="key"><tspan class="k1">&#9993;</tspan> how many letters we sent that day</text>';
}
if (typeof module !== "undefined") module.exports = rollingChart;
