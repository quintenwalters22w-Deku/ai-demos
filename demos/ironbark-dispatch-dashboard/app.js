(() => {
  const technicians = [
    { id: "t1", name: "Marcus Delgado", truck: "Truck #101", trade: "HVAC", status: "On Site", capacityHours: 8, available: true },
    { id: "t2", name: "Devon Brooks", truck: "Truck #102", trade: "HVAC", status: "En Route", capacityHours: 8, available: true },
    { id: "t3", name: "Hannah Cho", truck: "Truck #103", trade: "Plumbing", status: "On Site", capacityHours: 8, available: true },
    { id: "t4", name: "Caleb Rivera", truck: "Truck #104", trade: "Plumbing", status: "Wrapping Up", capacityHours: 8, available: true },
    { id: "t5", name: "Tessa Kowalski", truck: "Truck #105", trade: "Electrical", status: "On Site", capacityHours: 8, available: true },
    { id: "t6", name: "Omar Farooq", truck: "Truck #106", trade: "Electrical", status: "Available", capacityHours: 8, available: true },
  ];

  const jobs = [
    { id: "JOB-4821", priority: "Emergency", customer: "Redwood Corner Bistro", zone: "Midtown", phone: "(555) 014-2891", trade: "HVAC", scope: "Walk-in compressor fault & rooftop unit trip", techId: "t1", status: "In Progress", window: "09:00 - 11:30", hours: 3.5, value: 1850, paid: false, notes: "Kitchen prep area warming up; priority breaker & capacitor check." },
    { id: "JOB-4822", priority: "Emergency", customer: "Elena & Sam Ortiz", zone: "Oakridge", phone: "(555) 019-4410", trade: "Plumbing", scope: "Main shutoff valve rupture behind garage wall", techId: "t3", status: "In Progress", window: "09:30 - 11:00", hours: 2.5, value: 1240, paid: false, notes: "Water turned off at curb. Copper press-fit replacement queued." },
    { id: "JOB-4823", priority: "Priority", customer: "Briarwood Dental Clinic", zone: "Westgate", phone: "(555) 012-7745", trade: "Electrical", scope: "200A sub-panel thermal inspection & load balance", techId: "t5", status: "In Progress", window: "10:00 - 13:00", hours: 3.0, value: 2150, paid: false, notes: "Clinic requested quiet work near imaging bay." },
    { id: "JOB-4824", priority: "Standard", customer: "Gavin Mercer", zone: "Eastview", phone: "(555) 017-6320", trade: "HVAC", scope: "Heat pump seasonal tune-up & thermostat calibration", techId: "t2", status: "Completed", window: "08:00 - 09:30", hours: 1.5, value: 340, paid: true, notes: "Airflow verified, filter replaced, customer signed off." },
    { id: "JOB-4825", priority: "Priority", customer: "Summit Auto Body", zone: "Industrial Park", phone: "(555) 018-9022", trade: "Electrical", scope: "LED high-bay retrofit (14 fixtures) & timer relay", techId: "t5", status: "Completed", window: "07:30 - 10:00", hours: 2.5, value: 2680, paid: true, notes: "Completed ahead of bay opening; invoice settled by ACH." },
    { id: "JOB-4826", priority: "Standard", customer: "Nora Whitaker", zone: "Riverbend", phone: "(555) 011-5188", trade: "Plumbing", scope: "Tankless water heater descaling & flush", techId: "t4", status: "Completed", window: "08:30 - 10:00", hours: 1.5, value: 495, paid: true, notes: "Scale cleared; recommended annual maintenance plan." },
    { id: "JOB-4827", priority: "Standard", customer: "Crestview Apartments #4B", zone: "Midtown", phone: "(555) 015-3094", trade: "HVAC", scope: "Blower motor bearing noise & duct static check", techId: "t2", status: "Scheduled", window: "13:00 - 15:00", hours: 2.0, value: 780, paid: false, notes: "Property manager left lockbox code at leasing desk." },
    { id: "JOB-4828", priority: "Standard", customer: "Linden Street Lofts", zone: "Downtown", phone: "(555) 013-8841", trade: "Electrical", scope: "EV charger Level-2 dedicated 50A circuit install", techId: "t6", status: "Scheduled", window: "13:30 - 16:00", hours: 2.5, value: 1490, paid: false, notes: "Permit approved; panel has two open slots." },
    { id: "JOB-4829", priority: "Priority", customer: "Maple Grove Daycare", zone: "Northside", phone: "(555) 016-2207", trade: "Plumbing", scope: "Commercial grease trap clear & backflow test", techId: "t4", status: "In Progress", window: "11:00 - 13:00", hours: 2.0, value: 920, paid: false, notes: "Certification tag needed for municipal filing." },
    { id: "JOB-4830", priority: "Standard", customer: "Derek & Maya Patel", zone: "Oakridge", phone: "(555) 014-6019", trade: "HVAC", scope: "Dual-zone mini-split replacement estimate", techId: "t1", status: "Quoted", window: "15:30 - 16:30", hours: 1.0, value: 4200, paid: false, notes: "Owner comparing 2-ton vs 2.5-ton efficiency options." },
    { id: "JOB-4831", priority: "Standard", customer: "Keller Hardware Supply", zone: "Industrial Park", phone: "(555) 019-1182", trade: "Electrical", scope: "Backup generator transfer switch quote", techId: "t6", status: "Quoted", window: "16:00 - 17:00", hours: 1.0, value: 3150, paid: false, notes: "Needs 24kW standby coverage for POS and warehouse doors." },
    { id: "JOB-4832", priority: "Standard", customer: "Claire Jennings", zone: "Riverbend", phone: "(555) 012-3398", trade: "Plumbing", scope: "Kitchen under-sink disposal & P-trap upgrade", techId: "t3", status: "Completed", window: "07:45 - 09:00", hours: 1.25, value: 425, paid: true, notes: "Tested leak-free; paid on-site by card." },
  ];

  const invoices = [
    { id: "INV-9041", customer: "Summit Auto Body", trade: "Electrical", service: "LED high-bay retrofit", due: "Dec 23, 2026", status: "Paid", amount: 2680 },
    { id: "INV-9042", customer: "Gavin Mercer", trade: "HVAC", service: "Heat pump seasonal tune-up", due: "Dec 23, 2026", status: "Paid", amount: 340 },
    { id: "INV-9043", customer: "Nora Whitaker", trade: "Plumbing", service: "Tankless water heater descaling", due: "Dec 23, 2026", status: "Paid", amount: 495 },
    { id: "INV-9044", customer: "Claire Jennings", trade: "Plumbing", service: "Disposal & P-trap upgrade", due: "Dec 23, 2026", status: "Paid", amount: 425 },
    { id: "INV-9045", customer: "Redwood Corner Bistro", trade: "HVAC", service: "Walk-in compressor emergency", due: "Dec 30, 2026", status: "Pending", amount: 1850 },
    { id: "INV-9046", customer: "Briarwood Dental Clinic", trade: "Electrical", service: "200A sub-panel inspection", due: "Jan 05, 2027", status: "Pending", amount: 2150 },
    { id: "INV-9047", customer: "Vance Logistics Warehouse", trade: "HVAC", service: "Rooftop economizer damper repair", due: "Dec 12, 2026", status: "Overdue", amount: 1640 },
    { id: "INV-9048", customer: "Alder & Pine Apartments", trade: "Plumbing", service: "Riser shutoff & pressure regulator", due: "Dec 15, 2026", status: "Overdue", amount: 1190 },
  ];

  const periodConfig = {
    today: { mult: 1, label: "Today", trend: "+14.2%", seriesLabels: ["8 AM", "10 AM", "12 PM", "2 PM", "4 PM", "6 PM"] },
    week: { mult: 5.2, label: "This Week", trend: "+18.6%", seriesLabels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] },
    month: { mult: 21.5, label: "This Month", trend: "+22.1%", seriesLabels: ["Wk 1", "Wk 2", "Wk 3", "Wk 4", "Wk 5", "Proj"] },
  };

  const state = {
    view: "overview",
    period: "today",
    trade: "All",
    status: "All",
    search: "",
    chartMode: "cashflow",
    activeJobId: null,
  };

  const fmtMoney = (n) => "$" + Math.round(n).toLocaleString("en-US");
  const getTech = (id) => technicians.find((t) => t.id === id) || technicians[0];

  function showToast(msg) {
    const toast = document.getElementById("toast");
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => { toast.hidden = true; }, 3200);
  }

  function getFilteredJobs(opts) {
    const ignoreStatus = opts && opts.ignoreStatus;
    const q = state.search.trim().toLowerCase();
    return jobs.filter((j) => {
      if (state.trade !== "All" && j.trade !== state.trade) return false;
      if (!ignoreStatus && state.status !== "All") {
        if (state.status === "Emergency") {
          if (j.priority !== "Emergency") return false;
        } else if (j.status !== state.status) {
          return false;
        }
      }
      if (q) {
        const techName = getTech(j.techId).name.toLowerCase();
        const hay = [j.id, j.customer, j.zone, j.trade, j.scope, techName].join(" ").toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function updateKPIs() {
    const mult = periodConfig[state.period].mult;
    const tradeJobs = getFilteredJobs({ ignoreStatus: true });
    const totalRev = tradeJobs.reduce((sum, j) => sum + j.value, 0) * mult;
    const completed = tradeJobs.filter((j) => j.status === "Completed").length;
    const inProg = tradeJobs.filter((j) => j.status === "In Progress").length;
    const queued = tradeJobs.length - completed - inProg;
    const emergencyCount = tradeJobs.filter((j) => j.priority === "Emergency" && j.status !== "Completed").length;

    const relevantTechs = technicians.filter((t) => state.trade === "All" || t.trade === state.trade);
    const totalCap = relevantTechs.reduce((s, t) => s + (t.available ? t.capacityHours : 0), 0) || 8;
    const bookedHrs = tradeJobs.reduce((s, j) => s + j.hours, 0);
    const utilPct = Math.min(100, Math.round((bookedHrs / totalCap) * 100));

    const tradeInvoices = invoices.filter((inv) => state.trade === "All" || inv.trade === state.trade);
    const collected = tradeInvoices.filter((i) => i.status === "Paid").reduce((s, i) => s + i.amount, 0) * mult;
    const openAr = tradeInvoices.filter((i) => i.status !== "Paid").reduce((s, i) => s + i.amount, 0) * mult;
    const overdueCount = tradeInvoices.filter((i) => i.status === "Overdue").length;
    const collectPct = collected + openAr > 0 ? Math.round((collected / (collected + openAr)) * 100) : 0;

    document.getElementById("kpiRevenue").textContent = fmtMoney(totalRev);
    document.getElementById("kpiRevTrend").textContent = periodConfig[state.period].trend;
    const avgTicket = tradeJobs.length ? totalRev / (tradeJobs.length * mult) : 0;
    document.getElementById("kpiRevenueFoot").textContent = "Avg ticket " + fmtMoney(avgTicket) + " · " + Math.round(tradeJobs.length * mult) + " example jobs";

    document.getElementById("kpiJobs").textContent = Math.round(tradeJobs.length * mult).toLocaleString("en-US");
    document.getElementById("kpiJobsBadge").textContent = emergencyCount + " Emergency";
    document.getElementById("kpiJobsFoot").textContent = completed + " done · " + inProg + " active · " + queued + " queued (base day)";

    document.getElementById("kpiUtil").textContent = utilPct + "%";
    document.getElementById("kpiUtilBar").style.width = utilPct + "%";
    document.getElementById("kpiUtilTrend").textContent = utilPct >= 85 ? "High Load" : utilPct >= 65 ? "Optimal" : "Open Capacity";
    document.getElementById("kpiUtilFoot").textContent = bookedHrs.toFixed(1) + " of " + totalCap.toFixed(1) + " truck hours booked";

    document.getElementById("kpiCash").textContent = fmtMoney(collected);
    document.getElementById("kpiCashBadge").textContent = overdueCount + " Overdue";
    document.getElementById("kpiCashFoot").textContent = collectPct + "% collected · " + fmtMoney(openAr) + " open AR";

    const activeTrucks = technicians.filter((t) => t.available).length;
    document.getElementById("pulseTrucks").textContent = activeTrucks + " / " + technicians.length;
    document.getElementById("pulseEmergency").textContent = String(jobs.filter((j) => j.priority === "Emergency" && j.status !== "Completed").length);
    document.getElementById("navOverdueCount").textContent = String(invoices.filter((i) => i.status === "Overdue").length);
    document.getElementById("navCrewCount").textContent = String(technicians.length);
  }

  function renderRevenueChart() {
    const svg = document.getElementById("revenueChart");
    const legend = document.getElementById("revenueLegend");
    const tooltip = document.getElementById("chartTooltip");
    const mult = periodConfig[state.period].mult;
    const labels = periodConfig[state.period].seriesLabels;
    const tradeScale = state.trade === "All" ? 1 : state.trade === "HVAC" ? 0.4 : state.trade === "Electrical" ? 0.34 : 0.26;

    const weights = [0.68, 0.85, 1.05, 0.92, 1.15, 0.78];
    const baseUnit = 3200 * mult * tradeScale;

    let bars = [];
    if (state.chartMode === "cashflow") {
      bars = labels.map((lbl, idx) => {
        const booked = Math.round(baseUnit * weights[idx]);
        const paid = Math.round(booked * (0.64 + (idx % 3) * 0.08));
        return { lbl, a: booked, b: paid };
      });
      legend.innerHTML = '<span class="legend-item"><span class="legend-swatch" style="background:#0f172a"></span>Booked Revenue (Example)</span><span class="legend-item"><span class="legend-swatch" style="background:#059669"></span>Collected Cash (Example)</span>';
    } else {
      bars = labels.map((lbl, idx) => {
        const hvac = Math.round(baseUnit * weights[idx] * 0.45);
        const plumb = Math.round(baseUnit * weights[idx] * 0.31);
        const elec = Math.round(baseUnit * weights[idx] * 0.36);
        return { lbl, hvac, plumb, elec };
      });
      legend.innerHTML = '<span class="legend-item"><span class="legend-swatch" style="background:#d97706"></span>HVAC</span><span class="legend-item"><span class="legend-swatch" style="background:#2563eb"></span>Plumbing</span><span class="legend-item"><span class="legend-swatch" style="background:#0f172a"></span>Electrical</span>';
    }

    const maxVal = state.chartMode === "cashflow"
      ? Math.max(...bars.map((d) => d.a), 100) * 1.15
      : Math.max(...bars.map((d) => d.hvac + d.plumb + d.elec), 100) * 1.15;

    const W = 640, H = 230, padL = 56, padR = 16, padT = 16, padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    let html = "";
    for (let i = 0; i <= 4; i++) {
      const y = padT + (plotH * i) / 4;
      const val = maxVal * (1 - i / 4);
      const lbl = val >= 1000 ? "$" + (val / 1000).toFixed(val >= 10000 ? 0 : 1) + "k" : "$" + Math.round(val);
      html += '<line x1="' + padL + '" y1="' + y + '" x2="' + (W - padR) + '" y2="' + y + '" stroke="#e2e8f0" stroke-dasharray="3 3" />';
      html += '<text x="' + (padL - 8) + '" y="' + (y + 4) + '" text-anchor="end" fill="#64748b" font-size="11" font-family="JetBrains Mono, monospace">' + lbl + '</text>';
    }

    const slotW = plotW / bars.length;
    bars.forEach((d, idx) => {
      const cx = padL + slotW * idx + slotW / 2;
      if (state.chartMode === "cashflow") {
        const bw = Math.min(24, slotW * 0.28);
        const hA = (d.a / maxVal) * plotH;
        const hB = (d.b / maxVal) * plotH;
        const tip = d.lbl + ": Booked " + fmtMoney(d.a) + " · Collected " + fmtMoney(d.b);
        html += '<g class="chart-bar-group" data-tip="' + tip + '">';
        html += '<rect x="' + (cx - bw - 2) + '" y="' + (padT + plotH - hA) + '" width="' + bw + '" height="' + hA + '" rx="4" fill="#0f172a" />';
        html += '<rect x="' + (cx + 2) + '" y="' + (padT + plotH - hB) + '" width="' + bw + '" height="' + hB + '" rx="4" fill="#059669" />';
        html += '</g>';
      } else {
        const bw = Math.min(34, slotW * 0.44);
        const h1 = (d.hvac / maxVal) * plotH;
        const h2 = (d.plumb / maxVal) * plotH;
        const h3 = (d.elec / maxVal) * plotH;
        const y1 = padT + plotH - h1;
        const y2 = y1 - h2;
        const y3 = y2 - h3;
        const tip = d.lbl + ": HVAC " + fmtMoney(d.hvac) + " · Plumbing " + fmtMoney(d.plumb) + " · Electrical " + fmtMoney(d.elec);
        html += '<g class="chart-bar-group" data-tip="' + tip + '">';
        html += '<rect x="' + (cx - bw / 2) + '" y="' + y1 + '" width="' + bw + '" height="' + h1 + '" rx="2" fill="#d97706" />';
        html += '<rect x="' + (cx - bw / 2) + '" y="' + y2 + '" width="' + bw + '" height="' + h2 + '" rx="2" fill="#2563eb" />';
        html += '<rect x="' + (cx - bw / 2) + '" y="' + y3 + '" width="' + bw + '" height="' + h3 + '" rx="3" fill="#0f172a" />';
        html += '</g>';
      }
      html += '<text x="' + cx + '" y="' + (H - 10) + '" text-anchor="middle" fill="#475569" font-size="11.5" font-weight="600">' + d.lbl + '</text>';
    });

    svg.innerHTML = html;

    svg.querySelectorAll(".chart-bar-group").forEach((g) => {
      g.style.cursor = "pointer";
      g.addEventListener("mousemove", (e) => {
        const rect = document.getElementById("revenueChartWrap").getBoundingClientRect();
        tooltip.textContent = g.dataset.tip;
        tooltip.hidden = false;
        const left = Math.min(rect.width - 230, Math.max(8, e.clientX - rect.left + 12));
        const top = Math.max(4, e.clientY - rect.top - 36);
        tooltip.style.left = left + "px";
        tooltip.style.top = top + "px";
      });
      g.addEventListener("mouseleave", () => { tooltip.hidden = true; });
    });
  }

  function renderFunnel() {
    const tradeJobs = getFilteredJobs({ ignoreStatus: true });
    const stages = [
      { key: "Quoted", label: "Quoted / Estimate", color: "#d97706" },
      { key: "Scheduled", label: "Scheduled on Truck", color: "#7c3aed" },
      { key: "In Progress", label: "In Progress (On Site)", color: "#2563eb" },
      { key: "Completed", label: "Completed & Signed", color: "#059669" },
    ];
    const totalVal = Math.max(tradeJobs.reduce((s, j) => s + j.value, 0), 1);
    const list = document.getElementById("funnelList");
    document.getElementById("clearStageFilter").hidden = state.status === "All";

    list.innerHTML = stages.map((st) => {
      const subset = tradeJobs.filter((j) => j.status === st.key);
      const val = subset.reduce((s, j) => s + j.value, 0);
      const pct = Math.max(8, Math.round((val / totalVal) * 100));
      const selected = state.status === st.key ? "selected" : "";
      return '<button class="funnel-row ' + selected + '" data-funnel-status="' + st.key + '">' +
        '<div class="funnel-top"><span>' + st.label + ' (' + subset.length + ')</span><span class="mono">' + fmtMoney(val) + '</span></div>' +
        '<div class="funnel-bar-bg"><div class="funnel-bar-fill" style="width:' + pct + '%;background:' + st.color + '"></div></div>' +
        '</button>';
    }).join("");

    list.querySelectorAll(".funnel-row").forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = btn.dataset.funnelStatus;
        state.status = state.status === next ? "All" : next;
        syncStatusPills();
        renderAll();
      });
    });
  }

  function syncStatusPills() {
    document.querySelectorAll(".status-pill").forEach((p) => {
      p.classList.toggle("active", p.dataset.status === state.status);
    });
  }

  function statusBadgeClass(status) {
    return "badge-" + status.toLowerCase().replace(/\s+/g, "");
  }

  function nextActionLabel(status) {
    if (status === "Quoted") return "Schedule";
    if (status === "Scheduled") return "Start Job";
    if (status === "In Progress") return "Complete";
    return "View";
  }

  function advanceJobStatus(job) {
    if (job.status === "Quoted") job.status = "Scheduled";
    else if (job.status === "Scheduled") job.status = "In Progress";
    else if (job.status === "In Progress") {
      job.status = "Completed";
      job.paid = true;
      const existingInv = invoices.find((i) => i.customer === job.customer);
      if (existingInv) existingInv.status = "Paid";
    }
    showToast(job.id + " (" + job.customer + ") updated to " + job.status);
    renderAll();
  }

  function renderDispatchBoard() {
    const rows = getFilteredJobs();
    const tbody = document.getElementById("dispatchTableBody");
    const empty = document.getElementById("boardEmpty");
    const summary = document.getElementById("boardSummary");

    summary.textContent = "Showing " + rows.length + " of " + jobs.length + " example jobs · reassign technicians or advance job status live";

    if (!rows.length) {
      tbody.innerHTML = "";
      empty.hidden = false;
      return;
    }
    empty.hidden = true;

    tbody.innerHTML = rows.map((j) => {
      const prioCls = j.priority === "Emergency" ? "badge-emergency" : j.priority === "Priority" ? "badge-priority" : "badge-standard";
      const techOpts = technicians.map((t) => '<option value="' + t.id + '" ' + (t.id === j.techId ? "selected" : "") + '>' + t.name + ' (' + t.trade + ')</option>').join("");
      const actionTxt = nextActionLabel(j.status);
      const btnCls = j.status === "Completed" ? "btn-secondary" : "btn-primary";
      return '<tr>' +
        '<td><button class="job-link" data-open-job="' + j.id + '">' + j.id + '</button><div style="margin-top:4px"><span class="badge ' + prioCls + '">' + j.priority + '</span></div></td>' +
        '<td><div class="cell-main">' + j.customer + '</div><div class="cell-sub">' + j.zone + ' &middot; ' + j.window + '</div></td>' +
        '<td><div class="cell-main">' + j.trade + '</div><div class="cell-sub">' + j.scope + '</div></td>' +
        '<td><select class="tech-select" data-reassign-job="' + j.id + '" aria-label="Assign technician for ' + j.id + '">' + techOpts + '</select></td>' +
        '<td><span class="badge ' + statusBadgeClass(j.status) + '">' + j.status + '</span></td>' +
        '<td class="num mono"><strong>' + fmtMoney(j.value) + '</strong></td>' +
        '<td class="num"><button class="btn btn-sm ' + btnCls + '" data-advance-job="' + j.id + '">' + actionTxt + '</button></td>' +
        '</tr>';
    }).join("");

    tbody.querySelectorAll("[data-open-job]").forEach((btn) => {
      btn.addEventListener("click", () => openJobDrawer(btn.dataset.openJob));
    });
    tbody.querySelectorAll("[data-reassign-job]").forEach((sel) => {
      sel.addEventListener("change", () => {
        const job = jobs.find((x) => x.id === sel.dataset.reassignJob);
        if (job) {
          job.techId = sel.value;
          showToast("Reassigned " + job.id + " to " + getTech(sel.value).name);
          renderAll();
        }
      });
    });
    tbody.querySelectorAll("[data-advance-job]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const job = jobs.find((x) => x.id === btn.dataset.advanceJob);
        if (!job) return;
        if (job.status === "Completed") openJobDrawer(job.id);
        else advanceJobStatus(job);
      });
    });
  }

  function renderCrewView() {
    const grid = document.getElementById("crewGrid");
    const list = technicians.filter((t) => state.trade === "All" || t.trade === state.trade);
    grid.innerHTML = list.map((t) => {
      const myJobs = jobs.filter((j) => j.techId === t.id);
      const hrs = myJobs.reduce((s, j) => s + j.hours, 0);
      const rev = myJobs.reduce((s, j) => s + j.value, 0);
      const pct = t.available ? Math.min(100, Math.round((hrs / t.capacityHours) * 100)) : 0;
      return '<article class="crew-card">' +
        '<div class="crew-head"><div><div class="crew-name">' + t.name + '</div><div class="crew-truck">' + t.truck + ' &middot; ' + t.trade + '</div></div>' +
        '<span class="badge ' + (t.available ? "badge-inprogress" : "badge-standard") + '">' + (t.available ? t.status : "Off Shift") + '</span></div>' +
        '<div><div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px"><span>Shift Utilization</span><strong class="mono">' + pct + '% (' + hrs.toFixed(1) + 'h / ' + t.capacityHours + 'h)</strong></div>' +
        '<div class="progress-track"><div class="progress-fill" style="width:' + pct + '%"></div></div></div>' +
        '<div class="crew-stats"><div class="crew-stat"><span>Assigned Jobs</span><strong class="mono">' + myJobs.length + '</strong></div><div class="crew-stat"><span>Booked Value</span><strong class="mono">' + fmtMoney(rev) + '</strong></div></div>' +
        '<div style="display:flex;gap:8px;margin-top:auto"><button class="btn btn-sm btn-secondary" style="flex:1" data-toggle-tech="' + t.id + '">' + (t.available ? "Mark Off Shift" : "Return to Shift") + '</button>' +
        '<button class="btn btn-sm btn-primary" data-filter-tech="' + t.name + '">View Jobs</button></div></article>';
    }).join("");

    grid.querySelectorAll("[data-toggle-tech]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tech = getTech(btn.dataset.toggleTech);
        tech.available = !tech.available;
        showToast(tech.name + " marked " + (tech.available ? "Active on Shift" : "Off Shift"));
        renderAll();
      });
    });
    grid.querySelectorAll("[data-filter-tech]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.search = btn.dataset.filterTech;
        document.getElementById("globalSearch").value = state.search;
        switchView("overview");
        renderAll();
      });
    });
  }

  function renderCashflowView() {
    const list = invoices.filter((i) => state.trade === "All" || i.trade === state.trade);
    const collected = list.filter((i) => i.status === "Paid").reduce((s, i) => s + i.amount, 0);
    const pending = list.filter((i) => i.status === "Pending").reduce((s, i) => s + i.amount, 0);
    const overdue = list.filter((i) => i.status === "Overdue").reduce((s, i) => s + i.amount, 0);

    document.getElementById("arCollected").textContent = fmtMoney(collected);
    document.getElementById("arPending").textContent = fmtMoney(pending);
    document.getElementById("arOverdue").textContent = fmtMoney(overdue);

    const tbody = document.getElementById("invoiceTableBody");
    tbody.innerHTML = list.map((inv) => {
      const cls = inv.status === "Paid" ? "badge-paid" : inv.status === "Overdue" ? "badge-overdue" : "badge-pending";
      const actions = inv.status === "Paid"
        ? '<span class="cell-sub">Settled</span>'
        : '<button class="btn btn-sm btn-primary" data-pay-inv="' + inv.id + '">Mark Paid</button> <button class="btn btn-sm btn-secondary" data-remind-inv="' + inv.id + '">Remind</button>';
      return '<tr>' +
        '<td class="mono"><strong>' + inv.id + '</strong></td>' +
        '<td class="cell-main">' + inv.customer + '</td>' +
        '<td><div class="cell-main">' + inv.trade + '</div><div class="cell-sub">' + inv.service + '</div></td>' +
        '<td class="mono">' + inv.due + '</td>' +
        '<td><span class="badge ' + cls + '">' + inv.status + '</span></td>' +
        '<td class="num mono"><strong>' + fmtMoney(inv.amount) + '</strong></td>' +
        '<td class="num">' + actions + '</td>' +
        '</tr>';
    }).join("");

    tbody.querySelectorAll("[data-pay-inv]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const inv = invoices.find((i) => i.id === btn.dataset.payInv);
        if (inv) {
          inv.status = "Paid";
          showToast(inv.id + " marked Paid (" + fmtMoney(inv.amount) + ")");
          renderAll();
        }
      });
    });
    tbody.querySelectorAll("[data-remind-inv]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const inv = invoices.find((i) => i.id === btn.dataset.remindInv);
        if (inv) showToast("Example payment reminder queued for " + inv.customer + " (" + inv.id + ")");
      });
    });
  }

  function updateSimulator() {
    const trucks = Number(document.getElementById("simTrucks").value);
    const jobsDay = Number(document.getElementById("simJobsDay").value);
    const ticket = Number(document.getElementById("simTicket").value);
    const days = Number(document.getElementById("simDays").value);
    const margin = Number(document.getElementById("simMargin").value);

    const monthlyJobs = Math.round(trucks * jobsDay * days);
    const monthlyRev = monthlyJobs * ticket;
    const monthlyProfit = monthlyRev * (margin / 100);
    const annualRev = monthlyRev * 12;
    const perTruck = monthlyRev / trucks;

    document.getElementById("valTrucks").textContent = trucks + (trucks === 1 ? " truck" : " trucks");
    document.getElementById("valJobsDay").textContent = jobsDay.toFixed(1) + " jobs";
    document.getElementById("valTicket").textContent = fmtMoney(ticket);
    document.getElementById("valDays").textContent = days + " days";
    document.getElementById("valMargin").textContent = margin + "%";

    document.getElementById("simMonthlyRev").textContent = fmtMoney(monthlyRev);
    document.getElementById("simMonthlyProfit").textContent = fmtMoney(monthlyProfit);
    document.getElementById("simAnnualRev").textContent = annualRev >= 1e6 ? "$" + (annualRev / 1e6).toFixed(2) + "M" : fmtMoney(annualRev);
    document.getElementById("simMonthlyJobs").textContent = monthlyJobs.toLocaleString("en-US");
    document.getElementById("simPerTruck").textContent = fmtMoney(perTruck);
  }

  function openJobDrawer(jobId) {
    const job = jobs.find((j) => j.id === jobId);
    if (!job) return;
    state.activeJobId = jobId;
    const tech = getTech(job.techId);

    document.getElementById("drawerJobId").textContent = job.id + " · " + job.trade;
    document.getElementById("drawerCustomer").textContent = job.customer;
    document.getElementById("drawerBody").innerHTML = '<div class="detail-kv">' +
      '<div class="detail-box"><span>Status</span><strong>' + job.status + '</strong></div>' +
      '<div class="detail-box"><span>Estimated Value</span><strong class="mono">' + fmtMoney(job.value) + '</strong></div>' +
      '<div class="detail-box"><span>Assigned Tech</span><strong>' + tech.name + ' (' + tech.truck + ')</strong></div>' +
      '<div class="detail-box"><span>Service Window</span><strong>' + job.window + '</strong></div>' +
      '<div class="detail-box"><span>Zone</span><strong>' + job.zone + '</strong></div>' +
      '<div class="detail-box"><span>Example Phone</span><strong class="mono">' + job.phone + '</strong></div></div>' +
      '<div class="detail-box"><span>Work Scope</span><strong>' + job.scope + '</strong></div>' +
      '<div class="detail-box"><span>Dispatch Notes (Example)</span><p style="margin:4px 0 0;font-size:13px;color:#334155">' + job.notes + '</p></div>' +
      '<div class="sms-preview"><strong>AUTOMATED ON-MY-WAY TEXT PREVIEW (EXAMPLE)</strong>"Hi ' + job.customer.split(" ")[0] + ', ' + tech.name + ' from Ironbark Mechanical (' + tech.truck + ') is headed your way for your ' + job.trade + ' visit (' + job.window + '). Reply here if gate access changed."</div>';

    const foot = document.getElementById("drawerFoot");
    foot.innerHTML = '<button class="btn btn-secondary" id="drawerSmsBtn">Simulate On-My-Way Text</button>' +
      (job.status !== "Completed" ? '<button class="btn btn-primary" id="drawerAdvanceBtn">' + nextActionLabel(job.status) + '</button>' : "");
    document.getElementById("drawerSmsBtn").addEventListener("click", () => {
      showToast("Example On-My-Way text simulated for " + job.customer);
    });
    const advBtn = document.getElementById("drawerAdvanceBtn");
    if (advBtn) {
      advBtn.addEventListener("click", () => {
        advanceJobStatus(job);
        openJobDrawer(job.id);
      });
    }

    document.getElementById("drawerBackdrop").hidden = false;
    document.getElementById("jobDrawer").hidden = false;
  }

  function closeJobDrawer() {
    document.getElementById("drawerBackdrop").hidden = true;
    document.getElementById("jobDrawer").hidden = true;
    state.activeJobId = null;
  }

  const viewMeta = {
    overview: ["Dispatch & Revenue Overview", "Real-time example view of jobs, truck capacity, and collected revenue"],
    crew: ["Crew & Truck Utilization", "Monitor shift capacity, active assignments, and booked value per technician"],
    cashflow: ["Invoices & Cash Flow", "Track settled payments, open net-15 balances, and overdue invoice reminders"],
    simulator: ["Profit & Margin Simulator", "Model fleet size, daily job throughput, ticket size, and gross margin"],
  };

  function switchView(viewKey) {
    state.view = viewKey;
    document.querySelectorAll(".view").forEach((v) => v.classList.toggle("active", v.id === "view-" + viewKey));
    document.querySelectorAll(".nav-item").forEach((n) => {
      const isCur = n.dataset.view === viewKey;
      n.classList.toggle("active", isCur);
      if (isCur) n.setAttribute("aria-current", "page");
      else n.removeAttribute("aria-current");
    });
    document.getElementById("viewTitle").textContent = viewMeta[viewKey][0];
    document.getElementById("viewSubtitle").textContent = viewMeta[viewKey][1];
    closeSidebar();
  }

  function openSidebar() {
    document.getElementById("sidebar").classList.add("open");
    document.getElementById("sidebarBackdrop").classList.add("open");
  }
  function closeSidebar() {
    document.getElementById("sidebar").classList.remove("open");
    document.getElementById("sidebarBackdrop").classList.remove("open");
  }

  function renderAll() {
    updateKPIs();
    renderRevenueChart();
    renderFunnel();
    renderDispatchBoard();
    renderCrewView();
    renderCashflowView();
  }

  function init() {
    const techSelect = document.getElementById("modalTechSelect");
    techSelect.innerHTML = technicians.map((t) => '<option value="' + t.id + '">' + t.name + ' — ' + t.trade + ' (' + t.truck + ')</option>').join("");

    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.view));
    });
    document.getElementById("openSidebarBtn").addEventListener("click", openSidebar);
    document.getElementById("closeSidebarBtn").addEventListener("click", closeSidebar);
    document.getElementById("sidebarBackdrop").addEventListener("click", closeSidebar);

    document.querySelectorAll(".period-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.period = btn.dataset.period;
        document.querySelectorAll(".period-btn").forEach((b) => b.classList.toggle("active", b === btn));
        renderAll();
      });
    });

    document.querySelectorAll(".pill[data-trade]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.trade = btn.dataset.trade;
        document.querySelectorAll(".pill[data-trade]").forEach((b) => b.classList.toggle("active", b === btn));
        renderAll();
      });
    });

    document.querySelectorAll(".status-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.status = btn.dataset.status;
        syncStatusPills();
        renderAll();
      });
    });
    document.getElementById("clearStageFilter").addEventListener("click", () => {
      state.status = "All";
      syncStatusPills();
      renderAll();
    });

    document.getElementById("globalSearch").addEventListener("input", (e) => {
      state.search = e.target.value;
      renderAll();
    });

    document.getElementById("resetAllFiltersBtn").addEventListener("click", () => {
      state.trade = "All";
      state.status = "All";
      state.search = "";
      document.getElementById("globalSearch").value = "";
      document.querySelectorAll(".pill[data-trade]").forEach((b) => b.classList.toggle("active", b.dataset.trade === "All"));
      syncStatusPills();
      renderAll();
    });

    document.querySelectorAll(".mini-tab[data-chart-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.chartMode = btn.dataset.chartMode;
        document.querySelectorAll(".mini-tab[data-chart-mode]").forEach((b) => b.classList.toggle("active", b === btn));
        renderRevenueChart();
      });
    });

    document.getElementById("closeDrawerBtn").addEventListener("click", closeJobDrawer);
    document.getElementById("drawerBackdrop").addEventListener("click", closeJobDrawer);

    const modal = document.getElementById("modalBackdrop");
    document.getElementById("newJobBtn").addEventListener("click", () => { modal.hidden = false; });
    document.getElementById("closeModalBtn").addEventListener("click", () => { modal.hidden = true; });
    document.getElementById("cancelModalBtn").addEventListener("click", () => { modal.hidden = true; });
    modal.addEventListener("click", (e) => { if (e.target === modal) modal.hidden = true; });

    document.getElementById("newJobForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const nextNum = 4821 + jobs.length;
      const newJob = {
        id: "JOB-" + nextNum,
        priority: String(fd.get("priority")),
        customer: String(fd.get("customer")).trim(),
        zone: String(fd.get("zone")).trim(),
        phone: "(555) 010-4990",
        trade: String(fd.get("trade")),
        scope: String(fd.get("scope")).trim(),
        techId: String(fd.get("techId")),
        status: fd.get("priority") === "Emergency" ? "In Progress" : "Scheduled",
        window: "Next Available",
        hours: 2.0,
        value: Math.max(75, Number(fd.get("value")) || 500),
        paid: false,
        notes: "Added via live dispatch modal (example entry).",
      };
      jobs.unshift(newJob);
      invoices.unshift({
        id: "INV-" + (9041 + invoices.length),
        customer: newJob.customer,
        trade: newJob.trade,
        service: newJob.scope,
        due: "Jan 07, 2027",
        status: "Pending",
        amount: newJob.value,
      });
      e.target.reset();
      modal.hidden = true;
      showToast("Dispatched " + newJob.id + " for " + newJob.customer);
      renderAll();
    });

    ["simTrucks", "simJobsDay", "simTicket", "simDays", "simMargin"].forEach((id) => {
      document.getElementById(id).addEventListener("input", updateSimulator);
    });
    updateSimulator();
    renderAll();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
