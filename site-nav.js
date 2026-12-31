(function () {
  "use strict";

  // Existing vendors only. Loaders and action reporting share the same boundary.
  function initMeasurement() {
    const MEASURE_LEARNING = true;
    const production = "https://sailingtrainer.com";
    const page = new URL(window.location.href);
    const canonical = document.querySelector('link[rel="canonical"]');
    if (page.origin !== production || !canonical || canonical.href !== page.origin + page.pathname ||
        window.top !== window || document.prerendering) return;

    // Remember test navigation in this tab without a learner identifier.
    const exclusion = "sailingtrainer:skip-measurement";
    const marked = Array.from(page.searchParams.keys()).some(key =>
      /^(qa|demo|test|preview)$/i.test(key)) || /^#(qa|demo|test|preview)(?:[=&]|$)/i.test(page.hash);
    if (marked || navigator.webdriver) {
      window.sessionStorage.setItem(exclusion, "1");
      return;
    }
    function safeQuery(url) {
      return !url.search || (url.pathname === "/" && url.search === "?source=pwa");
    }
    if (document.referrer) {
      const previous = new URL(document.referrer);
      if (previous.origin === production && !safeQuery(previous)) return;
      if (previous.origin !== production &&
          (!/^https?:$/.test(previous.protocol) || previous.href !== previous.origin + "/")) return;
    }

    function eligible() {
      try {
        // The collector can append stored attribution after beforeSend.
        if ("__va_attribution" in window.localStorage) return false;
        return window.location.origin === production && window.location.pathname === page.pathname &&
          safeQuery(window.location) && !window.sessionStorage.getItem(exclusion) &&
          !navigator.webdriver && navigator.onLine !== false && !navigator.globalPrivacyControl &&
          ![navigator.doNotTrack, window.doNotTrack, navigator.msDoNotTrack]
            .some(value => /^(1|yes)$/i.test(String(value)));
      } catch { return false; }
    }
    if (!eligible()) return;

    const learning = new Map([
      ["/practice-tests", ["practice_test_started", "practice_test_recorded", "practice_test_saved_to_logbook"]],
      ["/simulator", ["simulator_mission_started", "simulator_mission_recorded", "simulator_saved_to_logbook"]],
      ["/start-here", ["start_here_saved"]],
      ["/today", ["today_plan_saved"]],
      ["/logbook", ["logbook_entry_saved"]],
      ["/progress", ["progress_backup_restored"]]
    ]);
    function allowed(name) {
      return name === "amazon_link_click" ||
        (MEASURE_LEARNING && (learning.get(page.pathname) || []).includes(name));
    }
    // Keep the three research names out of the generic action API. They
    // require a delivered SDK, this exact route and the saved-report UI.
    const MEASURE_CALENDAR = true;
    const calendarNames = ["calendar_offer_seen", "calendar_interest_499", "calendar_no_499"];
    const calendarKey = "sailingtrainer:calendar-499-shown";
    let insights, sending, seen = false, answered = false;
    function calendarEligible() {
      try {
        return MEASURE_LEARNING && MEASURE_CALENDAR && eligible() && page.pathname === "/practice-tests" &&
          window.location.href === production + page.pathname && canonical.href === window.location.href &&
          window.top === window && !document.prerendering && document.visibilityState === "visible" &&
          !/Headless/i.test(navigator.userAgent) && typeof window.IntersectionObserver === "function" &&
          typeof insights === "function" && window.va === insights &&
          (!document.referrer || new URL(document.referrer).origin === production) &&
          !window.localStorage.getItem("__va_attribution") && !document.querySelector("[data-flag-values]");
      } catch { return false; }
    }
    function recordCalendar(name) {
      try {
        if (!calendarNames.includes(name) || !calendarEligible() || answered) return false;
        if (name === "calendar_offer_seen") {
          if (seen || window.sessionStorage.getItem(calendarKey)) return false;
          // One flag for the current tab. Never store which answer was chosen.
          window.sessionStorage.setItem(calendarKey, "1");
          seen = true;
        } else {
          if (!seen) return false;
          answered = true;
        }
        sending = name;
        try { insights("event", { name }); } finally { sending = undefined; }
        return true;
      } catch { return false; }
    }
    function calendarReady() {
      if (window.va === waiting || typeof window.va !== "function" ||
          page.pathname !== "/practice-tests" || !MEASURE_LEARNING || !MEASURE_CALENDAR) return;
      insights = window.va;
      window.offerPracticeCalendar = function (stage) {
        if (seen || !calendarEligible() || window.sessionStorage.getItem(calendarKey) ||
            stage !== document.getElementById("testStage") || typeof window.practiceCalendarQuestion !== "function") return;
        return window.practiceCalendarQuestion(stage, calendarEligible, recordCalendar);
      };
    }
    function beforeSend(event) {
      if (!eligible() || !event || typeof event.url !== "string") return null;
      try {
        const url = new URL(event.url, page.origin);
        if (url.origin !== production || url.pathname !== page.pathname) return null;
        if (event.type === "pageview") return { type: "pageview", url: canonical.href };
        // Current HTML SDK hooks can receive only {type, url}. Names are
        // checked before dispatch, never inferred from a URL or form input.
        if (event.type === "event") {
          const name = event.name ?? event.payload?.name;
          if (event.payload && (event.payload.name !== name || event.payload.data !== undefined)) return null;
          if (name === undefined && !event.payload) return { type: "event", url: canonical.href };
          if (allowed(name) || (name === sending && calendarNames.includes(name) && calendarEligible())) {
            return { type: "event", name, url: canonical.href };
          }
        }
      } catch {}
      return null;
    }
    function load(src, ready) {
      try {
        const script = document.createElement("script");
        script.async = true;
        if (ready) script.onload = ready;
        script.src = src;
        document.head.appendChild(script);
      } catch {}
    }

    // Keep HTML SDK ordering. A blocked script must never accumulate an unbounded queue.
    window.va = window.va || function () {
      const queue = window.vaq = window.vaq || [];
      if (queue.length < 32) queue.push(arguments);
    };
    window.va("beforeSend", beforeSend);
    window.sailingAction = function (name) {
      try {
        if (allowed(name) && eligible()) window.va("event", { name });
      } catch {}
    };
    const waiting = window.va;
    load("/_vercel/insights/script.js", calendarReady);
    if (!page.hash && !page.search) {
      load("/_vercel/speed-insights/script.js");
    }
  }

  try { initMeasurement(); } catch {} // Optional measurement cannot block navigation.

  const PAGES = [
    ["Start Here placement", "/start-here", "start placement route first session weak domains"],
    ["Today plan", "/today", "daily learn recall simulate plan prove timer"],
    ["Sail Day run sheet", "/sail-day", "dock to dock weather vessel float plan crew briefing debrief"],
    ["Sail Day simulator", "/sail-day-simulator", "dock to dock scenario exam weather vessel crew traffic incident return debrief"],
    ["Learning map", "/learning-map", "curriculum atlas module gap finder progress"],
    ["Search topics", "/search", "topic finder site search lessons games tests"],
    ["Readiness dashboard", "/readiness", "progress score recommended next actions"],
    ["Adaptive learning plan", "/course-plan", "route daily review skipper brief"],
    ["Progress backup", "/progress", "export restore local storage backup"],
    ["Study guide", "/study-guide", "lesson book chapters recall checks proof tasks"],
    ["Practice tests", "/practice-tests", "written test bank daily challenge certification rehearsal"],
    ["Daily mixed drill", "/daily-drill", "ten prompt retrieval practice weak focus"],
    ["Flashcards", "/flashcards", "spaced review typed recall sprint"],
    ["Exam cram sheet", "/exam-cram", "personalized final review printable"],
    ["Cockpit cards", "/cockpit-cards", "quick reference recall deck"],
    ["Simulator", "/simulator", "missions instructor mode traffic watch call sprint maneuver reps"],
    ["Skipper challenge", "/skipper-challenge", "mixed visual capstone decisions"],
    ["Checkride simulator", "/checkride", "oral board mock checkride prompts"],
    ["Final sail trainer", "/final-sail", "integrated dock to dock practical checkoff"],
    ["Standards audit", "/standards-audit", "ASA 101 evidence board instructor verified"],
    ["Instructor packet", "/instructor-packet", "printable handoff proof ledger"],
    ["Weak-area coach", "/weak-areas", "repair sprints missed topics drill queue"],
    ["Practical skills", "/practical-skills", "passport skills on water assessment"],
    ["Drill library", "/drill-library", "on water queue practiced drills"],
    ["Practice session", "/practice-session", "guided sail plan cockpit timers rapid cycle reps"],
    ["Go/no-go lab", "/go-no-go", "weather crew vessel route skipper decision"],
    ["Personal minimums", "/personal-minimums", "wind gust advisory thunder daylight limit card"],
    ["Departure and return", "/departure-return", "cast off return secure mooring pickup go around"],
    ["Vessel, PFD, and rig check", "/vessel-check#rigDeckCheckoff", "PFD gear required equipment rig deck inspection"],
    ["Safety trainer", "/safety", "PFD VDS legal exposure cold water emergency"],
    ["Crew overboard", "/crew-overboard", "COB quick stop figure eight recovery checkoff"],
    ["Crew briefing", "/crew-briefing", "pre departure script PFD movement boom roles"],
    ["Crew roles", "/crew-roles", "role rotation cockpit calls response checkoff"],
    ["Float plan", "/float-plan", "shore contact route risk return time"],
    ["Weather guide", "/weather", "marine forecast brief NWS NOAA red flags"],
    ["Weather trainer", "/weather-trainer", "timeline sky water watch forecast decoder"],
    ["VHF radio", "/vhf-radio", "Mayday Pan Pan Securite channel 16 radio check"],
    ["Points of sail", "/points-of-sail#courseCheckoff", "close hauled reach run course holding"],
    ["Sail trim", "/sail-trim#telltaleCheckoff", "telltales traveler vang reef depower"],
    ["Rigging and sail handling", "/rigging-sail-handling#winchSafetyCheckoff", "halyards sheets winch loaded line hoist"],
    ["Helm commands", "/helm-commands", "ready about helms alee jibe ho cadence"],
    ["Maneuvers", "/maneuvers#jibeSafety", "tack jibe irons heave to closed course"],
    ["Reefing and heavy weather", "/reefing-heavy-weather#reefCheckoff", "reef early heave to squall lee shore"],
    ["Right of way", "/right-of-way", "port starboard windward leeward overtaking"],
    ["Rules road game", "/rules-road-game", "collision bearing drift safe speed Rule 6 7 8"],
    ["Navigation aids", "/navigation-aids#pilotageCheckoff", "red right returning cans nuns dayboards pilotage"],
    ["Navigation lights", "/navigation-lights", "red green white anchor fog night watch"],
    ["Sound signals", "/sound-signals", "one two three five short prolonged fog"],
    ["Chartwork", "/chartwork", "nautical miles bearings symbols route planning"],
    ["Tides and currents", "/tides-currents", "depth current set drift tide window"],
    ["Docking and anchoring", "/docking-anchoring", "spring lines fenders mooring anchor set watch"],
    ["Auxiliary power", "/auxiliary-power#powerApproachCheckoff", "engine start fueling prop power approach COB"],
    ["Boat systems", "/boat-systems", "battery bilge seacock fuel cooling head shore power"],
    ["Boat parts", "/boat-parts", "hull rig sails control lines deck hardware"],
    ["Knots", "/knots", "bowline cleat hitch figure eight clove reef knot"],
    ["Sailing terms", "/sailing-terms", "glossary vocabulary hotspot quiz"],
    ["Mistake clinic", "/mistake-clinic", "failed tack overtrim docking anchor fuel smell"],
    ["Gear, gloves, foulies, and PFDs", "/gear", "gloves foulies PFD shoes dry bag packing list"],
    ["Community, podcasts, and forums", "/community", "schools crew finder podcasts forums Reddit"],
    ["Boat buying", "/boat-buying", "first sailboat listing triage survey sea trial budget"],
    ["Certification path", "/certification-path", "ASA 103 104 105 114 US Sailing next course"],
    ["Resources", "/resources", "official sources weather gear forums boat marketplaces"],
    ["Checklist", "/checklist", "40 item ASA 101 standards coverage"],
    ["FAQ", "/faq", "course difficulty pass score what to bring"]
  ].map(function (page) {
    return { title: page[0], url: page[1], text: page.join(" ").toLowerCase() };
  });

  function make(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function scorePage(page, words) {
    if (!words.length) return 1;
    return words.reduce(function (sum, word) {
      return sum + (page.title.toLowerCase().includes(word) ? 4 : 0) + (page.text.includes(word) ? 1 : 0);
    }, 0);
  }

  function initSkipLink() {
    const main = document.querySelector("main");
    if (!main) return;
    if (!main.id) main.id = "maincontent";
    if (!main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1");
    if (!document.querySelector(".skip-link")) {
      const skip = make("a", "skip-link", "Skip to content");
      skip.href = "#" + main.id;
      skip.addEventListener("click", function () {
        window.setTimeout(function () {
          main.focus({ preventScroll: true });
        }, 0);
      });
      document.body.insertBefore(skip, document.body.firstChild);
    }
  }

  function initJumpSearch() {
    const nav = document.querySelector(".nav") || document.querySelector("header nav");
    if (!nav || nav.querySelector(".site-jump")) return;

    const form = make("form", "site-jump");
    form.setAttribute("role", "search");
    form.setAttribute("aria-label", "Quick jump");

    const input = make("input", "site-jump-input");
    input.type = "search";
    input.placeholder = "Find skill";
    input.autocomplete = "off";
    input.setAttribute("aria-label", "Find a Sailing Trainer page");
    input.setAttribute("aria-controls", "siteJumpResults");
    input.setAttribute("aria-expanded", "false");

    const results = make("div", "site-jump-results");
    results.id = "siteJumpResults";
    results.setAttribute("role", "listbox");
    results.hidden = true;

    form.append(input, results);
    nav.appendChild(form);

    function matches() {
      const words = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      if (!words.length) return PAGES.slice(0, 8);
      return PAGES
        .map(function (page) {
          return Object.assign({ score: scorePage(page, words) }, page);
        })
        .filter(function (page) {
          return !words.length || page.score > 0;
        })
        .sort(function (a, b) {
          return b.score - a.score || a.title.localeCompare(b.title);
        })
        .slice(0, 8);
    }

    function closeResults() {
      results.hidden = true;
      input.setAttribute("aria-expanded", "false");
    }

    function openResults() {
      const rows = matches();
      results.innerHTML = rows.map(function (page) {
        return "<a class=\"site-jump-result\" role=\"option\" href=\"" + page.url + "\">" +
          "<span>" + page.title + "</span><small>" + page.url + "</small></a>";
      }).join("");
      results.hidden = rows.length === 0;
      input.setAttribute("aria-expanded", String(!results.hidden));
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!input.value.trim()) {
        window.location.href = "/search";
        return;
      }
      const first = matches()[0];
      if (first) {
        if (window.sailingAction) try { window.sailingAction("site_quick_jump"); } catch {}
        window.location.href = first.url;
      }
    });

    input.addEventListener("focus", openResults);
    input.addEventListener("input", openResults);
    input.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        input.value = "";
        closeResults();
      } else if (event.key === "ArrowDown") {
        const first = results.querySelector("a");
        if (first) {
          event.preventDefault();
          first.focus();
        }
      }
    });
    results.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        event.preventDefault();
        input.focus();
        closeResults();
      }
    });
    results.addEventListener("click", function (event) {
      const link = event.target.closest("a");
      if (link && window.sailingAction) try { window.sailingAction("site_quick_jump"); } catch {}
    });
    input.addEventListener("blur", function () {
      window.setTimeout(function () {
        if (!form.contains(document.activeElement)) closeResults();
      }, 120);
    });
    results.addEventListener("focusout", function () {
      window.setTimeout(function () {
        if (!form.contains(document.activeElement)) closeResults();
      }, 120);
    });
  }

  // Delegate so dynamically generated gear and resource links count too.
  function trackAmazonClick(event) {
    if (event.defaultPrevented || typeof window.sailingAction !== "function") return;
    if (event.button !== (event.type === "auxclick" ? 1 : 0)) return;
    const link = event.target.closest?.("a[href]");
    if (link?.origin !== "https://www.amazon.com" || link.pathname !== "/s" || !new URL(link.href).searchParams.has("k")) return;
    window.sailingAction("amazon_link_click");
  }

  function init() {
    document.addEventListener("click", trackAmazonClick);
    document.addEventListener("auxclick", trackAmazonClick);
    initSkipLink();
    initJumpSearch();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
