(function () {
  "use strict";

  /* ---------- Mobile menu ---------- */
  var menuBtn = document.querySelector(".menu-btn");
  var menu = document.getElementById("menu");
  if (menuBtn && menu) {
    menuBtn.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        menu.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("open")) {
        menu.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
        menuBtn.focus();
      }
    });
  }

  /* ---------- Hero mini-dashboard (fictional example business, sample data) ---------- */
  var DATA = {
    dispatch: {
      chart: "Jobs completed",
      rows: "Dispatch board",
      today: {
        kpis: [["Jobs scheduled", "14", "Sample data", ""], ["Completed", "9", "64% of board", "up"], ["Techs on route", "6", "of 7 on shift", ""], ["Running late", "2", "Needs a look", "warn"]],
        bars: [["7a", 1], ["9a", 3], ["11a", 2], ["1p", 2], ["3p", 1], ["5p", 0]],
        rows: [["Furnace no-heat call", "Crew A · 8:00", "Done", "ok"], ["Water heater swap", "Crew C · 10:30", "In progress", "run"], ["Panel inspection", "Crew B · 1:00", "On the way", "run"], ["Drain backup", "Unassigned · 2:30", "Late", "bad"]]
      },
      week: {
        kpis: [["Jobs scheduled", "86", "Sample data", ""], ["Completed", "79", "92% completed", "up"], ["Avg. crew utilization", "81%", "+4 pts vs prior", "up"], ["Callbacks", "3", "Watch list", "warn"]],
        bars: [["Mon", 15], ["Tue", 13], ["Wed", 16], ["Thu", 14], ["Fri", 12], ["Sat", 9]],
        rows: [["Crew A · HVAC", "31 jobs", "88% util.", "ok"], ["Crew B · Electrical", "26 jobs", "79% util.", "ok"], ["Crew C · Plumbing", "22 jobs", "74% util.", "run"], ["Crew D · Install", "7 jobs", "2 open days", "warn"]]
      },
      month: {
        kpis: [["Jobs scheduled", "352", "Sample data", ""], ["Completed", "331", "94% completed", "up"], ["Avg. crew utilization", "83%", "+2 pts vs prior", "up"], ["Callbacks", "11", "3.3% of jobs", "warn"]],
        bars: [["Wk 1", 78], ["Wk 2", 84], ["Wk 3", 81], ["Wk 4", 88]],
        rows: [["HVAC service", "142 jobs", "On track", "ok"], ["Plumbing", "96 jobs", "On track", "ok"], ["Electrical", "71 jobs", "On track", "ok"], ["Installs", "22 jobs", "2 delayed", "warn"]]
      }
    },
    sales: {
      chart: "Estimates won",
      rows: "Open estimates",
      today: {
        kpis: [["Estimates sent", "5", "Sample data", ""], ["Won today", "2", "$6,400 example", "up"], ["Close rate", "40%", "Today", ""], ["Follow-ups due", "4", "Quotes gone quiet", "warn"]],
        bars: [["8a", 0], ["10a", 1], ["12p", 0], ["2p", 1], ["4p", 0]],
        rows: [["Heat pump replacement", "$11,200 example", "Sent", "run"], ["Repipe estimate", "$7,800 example", "Follow up", "warn"], ["EV charger install", "$2,100 example", "Won", "ok"], ["Furnace tune-up plan", "$480 example", "Lost", "bad"]]
      },
      week: {
        kpis: [["Estimates sent", "31", "Sample data", ""], ["Won", "13", "$48,900 example", "up"], ["Close rate", "42%", "+3 pts vs prior", "up"], ["Follow-ups due", "9", "Quotes gone quiet", "warn"]],
        bars: [["Mon", 2], ["Tue", 3], ["Wed", 2], ["Thu", 3], ["Fri", 2], ["Sat", 1]],
        rows: [["Replacement systems", "12 sent · 6 won", "50% close", "ok"], ["Repairs over $1k", "9 sent · 4 won", "44% close", "ok"], ["Maintenance plans", "7 sent · 2 won", "29% close", "warn"], ["Commercial bids", "3 sent · 1 won", "33% close", "run"]]
      },
      month: {
        kpis: [["Estimates sent", "128", "Sample data", ""], ["Won", "55", "$214,000 example", "up"], ["Close rate", "43%", "+1 pt vs prior", "up"], ["Follow-ups due", "17", "Quotes gone quiet", "warn"]],
        bars: [["Wk 1", 12], ["Wk 2", 15], ["Wk 3", 13], ["Wk 4", 15]],
        rows: [["Replacement systems", "46 sent · 22 won", "48% close", "ok"], ["Repairs over $1k", "39 sent · 17 won", "44% close", "ok"], ["Maintenance plans", "31 sent · 11 won", "35% close", "warn"], ["Commercial bids", "12 sent · 5 won", "42% close", "run"]]
      }
    },
    cash: {
      chart: "Cash collected",
      rows: "Invoice aging",
      today: {
        kpis: [["Collected today", "$4,850", "Sample data", "up"], ["Invoiced today", "$6,120", "11 invoices", ""], ["Outstanding", "$38,400", "All open invoices", ""], ["Overdue 30+ days", "$9,750", "Needs follow-up", "warn"]],
        bars: [["8a", 0.6], ["10a", 1.4], ["12p", 0.9], ["2p", 1.1], ["4p", 0.85]],
        money: true,
        rows: [["0–30 days", "24 invoices", "$28,650", "ok"], ["31–60 days", "6 invoices", "$6,300", "warn"], ["61–90 days", "2 invoices", "$2,450", "bad"], ["90+ days", "1 invoice", "$1,000", "bad"]]
      },
      week: {
        kpis: [["Collected", "$31,200", "Sample data", "up"], ["Invoiced", "$36,800", "64 invoices", ""], ["Outstanding", "$38,400", "All open invoices", ""], ["Overdue 30+ days", "$9,750", "Needs follow-up", "warn"]],
        bars: [["Mon", 5.4], ["Tue", 6.1], ["Wed", 4.8], ["Thu", 6.9], ["Fri", 5.6], ["Sat", 2.4]],
        money: true,
        rows: [["0–30 days", "24 invoices", "$28,650", "ok"], ["31–60 days", "6 invoices", "$6,300", "warn"], ["61–90 days", "2 invoices", "$2,450", "bad"], ["90+ days", "1 invoice", "$1,000", "bad"]]
      },
      month: {
        kpis: [["Collected", "$128,500", "Sample data", "up"], ["Invoiced", "$141,300", "268 invoices", ""], ["Outstanding", "$38,400", "All open invoices", ""], ["Overdue 30+ days", "$9,750", "7% of outstanding", "warn"]],
        bars: [["Wk 1", 29.5], ["Wk 2", 33.1], ["Wk 3", 31.4], ["Wk 4", 34.5]],
        money: true,
        rows: [["0–30 days", "24 invoices", "$28,650", "ok"], ["31–60 days", "6 invoices", "$6,300", "warn"], ["61–90 days", "2 invoices", "$2,450", "bad"], ["90+ days", "1 invoice", "$1,000", "bad"]]
      }
    }
  };
  var RANGE_LABEL = { today: "Today", week: "7 Days", month: "30 Days" };
  var VIEW_LABEL = { dispatch: "Dispatch & Crew", sales: "Sales Pipeline", cash: "Cash Flow & KPIs" };
  var state = { view: "dispatch", range: "today" };

  var kpisEl = document.getElementById("miniKpis");
  var chartEl = document.getElementById("miniChart");
  var rowsEl = document.getElementById("miniRows");
  var chartTitle = document.getElementById("chartTitle");
  var rowsTitle = document.getElementById("rowsTitle");
  var miniLive = document.getElementById("miniLive");
  var panel = document.getElementById("miniPanel");

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { var A = String.fromCharCode(38); return { "&": A + "amp;", "<": A + "lt;", ">": A + "gt;", '"': A + "quot;" }[c]; }); }

  function fmtBar(v, money) {
    if (!money) return String(v);
    return "$" + (v >= 10 ? Math.round(v) : v.toFixed(1)) + "k";
  }

  function drawChart(bars, money, label) {
    var W = 420, H = 150, padL = 8, padR = 8, top = 18, bottom = 24;
    var n = bars.length;
    var max = Math.max.apply(null, bars.map(function (b) { return b[1]; })) || 1;
    var slot = (W - padL - padR) / n;
    var bw = Math.min(46, slot * 0.56);
    var plotH = H - top - bottom;
    var s = "";
    [0, 0.5, 1].forEach(function (f) {
      var y = top + plotH * (1 - f);
      s += '<line class="grid" x1="' + padL + '" x2="' + (W - padR) + '" y1="' + y + '" y2="' + y + '"/>';
    });
    bars.forEach(function (b, i) {
      var h = Math.max(2, (b[1] / max) * plotH);
      var x = padL + slot * i + (slot - bw) / 2;
      var y = top + plotH - h;
      s += '<rect class="bar' + (i % 2 ? " alt" : "") + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="3"><title>' + esc(b[0]) + ": " + esc(fmtBar(b[1], money)) + ' (example)</title></rect>';
      s += '<text class="val" text-anchor="middle" x="' + (x + bw / 2).toFixed(1) + '" y="' + (y - 5).toFixed(1) + '">' + esc(fmtBar(b[1], money)) + "</text>";
      s += '<text text-anchor="middle" x="' + (x + bw / 2).toFixed(1) + '" y="' + (H - 7) + '">' + esc(b[0]) + "</text>";
    });
    chartEl.innerHTML = s;
    chartEl.setAttribute("aria-label", label + " (example sample data)");
  }

  function renderMini(announce) {
    var view = DATA[state.view];
    var d = view[state.range];
    kpisEl.innerHTML = d.kpis.map(function (k) {
      return '<div class="kpi"><span class="k-l">' + esc(k[0]) + '</span><span class="k-v">' + esc(k[1]) + '</span><span class="k-d ' + esc(k[3]) + '">' + esc(k[2]) + "</span></div>";
    }).join("");
    var suffix = state.view === "dispatch" ? (state.range === "today" ? " by time of day" : state.range === "week" ? " by day" : " by week")
      : state.view === "sales" ? (state.range === "today" ? " by time of day" : state.range === "week" ? " by day" : " by week")
      : (state.range === "today" ? " by time of day" : state.range === "week" ? " by day" : " by week");
    chartTitle.textContent = view.chart + suffix + " · " + RANGE_LABEL[state.range];
    rowsTitle.textContent = view.rows + " · " + RANGE_LABEL[state.range];
    drawChart(d.bars, !!d.money, chartTitle.textContent);
    rowsEl.innerHTML = d.rows.map(function (r) {
      return '<li><span class="r-main">' + esc(r[0]) + '</span><span class="r-sub">' + esc(r[1]) + '</span><span class="st ' + esc(r[3]) + '">' + esc(r[2]) + "</span></li>";
    }).join("");
    if (announce && miniLive) miniLive.textContent = "Showing " + VIEW_LABEL[state.view] + ", " + RANGE_LABEL[state.range] + ". Sample data for a fictional example business.";
  }

  var viewTabs = Array.prototype.slice.call(document.querySelectorAll('.tabs [role="tab"]'));
  function selectView(btn, announce) {
    viewTabs.forEach(function (t) {
      var on = t === btn;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
    });
    state.view = btn.getAttribute("data-view");
    if (panel) panel.setAttribute("aria-labelledby", btn.id);
    renderMini(announce);
  }
  viewTabs.forEach(function (t, i) {
    t.addEventListener("click", function () { selectView(t, true); });
    t.addEventListener("keydown", function (e) {
      var next = null;
      if (e.key === "ArrowRight") next = (i + 1) % viewTabs.length;
      if (e.key === "ArrowLeft") next = (i - 1 + viewTabs.length) % viewTabs.length;
      if (e.key === "Home") next = 0;
      if (e.key === "End") next = viewTabs.length - 1;
      if (next !== null) { e.preventDefault(); viewTabs[next].focus(); selectView(viewTabs[next], true); }
    });
  });
  var rangeBtns = Array.prototype.slice.call(document.querySelectorAll(".seg [data-range]"));
  rangeBtns.forEach(function (b) {
    b.addEventListener("click", function () {
      rangeBtns.forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      state.range = b.getAttribute("data-range");
      renderMini(true);
    });
  });
  if (kpisEl) renderMini(false);

  /* ---------- Before vs. After ---------- */
  var CMP = {
    before: {
      title: "Spreadsheet & Tab Chaos",
      tag: "Example before",
      list: [
        "Dispatch lives on a whiteboard, the schedule in one sheet, invoices in another.",
        "Monday morning goes to copying numbers between tabs before anyone knows how last week went.",
        "Quotes that went quiet and invoices past 60 days are easy to miss.",
        "Crew hours get checked by phone calls and texts through the day."
      ],
      visual: '<div class="chaos">' +
        '<div class="win w1"><b>jobs_week_FINAL_v3.xlsx (example)</b><div>Mon · 14 jobs · ?</div><div>Tue · 13 jobs · ?</div><div>#REF! · check tab 2</div></div>' +
        '<div class="win w2"><b>Invoices – unpaid (example)</b><div>Inv 1042 · 47 days</div><div>Inv 1019 · 73 days</div><div>Inv 1055 · paid?</div></div>' +
        '<div class="win w3"><b>Crew hours – texts (example)</b><div>Crew B: "running late"</div><div>Crew C: no update</div></div>' +
        '<div class="note">Ask office for weekly numbers (example)</div>' +
        "</div>"
    },
    after: {
      title: "One Live Command Screen",
      tag: "Example after",
      list: [
        "Dispatch, pipeline, crew hours and cash flow sit side by side on one screen.",
        "The weekly picture is ready when you open it, with no copy-and-paste.",
        "Quiet quotes and aging invoices are flagged so follow-ups happen on time.",
        "Crew status and utilization update in one place your whole team can see."
      ],
      visual: '<div class="clean">' +
        '<div class="cl-top"><div class="cl-k"><span>Jobs today (example)</span><b>14</b></div><div class="cl-k"><span>Close rate (example)</span><b>42%</b></div><div class="cl-k"><span>Overdue (example)</span><b>$9,750</b></div></div>' +
        '<div class="cl-bars"><i style="height:55%"></i><i style="height:72%"></i><i style="height:48%"></i><i style="height:84%"></i><i style="height:66%"></i><i style="height:90%"></i><i style="height:60%"></i></div>' +
        '<div class="cl-row"><span>Crew B · Electrical</span><span>79% util. (example)</span></div>' +
        '<div class="cl-row"><span>Repipe estimate · quiet 5 days</span><span>Follow up</span></div>' +
        "</div>"
    }
  };
  var cmpPanel = document.getElementById("cmpPanel");
  var cmpBtns = Array.prototype.slice.call(document.querySelectorAll(".switch [data-cmp]"));
  function renderCmp(mode) {
    var c = CMP[mode];
    cmpPanel.setAttribute("data-mode", mode);
    document.getElementById("cmpTitle").textContent = c.title;
    document.getElementById("cmpTag").textContent = c.tag;
    document.getElementById("cmpList").innerHTML = c.list.map(function (t) { return "<li><span>" + esc(t) + "</span></li>"; }).join("");
    document.getElementById("cmpVisual").innerHTML = c.visual;
  }
  cmpBtns.forEach(function (b) {
    b.addEventListener("click", function () {
      cmpBtns.forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      renderCmp(b.getAttribute("data-cmp"));
    });
  });
  if (cmpPanel) renderCmp("after");

  /* ---------- Calculator (example estimates) ---------- */
  var cHours = document.getElementById("cHours");
  var cTechs = document.getElementById("cTechs");
  var cTicket = document.getElementById("cTicket");
  var cSlipped = document.getElementById("cSlipped");
  var usd = function (n) { return "$" + Math.round(n).toLocaleString("en-US"); };
  function calc() {
    var h = +cHours.value, t = +cTechs.value, ticket = +cTicket.value, slip = +cSlipped.value;
    document.getElementById("cHoursO").textContent = String(h);
    document.getElementById("cTechsO").textContent = String(t);
    document.getElementById("cTicketO").textContent = usd(ticket);
    document.getElementById("cSlippedO").textContent = String(slip);
    var weeklyReclaimed = h * 0.7 + t * 0.25;
    var yearly = Math.round(weeklyReclaimed * 52);
    var revProtected = slip * ticket * 0.5;
    var monthlyValue = revProtected + (weeklyReclaimed * 52 / 12) * 35;
    var pay;
    if (monthlyValue <= 0) pay = "—";
    else {
      var months = 1000 / monthlyValue;
      pay = months < 1 ? "Under 1 month" : (Math.round(months * 10) / 10).toFixed(1) + " months";
    }
    document.getElementById("rHours").textContent = yearly.toLocaleString("en-US");
    document.getElementById("rRev").textContent = usd(revProtected);
    document.getElementById("rPay").textContent = pay;
    return { yearly: yearly, rev: revProtected, pay: pay };
  }
  if (cHours) {
    [cHours, cTechs, cTicket, cSlipped].forEach(function (el) {
      el.addEventListener("input", function () {
        var r = calc();
        document.getElementById("calcLive").textContent = "Example estimate: " + r.yearly + " hours reclaimed per year, " + usd(r.rev) + " monthly revenue protected, setup payback " + r.pay + ".";
      });
    });
    calc();
  }

  /* ---------- FAQ accordion ---------- */
  var qaBtns = Array.prototype.slice.call(document.querySelectorAll(".qa-btn"));
  qaBtns.forEach(function (b) {
    b.addEventListener("click", function () {
      var open = b.getAttribute("aria-expanded") === "true";
      qaBtns.forEach(function (x) {
        x.setAttribute("aria-expanded", "false");
        document.getElementById(x.getAttribute("aria-controls")).hidden = true;
      });
      if (!open) {
        b.setAttribute("aria-expanded", "true");
        document.getElementById(b.getAttribute("aria-controls")).hidden = false;
      }
    });
  });

  /* ---------- Demo request form (client-side only, nothing sent) ---------- */
  var form = document.getElementById("demoForm");
  if (form) {
    var confirmBox = document.getElementById("confirm");
    function setErr(input, errId, msg) {
      var err = document.getElementById(errId);
      err.textContent = msg || "";
      if (msg) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid");
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = document.getElementById("fName");
      var biz = document.getElementById("fBiz");
      var phone = document.getElementById("fPhone");
      var email = document.getElementById("fEmail");
      var head = document.getElementById("fHead");
      var firstBad = null;
      function bad(el) { if (!firstBad) firstBad = el; }

      if (name.value.trim().length < 2) { setErr(name, "eName", "Please enter your name."); bad(name); } else setErr(name, "eName", "");
      if (biz.value.trim().length < 2) { setErr(biz, "eBiz", "Please enter your business name or trade."); bad(biz); } else setErr(biz, "eBiz", "");

      var p = phone.value.trim(), m = email.value.trim();
      var digits = p.replace(/\D/g, "");
      var phoneOk = p && digits.length >= 10 && digits.length <= 15;
      var emailOk = m && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m);
      var contactErr = document.getElementById("eContact");
      phone.removeAttribute("aria-invalid"); email.removeAttribute("aria-invalid");
      if (!p && !m) { contactErr.textContent = "Please enter a phone number or an email address."; phone.setAttribute("aria-invalid", "true"); email.setAttribute("aria-invalid", "true"); bad(phone); }
      else if (p && !phoneOk) { contactErr.textContent = "Please enter a valid phone number with at least 10 digits."; phone.setAttribute("aria-invalid", "true"); bad(phone); }
      else if (m && !emailOk) { contactErr.textContent = "Please enter a valid email address."; email.setAttribute("aria-invalid", "true"); bad(email); }
      else contactErr.textContent = "";

      if (head.value.trim().length < 5) { setErr(head, "eHead", "Please describe your biggest reporting headache."); bad(head); } else setErr(head, "eHead", "");

      if (firstBad) { firstBad.focus(); return; }
      document.getElementById("confirmName").textContent = ", " + name.value.trim().split(/\s+/)[0];
      form.hidden = true;
      confirmBox.hidden = false;
      confirmBox.focus();
    });
    document.getElementById("resetForm").addEventListener("click", function () {
      form.reset();
      confirmBox.hidden = true;
      form.hidden = false;
      document.getElementById("fName").focus();
    });
  }
})();
