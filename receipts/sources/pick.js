// Pick addresses with checkboxes, then open one email to all of them.
// Without this script the page still works: every address is a mail link.
(function () {
  var home = document.getElementById('everyone');
  if (!home) return;
  var links = [], seen = {}, n = home.nextElementSibling;
  while (n && !(n.classList && n.classList.contains('pn'))) {
    var found = n.querySelectorAll ? n.querySelectorAll('a[href^="mailto:"]') : [];
    for (var i = 0; i < found.length; i++) {
      var a = found[i].getAttribute('href').slice(7);
      if (a.indexOf(',') < 0 && !seen[a.toLowerCase()]) { seen[a.toLowerCase()] = 1; links.push(a); }
    }
    n = n.nextElementSibling;
  }
  if (!links.length) return;
  var MAX = 50;
  var box = document.createElement('details');
  box.className = 'shelf'; box.id = 'pick';
  box.innerHTML = '<summary>Pick addresses and write to them</summary><div class="said">' +
    '<p>Check the ones you want, then press the button. It opens your own mail app with them on the To line. Nothing is sent from this page.</p>' +
    '<p><label for="pick-find">Find an address</label><br><input id="pick-find" type="search" autocomplete="off" class="pickfind"></p>' +
    '<p class="pickbar"><button type="button" id="pick-all">Check all shown</button> <button type="button" id="pick-none">Uncheck all</button></p>' +
    '<p id="pick-count" role="status" aria-live="polite">None checked.</p><p id="pick-go"></p>' +
    '<ul class="picklist" id="pick-list"></ul></div>';
  var list = box.querySelector('#pick-list'), rows = [];
  links.forEach(function (a, i) {
    var li = document.createElement('li'), lab = document.createElement('label'), cb = document.createElement('input');
    cb.type = 'checkbox'; cb.id = 'pk' + i; cb.value = a; lab.htmlFor = cb.id;
    lab.appendChild(cb); lab.appendChild(document.createTextNode(' ' + a));
    li.appendChild(lab); list.appendChild(li); rows.push({ li: li, cb: cb, a: a.toLowerCase() });
  });
  var count = box.querySelector('#pick-count'), go = box.querySelector('#pick-go');
  function draw() {
    var on = rows.filter(function (r) { return r.cb.checked; }).map(function (r) { return r.cb.value; });
    count.textContent = on.length ? on.length + ' checked.' : 'None checked.';
    go.textContent = '';
    for (var i = 0; i < on.length; i += MAX) {
      var part = on.slice(i, i + MAX), a = document.createElement('a');
      a.className = 'pickgo'; a.href = 'mailto:' + part.join(',');
      a.textContent = on.length > MAX ? 'Write to ' + (i + 1) + ' to ' + (i + part.length) : 'Write to the ' + on.length + ' checked';
      go.appendChild(a); go.appendChild(document.createTextNode(' '));
    }
    if (on.length > MAX) go.appendChild(document.createTextNode('Mail apps stop opening past about ' + MAX + ' addresses, so they come ' + MAX + ' at a time.'));
  }
  list.addEventListener('change', draw);
  box.querySelector('#pick-find').addEventListener('input', function () {
    var q = this.value.trim().toLowerCase();
    rows.forEach(function (r) { r.li.hidden = !!q && r.a.indexOf(q) < 0; });
  });
  box.querySelector('#pick-all').addEventListener('click', function () { rows.forEach(function (r) { if (!r.li.hidden) r.cb.checked = true; }); draw(); });
  box.querySelector('#pick-none').addEventListener('click', function () { rows.forEach(function (r) { r.cb.checked = false; }); draw(); });
  home.parentNode.insertBefore(box, home.nextElementSibling);
})();
