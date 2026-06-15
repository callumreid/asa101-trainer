const base = (process.argv[2] || "https://sailingtrainer.com").replace(/\/$/, "");

const pageChecks = [
  ["/", ["routePanel", "Training cockpit", "Complete ASA 101 in balanced reps", "real-world setup coaching", "realWorldSetupSnapshot", "Real-world setup", "Real world", "Sail day", "/sail-day", "Sail Day run sheet", "Today plan", "/today", "todayPlanSnapshot", "Build today's ASA 101 plan", "navigationAidsSnapshot", "maneuverProofSnapshot", "Rules / nav", "Pilotage", "/navigation-aids#pilotageCheckoff", "Closed course", "/maneuvers#closedCourse", "Gear", "/gear", "Build class kit plan", "Resources", "/resources", "Save a resource quest", "Community", "/community", "Save a crew/community plan", "coachPanel", "Next best action", "dailyTestSnapshot", "Daily check", "Do today's 10-question sail check", "Weak written topic", "stationFilter", "Filter stations by topic", "stationGrid", "Run Start Here placement", "Start here", "/start-here", "Go/no-go skipper lab", "/go-no-go", "Personal operating limits", "/personal-minimums", "Departure", "/departure-return", "Departure and return", "Queue focused on-water drills", "Drills", "/drill-library", "Crew roles", "/crew-roles", "Standards", "/standards-audit", "Packet", "/instructor-packet", "Weak coach", "/weak-areas", "Skipper challenge", "/skipper-challenge", "Build an on-water practice session", "Practice sail", "/practice-session", "Lesson / plan", "/study-guide", "Cockpit cards", "/cockpit-cards", "Vessel safety check", "/vessel-check", "Simulator", "/_vercel/insights/script.js", "/_vercel/speed-insights/script.js"]],
  ["/sail-day", ["ASA 101 sail day run sheet", "asa101.sailDay.v1", "Build run sheet", "Save run sheet", "Copy sheet", "Queue open drills", "Save debrief to logbook", "Progress inputs", "Dock-to-dock sheet", "Critical open", "Personal minimums", "asa101.personalMinimums.v1", "Set personal operating limits", "Pressure-test personal operating limits", "asa101.departureReturn.v1", "Run departure sequence", "Departure/return", "sail_day_sheet_built", "sail_day_drills_queued", "USCG federal requirements guide", "USCG Auxiliary vessel safety checks", "NWS marine weather safety", "/_vercel/insights/script.js", "/_vercel/speed-insights/script.js"]],
  ["/sail-day-simulator", ["ASA 101 sail day simulator", "asa101.sailDaySim.v1", "Scenario bridge", "Start scenario", "Start weak replay", "Weak-call replay", "Gate review", "reviewRuns", "latestReview", "Queue weak drills", "Save latest to logbook", "Gate timeline", "Protected morning class sail", "Fog and ferry traffic return", "Fuel smell and cooling-water no-start", "Lee shore squall and tired crew", "proper lookout", "fuel vapor", "Return window", "USCG 2024 accident statistics", "Retrieval practice evidence", "sail_day_sim_completed", "sail_day_sim_weak_replay_started", "sail_day_sim_drills_queued", "/_vercel/insights/script.js", "/_vercel/speed-insights/script.js"]],
  ["/readiness", ["Sail Day scenario simulator", "sailDaySimStats", "asa101.sailDaySim.v1", "Repair Sail Day scenario calls", "Run Sail Day scenario simulator"]],
  ["/course-plan", ["Sail Day scenario simulator", "asa101.sailDaySim.v1", "sailDaySimRuns", "sail-day-sim-repair", "Run a Sail Day scenario exam"]],
  ["/exam-cram", ["Sail Day scenario simulator", "sailDaySimStats", "Dock-to-dock scenario exam", "Repair Sail Day scenario"]],
  ["/weak-areas", ["Sail Day scenario simulator", "collectSailDaySimWeak", "collectSailDaySimRuns", "sail-day-sim-below-85"]],
  ["/today", ["ASA 101 today plan", "asa101.todayPlan.v1", "Generate today plan", "Save today plan", "Queue drills", "Save to logbook", "Focus timer", "today_plan_generated", "today_plan_saved", "today_plan_drills_queued", "Retrieval Practice guide", "Nielsen Norman Group progressive disclosure", "American Sailing ASA 101 certification standards PDF", "/_vercel/insights/script.js", "/_vercel/speed-insights/script.js"]],
  ["/start-here", ["ASA 101 start here", "asa101.startHere.v1", "Placement", "domainRatings", "Build route", "Save placement", "Queue starter drills", "Save to logbook", "Generated route", "start_here_route_built", "American Sailing ASA 101 certification standards PDF", "Nielsen Norman Group"]],
  ["/go-no-go", ["ASA 101 go/no-go skipper lab", "asa101.goNoGo.v1", "Start decision lab", "SCENARIOS", "Go with reef", "Stay docked", "Fix first", "Turn back", "Queue weak decisions", "Save latest to logbook", "go_no_go_run_completed", "American Sailing ASA 101 certification standards PDF", "US Sailing Basic Keelboat", "NOAA marine weather warnings"]],
  ["/personal-minimums", ["ASA 101 personal operating limits", "asa101.personalMinimums.v1", "Build limit card", "Save limits", "Copy card", "Queue repairs", "Save to logbook", "Pressure-test the card", "Start pressure test", "Small Craft Advisory", "NWS safe boating marine forecast guidance", "USCG federal recreational boat requirements"]],
  ["/departure-return", ["ASA 101 departure", "asa101.departureReturn.v1", "Start sequence drill", "Grade sequence", "Queue weak steps", "Return and secure checkoff", "returnSecureCheckoff", "checkoffWeak", "Save return/secure checkoff", "Save checkoff to logbook", "Save latest to logbook", "Side-tie departure with crosswind", "Mooring departure and pickup", "go-around", "US Sailing Basic Keelboat", "USCG federal requirements guide"]],
  ["/simulator", ["Assessment", "all six missions", "asa101.simulator.v1", "Mission briefing", "briefingBox", "Briefing", "Debrief", "debriefActions", "Queue debrief drills", "drillQueueSaves", "Run replay coach", "replayCoachBox", "replayRuns", "replayWeak", "replayQueueSaves", "Queue replay drills", "Save replay to logbook", "simulator_replay_drills_queued", "Mission knowledge check", "knowledgeCheck", "debriefChecks", "debriefWeak", "Mission transfer check", "transferCheckBox", "transferRuns", "transferWeak", "saveTransferCheck", "Queue transfer drill", "Save transfer to logbook", "simulator_transfer_check_saved", "Skipper skill passport", "startWeakestMission", "assessmentSummary", "Skipper call sprint", "callSprintRunBox", "callSprints", "callSprintWeak", "call-sprint drill queue saves", "Start call sprint", "Queue weak calls", "Save sprint to logbook", "simulator_call_sprint_completed", "simulator_call_sprint_drills_queued", "Instructor mode", "instructorRuns", "instructorWeak", "Start instructor mode", "Finish gate exam", "Queue weak gates", "Save exam to logbook", "simulator_instructor_started", "simulator_instructor_completed", "Traffic watch lab", "watchRunBox", "watchRuns", "watchWeak", "proper lookout", "CPA", "startTrafficWatchLab", "promptTrafficWatch", "finishTrafficWatchLab", "queueTrafficWatchDrill", "Save watch", "simulator_traffic_watch_completed", "Underway incident injects", "incidentRunBox", "incidentRuns", "incidentWeak", "startIncidentInjects", "queueIncidentDrills", "saveIncidentRunToLogbook", "simulator_incident_completed", "Custom challenge builder", "buildCustomChallenge", "startCustomChallenge", "customRuns", "customWeak", "queueLatestCustomChallenge", "Save challenge", "Sim maneuver reps", "maneuverRunBox", "Start maneuver rep", "Grade rep", "maneuverRuns", "maneuverWeak", "queueLatestManeuverDrill", "Save rep to logbook", "simulator_maneuver_completed", "Telltales", "VMG", "Leeway", "Gates", "Traffic", "moving traffic contacts", "closest-point", "Course gates", "Crab for current", "Route, current, and return window", "current set and drift", "return window", "float-plan update", "Sail forces coach", "performanceCoach", "trim-fit", "control-margin", "drive/current/mark vectors", "Sandbox controls", "Reset trail", "Auto sail", "keyboard controls", "Decision review", "decisionWeak", "Review weak simulator decisions", "Save to logbook"]],
  ["/checkride", ["Checkride", "Progress-aware mock checkride", "Build balanced mock", "Focus weak evidence", "Queue weak stations", "Save mock to logbook", "mockRuns", "sendMockWeakToDrills", "Scenario skipper oral board", "Protected morning board", "oralBoards", "oralBoardWeak", "Queue oral-board repairs", "Save oral board to logbook", "Timed oral answer lab", "Save oral rep", "asa101.checkride.v1", "Save to logbook"]],
  ["/standards-audit", ["ASA 101 standards evidence audit", "asa101.standardsAudit.v1", "Standards tracked", "Instructor verified", "Practical passport", "Practical passport evidence", "RUN_EVIDENCE_FIELDS", "return/secure checkoff", "pilotageRuns", "jibeSafetyRuns", "courseRuns", "responseRuns", "anchorCheckoffRuns", "reefCheckoffRuns", "closedCourseRuns", "checkoffs", "checkoffRuns", "rigCheckRuns", "rig/deck checkoff", "exposureRuns", "exposure hazard checkoff", "aftercareRuns", "cold-water aftercare checkoff", "powerApproachRuns", "power approach checkoff", "powerCobRuns", "power-assisted COB pickup checkoff", "secureRuns", "methodRuns", "practicalPassportSummary", "asa101.practicalSkills.v1", "Send top gaps to drill library", "Save audit to logbook", "American Sailing ASA 101 certification standards PDF"]],
  ["/instructor-packet", ["ASA 101 instructor packet", "asa101.instructorPacket.v1", "Instructor handoff preview", "Copy packet", "Save packet snapshot", "Standards ready", "Practical passport", "Proof ledger", "Practical proof ledger", "proofRows", "asa101.pointsOfSail.v1", "Points-of-sail course-holding checkoff", "courseRuns", "asa101.departureReturn.v1", "Return and secure checkoff", "checkoffs", "asa101.navigationAids.v1", "pilotageRuns", "Jibe safety lab", "jibeSafetyRuns", "Crew-response checkoff", "responseRuns", "Anchor set/watch checkoff", "anchorCheckoffRuns", "Reefing/heave-to checkoff", "reefCheckoffRuns", "closedCourseRuns", "asa101.vesselCheck.v1", "rigCheckRuns", "Rig and deck inspection checkoff", "checkoffRuns", "Exposure and electrical hazard checkoff", "exposureRuns", "Cold-water rescue aftercare checkoff", "aftercareRuns", "vdsRuns", "fuelingRuns", "propRuns", "Power approach checkoff", "powerApproachRuns", "Power-assisted COB pickup checkoff", "powerCobRuns", "secureRuns", "methodRuns", "instructorRuns", "guidedRuns", "Practical skill passport", "practicalStats", "asa101.practicalSkills.v1", "certRuns", "cert rehearsal", "certification rehearsal"]],
  ["/weak-areas", ["ASA 101 weak-area coach", "asa101.weakCoach.v1", "Repair sprint", "Start repair sprint", "Finish sprint", "sendSprintWeakToDrills", "Repair plan preview", "Send top repairs to drill library", "Save repair plan", "Practice-session rapid cycles", "collectPracticeSessionWeak", "Simulator replay habits", "Simulator instructor gates", "Simulator traffic watch calls", "Simulator incident injects", "Simulator transfer checks", "Simulator maneuver reps", "Custom simulator challenges", "Rig and deck inspection checkoff", "rigCheckWeak", "vessel-rig-check", "Return and secure checkoff", "checkoffWeak", "departure-return-checkoff", "Power approach checkoff", "powerApproachWeak", "aux-power-approach", "Power-assisted COB pickup", "powerCobWeak", "aux-power-cob", "Accident chain breaker", "chainWeak", "chainRuns", "safety-chain", "Exposure hazard checkoff", "exposureWeak", "exposureRuns", "Cold-water aftercare checkoff", "aftercareWeak", "safety-aftercare", "Jibe safety lab", "Crew-response checkoff", "responseWeak", "Anchor set/watch checkoff", "anchorCheckoffWeak", "anchorCheckoffRuns", "Reefing/heave-to checkoff", "reefCheckoffWeak", "reefCheckoffRuns", "collectManeuverWeak", "jibeSafetyWeak", "jibeSafetyRuns", "Rules bearing drift lab", "Rules safe speed lab", "Chart symbol scavenger", "Weather forecast timeline", "Helm command cadence lab", "callWeak", "timelineWeak", "timelineRuns", "symbolWeak", "symbolRuns", "collectSimulatorWeak", "collectSimulatorRuns", "replayWeak", "replayRuns", "instructorWeak", "instructorRuns", "watchWeak", "watchRuns", "incidentWeak", "incidentRuns", "simulator-incident", "transferWeak", "transferRuns", "bearingWeak", "bearingRuns", "speedWeak", "speedRuns", "maneuverWeak", "maneuverRuns", "customWeak", "customRuns", "RetrievalPractice.org"]],
  ["/final-sail", ["Integrated skipper scenario", "Dock-to-dock sequence game", "timelineRunBox", "TIMELINE_STEPS", "Start sequence challenge", "Save timeline to logbook", "Practical final-sail checkoff", "skillRunBox", "CHECK_TASKS", "Start practical checkoff", "Save checkoff to logbook", "asa101.finalSail.v1", "Save latest to logbook"]],
  ["/daily-drill", ["ASA 101 daily mixed skipper drill", "asa101.dailyDrill.v1", "Start daily 10", "Weak focus", "PROMPTS", "Reveal answer", "Save latest to logbook", "RetrievalPractice.org"]],
  ["/skipper-challenge", ["ASA 101 skipper challenge", "asa101.skipperChallenge.v1", "Start skipper challenge", "Challenge mode", "renderScene", "Queue missed drills", "Save latest to logbook", "American Sailing ASA 101 course page", "RetrievalPractice.org"]],
  ["/practical-skills", ["ASA 101 practical skills coach", "asa101.practicalSkills.v1", "Practical skill passport", "passportSnapshot", "startWeakestPhase", "Send needs-reps to drill library", "Save passport to logbook", "practical_passport_logbook", "Got it"]],
  ["/drill-library", ["ASA 101 sailing drill library", "asa101.drillLibrary.v1", "Saved practice queue", "Queue drill", "Mark practiced", "Send queue to practice session", "American Sailing - ASA 101"]],
  ["/practice-session", ["On-water practice session builder", "asa101.practiceSession.v1", "Queued drills", "Role plan", "Guided practice run", "Cockpit timer", "Start block timer", "Mark timed rep", "timedBlocks", "Rapid-cycle rep", "try/fix/prove", "rapidCycles", "rapidWeak", "queueRapidCycleRepairs", "Queue rapid-cycle repairs", "practice_session_rapid_repairs_queued", "Clean", "Needs reps", "Finish guided run", "guidedRuns", "Dock-to-dock safety gates", "Generated drill blocks", "Drill library", "Crew roles", "Save session plan", "Mark session complete", "Save to logbook", "American Sailing - ASA 101", "University of Minnesota CEI", "NCBI Bookshelf"]],
  ["/crew-roles", ["ASA 101 crew role rotation board", "Cockpit call-and-response simulator", "Crew-response checkoff", "responseRunBox", "responseBestBox", "responseRuns", "responseWeak", "Queue weak response drills", "asa101.crewRoles.v1", "Role rotation plan", "Role scripts", "Save role plan", "Send to practice session", "American Sailing - ASA 101"]],
  ["/course-plan", ["Adaptive study route", "Sail Day run sheet", "asa101.sailDay.v1", "sail-day-build", "Build a Sail Day run sheet", "sail-day-critical", "Close Sail Day critical items", "Today plan", "asa101.todayPlan.v1", "today-plan-build", "Build today's ASA 101 plan", "today-plan-continue", "Continue today's training plan", "Start Here placement", "asa101.startHere.v1", "start-here-placement", "Work Start Here weak domains", "personal operating limits", "asa101.personalMinimums.v1", "Build personal operating limits", "Tighten personal operating limits", "personal-minimums-build", "go/no-go skipper decisions", "asa101.goNoGo.v1", "Run a go/no-go decision lab", "go-no-go-baseline", "Repair go/no-go skipper calls", "asa101.departureReturn.v1", "departureRuns", "departureWeak", "departure-return-baseline", "Run departure and return sequence", "Today&apos;s review queue", "Daily skipper brief", "saveSkipperBrief", "Save brief to logbook", "daily-skipper-brief", "daily-test", "dailyTestSnapshot", "dailyReviewStage", "asa101.dailyReview.v1", "savedRouteSnapshot", "certRuns", "certPassed", "cert-rehearsal", "Run a 100-question certification rehearsal", "Repair certification rehearsal misses", "written-overconfidence", "Repair overconfident written misses", "asa101.lessonBook.v1", "asa101.drillLibrary.v1", "asa101.practiceSession.v1", "practiceSessionTimedBlocks", "guided-practice-timer", "asa101.weakCoach.v1", "checkrideOralBoards", "oral-board-repair", "Run one skipper oral board", "checkrideMockRuns", "mock-checkride-repair", "simReplayRuns", "simReplayWeak", "simulator-replay-repair", "Review simulator replay coach", "simWatchRuns", "simWatchWeak", "simTransferRuns", "simTransferWeak", "simulator-transfer-repair", "Save a simulator transfer check", "Traffic watch lab", "Save one traffic-watch lab", "simManeuverRuns", "simManeuverWeak", "simCustomRuns", "simCustomWeak", "simulator-custom-repair", "Repair custom simulator challenge", "Repeat simulator maneuver reps", "maneuverJibeSafetyRuns", "maneuverJibeSafetyWeak", "Run the jibe safety lab", "crewResponseRuns", "crewResponseWeak", "Save a crew-response checkoff", "Repair crew-response checkoff", "dockingAnchorCheckoffRuns", "dockingAnchorCheckoffWeak", "Save an anchor set/watch checkoff", "docking-anchor-checkoff", "reefCheckoffRuns", "reefCheckoffWeak", "Save a reefing/heave-to checkoff", "reefing-checkoff", "chartSymbolRuns", "chartSymbolWeak", "Add a chart-symbol baseline", "Repair chart-symbol recognition", "weatherTimelineRuns", "weatherTimelineWeak", "Run a forecast timeline lab", "Repair forecast timeline calls", "helmCallRuns", "helmCallWeak", "Run a helm command cadence lab", "Repair helm command cadence", "chainRuns", "chainWeak", "Run the accident-chain breaker", "Repair accident-chain factors", "safety-chain", "exposureRuns", "exposureWeak", "Repair exposure hazard gates", "Save an exposure and electrical hazard checkoff", "Run one exposure hazard checkoff", "safety-exposure", "aftercareRuns", "aftercareWeak", "Save a cold-water aftercare checkoff", "Run one cold-water aftercare checkoff", "safety-aftercare", "asa101.skipperChallenge.v1", "Work the lesson-book spine", "Queue focused on-water drills", "drill-library-queue", "Run the guided practice coach", "guided-practice-run", "weak-coach-sprint-start", "Run a weak-area repair sprint", "Run the mixed skipper challenge", "Plan one on-water practice sail", "practice-session-plan", "lesson-book-next", "Suggested route", "vessel-check-baseline", "Review dockside vessel-check misses", "weather-brief", "Build one live forecast brief", "Practice legal safety calls", "safety-legal", "legalRuns", "Run one legal readiness drill", "simulator-decision-review", "weak simulator skipper decisions"]],
  ["/course-plan", ["practiceSessionRapidCycles", "practiceSessionRapidWeak", "rapid-practice-cycle", "Repair rapid-cycle practice blocks", "Run one rapid-cycle practice rep"]],
  ["/course-plan", ["simIncidentRuns", "simIncidentWeak", "simulator-incident-repair", "Add underway incident injects", "Save one incident-inject run"]],
  ["/study-guide", ["ASA 101 lesson book", "Lesson progress", "Recall checks", "Chapter recall check", "answerCheck", "asa101.lessonBook.v1", "Mark read", "Mark proved", "Source map", "Save lesson plan to logbook"]],
  ["/cockpit-cards", ["ASA 101 cockpit quick reference cards", "Cockpit recall drill", "asa101.cockpitCards.v1", "Tack command sequence", "VHF emergency shape", "Save drill to logbook"]],
  ["/certification-path", ["Sailing certification path planner", "ASA 103", "ASA 104", "ASA 105", "ASA 114", "US Sailing", "asa101.pathPlanner.v1", "Next-course readiness check", "Copy school questions"]],
  ["/practice-tests", ["Bank size", "Daily 10-question challenge", "startDailyChallenge", "Daily streak", "Adaptive mastery", "100-question certification rehearsal", "startCertificationRehearsal", "Standards oral board", "startStandardsOral", "STANDARD_SCENARIO_INDEXES", "standards oral board", "360-question", "Cert reps", "certRuns", "CERT_BLUEPRINT", "Exam debrief coach", "Confidence calibration", "calibrationReview", "setConfidence", "overconfident", "Teach-back repairs", "teachbackNotebook", "saveTeachback", "asa101.testSessions.v1.teachbacks", "Source-backed bank blueprint", "CATEGORY_BLUEPRINT", "NOAA marine warnings", "USCG Navigation Rules", "CATEGORY_GUIDES", "Save exam debrief plan", "answer coaching", "Timed 50-minute exam", "Missed-question notebook", "missedNotebook", "Special Marine Warning", "Gale Warning", "Closest point of approach", "gasoline smell", "Weather", "Practical", "asa101.weak.v1", "asa101.testSessions.v1", "Save latest to logbook"]],
  ["/flashcards", ["Category mastery", "Typed recall sprint", "asa101.flashRecall.v1", "startRecallSprint", "recallWeak", "Hard", "Easy"]],
  ["/points-of-sail", ["Saved wind-angle lab", "Wind shift and layline game", "Course-holding checkoff", "courseRunBox", "courseRuns", "courseWeak", "Queue weak course drills", "asa101.pointsOfSail.v1", "Save shift run to logbook", "Save course checkoff to logbook", "Save latest to logbook"]],
  ["/right-of-way", ["Saved stand-on/give-way trainer", "asa101.rightOfWay.v1", "Save latest to logbook"]],
  ["/boat-parts", ["Saved boat-parts mastery", "asa101.boatParts.v1", "Save latest to logbook"]],
  ["/rigging-sail-handling", ["Saved rigging and sail-handling trainer", "asa101.rigging.v1", "Winch and line-handling cockpit lab", "handlingRuns", "Start cockpit lab", "rigging_handling_lab_saved", "Sequence builder", "Winch and loaded-line safety checkoff", "WINCH_SAFETY_CHECKOFFS", "winchSafetyRuns", "winchSafetyWeak", "Save winch safety checkoff", "Queue winch repairs", "Save winch checkoff to logbook", "rigging-winch-safety", "Save latest to logbook"]],
  ["/readiness", ["winch safety checkoffs", "winchSafetyWeak", "Repair winch safety gates"]],
  ["/exam-cram", ["winch safety checkoffs", "winchSafetyBest", "Drill winch safety checkoff"]],
  ["/course-plan", ["riggingWinchSafetyRuns", "riggingWinchSafetyWeak", "Repair winch and loaded-line gates", "Save one winch safety checkoff", "winch-safety-checkoff"]],
  ["/weak-areas", ["Winch and loaded-line safety checkoff", "winchSafetyWeak", "rigging-winch-safety"]],
  ["/standards-audit", ["winchSafetyRuns", "winch safety checkoff"]],
  ["/instructor-packet", ["Winch and loaded-line safety checkoff", "winchSafetyRuns"]],
  ["/learning-map", ["winchSafetyRuns", "winch safety checkoffs"]],
  ["/sail-trim", ["Saved sail-trim mastery", "Telltale trim lab", "Telltale diagnosis checkoff", "TELLTALE_CHECKOFFS", "trimLabRunBox", "telltaleRunBox", "telltaleRuns", "telltaleWeak", "asa101.sailTrim.v1", "Save trim lab run", "Save telltale checkoff", "Queue telltale repairs", "Save telltale to logbook", "Save latest to logbook"]],
  ["/readiness", ["telltale checkoffs", "weak trim/telltale", "Repair telltale checkoff weak gate"]],
  ["/exam-cram", ["telltale checkoff best", "Drill telltale checkoff"]],
  ["/course-plan", ["telltaleRuns", "telltaleWeak", "Repair telltale diagnosis gates", "Save a telltale diagnosis checkoff", "telltale-checkoff"]],
  ["/weak-areas", ["Telltale diagnosis checkoff", "telltaleWeak", "sail-trim-telltale"]],
  ["/standards-audit", ["telltaleRuns", "telltale diagnosis checkoff"]],
  ["/instructor-packet", ["Telltale diagnosis checkoff", "telltaleRuns"]],
  ["/learning-map", ["Telltale diagnosis checkoffs", "telltaleRuns"]],
  ["/reefing-heavy-weather", ["Saved reefing mastery", "Heavy-weather tactics simulator", "tacticRunBox", "asa101.reefingHeavy.v1", "Reefing and heave-to checkoff", "reefCheckoffRuns", "reefCheckoffWeak", "reefCheckoffViz", "First reef", "Heave-to pause", "Shake out / return", "Queue weak reef checks", "Save reef checkoff", "reef_checkoff_saved", "reef_checkoff_drills_queued", "Reef plan lab", "Sequence builder", "Save latest to logbook"]],
  ["/maneuvers", ["Saved maneuver decision drill", "Close-quarters control lab", "Back-and-fill course", "back-fill-obstacle", "Call obstacle margin", "Back and fill", "weak control mistakes", "Maneuver sequence trainer", "sequenceViz", "Save sequence run", "Jibe safety lab", "jibeSafetyViz", "jibeSafetyRuns", "jibeSafetyWeak", "Planned light-air jibe", "Building wind choice", "By-the-lee warning", "Queue weak jibes", "Save jibe lab", "jibe_safety_saved", "jibe_safety_drills_queued", "Closed-course under-sail checkoff", "closedCourseViz", "closedCourseRuns", "Queue weak controls", "Save checkoff", "asa101.maneuvers.v1", "controlStage", "Save latest to logbook"]],
  ["/knots", ["Saved knot mastery", "Instructor-style knot checkoff station", "checkoffRuns", "checkoffRunBox", "Save checkoff to logbook", "asa101.knotLab.v1", "Save latest to logbook"]],
  ["/docking-anchoring", ["Saved docking and anchoring mastery", "Close-quarters docking simulator", "Dockline and fender setup lab", "secureRuns", "secureRunBox", "Save secure run to logbook", "Harbor departure and return simulator", "Mooring pickup simulator", "Anchor swing and drag simulator", "Anchor set and drag-watch checkoff", "anchorCheckoffRuns", "anchorCheckoffWeak", "anchorCheckoffViz", "Planned lunch stop", "Wind shift watch", "Dragging response", "Queue weak anchor checks", "Save anchor checkoff", "anchor_checkoff_saved", "anchor_checkoff_drills_queued", "asa101.dockingAnchoring.v1", "simRunBox", "harborRunBox", "mooringRunBox", "anchorRunBox", "anchorCheckoffRunBox", "Save mooring run", "Save anchor run", "Save latest to logbook"]],
  ["/auxiliary-power", ["Auxiliary power trainer", "Engine and departure checklist", "Fueling sequence checkoff", "fuelingRuns", "Prop and cut-off safety checkoff", "propRuns", "Power approach checkoff", "powerApproachRuns", "powerApproachWeak", "powerApproachCheckoff", "Save power approach checkoff", "Queue weak approaches", "Power-assisted COB pickup checkoff", "powerCobRuns", "powerCobWeak", "powerCobCheckoff", "Save power COB checkoff", "Queue weak COB pickup gates", "Engine diagnostic simulator", "diagnosticRuns", "Throttle and shift sequence lab", "asa101.auxPower.v1", "Save prop safety checkoff", "Save fueling checkoff", "Save latest to logbook"]],
  ["/boat-systems", ["Sailboat systems trainer", "Cruising-boat systems walk-through", "Troubleshooting decision drill", "Visual systems fault board", "faultRuns", "Systems briefing builder", "asa101.boatSystems.v1", "Save latest to logbook"]],
  ["/safety", ["Saved pre-departure safety check", "Skipper legal readiness lab", "Start legal readiness drill", "LEGAL_Q", "legalRuns", "Accident chain breaker", "CHAIN_Q", "chainRuns", "chainWeak", "chainQueueSaves", "queueChainWeak", "Save chain run to logbook", "U.S. Coast Guard - 2024 Recreational Boating Statistics", "Exposure and electrical hazard checkoff", "EXPOSURE_SCENARIOS", "exposureRuns", "exposureWeak", "Save exposure hazard checkoff", "Queue hazard repairs", "Cold-water rescue aftercare checkoff", "AFTERCARE_SCENARIOS", "aftercareRuns", "aftercareWeak", "Save aftercare checkoff", "Queue aftercare repairs", "National Weather Service - Cold Water Hazards and Safety", "U.S. Coast Guard - Cold Water Survival and Hypothermia", "National Weather Service - Safe Boating and Thunderstorms", "Visual distress signal checkoff", "VDS_SCENARIOS", "vdsRuns", "Save VDS checkoff", "Emergency response sequence lab", "Run the vessel safety check", "EMERGENCY_SCENARIOS", "asa101.safety.v1", "Save latest to logbook", "U.S. Coast Guard - Recreational Boating Accident Reporting", "eCFR - 33 CFR Part 95", "BoatUS Foundation - Visual Distress Signals"]],
  ["/float-plan", ["Saved day-sail planning checklist", "Visual route-risk simulator", "asa101.floatplan.v1", "routeRunBox", "Trip planning lab", "Save route run", "Save latest to logbook"]],
  ["/crew-briefing", ["Saved briefing rehearsal", "asa101.crewBrief.v1", "Save briefing to logbook"]],
  ["/helm-commands", ["Command sequence lab", "Command cadence lab", "callScenarioSelect", "callRuns", "callWeak", "helm_command_call_lab_saved", "asa101.helmCommands.v1", "Save latest to logbook"]],
  ["/checklist", ["ASA 101 standards coverage map", "coverageAreas", "Ready domains", "Weakest area", "Vessel check"]],
  ["/readiness", ["Practical drills", "Sail Day run sheet", "sailDayStats", "asa101.sailDay.v1", "Build Sail Day run sheet", "Close Sail Day critical items", "Today plan", "todayPlanStats", "asa101.todayPlan.v1", "Build Today plan", "Continue Today plan", "Start Here placement", "startHereStats", "asa101.startHere.v1", "Run Start Here placement", "Personal operating limits", "personalMinimumStats", "asa101.personalMinimums.v1", "Build personal operating limits", "Tighten personal operating limits", "Departure and return", "departureReturnStats", "asa101.departureReturn.v1", "return/secure checkoff", "latest checkoff", "Run departure and return sequence", "Repair departure/return weak steps", "Go/no-go skipper lab", "goNoGoStats", "asa101.goNoGo.v1", "Run the go/no-go skipper lab", "Repair go/no-go skipper calls", "Daily streak", "dailyTestSnapshot", "skipperChallengeStats", "Skipper challenge", "Run the mixed skipper challenge", "Class kit", "Resource quest", "resourceQuestStats", "communityStats", "Community plan", "school call", "advice triage", "Run advice triage", "Repair advice-triage weak cues", "Build a school call sheet", "Finish school-call questions", "Save a crew/community plan", "Queue community follow-up steps", "Save a resource quest", "Recommended next actions", "Do today's 10-question retrieval check", "certRuns", "certPassed", "100-question certification rehearsal", "Retest the certification rehearsal", "standardsAuditStats", "Standards audit", "instructorPacketStats", "Instructor packet", "weakCoachStats", "Weak-area coach", "Run a weak-area repair sprint", "Repeat weak-area sprint misses", "Build a standards evidence baseline", "Build a weak-area repair plan", "Run the legal readiness drill", "legal reps", "weak legal", "accident-chain reps", "weak accident factors", "Run the accident-chain breaker", "Repair accident-chain weak factors", "chainRuns", "chainWeak", "exposure checkoffs", "weak exposure", "Run the exposure hazard checkoff", "Repair exposure hazard weak gate", "cold-water aftercare checkoffs", "weak aftercare", "Run the cold-water aftercare checkoff", "Repair cold-water aftercare weak gate", "emergency reps", "lessonBookStats", "Lesson book", "drillLibraryStats", "Drill library", "Queue focused on-water drills", "practiceSessionStats", "guidedTimedBlocks", "Use the cockpit timer", "Practice session", "guidedRuns", "Run the guided practice coach", "Build an on-water practice session", "Crew role calls", "response checkoffs", "Repair crew-response checkoff", "jibeSafetyRuns", "jibeSafetyWeak", "weak jibe call", "anchorCheckoffRuns", "anchorCheckoffWeak", "anchor set/watch checkoffs", "weak anchor checks", "reefCheckoffRuns", "reefCheckoffWeak", "reefing/heave-to checkoffs", "weak reef checks", "Repair maneuver control misses", "Run a mock checkride", "Repair mock checkride weak stations", "Repair simulator replay habits", "Review the simulator replay coach", "replayRuns", "replayWeak", "Repair simulator instructor gate misses", "Run simulator instructor mode", "Run a skipper call sprint", "Repair skipper call sprint misses", "callSprintRuns", "callWeak", "Repair helm command cadence", "instructorRuns", "instructorWeak", "Repeat weak simulator maneuver reps", "Repair custom simulator challenge", "custom challenges", "weak challenge focus", "maneuverWeak", "Advance lesson-book proof", "vesselCheckStats", "Review vessel-check weak items", "simulatorStats", "Review simulator skipper decisions", "passport save"]],
  ["/readiness", ["rapidCycles", "rapidWeak", "Run one rapid-cycle practice rep", "Repair rapid-cycle practice blocks"]],
  ["/readiness", ["incident inject runs", "weak incident call", "Run simulator incident injects", "Repair simulator incident injects"]],
  ["/learning-map", ["ASA 101 learning map", "Gap finder", "Modules mapped", "Sail Day run sheet", "asa101.sailDay.v1", "Today plan", "asa101.todayPlan.v1", "Start Here placement", "asa101.startHere.v1", "Personal operating limits", "asa101.personalMinimums.v1", "Departure and return", "asa101.departureReturn.v1", "Go/no-go skipper lab", "asa101.goNoGo.v1", "Standards evidence audit", "asa101.standardsAudit.v1", "Instructor packet", "asa101.instructorPacket.v1", "Weak-area coach", "asa101.weakCoach.v1", "Skipper challenge", "asa101.skipperChallenge.v1", "Crew role rotation", "Drill library", "drillLibrary", "Practice session builder", "practiceSession", "Vessel safety check", "Boat systems", "exposure and electrical hazard checkoffs", "cold-water aftercare checkoffs", "exposureRuns", "aftercareRuns", "Resource quest", "asa101.resourceQuest.v1", "anchorCheckoffRuns", "set/watch checkoffs", "reefCheckoffRuns", "checkoffs", "Certification path", "Practice tests", "passport save"]],
  ["/mistake-clinic", ["ASA 101 sailing mistake clinic", "asa101.mistakeClinic.v1", "Symptom finder", "Weak symptom review", "Fuel smell before start", "Save latest run to logbook"]],
  ["/vessel-check", ["ASA 101 vessel safety check", "asa101.vesselCheck.v1", "Visual dockside walk-through", "PFD and required gear checkoff", "startGearCheckoff", "gear-checkoff", "gearCheckStage", "Rig and deck inspection checkoff", "rigDeckCheckoff", "RIG_DECK_CHECKOFFS", "rigCheckRuns", "rigCheckWeak", "Save rig/deck checkoff", "Queue rig repairs", "vessel-rig-check", "Weak item review", "Fuel smell before start", "Save latest inspection to logbook"]],
  ["/progress", ["Progress backup", "asa101.sailDay.v1", "Sail Day run sheet", "asa101.todayPlan.v1", "Today training plan", "asa101.startHere.v1", "Start Here placement", "asa101.goNoGo.v1", "Go/no-go skipper decisions", "asa101.personalMinimums.v1", "Personal operating limits", "asa101.departureReturn.v1", "Departure and return sequence trainer", "asa101.checkride.v1", "asa101.skipperChallenge.v1", "asa101.standardsAudit.v1", "asa101.instructorPacket.v1", "asa101.weakCoach.v1", "asa101.finalSail.v1", "asa101.mistakeClinic.v1", "asa101.vesselCheck.v1", "asa101.pointsOfSail.v1", "asa101.rightOfWay.v1", "asa101.navigationAids.v1", "asa101.rigging.v1", "asa101.maneuvers.v1", "asa101.safety.v1", "asa101.crewBrief.v1", "asa101.crewRoles.v1", "asa101.helmCommands.v1", "asa101.sailTrim.v1", "asa101.reefingHeavy.v1", "asa101.dockingAnchoring.v1", "asa101.auxPower.v1", "asa101.boatSystems.v1", "asa101.chartwork.v1", "asa101.tidesCurrents.v1", "asa101.rulesGame.v1", "asa101.cob.v1", "asa101.boatBuying.v1", "asa101.resourceQuest.v1", "asa101.pathPlanner.v1", "asa101.lessonBook.v1", "asa101.cockpitCards.v1", "asa101.drillLibrary.v1", "asa101.practiceSession.v1", "asa101.testSessions.v1", "asa101.dailyReview.v1", "Download JSON backup"]],
  ["/exam-cram", ["Personalized final review", "cramStatusBox", "skipperChallengeStats", "Mixed skipper challenge", "100-question certification rehearsal", "Certification rehearsal retest", "certRuns", "certPassed", "legal readiness best", "accident-chain best", "weak accident factors", "Drill accident chains", "chainRuns", "chainWeak", "exposure hazard best", "cold-water aftercare best", "emergency sequence best", "sequence runs", "Lesson-book coverage", "Queued on-water drill reps", "drillLibraryStats", "Practical passport evidence", "Timed guided-practice evidence", "On-water practice-session plan", "practiceSessionStats", "guidedTimedBlocks", "Mock checkride weak stations", "Full mock checkride rehearsal", "Vessel-check weak items", "simulatorStats", "Simulator replay habits", "Simulator replay coach baseline", "replayWeak", "replayRuns", "Simulator transfer checks", "Simulator transfer check", "transferWeak", "transferRuns", "Simulator maneuver reps", "Traffic watch lab", "Traffic watch baseline", "watchWeak", "jibe safety best", "Drill jibe safety", "anchor set/watch checkoffs", "weak anchor checks", "Drill anchor set/watch", "reefing/heave-to checkoffs", "weak reef checks", "Drill reef checkoff", "Chart-symbol weak cues", "Forecast timeline decisions", "timelineWeak", "timelineRuns", "Helm command cadence misses", "callWeak", "Custom simulator challenge", "Custom simulator challenge baseline", "Simulator maneuver baseline", "Mistake-clinic symptoms", "Simulator skipper decisions", "Save review to logbook"]],
  ["/exam-cram", ["Rapid-cycle practice evidence", "Rapid-cycle practice repairs", "rapidCycles", "rapidWeak"]],
  ["/exam-cram", ["Simulator incident injects", "Underway incident injects", "incidentWeak", "incidentRuns"]],
  ["/exam-cram", ["Personal operating limits", "personalMinimumStats", "Personal minimums pressure-test", "asa101.personalMinimums.v1"]],
  ["/exam-cram", ["Departure and return sequence", "departureReturnStats", "asa101.departureReturn.v1", "Departure and return weak steps"]],
  ["/logbook", ["Practice intelligence", "Next drill queue", "Skill depth map"]],
  ["/gear", ["Class kit finder", "Recommended glove choice", "Recommended foulies level", "gearChoices", "Buy/borrow decision drill", "gearDrillRuns", "asa101.gearProfile.v1", "Queue kit checks", "Save to logbook", "gear_kit_drills_queued", "gear_kit_logbook_saved", "gloves"]],
  ["/community", ["Next-step planner", "ASA 101 school call sheet", "schoolCallSheet", "schoolQuestions", "Save call sheet", "Copy call script", "Queue school call drill", "school_call_sheet_saved", "Crew outreach builder", "Advice triage drill", "adviceCards", "startAdviceTriage", "restartAdviceTriage", "answerAdvice", "community_advice_triage_completed", "community_advice_repairs_queued", "community_advice_logbook_saved", "asa101.communityPlan.v1", "crewMessage", "Queue next steps", "Save to logbook", "community_steps_queued", "community_plan_logbook_saved", "Crew Finder"]],
  ["/boat-buying", ["Listing compare board", "Save listing", "Listing triage game", "asa101.boatBuying.v1", "First-year budget worksheet", "Discover Boating"]],
  ["/chartwork", ["NOAA Chart No. 1 symbol scavenger", "symbolRuns", "symbolWeak", "chartwork_symbol_completed", "Save latest symbol lab to logbook", "Visual route-planning challenge", "Saved chartwork drill", "asa101.chartwork.v1", "Save latest to logbook"]],
  ["/rules-road-game", ["Collision-risk watch simulator", "Bearing drift lab", "Safe speed lab", "Saved rules mastery", "asa101.rulesGame.v1", "bearingRunBox", "bearingRuns", "bearingWeak", "Rule 7", "Rule 8", "steady bearing", "early substantial action", "nextBearingScenario", "saveLatestBearingToLogbook", "rules_bearing_run", "speedRunBox", "speedRuns", "speedWeak", "Rule 6", "traffic density", "stopping distance", "nextSpeedScenario", "saveLatestSpeedToLogbook", "rules_safe_speed_run", "Save latest watch to logbook"]],
  ["/crew-overboard", ["First-minute sequence", "Recovery method selector", "methodRuns", "Recovery approach simulator", "Crew-overboard recovery checkoff", "cobCheckoffRuns", "Queue weak COB checks", "asa101.cob.v1", "Save latest approach to logbook"]],
  ["/navigation-aids", ["Saved buoyage trainer", "Harbor marks challenge", "Harbor pilotage checkoff", "pilotageViz", "pilotageRuns", "Queue repairs", "Save checkoff", "asa101.navigationAids.v1", "Save latest harbor run to logbook"]],
  ["/navigation-lights", ["Saved light mastery", "Night watch simulator", "asa101.navLights.v1", "watchRunBox", "Save watch run", "Save latest to logbook"]],
  ["/sound-signals", ["Saved signal mastery", "Listen by ear", "asa101.soundSignals.v1", "Save latest listening rep to logbook"]],
  ["/weather", ["Scored forecast briefing worksheet", "asa101.weather.v1", "Build scored brief", "briefRuns", "Practice forecast timeline decisions", "Save brief to logbook", "NDBC measurement descriptions"]],
  ["/weather-trainer", ["Forecast-to-sail timeline lab", "timelineRuns", "timelineWeak", "weather_timeline_completed", "Save latest timeline to logbook", "Forecast decoder lab", "Sky and water watch simulator", "asa101.weather.v1", "Live briefs", "briefRuns", "National Weather Service safe boating marine forecast guidance", "Save latest watch to logbook"]],
  ["/tides-currents", ["Saved tide-window planner", "Visual tide/current window simulator", "windowRunBox", "windowRuns", "Save window run", "NOAA Tide Predictions", "NOAA Current Predictions", "asa101.tidesCurrents.v1", "Calculate current", "Save latest to logbook"]],
  ["/vhf-radio", ["Typed VHF call challenge", "Distress call checkoff", "checkoffRuns", "Call-order rehearsal", "asa101.vhf.v1", "Save latest checkoff to logbook", "Save latest typed call to logbook"]],
  ["/resources", ["Resource finder", "Resource quest", "asa101.resourceQuest.v1", "Save quest", "Save to logbook", "Save personal operating limits", "Personal minimums planner", "YachtWorld sailboats", "Official ASA material", "ASA 101 standards PDF", "USCG Auxiliary vessel safety checks"]],
  ["/sailing-terms", ["Term trainer", "Visual boat-language hotspot quiz", "hotspotRunCount", "Weak visual terms", "asa101.terms.v1", "Search glossary"]],
  ["/search?q=practical", ["ASA 101 practical skills coach", "/practical-skills"]],
  ["/search?q=weak%20area%20remediation", ["ASA 101 weak-area coach", "/weak-areas"]],
  ["/search?q=skipper%20challenge%20capstone", ["ASA 101 skipper challenge", "/skipper-challenge"]],
  ["/search?q=maneuver%20sequence", ["Maneuvers", "/maneuvers"]],
  ["/search?q=jibe%20safety%20lab", ["Maneuvers", "/maneuvers#jibeSafety"]],
  ["/search?q=harbor%20departure%20return", ["Docking and anchoring trainer", "/docking-anchoring"]],
  ["/search?q=dockline%20fender%20setup", ["Docking and anchoring trainer", "/docking-anchoring"]],
  ["/search?q=timed%20knot%20checkoff", ["Knots", "/knots"]],
  ["/search?q=mooring%20pickup%20pendant", ["Docking and anchoring trainer", "/docking-anchoring"]],
  ["/search?q=anchor%20swing%20drag", ["Docking and anchoring trainer", "/docking-anchoring"]],
  ["/search?q=anchor%20set%20watch%20checkoff", ["Docking and anchoring trainer", "/docking-anchoring"]],
  ["/search?q=night%20watch%20fog%20lights", ["Navigation lights trainer", "/navigation-lights"]],
  ["/search?q=squall%20reef%20tactics%20heave%20to", ["Reefing and heavy weather trainer", "/reefing-heavy-weather"]],
  ["/search?q=reefing%20heave%20to%20checkoff", ["Reefing and heavy weather trainer", "/reefing-heavy-weather"]],
  ["/search?q=telltale%20traveler%20vang%20trim%20lab", ["Sail trim trainer", "/sail-trim"]],
  ["/search?q=telltale%20diagnosis%20checkoff", ["Telltale diagnosis checkoff", "/sail-trim#telltaleCheckoff"]],
  ["/search?q=winch%20loaded%20line%20safety%20checkoff", ["Winch and loaded-line safety checkoff", "/rigging-sail-handling#winchSafetyCheckoff"]],
  ["/search?q=course%20holding%20points%20of%20sail", ["Points of sail", "/points-of-sail#courseCheckoff"]],
  ["/search?q=route%20risk%20float%20plan", ["Float plan and day-sail planner", "/float-plan"]],
  ["/search?q=sail%20day%20run%20sheet", ["ASA 101 Sail Day run sheet", "/sail-day"]],
  ["/search?q=sail%20day%20scenario%20simulator", ["ASA 101 Sail Day simulator", "/sail-day-simulator"]],
  ["/search?q=skipper%20call%20sprint", ["Sailing simulator", "/simulator"]],
  ["/search?q=simulator%20instructor%20mode", ["Sailing simulator", "/simulator"]],
  ["/search?q=traffic%20watch%20CPA", ["Sailing simulator", "/simulator"]],
  ["/search?q=incident%20injects", ["Sailing simulator", "/simulator"]],
  ["/search?q=replay%20coach", ["Sailing simulator", "/simulator"]],
  ["/search?q=winch%20line%20handling", ["Rigging and sail handling trainer", "/rigging-sail-handling"]],
  ["/search?q=quick%20stop%20figure%208", ["Crew overboard trainer", "/crew-overboard"]],
  ["/search?q=today%20plan", ["ASA 101 Today plan", "/today"]],
  ["/search?q=start%20here%20placement", ["ASA 101 Start Here placement", "/start-here"]],
  ["/search?q=go%20no%20go%20weather", ["ASA 101 go/no-go skipper lab", "/go-no-go"]],
  ["/search?q=personal%20operating%20limits", ["ASA 101 personal operating limits planner", "/personal-minimums"]],
  ["/search?q=departure%20return%20sequence", ["ASA 101 departure and return trainer", "/departure-return#returnSecureCheckoff"]],
  ["/search?q=exposure%20hazard%20checkoff", ["Safety trainer", "/safety#exposureHazardCheckoff"]],
  ["/search?q=power%20approach%20checkoff", ["Auxiliary power trainer", "/auxiliary-power#powerApproachCheckoff"]],
  ["/search?q=power%20COB%20pickup", ["Auxiliary power trainer", "/auxiliary-power#powerCobCheckoff"]],
  ["/search?q=cold%20water%20aftercare", ["Cold-water rescue aftercare checkoff", "/safety#coldWaterAftercare"]],
  ["/search?q=helm%20command%20cadence", ["Helm commands trainer", "/helm-commands"]],
  ["/search?q=chart%20symbols%20cable%20restricted", ["Chartwork trainer", "/chartwork"]],
  ["/search?q=forecast%20timeline%20thunder%20fog", ["Weather decision trainer", "/weather-trainer"]],
];

