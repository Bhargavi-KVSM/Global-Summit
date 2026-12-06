import React, { useEffect, useRef, useState } from "react";
import {
  Droplets,
  Flame,
  MapPin,
  Navigation,
  Search,
  Sparkles,
  Store,
  Toilet,
  X
} from "lucide-react";
import { findNearestFacilityRoute, VENUE_LOCATIONS } from "./venueGraph.js";
import {
  EXPO2_EXHIBITORS,
  FACILITY_LOCATIONS,
  SUMMIT_AGENDA,
  SUMMIT_PAVILIONS,
  getFacilityGuidance
} from "./summitData.js";

const FACILITY_META = {
  toilet: { label: "Nearest Toilet", noun: "toilet", icon: Toilet },
  water: { label: "Water Dispenser", noun: "water dispenser", icon: Droplets },
  smoking: { label: "Smoking Area", noun: "smoking area", icon: Flame }
};

export default function NaviAssistant({
  open,
  onClose,
  onOpenCampusRoute,
  onOpenFacilityRoute,
  onOpenExpo2Booth
}) {
  const [input, setInput] = useState("");
  const [pendingFacility, setPendingFacility] = useState(null);
  const [messages, setMessages] = useState([
    {
      id: "welcome",
      role: "bot",
      text: "Hi! I’m Navi, your Telangana Global Summit companion. Tap a quick amenity below or ask for any hall, exhibitor, booth, or session.",
      actions: []
    }
  ]);
  const endRef = useRef(null);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, open]);

  if (!open) return null;

  const pushMsg = (msg) => {
    setMessages((prev) => [...prev, { id: `${Date.now()}-${Math.random()}`, ...msg }]);
  };

  const askForLocation = (facilityType) => {
    const noun = FACILITY_META[facilityType].noun;
    setPendingFacility(facilityType);
    pushMsg({ role: "user", text: `Where is the nearest ${noun}?` });
    pushMsg({
      role: "bot",
      text: `Where are you right now? Tap your current zone below and I’ll guide you straight to the nearest ${noun}.`,
      locationPickerFor: facilityType
    });
  };

  const answerFacilityAt = (locationId, facilityType) => {
    const noun = FACILITY_META[facilityType].noun;
    const facRoute = findNearestFacilityRoute(locationId, facilityType);
    const answer = facRoute
      ? `From ${locationId}, go to ${facRoute.destination.name} (~${facRoute.totalMeters} metres): ${facRoute.steps.map((s) => s.instruction).join(" ")}`
      : getFacilityGuidance(locationId, facilityType);
    setPendingFacility(null);
    pushMsg({ role: "user", text: `I am at ${locationId}` });
    pushMsg({
      role: "bot",
      text: answer,
      facilityFollowups: { locationId, current: facilityType },
      actions: [
        {
          label: `Navigate ${locationId} → Nearest ${noun}`,
          type: "facility",
          src: locationId,
          facilityType
        }
      ]
    });
  };

  const handleQuery = (raw) => {
    const q = raw.trim();
    if (!q) return;
    const low = q.toLowerCase();
    pushMsg({ role: "user", text: q });
    setInput("");

    // 1. Check if answering pending facility question with a location name (including Expo 2 aliases)
    const matchedLoc =
      /\b(expo\s*2|expo\s*area\s*2|women\s*enterprise)\b/.test(low)
        ? VENUE_LOCATIONS.find((l) => l.id === "Women Enterprise Pavilion")
        : VENUE_LOCATIONS.find(
            (l) =>
              low.includes(l.id.toLowerCase()) ||
              low.includes(l.shortName.toLowerCase())
          );
    if (pendingFacility && matchedLoc) {
      const fac = pendingFacility;
      const noun = FACILITY_META[fac].noun;
      const facRoute = findNearestFacilityRoute(matchedLoc.id, fac);
      const answer = facRoute
        ? `From ${matchedLoc.id}, go to ${facRoute.destination.name} (~${facRoute.totalMeters} metres): ${facRoute.steps.map((s) => s.instruction).join(" ")}`
        : getFacilityGuidance(matchedLoc.id, fac);
      setPendingFacility(null);
      pushMsg({
        role: "bot",
        text: answer,
        facilityFollowups: { locationId: matchedLoc.id, current: fac },
        actions: [
          {
            label: `Navigate ${matchedLoc.id} → Nearest ${noun}`,
            type: "facility",
            src: matchedLoc.id,
            facilityType: fac
          }
        ]
      });
      return;
    }

    // 2. Facility intent detection (toilet, water, smoking)
    let facType = null;
    if (/\b(toilet|washroom|restroom|bathroom|wc|loo)\b/.test(low)) facType = "toilet";
    else if (/\b(water|dispenser|drink|thirsty|hydration)\b/.test(low)) facType = "water";
    else if (/\b(smok|cigarette|vape|red box)\b/.test(low)) facType = "smoking";

    if (facType) {
      if (matchedLoc) {
        const noun = FACILITY_META[facType].noun;
        const facRoute = findNearestFacilityRoute(matchedLoc.id, facType);
        const answer = facRoute
          ? `From ${matchedLoc.id}, go to ${facRoute.destination.name} (~${facRoute.totalMeters} metres): ${facRoute.steps.map((s) => s.instruction).join(" ")}`
          : getFacilityGuidance(matchedLoc.id, facType);
        pushMsg({
          role: "bot",
          text: answer,
          facilityFollowups: { locationId: matchedLoc.id, current: facType },
          actions: [
            {
              label: `Navigate ${matchedLoc.id} → Nearest ${noun}`,
              type: "facility",
              src: matchedLoc.id,
              facilityType: facType
            }
          ]
        });
      } else {
        setPendingFacility(facType);
        pushMsg({
          role: "bot",
          text: `Where are you right now? Select your location so I can give exact left/right directions to the nearest ${FACILITY_META[facType].noun}.`,
          locationPickerFor: facType
        });
      }
      return;
    }

    // 3. Booth number query (e.g., "booth 28", "stall 14", "28")
    const boothMatch = low.match(/(?:booth|stall)?\s*#?\b(0?[1-9]|[1-5][0-9]|6[0-7])\b/);
    if (boothMatch && (low.includes("booth") || low.includes("stall") || q.trim().length <= 3)) {
      const num = boothMatch[1].padStart(2, "0");
      const ex = EXPO2_EXHIBITORS.find((e) => e.booth === num);
      if (ex) {
        pushMsg({
          role: "bot",
          text: `Booth ${ex.booth} (provisional) hosts ${ex.company} (${ex.sector} · ${ex.group}) inside Women Enterprise Pavilion (Expo 2).`,
          actions: [
            { label: `Open Booth ${ex.booth} in Expo 2`, type: "booth", booth: ex.booth },
            { label: `Route Gate → Women Enterprise Pavilion`, type: "campus", src: "Gate", dest: "Women Enterprise Pavilion" }
          ]
        });
        return;
      }
    }

    // 4. Exhibitor company search
    const exMatches = EXPO2_EXHIBITORS.filter(
      (e) =>
        e.company.toLowerCase().includes(low) ||
        e.sector.toLowerCase().includes(low) ||
        e.group.toLowerCase().includes(low)
    );
    if (exMatches.length > 0) {
      const top = exMatches[0];
      const extraNote =
        exMatches.length > 1
          ? ` Found ${exMatches.length} matching exhibitors (including ${exMatches
              .slice(0, 3)
              .map((x) => `${x.company} — Booth ${x.booth}`)
              .join(", ")}).`
          : "";
      pushMsg({
        role: "bot",
        text: `${top.company} (${top.sector} · ${top.group}) is placed at Booth ${top.booth} (provisional) inside Women Enterprise Pavilion (Expo 2).${extraNote}`,
        actions: [
          { label: `Open Booth ${top.booth} in Expo 2`, type: "booth", booth: top.booth },
          { label: `Route Gate → Women Enterprise Pavilion`, type: "campus", src: "Gate", dest: "Women Enterprise Pavilion" }
        ]
      });
      return;
    }

    // 5. Flagship pavilion or agenda search
    const pavMatch = SUMMIT_PAVILIONS.find(
      (p) =>
        p.company.toLowerCase().includes(low) ||
        p.sector.toLowerCase().includes(low)
    );
    if (pavMatch) {
      pushMsg({
        role: "bot",
        text: `${pavMatch.company} is located in ${pavMatch.pavilionLabel}. ${pavMatch.summary}`,
        actions: [{ label: `Navigate to ${pavMatch.pavilion}`, type: "campus", src: "Gate", dest: pavMatch.pavilion }]
      });
      return;
    }

    const agMatch = SUMMIT_AGENDA.find(
      (a) =>
        a.title.toLowerCase().includes(low) ||
        a.track.toLowerCase().includes(low)
    );
    if (agMatch) {
      pushMsg({
        role: "bot",
        text: `${agMatch.title} takes place on ${agMatch.day} at ${agMatch.time} in ${agMatch.hallLabel}.`,
        actions: [{ label: `Navigate to ${agMatch.venue}`, type: "campus", src: "Gate", dest: agMatch.venue }]
      });
      return;
    }

    // 6. Campus location match
    if (matchedLoc) {
      pushMsg({
        role: "bot",
        text: `${matchedLoc.name}: ${matchedLoc.relation}`,
        actions: [
          { label: `Navigate Gate → ${matchedLoc.name}`, type: "campus", src: "Gate", dest: matchedLoc.id },
          ...(matchedLoc.id === "Women Enterprise Pavilion"
            ? [{ label: `Explore Expo 2 Stalls`, type: "booth", booth: "28" }]
            : [])
        ]
      });
      return;
    }

    // 7. Dining shortcut
    if (/\b(food|dining|eat|lunch|coffee|snack|hungry)\b/.test(low)) {
      pushMsg({
        role: "bot",
        text: "Summit dining is available at General Dining – 1, General Dining – 2, AVGC Food Court, and the Expo 2 Food Court (Stalls 68–73).",
        actions: [
          { label: "Route to General Dining – 1", type: "campus", src: "Gate", dest: "General Dining – 1" },
          { label: "Route to AVGC Food Court", type: "campus", src: "Gate", dest: "AVGC Food Court" },
          { label: "Expo 2 Food Court", type: "booth", booth: "Food Court (68–73)" }
        ]
      });
      return;
    }

    pushMsg({
      role: "bot",
      text: "I can locate the nearest Toilet, Water Dispenser, or Smoking Area from your current zone, or guide you to any hall, session, or Expo 2 booth (e.g., try \"NavAIgator\", \"Booth 28\", \"Expo Area 3\", or tap a quick option above).",
      actions: [{ label: "Open Venue Map", type: "campus", src: "Gate", dest: "Women Enterprise Pavilion" }]
    });
  };

  return (
    <div className="shade" onClick={onClose}>
      <section className="chat" onClick={(e) => e.stopPropagation()} aria-label="Ask Navi Assistant">
        <header>
          <span className="chatlogo">
            <img src="/navaigator-logo.png" alt="Navi" />
          </span>
          <div>
            <b>Navi Assistant</b>
            <small>Telangana Global Summit Guide</small>
          </div>
          <button onClick={onClose} aria-label="Close Navi">
            <X size={20} />
          </button>
        </header>

        {/* Quick Amenity & Utility Bar */}
        <div className="navi-quick-bar">
          <button type="button" onClick={() => askForLocation("toilet")}>
            <Toilet size={14} /> Nearest Toilet
          </button>
          <button type="button" onClick={() => askForLocation("water")}>
            <Droplets size={14} /> Water Dispenser
          </button>
          <button type="button" onClick={() => askForLocation("smoking")}>
            <Flame size={14} /> Smoking Area
          </button>
        </div>

        <div className="chatbody">
          {messages.map((m) => (
            <div key={m.id} className={`msg-wrap ${m.role}`}>
              <div className={`bubble ${m.role}`}>{m.text}</div>

              {m.locationPickerFor && (
                <div className="navi-chips">
                  {FACILITY_LOCATIONS.map((loc) => (
                    <button
                      key={loc}
                      type="button"
                      className="navi-chip"
                      onClick={() => answerFacilityAt(loc, m.locationPickerFor)}
                    >
                      <MapPin size={12} /> {loc}
                    </button>
                  ))}
                </div>
              )}

              {m.facilityFollowups && (
                <div className="navi-chips">
                  {Object.keys(FACILITY_META)
                    .filter((k) => k !== m.facilityFollowups.current)
                    .map((k) => (
                      <button
                        key={k}
                        type="button"
                        className="navi-chip alt"
                        onClick={() => answerFacilityAt(m.facilityFollowups.locationId, k)}
                      >
                        {FACILITY_META[k].label} from here
                      </button>
                    ))}
                </div>
              )}

              {m.actions && m.actions.length > 0 && (
                <div className="navi-actions">
                  {m.actions.map((act, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className="navi-action-btn"
                      onClick={() => {
                        onClose();
                        if (act.type === "booth") {
                          onOpenExpo2Booth(act.booth);
                        } else if (act.type === "facility" && onOpenFacilityRoute) {
                          onOpenFacilityRoute(act.src, act.facilityType);
                        } else {
                          onOpenCampusRoute(act.dest, act.src || "Gate");
                        }
                      }}
                    >
                      {act.type === "booth" ? <Store size={13} /> : <Navigation size={13} />}
                      <span>{act.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
          <div ref={endRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleQuery(input);
          }}
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask for toilet, water, booth, or hall..."
          />
          <button type="submit" aria-label="Send message">
            <Search size={16} />
          </button>
        </form>
      </section>
    </div>
  );
}
