/* Cobalt Bay Auto Repair — Client-Side Interactions (Example Demo) */
(function () {
  "use strict";

  // 1. Mobile Navigation Drawer
  const navToggle = document.querySelector("[data-nav-toggle]");
  const siteNav = document.querySelector("[data-site-nav]");
  if (navToggle && siteNav) {
    navToggle.addEventListener("click", () => {
      const open = siteNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.textContent = open ? "Close" : "Menu";
    });
  }

  // 2. Home Page: Interactive Digital Vehicle Inspection (DVI) Preview
  const dviTabs = document.querySelectorAll("[data-dvi-filter]");
  const dviItems = document.querySelectorAll("[data-dvi-status]");
  if (dviTabs.length && dviItems.length) {
    dviTabs.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.getAttribute("data-dvi-filter");
        dviTabs.forEach((b) => {
          b.classList.toggle("is-active", b === btn);
          b.setAttribute("aria-pressed", String(b === btn));
        });
        dviItems.forEach((item) => {
          const status = item.getAttribute("data-dvi-status");
          item.style.display = filter === "all" || status === filter ? "flex" : "none";
        });
      });
    });
  }

  // 3. Services Page: Category Filter + Search
  const svcTabs = document.querySelectorAll("[data-service-filter]");
  const svcCards = document.querySelectorAll("[data-service-cat]");
  const svcSearch = document.querySelector("[data-service-search]");
  const svcEmpty = document.querySelector("[data-service-empty]");
  let activeSvcCat = "all";

  function applyServiceFilters() {
    if (!svcCards.length) return;
    const q = (svcSearch ? svcSearch.value : "").trim().toLowerCase();
    let shown = 0;
    svcCards.forEach((card) => {
      const cat = card.getAttribute("data-service-cat") || "";
      const text = (card.textContent || "").toLowerCase();
      const ok = (activeSvcCat === "all" || cat === activeSvcCat) && (!q || text.includes(q));
      card.style.display = ok ? "flex" : "none";
      if (ok) shown += 1;
    });
    if (svcEmpty) svcEmpty.style.display = shown === 0 ? "block" : "none";
  }

  if (svcTabs.length) {
    svcTabs.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeSvcCat = btn.getAttribute("data-service-filter") || "all";
        svcTabs.forEach((b) => {
          b.classList.toggle("is-active", b === btn);
          b.setAttribute("aria-pressed", String(b === btn));
        });
        applyServiceFilters();
      });
    });
  }
  if (svcSearch) svcSearch.addEventListener("input", applyServiceFilters);

  // 4. FAQ Accordion
  const faqBtns = document.querySelectorAll(".faq-btn");
  faqBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".faq-item");
      if (!item) return;
      const open = item.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", String(open));
      const icon = btn.querySelector("[data-faq-icon]");
      if (icon) icon.textContent = open ? "−" : "+";
    });
  });

  // 5. About Page: Example Reviews Filter
  const revTabs = document.querySelectorAll("[data-review-filter]");
  const revCards = document.querySelectorAll("[data-review-cat]");
  if (revTabs.length && revCards.length) {
    revTabs.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.getAttribute("data-review-filter");
        revTabs.forEach((b) => {
          b.classList.toggle("is-active", b === btn);
          b.setAttribute("aria-pressed", String(b === btn));
        });
        revCards.forEach((card) => {
          const cat = card.getAttribute("data-review-cat");
          card.style.display = filter === "all" || cat === filter ? "flex" : "none";
        });
      });
    });
  }

  // 6. Estimator Page: Live Ballpark Repair Calculator
  const estForm = document.querySelector("[data-estimator-form]");
  if (estForm) {
    const vehicleMultipliers = {
      sedan: { label: "Sedan / Compact", mult: 1.0 },
      suv: { label: "SUV / Crossover", mult: 1.15 },
      truck: { label: "Pickup / Light Truck", mult: 1.25 },
      euro: { label: "European / Luxury", mult: 1.38 }
    };

    const serviceCatalog = {
      diagnostic: { label: "Check-Engine Scan & Pinpoint Test", min: 115, max: 165, time: "1–1.5 hrs" },
      brakes: { label: "Brake Pads & Rotors (Per Axle)", min: 340, max: 490, time: "1.5–2.5 hrs" },
      oil: { label: "Full Synthetic Oil & 40-Point Check", min: 85, max: 125, time: "45 min" },
      ac: { label: "A/C Performance Test & Recharge", min: 180, max: 295, time: "1.5–2 hrs" },
      battery: { label: "Battery & Charging System Service", min: 210, max: 360, time: "1 hr" },
      suspension: { label: "Front Struts & Four-Wheel Alignment", min: 620, max: 890, time: "3–4 hrs" },
      factory: { label: "60k / 90k Factory Maintenance Service", min: 410, max: 590, time: "2.5–3.5 hrs" }
    };

    const addonCatalog = {
      filters: { label: "Engine + Cabin Air Filters", min: 65, max: 95 },
      fluid: { label: "Brake Fluid Flush", min: 110, max: 145 },
      rotate: { label: "Tire Rotation & Balance", min: 45, max: 70 },
      wipers: { label: "Wiper Blades & Exterior Bulbs", min: 38, max: 60 }
    };

    const urgencyFees = {
      standard: { label: "Standard Drop-Off", add: 0 },
      sameday: { label: "Same-Day Priority Bay", add: 45 },
      keydrop: { label: "After-Hours Key Drop (Next Morning)", add: 0 }
    };

    const elVehicle = estForm.querySelector("#est-vehicle");
    const elService = estForm.querySelector("#est-service");
    const elUrgency = estForm.querySelector("#est-urgency");
    const elAddons = estForm.querySelectorAll("input[name='addon']");
    const outRange = document.querySelector("[data-est-range]");
    const outBase = document.querySelector("[data-est-base]");
    const outAddons = document.querySelector("[data-est-addons]");
    const outTime = document.querySelector("[data-est-time]");
    const outTiming = document.querySelector("[data-est-timing]");
    const bookBtn = document.querySelector("[data-est-book]");

    // Support ?service=brakes pre-selection from Services page
    const params = new URLSearchParams(window.location.search);
    const pre = params.get("service");
    if (pre && serviceCatalog[pre] && elService) {
      elService.value = pre;
    }

    function updateEstimate() {
      const vKey = elVehicle ? elVehicle.value : "sedan";
      const sKey = elService ? elService.value : "brakes";
      const uKey = elUrgency ? elUrgency.value : "standard";
      const v = vehicleMultipliers[vKey] || vehicleMultipliers.sedan;
      const s = serviceCatalog[sKey] || serviceCatalog.brakes;
      const u = urgencyFees[uKey] || urgencyFees.standard;

      const baseMin = Math.round((s.min * v.mult) / 5) * 5;
      const baseMax = Math.round((s.max * v.mult) / 5) * 5;

      let addonMin = 0;
      let addonMax = 0;
      const chosenAddons = [];
      elAddons.forEach((box) => {
        if (box.checked && addonCatalog[box.value]) {
          addonMin += addonCatalog[box.value].min;
          addonMax += addonCatalog[box.value].max;
          chosenAddons.push(addonCatalog[box.value].label);
        }
      });

      const totalMin = baseMin + addonMin + u.add;
      const totalMax = baseMax + addonMax + u.add;

      if (outRange) outRange.textContent = "$" + totalMin.toLocaleString() + " – $" + totalMax.toLocaleString();
      if (outBase) outBase.textContent = "$" + baseMin + " – $" + baseMax + " (" + v.label + ")";
      if (outAddons) outAddons.textContent = chosenAddons.length ? "$" + addonMin + " – $" + addonMax + " (" + chosenAddons.length + ")" : "None";
      if (outTime) outTime.textContent = s.time;
      if (outTiming) outTiming.textContent = u.label + (u.add ? " (+$" + u.add + ")" : "");

      if (bookBtn) {
        const summary = s.label + " (" + v.label + ") — Example ballpark $" + totalMin + "–$" + totalMax + (chosenAddons.length ? "; Add-ons: " + chosenAddons.join(", ") : "");
        const nextUrl = new URL("contact.html", window.location.href);
        nextUrl.searchParams.set("service", sKey);
        nextUrl.searchParams.set("estimate", summary);
        bookBtn.setAttribute("href", nextUrl.pathname.split("/").pop() + nextUrl.search);
      }
    }

    estForm.addEventListener("change", updateEstimate);
    updateEstimate();
  }

  // 7. Contact Page: Booking Form Pre-Fill & Validation
  const bookForm = document.querySelector("[data-booking-form]");
  if (bookForm) {
    const params = new URLSearchParams(window.location.search);
    const serviceParam = params.get("service");
    const estParam = params.get("estimate");
    const notesEl = bookForm.querySelector("#book-notes");
    const svcEl = bookForm.querySelector("#book-service");
    if (serviceParam && svcEl) {
      const exact = Array.from(svcEl.options).find((o) => o.value === serviceParam);
      if (exact) {
        svcEl.value = exact.value;
      } else {
        const match = Array.from(svcEl.options).find((o) =>
          o.text.toLowerCase().includes(serviceParam.toLowerCase().slice(0, 12))
        );
        if (match) svcEl.value = match.value;
      }
    }
    if (estParam && notesEl && !notesEl.value) {
      notesEl.value = "From Estimator: " + estParam;
    }

    const confirmBox = document.querySelector("[data-booking-confirm]");
    const confirmText = document.querySelector("[data-booking-summary]");

    bookForm.addEventListener("submit", (e) => {
      e.preventDefault();
      let valid = true;
      const requiredFields = bookForm.querySelectorAll("[data-required]");
      requiredFields.forEach((input) => {
        const wrap = input.closest(".field");
        const val = (input.value || "").trim();
        let ok = val.length > 0;
        if (ok && input.type === "tel") {
          ok = val.replace(/D/g, "").length >= 10;
        }
        if (wrap) wrap.classList.toggle("has-error", !ok);
        if (!ok) valid = false;
      });

      if (!valid) {
        if (confirmBox) confirmBox.classList.remove("is-visible");
        const firstErr = bookForm.querySelector(".field.has-error input, .field.has-error select");
        if (firstErr) firstErr.focus();
        return;
      }

      const name = bookForm.querySelector("#book-name").value.trim();
      const vehicle = bookForm.querySelector("#book-vehicle").value.trim();
      const service = svcEl ? svcEl.options[svcEl.selectedIndex].text : "General Service";
      const windowSlot = bookForm.querySelector("#book-window").value;
      const ref = "CB-" + Math.floor(10000 + Math.random() * 90000);

      if (confirmText) {
        confirmText.textContent =
          "Example Request #" + ref + " for " + name + " (" + vehicle + ") — " + service + " · Preferred drop-off: " + windowSlot + ". This is a portfolio demo; no real appointment was booked and no data left your browser.";
      }
      if (confirmBox) {
        confirmBox.classList.add("is-visible");
        confirmBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });
  }
})();