const sitemapRoutes = [
  "/",
  "/sail-day",
  "/sail-day-simulator",
  "/today",
  "/start-here",
  "/go-no-go",
  "/personal-minimums",
  "/departure-return",
  "/simulator",
  "/checkride",
  "/standards-audit",
  "/instructor-packet",
  "/weak-areas",
  "/final-sail",
  "/daily-drill",
  "/skipper-challenge",
  "/practical-skills",
  "/drill-library",
  "/practice-session",
  "/crew-roles",
  "/course-plan",
  "/study-guide",
  "/cockpit-cards",
  "/certification-path",
  "/practice-tests",
  "/flashcards",
  "/points-of-sail",
  "/right-of-way",
  "/boat-parts",
  "/rigging-sail-handling",
  "/sail-trim",
  "/reefing-heavy-weather",
  "/maneuvers",
  "/knots",
  "/docking-anchoring",
  "/auxiliary-power",
  "/boat-systems",
  "/safety",
  "/float-plan",
  "/crew-briefing",
  "/helm-commands",
  "/readiness",
  "/learning-map",
  "/mistake-clinic",
  "/vessel-check",
  "/progress",
  "/logbook",
  "/gear",
  "/community",
  "/chartwork",
  "/rules-road-game",
  "/crew-overboard",
  "/navigation-aids",
  "/weather",
  "/tides-currents",
  "/vhf-radio",
  "/resources",
  "/sailing-terms",
  "/search",
];

