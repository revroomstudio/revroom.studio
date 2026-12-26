/* RevRoom ebook: pay with Cashfree through RevRoom's server, then download from a private, short-lived link.
   Nothing here unlocks the file: the server confirms the payment with Cashfree before it gives a link. */
(function () {
  var FN = 'https://cffrdtyyuhcbipwdvxcf.supabase.co/functions/v1/vc';
  var KEY = 'sb_publishable_6P0hg0f9OxAdUhkIcpi14w_HR1dsDHk'; // public key, it can only call RevRoom's own payment step
  var BN = (document.documentElement.lang || '').indexOf('bn') === 0;
  var T = function (en, bn) { return BN ? bn : en; };
  var NAME = {ebook_en: T('English edition', 'ইংরেজি সংস্করণ'), ebook_bn: T('Bengali edition', 'বাংলা সংস্করণ')};
  var Q = new URLSearchParams(location.search);
  var px = function (ev, p, once) { if (window.rrPx) window.rrPx(ev, p, once); };
  var EB = function (item) { return {value: 299, currency: 'INR', content_type: 'product', content_ids: [item || 'ebook'], content_name: item === 'ebook_bn' ? 'Ebook BN' : item === 'ebook_en' ? 'Ebook EN' : 'Ebook'}; };
  var store = function (k, v) { try { if (v === undefined) return localStorage.getItem(k) || ''; localStorage.setItem(k, v); } catch (e) { return ''; } };
  var TEST = (function () { try { var t = Q.get('test'); if (t) sessionStorage.setItem('rr-test', t); return sessionStorage.getItem('rr-test') || ''; } catch (e) { return ''; } })();
  function dev() {
    var d = store('rr-book-dev');
    if (!/^[0-9a-f]{32}$/.test(d)) { var a = new Uint8Array(16); crypto.getRandomValues(a); d = Array.prototype.map.call(a, function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); store('rr-book-dev', d); }
    return d;
  }
  function call(body) {
    return fetch(FN, {method: 'POST', headers: {apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json'}, body: JSON.stringify(body)})
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j.http = r.status; return j; }); });
  }
  var css = document.createElement('style');
  css.textContent = '.rrpay{position:fixed;inset:0;z-index:90;background:rgba(14,42,31,.55);display:flex;align-items:center;justify-content:center;padding:16px}' +
    '.rrpay>div{background:#fff;color:#14201a;border-radius:14px;max-width:420px;width:100%;padding:22px;box-shadow:0 12px 40px rgba(0,0,0,.25);max-height:92vh;overflow:auto}' +
    '.rrpay h3{margin:0 0 4px;font-size:1.2rem}.rrpay p{margin:6px 0;font-size:.95rem;line-height:1.45}.rrpay label{display:block;margin:12px 0 4px;font-weight:600;font-size:.9rem}' +
    '.rrpay input[type=text],.rrpay input[type=tel],.rrpay input[type=email]{width:100%;box-sizing:border-box;padding:11px 12px;border:1px solid #b9c2bc;border-radius:9px;font-size:1rem}' +
    '.rrpay .ph{display:flex;gap:6px;align-items:center}.rrpay .ph span{padding:11px 10px;border:1px solid #b9c2bc;border-radius:9px;background:#f3f1ea}' +
    '.rrpay .ok{display:flex;gap:8px;align-items:flex-start;font-weight:400;margin-top:12px}.rrpay .row{display:flex;gap:10px;margin-top:16px;flex-wrap:wrap}' +
    '.rrpay button{cursor:pointer;border-radius:10px;padding:12px 16px;font-size:1rem;border:0}.rrpay .go{background:#0E2A1F;color:#F6F3EC;flex:1}.rrpay .no{background:#ece8dd;color:#14201a}' +
    '.rrpay .msg{color:#a33a1d;font-weight:600;min-height:1.2em}.rrpay .sm{font-size:.82rem;color:#55615a}' +
    '.rrdl a.wa{display:inline-block;margin-top:10px;background:#25D366;color:#0E2A1F;border-radius:10px;padding:12px 18px;font-weight:700;text-decoration:none}' +
    '.rrdl{background:#0E2A1F;color:#F6F3EC;border-radius:14px;padding:18px 20px;margin:0 0 22px}.rrdl p{margin:6px 0}.rrdl button{margin-top:10px;background:#F6F3EC;color:#0E2A1F;border:0;border-radius:10px;padding:12px 18px;font-size:1rem;font-weight:700;cursor:pointer}';
  document.head.appendChild(css);

  function sdk() {
    return new Promise(function (ok, no) {
      if (window.Cashfree) return ok(window.Cashfree);
      var s = document.createElement('script'); s.src = 'https://sdk.cashfree.com/js/v3/cashfree.js';
      s.onload = function () { window.Cashfree ? ok(window.Cashfree) : no(); }; s.onerror = no; document.head.appendChild(s);
    });
  }
  function el(tag, attrs, html) { var e = document.createElement(tag); for (var k in attrs || {}) e.setAttribute(k, attrs[k]); if (html != null) e.innerHTML = html; return e; }

  function buyForm(item) {
    var box = el('div', {'class': 'rrpay', role: 'dialog', 'aria-modal': 'true', 'aria-label': T('Buy the ebook', 'ই-বুক কিনুন')});
    box.innerHTML = '<div><h3>' + NAME[item] + ' · ₹299</h3>' +
      '<p>' + T('Fill in your details, then pay securely with Cashfree Payments (UPI, card or net banking). Your download opens on this device right after payment.', 'আপনার তথ্য দিন, তারপর Cashfree Payments-এ নিরাপদে পেমেন্ট করুন (UPI, কার্ড বা নেট ব্যাংকিং)। পেমেন্টের পরেই এই ডিভাইসে ডাউনলোড খুলবে।') + '</p>' +
      '<label for="rrn">' + T('Your name', 'আপনার নাম') + '</label><input id="rrn" type="text" autocomplete="name" maxlength="60">' +
      '<label for="rrp">' + T('WhatsApp number', 'WhatsApp নম্বর') + '</label><div class="ph"><span>+91</span><input id="rrp" type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="14"></div>' +
      '<label for="rre">' + T('Email', 'ইমেল') + '</label><input id="rre" type="email" autocomplete="email" maxlength="80">' +
      '<label class="ok"><input id="rrc" type="checkbox"> <span>' + T('RevRoom may contact me about my home.', 'আমার বাড়ির ব্যাপারে RevRoom আমার সঙ্গে যোগাযোগ করতে পারে।') + '</span></label>' +
      '<p class="msg" aria-live="polite"></p>' +
      '<div class="row"><button class="no" type="button">' + T('Cancel', 'বাতিল') + '</button><button class="go" type="button">' + T('Pay ₹299', '₹299 পেমেন্ট করুন') + '</button></div>' +
      '<p class="sm">' + T('By paying you agree to our <a href="terms.html">terms</a> and <a href="refunds.html">refund policy</a>.', 'পেমেন্ট করলে আপনি আমাদের <a href="terms-bn.html">শর্তাবলি</a> ও <a href="refunds-bn.html">রিফান্ড নীতি</a> মেনে নিচ্ছেন।') + '</p></div>';
    document.body.appendChild(box);
    var q = function (s) { return box.querySelector(s); }, msg = q('.msg'), go = q('.go');
    var close = function () { box.remove(); document.removeEventListener('keydown', esc); };
    var esc = function (e) { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', esc);
    q('.no').onclick = close; box.onclick = function (e) { if (e.target === box) close(); };
    q('#rrn').focus();
    go.onclick = function () {
      var name = q('#rrn').value.trim(), phone = q('#rrp').value.replace(/\D/g, '').slice(-10), email = q('#rre').value.trim();
      if (name.length < 2) { msg.textContent = T('Please write your name.', 'অনুগ্রহ করে আপনার নাম লিখুন।'); return; }
      if (!/^[6-9]\d{9}$/.test(phone)) { msg.textContent = T('Please write a 10-digit Indian mobile number.', 'অনুগ্রহ করে ১০ সংখ্যার ভারতীয় মোবাইল নম্বর লিখুন।'); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { msg.textContent = T('Please check your email address.', 'অনুগ্রহ করে ইমেল ঠিকানাটি দেখে নিন।'); return; }
      px('InitiateCheckout', EB(item));
      go.disabled = true; msg.textContent = T('Opening the payment page…', 'পেমেন্টের পেজ খুলছে…');
      var fail = function () { go.disabled = false; msg.textContent = T('The payment page did not open, and you have not been charged. Check your internet and try again.', 'পেমেন্টের পেজ খোলেনি, আর আপনার কোনও টাকা কাটা হয়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।'); };
      call({action: 'order', item: item, buyer: {name: name, phone: phone, email: email, ok: q('#rrc').checked}, lang: BN ? 'bn' : 'en', test: TEST || undefined}).then(function (o) {
        if (!o.payment_session_id) return fail();
        store('rr-book-order', o.order_id);
        return sdk().then(function (C) { return C({mode: o.mode === 'sandbox' ? 'sandbox' : 'production'}).checkout({paymentSessionId: o.payment_session_id, redirectTarget: '_self'}); });
      }).catch(fail);
    };
  }

  // The panel at the top of the editions section that checks the payment and gives the download.
  function panel() {
    var p = document.getElementById('rrdl'); if (p) return p;
    p = el('div', {id: 'rrdl', 'class': 'rrdl', 'aria-live': 'polite'});
    var host = document.querySelector('#editions .w') || document.body; host.insertBefore(p, host.firstChild);
    setTimeout(function () { p.scrollIntoView({behavior: 'smooth', block: 'center'}); }, 60);
    return p;
  }
  // The real number of downloads left, from the server, without using one up.
  var LEFT = FN.replace(/\/vc$/, '/vcleft');
  var bnd = function (n) { return BN ? String(n).replace(/\d/g, function (d) { return '০১২৩৪৫৬৭৮৯'[d]; }) : String(n); };
  var WA = function (id) { return 'https://wa.me/918293011614?text=' + encodeURIComponent(T('Hi RevRoom.Studio, I need help with my ebook download. Order number: ', 'নমস্কার RevRoom.Studio, ই-বুক ডাউনলোডে সাহায্য দরকার। অর্ডার নম্বর: ') + id); };
  function ready(id, k, item, again) {
    var p = panel();
    p.innerHTML = '<p><b>' + (again ? T('You bought this ebook on this device.', 'এই ডিভাইস থেকে আপনি ই-বুকটি কিনেছেন।') : k ? T('Your ebook download', 'আপনার ই-বুক ডাউনলোড') : T('Payment received. Thank you!', 'পেমেন্ট পাওয়া গেছে। ধন্যবাদ!')) + '</b></p>' +
      '<p>' + (item ? T('Your ebook: ' + NAME[item] + '. ', 'আপনার ই-বুক: ' + NAME[item] + '। ') : '') + T('Save the file on your device after it opens.', 'ফাইলটি খুললে ডিভাইসে সেভ করে রাখুন।') + '</p>' +
      '<p class="rrleft"><b>' + T('Checking your downloads…', 'ডাউনলোড দেখা হচ্ছে…') + '</b></p>' +
      '<p class="rrs"></p><button type="button">' + T('Download the ebook (PDF)', 'ই-বুক ডাউনলোড করুন (PDF)') + '</button>';
    var b = p.querySelector('button'), s = p.querySelector('.rrs'), L = p.querySelector('.rrleft');
    var show = function (n) {
      if (typeof n !== 'number' || !(n >= 0)) { L.textContent = T('You can download it 2 times in all, from this page or the email link.', 'এই পেজ বা ইমেলের লিংক মিলিয়ে মোট ২ বার ডাউনলোড করতে পারবেন।'); return; }
      if (n > 0) { L.innerHTML = '<b>' + T(n + ' of 2 downloads left', '২টির মধ্যে ' + bnd(n) + 'টি ডাউনলোড বাকি') + '</b><br>' + T('The email link uses the same count. Save the file on your device once it opens.', 'ইমেলের লিংকেও একই হিসাব। ফাইল খুললেই ডিভাইসে সেভ করে রাখুন।') + '<b>' + '</b>'; b.style.display = ''; return; }
      b.style.display = 'none'; s.textContent = '';
      L.innerHTML = '<b>' + T('Both downloads have been used.', '২টি ডাউনলোডই হয়ে গেছে।') + '</b> ' +
        T('Message RevRoom on WhatsApp with your order number ' + id + ' and we will help.', 'অর্ডার নম্বর ' + id + ' দিয়ে WhatsApp-এ RevRoom-কে লিখুন, আমরা সাহায্য করব।') +
        '<br><a class="wa" href="' + WA(id) + '" target="_blank" rel="noopener">' + T('Message us on WhatsApp', 'WhatsApp-এ লিখুন') + '</a>';
    };
    fetch(LEFT, {method: 'POST', headers: {apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json'}, body: JSON.stringify(k ? {order_id: id, k: k} : {order_id: id, claim: dev()})})
      .then(function (r) { return r.json(); }).then(function (o) { show(o && o.ok ? o.left : undefined); }).catch(function () { show(); });
    b.onclick = function () {
      b.disabled = true; s.textContent = T('Getting your file…', 'আপনার ফাইল আনা হচ্ছে…');
      call(k ? {action: 'ebook', order_id: id, k: k} : {action: 'ebook', order_id: id, claim: dev()}).then(function (r) {
        b.disabled = false;
        if (r.url) { s.textContent = T('Your file is opening.', 'আপনার ফাইল খুলছে।'); show(r.left); location.href = r.url; return; }
        if (r.error === 'limit') return show(0);
        s.textContent = r.error === 'other_device' ? T('This order was opened on another device or browser. Download it there, or message RevRoom on WhatsApp with order number ' + id + '.', 'এই অর্ডারটি অন্য ডিভাইস বা ব্রাউজারে খোলা হয়েছে। সেখান থেকে ডাউনলোড করুন, অথবা অর্ডার নম্বর ' + id + ' দিয়ে WhatsApp-এ RevRoom-কে লিখুন।')
          : T('The file did not open. Check your internet and press the button again.', 'ফাইলটি খোলেনি। ইন্টারনেট দেখে আবার বোতামে চাপ দিন।');
      }).catch(function () { b.disabled = false; s.textContent = T('The file did not open. Check your internet and press the button again.', 'ফাইলটি খোলেনি। ইন্টারনেট দেখে আবার বোতামে চাপ দিন।'); });
    };
  }
  function verify(id, tries) {
    var p = panel(); if (!tries) p.innerHTML = '<p><b>' + T('Checking your payment…', 'আপনার পেমেন্ট দেখা হচ্ছে…') + '</b></p>';
    call({action: 'verify', order_id: id, claim: dev()}).then(function (v) {
      if (v.status === 'PAID') { store('rr-book-paid', id); px('Purchase', EB(v.item), id); return ready(id, '', v.item); }
      if (v.error === 'other_device') { p.innerHTML = '<p>' + T('This payment was already opened on another device or browser. Download the ebook there, or message RevRoom on WhatsApp with order number ' + id + '.', 'এই পেমেন্টটি আগেই অন্য ডিভাইস বা ব্রাউজারে খোলা হয়েছে। সেখান থেকে ডাউনলোড করুন, অথবা অর্ডার নম্বর ' + id + ' দিয়ে WhatsApp-এ RevRoom-কে লিখুন।') + '</p>'; return; }
      if ((tries || 0) < 5 && v.status !== 'EXPIRED' && v.status !== 'TERMINATED') { setTimeout(function () { verify(id, (tries || 0) + 1); }, 3000); return; }
      p.innerHTML = '<p>' + T('The payment was not completed, so nothing was charged for the ebook. You can try again below. If money was taken, send RevRoom a screenshot on WhatsApp with order number ' + id + '.', 'পেমেন্ট সম্পূর্ণ হয়নি। নিচ থেকে আবার চেষ্টা করতে পারেন। টাকা কেটে থাকলে অর্ডার নম্বর ' + id + ' সহ একটি স্ক্রিনশট WhatsApp-এ RevRoom-কে পাঠান।') + '</p>';
    }).catch(function () { if ((tries || 0) < 5) setTimeout(function () { verify(id, (tries || 0) + 1); }, 3000); });
  }

  px('ViewContent', EB(BN ? 'ebook_bn' : 'ebook_en'));
  var ID = /^RR\d{6}[0-9A-F]{10}$/;
  var cfo = Q.get('cf') && Q.get('order_id'), dl = Q.get('dl'), k = Q.get('k');
  if (cfo || dl || Q.get('test')) try { history.replaceState(null, '', location.pathname + '#editions'); } catch (e) {}
  if (dl && ID.test(dl) && /^[0-9a-f]{32,64}$/.test(k || '')) ready(dl, k, '');
  else if (cfo && ID.test(cfo)) verify(cfo, 0);
  else if (ID.test(store('rr-book-paid'))) ready(store('rr-book-paid'), '', '', true);

  Array.prototype.forEach.call(document.querySelectorAll('[data-buy]'), function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); buyForm(a.getAttribute('data-buy') === 'bn' ? 'ebook_bn' : 'ebook_en'); });
  });
})();