const failures = [];

async function textGet(path) {
  const response = await fetch(`${base}${path}`, { redirect: "follow" });
  const text = await response.text();
  if (!response.ok) failures.push(`${path}: HTTP ${response.status}`);
  return text;
}

for (const [path, markers] of pageChecks) {
  const text = await textGet(path);
  for (const marker of markers) {
    if (!text.includes(marker)) failures.push(`${path}: missing ${marker}`);
  }
}

const sitemap = await textGet("/sitemap.xml");
for (const route of sitemapRoutes) {
  const url = route === "/" ? `${base}/` : `${base}${route}`;
  if (!sitemap.includes(`<loc>${url}</loc>`)) failures.push(`sitemap missing ${url}`);
}

const siteNav = await textGet("/site-nav.js");
for (const marker of ["Skip to content", "Find skill", "site_quick_jump", "Vessel, PFD, and rig check", "/vessel-check#rigDeckCheckoff"]) {
  if (!siteNav.includes(marker)) failures.push(`site-nav missing ${marker}`);
}

const serviceWorker = await textGet("/service-worker.js");
for (const marker of ["pwa203", "/site-nav.js", "/sail-day", "/sail-day-simulator", "/today", "/start-here", "/go-no-go", "/personal-minimums", "/departure-return", "/simulator", "/checkride", "/standards-audit", "/instructor-packet", "/weak-areas", "/final-sail", "/daily-drill", "/skipper-challenge", "/practical-skills", "/drill-library", "/practice-session", "/crew-roles", "/study-guide", "/cockpit-cards", "/certification-path", "/learning-map", "/mistake-clinic", "/vessel-check", "/practice-tests", "/flashcards", "/points-of-sail", "/right-of-way", "/boat-parts", "/rigging-sail-handling", "/sail-trim", "/reefing-heavy-weather", "/maneuvers", "/knots", "/docking-anchoring", "/auxiliary-power", "/boat-systems", "/safety", "/float-plan", "/crew-briefing", "/helm-commands", "/progress", "/logbook", "/gear", "/community", "/boat-buying", "/chartwork", "/weather", "/weather-trainer", "/tides-currents", "/vhf-radio", "/navigation-aids", "/navigation-lights", "/sound-signals", "/rules-road-game", "/crew-overboard", "/resources", "/sailing-terms"]) {
  if (!serviceWorker.includes(marker)) failures.push(`service-worker missing ${marker}`);
}

for (const path of ["/_vercel/insights/script.js", "/_vercel/speed-insights/script.js"]) {
  const response = await fetch(`${base}${path}`, { method: "HEAD", redirect: "follow" });
  if (!response.ok) failures.push(`${path}: HTTP ${response.status}`);
}

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log(`Live smoke passed for ${base}: ${pageChecks.length} pages, sitemap, service worker, analytics.`);
