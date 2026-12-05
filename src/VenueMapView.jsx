import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeftRight,
  ArrowRight,
  ArrowUp,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  CornerUpLeft,
  CornerUpRight,
  Flag,
  LocateFixed,
  MapPin,
  Maximize2,
  Minus,
  Navigation,
  Pause,
  Play,
  Plus,
  RotateCcw,
  RotateCw,
  Search,
  SkipBack,
  SkipForward,
  Sparkles,
  Store,
  Volume2,
  VolumeX
} from "lucide-react";
import {
  CORE_DESTINATIONS,
  MAP_HEIGHT,
  MAP_WIDTH,
  VENUE_LOCATIONS,
  findOptimalRoute
} from "./venueGraph.js";
import {
  EXPO2_HEIGHT,
  EXPO2_SPACES,
  EXPO2_WIDTH,
  findExpo2Route
} from "./expo2Graph.js";
import { EXPO2_EXHIBITORS } from "./summitData.js";

const CONFETTI_PARTICLES = [
  { tx: -34, ty: -38, rot: -45, color: "#0059FF", shape: "rect" },
  { tx: 0, ty: -46, rot: 25, color: "#01EDFA", shape: "circle" },
  { tx: 34, ty: -36, rot: 55, color: "#10b981", shape: "rect" },
  { tx: 46, ty: -10, rot: 80, color: "#f59e0b", shape: "circle" },
  { tx: 40, ty: 24, rot: 120, color: "#02A6FD", shape: "rect" },
  { tx: 18, ty: 42, rot: 150, color: "#3b82f6", shape: "circle" },
  { tx: -16, ty: 44, rot: -140, color: "#01EDFA", shape: "rect" },
  { tx: -40, ty: 26, rot: -110, color: "#10b981", shape: "circle" },
  { tx: -46, ty: -8, rot: -75, color: "#0059FF", shape: "rect" },
  { tx: -22, ty: -24, rot: -30, color: "#f59e0b", shape: "circle" },
  { tx: 22, ty: -22, rot: 40, color: "#38bdf8", shape: "rect" },
  { tx: 28, ty: 10, rot: 95, color: "#14b8a6", shape: "circle" },
  { tx: -26, ty: 12, rot: -95, color: "#6366f1", shape: "rect" },
  { tx: 0, ty: 32, rot: 180, color: "#02A6FD", shape: "circle" }
];

function TurnIcon({ turn, size = 18 }) {
  if (turn === "left") return <CornerUpLeft size={size} />;
  if (turn === "right") return <CornerUpRight size={size} />;
  if (turn === "arrive") return <Flag size={size} />;
  if (turn === "start") return <Navigation size={size} />;
  if (turn === "back") return <RotateCcw size={size} />;
  return <ArrowUp size={size} />;
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export default function VenueMapView({
  mapMode,
  setMapMode,
  source,
  setSource,
  destination,
  setDestination,
  expo2Source,
  setExpo2Source,
  expo2Dest,
  setExpo2Dest
}) {
  const [search, setSearch] = useState("");
  const [navActive, setNavActive] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [repeatPulseKey, setRepeatPulseKey] = useState(0);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [followCamera, setFollowCamera] = useState(true);
  const [showAllSteps, setShowAllSteps] = useState(false);

  const [cam, setCam] = useState({ scale: 1, tx: 0, ty: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const viewportRef = useRef(null);
  const mediaRef = useRef(null);
  const followRef = useRef(true);
  const dragRef = useRef({ active: false, startX: 0, startY: 0, origTx: 0, origTy: 0, moved: false });
  const pointersRef = useRef(new Map());
  const pinchRef = useRef({ active: false, startDist: 0, startScale: 1, midX: 0, midY: 0, origTx: 0, origTy: 0 });
  const timerRef = useRef(null);

  const setFollow = useCallback((val) => {
    followRef.current = val;
    setFollowCamera(val);
  }, []);

  const isExpo2 = mapMode === "expo2";
  const svgW = isExpo2 ? EXPO2_WIDTH : MAP_WIDTH;
  const svgH = isExpo2 ? EXPO2_HEIGHT : MAP_HEIGHT;
  const curSrc = isExpo2 ? expo2Source : source;
  const curDst = isExpo2 ? expo2Dest : destination;

  const coreLocations = useMemo(() => VENUE_LOCATIONS.filter((l) => l.core), []);
  const extraLocations = useMemo(() => VENUE_LOCATIONS.filter((l) => !l.core), []);

  const sidebarItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!isExpo2) {
      const list = q ? VENUE_LOCATIONS.map((l) => l.id) : CORE_DESTINATIONS;
      return list
        .filter((name) => name.toLowerCase().includes(q))
        .map((name, idx) => ({
          id: name,
          code: String(VENUE_LOCATIONS.findIndex((l) => l.id === name) + 1).padStart(2, "0"),
          title: name,
          sub: name === source ? "Starting point" : `Route from ${source}`
        }));
    }
    const boothItems = EXPO2_EXHIBITORS.map((ex) => ({
      id: ex.booth,
      code: ex.booth,
      title: ex.company,
      sub: `Booth ${ex.booth} · ${ex.group}`
    }));
    const spaceItems = EXPO2_SPACES.map((sp, i) => ({
      id: sp.id,
      code: `Z${i + 1}`,
      title: sp.name,
      sub: sp.kind
    }));
    return [...spaceItems, ...boothItems].filter(
      (item) =>
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.sub.toLowerCase().includes(q)
    );
  }, [isExpo2, search, source]);

  const route = useMemo(() => {
    if (isExpo2) return findExpo2Route(expo2Source, expo2Dest, EXPO2_EXHIBITORS);
    return findOptimalRoute(source, destination);
  }, [isExpo2, source, destination, expo2Source, expo2Dest]);

  const activeStep = route?.steps[activeStepIdx] || route?.steps[0] || null;
  const isAtDestination = Boolean(
    navActive && route && activeStepIdx >= route.steps.length - 1
  );

  const completedPathD = useMemo(() => {
    if (!route || !navActive || activeStepIdx <= 0) return "";
    return route.steps
      .slice(0, activeStepIdx)
      .map((s) => s.segmentD)
      .join(" ");
  }, [route, navActive, activeStepIdx]);

  const upcomingPathD = useMemo(() => {
    if (!route || !navActive) return "";
    return route.steps
      .slice(activeStepIdx + 1)
      .map((s) => s.segmentD)
      .join(" ");
  }, [route, navActive, activeStepIdx]);

  const stopSpeech = useCallback(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const speakText = useCallback(
    (text, onDone) => {
      stopSpeech();
      if (!voiceEnabled || typeof window === "undefined" || !window.speechSynthesis) {
        if (onDone) timerRef.current = setTimeout(onDone, 3600);
        return;
      }
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 0.96;
      let finished = false;
      const doneOnce = () => {
        if (finished) return;
        finished = true;
        if (timerRef.current) {
          clearTimeout(timerRef.current);
          timerRef.current = null;
        }
        if (onDone) timerRef.current = setTimeout(onDone, 850);
      };
      utter.onend = doneOnce;
      utter.onerror = doneOnce;
      timerRef.current = setTimeout(doneOnce, Math.max(4200, text.length * 75));
      window.speechSynthesis.speak(utter);
    },
    [voiceEnabled, stopSpeech]
  );

  const clampCamera = useCallback(
    (scale, tx, ty) => {
      const vp = viewportRef.current;
      if (!vp) return { scale, tx, ty };
      const vw = vp.clientWidth;
      const vh = vp.clientHeight;
      const pad = 90;
      return {
        scale,
        tx: clamp(tx, vw - vw * scale - pad, pad),
        ty: clamp(ty, vh - vh * scale - pad, pad)
      };
    },
    []
  );

  // Measure actual un-transformed media box position inside viewport for exact pan/zoom alignment
  const focusOnSvgBox = useCallback(
    (pts, minZoom = 1, maxZoom = 2.6, padding = 120) => {
      const vp = viewportRef.current;
      const media = mediaRef.current;
      if (!vp || !media || !pts || pts.length === 0) return;

      const vw = vp.clientWidth;
      const vh = vp.clientHeight;
      const mw = media.offsetWidth;
      const mh = media.offsetHeight;
      const ml = media.offsetLeft;
      const mt = media.offsetTop;
      if (!vw || !vh || !mw || !mh) return;

      let minX = Infinity,
        minY = Infinity,
        maxX = -Infinity,
        maxY = -Infinity;
      for (const p of pts) {
        if (p.x < minX) minX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.x > maxX) maxX = p.x;
        if (p.y > maxY) maxY = p.y;
      }

      minX = Math.max(0, minX - padding);
      minY = Math.max(0, minY - padding);
      maxX = Math.min(svgW, maxX + padding);
      maxY = Math.min(svgH, maxY + padding);

      const boxW = Math.max(150, maxX - minX);
      const boxH = Math.max(110, maxY - minY);

      const pxPerSvgX = mw / svgW;
      const pxPerSvgY = mh / svgH;

      const targetScale = clamp(
        Math.min(vw / (boxW * pxPerSvgX), vh / (boxH * pxPerSvgY)),
        minZoom,
        maxZoom
      );

      const cxPx = ml + ((minX + maxX) / 2) * pxPerSvgX;
      const cyPx = mt + ((minY + maxY) / 2) * pxPerSvgY;

      const rawTx = vw / 2 - cxPx * targetScale;
      const rawTy = vh / 2 - cyPx * targetScale;

      setCam(clampCamera(targetScale, rawTx, rawTy));
    },
    [svgW, svgH, clampCamera]
  );

  const fitFullRoute = useCallback(() => {
    if (!route?.points?.length) {
      setCam({ scale: 1, tx: 0, ty: 0 });
      return;
    }
    focusOnSvgBox(route.points, 1.05, 2.3, 95);
  }, [route, focusOnSvgBox]);

  const resetZoom = useCallback(() => {
    setFollow(false);
    setCam({ scale: 1, tx: 0, ty: 0 });
  }, [setFollow]);

  // Reset playback and frame route when mode/source/destination changes
  useEffect(() => {
    stopSpeech();
    setNavActive(false);
    setIsPaused(false);
    setActiveStepIdx(0);
    setFollow(true);
    const id = requestAnimationFrame(() => {
      fitFullRoute();
    });
    return () => cancelAnimationFrame(id);
  }, [mapMode, curSrc, curDst, fitFullRoute, stopSpeech, setFollow]);

  // Step camera follow while navigating
  useEffect(() => {
    if (!navActive || !followRef.current || !activeStep) return;
    const pts = activeStep.points?.length
      ? activeStep.points
      : [activeStep.fromPt, activeStep.toPt];
    focusOnSvgBox(pts, 1.45, 2.75, 115);
  }, [navActive, activeStepIdx, activeStep, focusOnSvgBox]);

  const buildSpokenInstruction = useCallback(
    (step, idx) => {
      if (!route || !step) return "";
      const isLast = idx >= route.steps.length - 1;
      if (isLast) {
        return `${step.instruction} You have reached ${route.destination.name}.`;
      }
      return step.instruction;
    },
    [route]
  );

  // Playback auto-advance
  useEffect(() => {
    if (!navActive || isPaused || !route) {
      stopSpeech();
      return;
    }
    const step = route.steps[activeStepIdx];
    if (!step) return;

    const isLast = activeStepIdx >= route.steps.length - 1;
    const spoken = buildSpokenInstruction(step, activeStepIdx);

    speakText(spoken, () => {
      if (!isLast) {
        setActiveStepIdx((prev) => Math.min(route.steps.length - 1, prev + 1));
      } else {
        setIsPaused(true);
      }
    });

    return () => stopSpeech();
  }, [navActive, isPaused, activeStepIdx, route, buildSpokenInstruction, speakText, stopSpeech]);

  useEffect(() => () => stopSpeech(), [stopSpeech]);

  // Wheel zoom around pointer
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const onWheel = (e) => {
      e.preventDefault();
      setFollow(false);
      const rect = el.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const factor = e.deltaY < 0 ? 1.18 : 1 / 1.18;
      setCam((prev) => {
        const nextScale = clamp(prev.scale * factor, 1, 5);
        const ratio = nextScale / prev.scale;
        return clampCamera(
          nextScale,
          px - (px - prev.tx) * ratio,
          py - (py - prev.ty) * ratio
        );
      });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [clampCamera, setFollow]);

  const zoomBy = (factor) => {
    setFollow(false);
    const el = viewportRef.current;
    if (!el) return;
    const cx = el.clientWidth / 2;
    const cy = el.clientHeight / 2;
    setCam((prev) => {
      const nextScale = clamp(prev.scale * factor, 1, 5);
      const ratio = nextScale / prev.scale;
      return clampCamera(
        nextScale,
        cx - (cx - prev.tx) * ratio,
        cy - (cy - prev.ty) * ratio
      );
    });
  };

  const handlePointerDown = (e) => {
    if (e.target.closest(".map-hud-controls")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 1) {
      setIsDragging(true);
      dragRef.current = {
        active: true,
        startX: e.clientX,
        startY: e.clientY,
        origTx: cam.tx,
        origTy: cam.ty,
        moved: false
      };
    } else if (pointersRef.current.size === 2) {
      setFollow(false);
      dragRef.current.active = false;
      const pts = [...pointersRef.current.values()];
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
      const rect = viewportRef.current.getBoundingClientRect();
      pinchRef.current = {
        active: true,
        startDist: dist,
        startScale: cam.scale,
        midX: (pts[0].x + pts[1].x) / 2 - rect.left,
        midY: (pts[0].y + pts[1].y) / 2 - rect.top,
        origTx: cam.tx,
        origTy: cam.ty
      };
    }
  };

  const handlePointerMove = (e) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 2 && pinchRef.current.active) {
      const pts = [...pointersRef.current.values()];
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
      const p = pinchRef.current;
      const nextScale = clamp(p.startScale * (dist / p.startDist), 1, 5);
      const ratio = nextScale / p.startScale;
      setCam(
        clampCamera(
          nextScale,
          p.midX - (p.midX - p.origTx) * ratio,
          p.midY - (p.midY - p.origTy) * ratio
        )
      );
    } else if (dragRef.current.active) {
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      if (!dragRef.current.moved && Math.hypot(dx, dy) > 3) {
        dragRef.current.moved = true;
        setFollow(false);
      }
      setCam((prev) =>
        clampCamera(prev.scale, dragRef.current.origTx + dx, dragRef.current.origTy + dy)
      );
    }
  };

  const handlePointerUp = (e) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) pinchRef.current.active = false;
    if (pointersRef.current.size === 0) {
      dragRef.current.active = false;
      setIsDragging(false);
    }
  };

  const handleStartOrTogglePause = () => {
    setFollow(true);
    if (!navActive) {
      setActiveStepIdx(0);
      setIsPaused(false);
      setNavActive(true);
      setRepeatPulseKey((k) => k + 1);
      return;
    }
    if (isPaused) {
      if (activeStepIdx >= (route?.steps.length || 1) - 1) setActiveStepIdx(0);
      setIsPaused(false);
    } else {
      stopSpeech();
      setIsPaused(true);
    }
  };

  const handleRestart = () => {
    stopSpeech();
    setFollow(true);
    setActiveStepIdx(0);
    setIsPaused(false);
    setNavActive(true);
    setRepeatPulseKey((k) => k + 1);
    if (route?.steps[0]) focusOnSvgBox(route.steps[0].points, 1.45, 2.75, 115);
  };

  const handleRepeat = () => {
    if (!route || !activeStep) return;
    setFollow(true);
    if (!navActive) {
      setNavActive(true);
      setIsPaused(true);
    }
    setRepeatPulseKey((k) => k + 1);
    focusOnSvgBox(activeStep.points, 1.5, 2.75, 115);
    speakText(buildSpokenInstruction(activeStep, activeStepIdx));
  };

  const handlePrevStep = () => {
    if (!route) return;
    setFollow(true);
    if (!navActive) {
      setNavActive(true);
      setIsPaused(true);
      setActiveStepIdx(0);
      return;
    }
    const prevIdx = Math.max(0, activeStepIdx - 1);
    setActiveStepIdx(prevIdx);
    setRepeatPulseKey((k) => k + 1);
    if (isPaused && route.steps[prevIdx]) {
      speakText(buildSpokenInstruction(route.steps[prevIdx], prevIdx));
    }
  };

  const handleNextStep = () => {
    if (!route) return;
    setFollow(true);
    if (!navActive) {
      setNavActive(true);
      setIsPaused(true);
      setActiveStepIdx(0);
      return;
    }
    const nextIdx = Math.min(route.steps.length - 1, activeStepIdx + 1);
    setActiveStepIdx(nextIdx);
    setRepeatPulseKey((k) => k + 1);
    if (isPaused && route.steps[nextIdx]) {
      speakText(buildSpokenInstruction(route.steps[nextIdx], nextIdx));
    }
  };

  const handleSelectStep = (idx) => {
    if (!route) return;
    setFollow(true);
    setNavActive(true);
    setIsPaused(true);
    setActiveStepIdx(idx);
    setRepeatPulseKey((k) => k + 1);
    const s = route.steps[idx];
    if (s) {
      focusOnSvgBox(s.points, 1.5, 2.75, 115);
      speakText(buildSpokenInstruction(s, idx));
    }
  };

  const swapEndpoints = () => {
    if (isExpo2) {
      const prev = expo2Source;
      setExpo2Source(expo2Dest);
      setExpo2Dest(prev);
    } else {
      const prev = source;
      setSource(destination);
      setDestination(prev);
    }
  };

  return (
    <section className="wrap page map-page">
      <div className="pagetitle map-pagetitle">
        <div>
          <span className="eyebrow">
            {isExpo2
              ? "EXPO AREA 2 · WOMEN ENTERPRISES PAVILION"
              : "BHARAT FUTURE CITY · SUMMIT WAYFINDER"}
          </span>
          <h1>
            {isExpo2 ? (
              <>
                Explore <em>Expo Area 2 booths.</em>
              </>
            ) : (
              <>
                Navigate the <em>summit effortlessly.</em>
              </>
            )}
          </h1>
          <p>
            {isExpo2
              ? "Indoor stall-by-stall directions across all 67 exhibitors, Food Court & B2B Lounge."
              : "Smart turn-by-turn directions across Bharat Future City halls, dining zones & pavilions."}
          </p>
        </div>

        {/* Mode Switcher: Campus Map <-> Expo 2 Indoor Booth Map */}
        <div className="mode-switch" role="tablist" aria-label="Map level">
          <button
            type="button"
            role="tab"
            aria-selected={!isExpo2}
            className={!isExpo2 ? "active" : ""}
            onClick={() => setMapMode("campus")}
          >
            <Building2 size={15} /> Campus Map
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isExpo2}
            className={isExpo2 ? "active" : ""}
            onClick={() => setMapMode("expo2")}
          >
            <Store size={15} /> Expo 2 Stalls
          </button>
        </div>
      </div>

      {/* Source & Destination Selector Bar */}
      <div className="planner-bar">
        <div className="planner-field">
          <label htmlFor="src-select">FROM</label>
          <div className="select-wrap">
            <MapPin size={15} className="pin-src" />
            {!isExpo2 ? (
              <select
                id="src-select"
                value={source}
                onChange={(e) => setSource(e.target.value)}
              >
                <optgroup label="Main Entrance & Core Spaces">
                  {coreLocations.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.name}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Attractions, Lounges & Operations">
                  {extraLocations.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.name}
                    </option>
                  ))}
                </optgroup>
              </select>
            ) : (
              <select
                id="src-select"
                value={expo2Source}
                onChange={(e) => setExpo2Source(e.target.value)}
              >
                <optgroup label="Pavilion Entrances & Zones">
                  {EXPO2_SPACES.map((sp) => (
                    <option key={sp.id} value={sp.id}>
                      {sp.name}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Exhibitor Booths (01–67)">
                  {EXPO2_EXHIBITORS.map((ex) => (
                    <option key={ex.booth} value={ex.booth}>
                      Booth {ex.booth} — {ex.company}
                    </option>
                  ))}
                </optgroup>
              </select>
            )}
          </div>
        </div>

        <button
          type="button"
          className="swap-btn"
          onClick={swapEndpoints}
          aria-label="Swap starting point and destination"
          title="Swap"
        >
          <ArrowLeftRight size={16} />
        </button>

        <div className="planner-field">
          <label htmlFor="dst-select">TO</label>
          <div className="select-wrap">
            <Navigation size={15} className="pin-dst" />
            {!isExpo2 ? (
              <select
                id="dst-select"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
              >
                <optgroup label="Core Summit Destinations">
                  {coreLocations.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.name}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Attractions, Lounges & Operations">
                  {extraLocations.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.name}
                    </option>
                  ))}
                </optgroup>
              </select>
            ) : (
              <select
                id="dst-select"
                value={expo2Dest}
                onChange={(e) => setExpo2Dest(e.target.value)}
              >
                <optgroup label="Exhibitor Booths (01–67)">
                  {EXPO2_EXHIBITORS.map((ex) => (
                    <option key={ex.booth} value={ex.booth}>
                      Booth {ex.booth} — {ex.company}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Pavilion Entrances & Zones">
                  {EXPO2_SPACES.map((sp) => (
                    <option key={sp.id} value={sp.id}>
                      {sp.name}
                    </option>
                  ))}
                </optgroup>
              </select>
            )}
          </div>
        </div>

        {route && (
          <div className="planner-metrics">
            <div>
              <strong>~{route.totalMeters} metres</strong>
              <small>{route.walkMinutes} min walk</small>
            </div>
            <span className="metric-pill">{route.steps.length} steps</span>
          </div>
        )}
      </div>

      {/* Helpful cross-level shortcut banner */}
      {isExpo2 && (
        <div className="level-bridge">
          <span>Need directions from Gate to Expo Area 2 first?</span>
          <button
            type="button"
            onClick={() => {
              setSource("Gate");
              setDestination("Expo Area 2");
              setMapMode("campus");
            }}
          >
            Route Gate → Expo 2 <ArrowRight size={14} />
          </button>
        </div>
      )}
      {!isExpo2 && destination === "Expo Area 2" && (
        <div className="level-bridge">
          <span>Heading to a stall inside Expo Area 2?</span>
          <button type="button" onClick={() => setMapMode("expo2")}>
            Open Expo 2 Booth Map <ArrowRight size={14} />
          </button>
        </div>
      )}

      <div className="maplayout">
        <aside className="sidebar">
          <div className="search">
            <Search size={15} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={isExpo2 ? "Search booth or company..." : "Filter destinations..."}
            />
          </div>
          <div className="sidehead">
            {isExpo2 ? "EXPO 2 BOOTHS & ZONES" : `QUICK DESTINATIONS · FROM ${source.toUpperCase()}`}
          </div>
          <div className="dest-list">
            {sidebarItems.map((item) => (
              <button
                className={`dest ${curDst === item.id ? "chosen" : ""}`}
                key={item.id}
                onClick={() => (isExpo2 ? setExpo2Dest(item.id) : setDestination(item.id))}
              >
                <span className="booth">{item.code}</span>
                <span>
                  <b>{item.title}</b>
                  <small>{item.sub}</small>
                </span>
                <ChevronRight size={15} />
              </button>
            ))}
            {sidebarItems.length === 0 && (
              <p className="empty">No matching space found.</p>
            )}
          </div>
        </aside>

        {/* Google-Maps-Style Mobile Navigation Card */}
        <div className="maparea gmaps-shell">
          {/* Pinned TOP Google-Maps-Style Turn Instruction Banner */}
          {route && activeStep && (
            <div className={`gmaps-top-banner ${isAtDestination ? "arrived" : ""}`}>
              <div className="gmaps-turn-icon">
                <TurnIcon turn={activeStep.turn} size={22} />
              </div>
              <div className="gmaps-banner-body">
                <div className="gmaps-banner-meta">
                  <span>
                    STEP {activeStepIdx + 1} / {route.steps.length}
                  </span>
                  <b>~{activeStep.distanceMeters} metres</b>
                  <small>{Math.round(cam.scale * 100)}% zoom</small>
                </div>
                <p className="gmaps-banner-text">{activeStep.instruction}</p>
                {isAtDestination && (
                  <p className="gmaps-banner-sub">
                    You have reached {route.destination.name}.
                  </p>
                )}
              </div>
              <button
                type="button"
                className={`gmaps-voice-pill ${voiceEnabled ? "on" : ""}`}
                onClick={() => {
                  const next = !voiceEnabled;
                  setVoiceEnabled(next);
                  if (!next) stopSpeech();
                }}
                aria-label={voiceEnabled ? "Mute voice guidance" : "Unmute voice guidance"}
                title={voiceEnabled ? "Voice on" : "Voice off"}
              >
                {voiceEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
              </button>
            </div>
          )}

          {/* Spacious Interactive Pan & Zoom Map Viewport */}
          <div
            ref={viewportRef}
            className={`route-map-frame gmap-viewport ${isDragging ? "is-dragging" : ""}`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          >
            <div
              className={`gmap-canvas ${isDragging ? "no-anim" : ""}`}
              style={{
                transform: `translate(${cam.tx}px, ${cam.ty}px) scale(${cam.scale})`
              }}
            >
              <div ref={mediaRef} className="gmap-media-box">
                <img
                  className="summitmap"
                  src={isExpo2 ? "/expo2-floorplan.svg" : "/tgis-floorplan.svg"}
                  alt={
                    isExpo2
                      ? "Telangana Women Enterprises Pavilion Expo 2 booth layout"
                      : "Telangana Global Summit venue floorplan"
                  }
                  draggable={false}
                />
                {route && (
                  <svg
                    className="route-overlay"
                    viewBox={`0 0 ${svgW} ${svgH}`}
                    preserveAspectRatio="none"
                    role="img"
                    aria-label={`Route from ${route.source.name} to ${route.destination.name}`}
                  >
                    {/* Preview mode: bold always-visible route */}
                    {!navActive ? (
                      <>
                        <path d={route.pathD} className="route-casing" />
                        <path d={route.pathD} className="route-dotted-main" />
                      </>
                    ) : (
                      <>
                        {/* Upcoming remaining path stays visible */}
                        {upcomingPathD && (
                          <>
                            <path d={upcomingPathD} className="route-casing-soft" />
                            <path d={upcomingPathD} className="route-dotted-upcoming" />
                          </>
                        )}
                        {/* Completed path */}
                        {completedPathD && (
                          <>
                            <path d={completedPathD} className="route-casing" />
                            <path d={completedPathD} className="route-dotted-main" />
                          </>
                        )}
                        {/* Active current step flowing immediately while spoken */}
                        {activeStep && (
                          <>
                            <path d={activeStep.segmentD} className="route-step-halo" />
                            <path
                              key={`step-flow-${activeStepIdx}-${repeatPulseKey}`}
                              d={activeStep.segmentD}
                              className="route-step-active"
                            />
                            <circle
                              key={`step-beacon-${activeStepIdx}-${repeatPulseKey}`}
                              cx={activeStep.toPt.x}
                              cy={activeStep.toPt.y}
                              r="9"
                              className="step-beacon"
                            />
                          </>
                        )}
                      </>
                    )}

                    {/* Source Marker */}
                    <g transform={`translate(${route.source.x}, ${route.source.y})`}>
                      <circle r="11" className="pin-ring-src" />
                      <circle r="6.5" className="pin-dot-src" />
                    </g>

                    {/* Destination Marker + Arrival Confetti Burst */}
                    <g transform={`translate(${route.destination.x}, ${route.destination.y})`}>
                      {isAtDestination && (
                        <g
                          key={`confetti-${curSrc}-${curDst}-${activeStepIdx}-${repeatPulseKey}`}
                          className="confetti-burst"
                        >
                          {CONFETTI_PARTICLES.map((p, idx) =>
                            p.shape === "rect" ? (
                              <rect
                                key={idx}
                                x="-3"
                                y="-4.5"
                                width="6"
                                height="9"
                                rx="1.4"
                                fill={p.color}
                                className="confetti-piece"
                                style={{
                                  "--cx": `${p.tx}px`,
                                  "--cy": `${p.ty}px`,
                                  "--cr": `${p.rot}deg`
                                }}
                              />
                            ) : (
                              <circle
                                key={idx}
                                r="3.6"
                                fill={p.color}
                                className="confetti-piece"
                                style={{
                                  "--cx": `${p.tx}px`,
                                  "--cy": `${p.ty}px`,
                                  "--cr": `${p.rot}deg`
                                }}
                              />
                            )
                          )}
                        </g>
                      )}
                      <circle r="14" className="pin-pulse-dst" />
                      <circle r="7.5" className="pin-dot-dst" />
                    </g>
                  </svg>
                )}
              </div>
            </div>

            {/* Live status pill */}
            <div className="route-live">
              <span
                className={`route-live-dot ${
                  isAtDestination ? "arrived" : navActive && !isPaused ? "pulsing" : ""
                }`}
              />
              <span>
                {!navActive
                  ? "ROUTE READY"
                  : isAtDestination
                  ? `ARRIVED`
                  : isPaused
                  ? `PAUSED`
                  : `LIVE GUIDANCE`}
              </span>
            </div>

            {/* Map Zoom & Recenter HUD */}
            <div className="map-hud-controls">
              <button
                type="button"
                onClick={() => zoomBy(1.3)}
                title="Zoom in"
                aria-label="Zoom in"
              >
                <Plus size={17} />
              </button>
              <button
                type="button"
                onClick={() => zoomBy(1 / 1.3)}
                title="Zoom out"
                aria-label="Zoom out"
              >
                <Minus size={17} />
              </button>
              <button
                type="button"
                onClick={() => {
                  setFollow(false);
                  fitFullRoute();
                }}
                title="Fit full route"
                aria-label="Fit full route"
              >
                <Maximize2 size={15} />
              </button>
              <button
                type="button"
                onClick={resetZoom}
                title="Reset view"
                aria-label="Reset view"
              >
                <RotateCcw size={15} />
              </button>
              <button
                type="button"
                className={followCamera ? "hud-on" : ""}
                onClick={() => {
                  const next = !followCamera;
                  setFollow(next);
                  if (next && navActive && activeStep) {
                    focusOnSvgBox(activeStep.points, 1.45, 2.75, 115);
                  }
                }}
                title="Auto-follow active step"
                aria-label="Toggle auto-follow camera"
              >
                <LocateFixed size={15} />
              </button>
            </div>
          </div>

          {/* Slim Icon-Only Playback Controls Bar */}
          {route && (
            <div className="icon-playback-bar">
              <button
                type="button"
                className="primary icon-play-btn"
                onClick={handleStartOrTogglePause}
                aria-label={!navActive ? "Start guidance" : isPaused ? "Resume" : "Pause"}
                title={!navActive ? "Start guidance" : isPaused ? "Resume" : "Pause"}
              >
                {!navActive || isPaused ? <Play size={18} /> : <Pause size={18} />}
                <span>{!navActive ? "Start" : isPaused ? "Resume" : "Pause"}</span>
              </button>

              <div className="icon-actions-group">
                <button
                  type="button"
                  className="icon-ctrl"
                  onClick={handlePrevStep}
                  disabled={!navActive || activeStepIdx <= 0}
                  aria-label="Previous step"
                  title="Previous step"
                >
                  <SkipBack size={18} />
                </button>
                <button
                  type="button"
                  className="icon-ctrl"
                  onClick={handleRepeat}
                  aria-label="Repeat instruction"
                  title="Repeat instruction"
                >
                  <RotateCw size={18} />
                </button>
                <button
                  type="button"
                  className="icon-ctrl"
                  onClick={handleNextStep}
                  disabled={navActive && activeStepIdx >= route.steps.length - 1}
                  aria-label="Next step"
                  title="Next step"
                >
                  <SkipForward size={18} />
                </button>
                <button
                  type="button"
                  className="icon-ctrl"
                  onClick={handleRestart}
                  aria-label="Restart route"
                  title="Restart route"
                >
                  <RotateCcw size={18} />
                </button>
              </div>

              <button
                type="button"
                className="steps-toggle-btn"
                onClick={() => setShowAllSteps(!showAllSteps)}
                aria-expanded={showAllSteps}
              >
                <span>Steps ({route.steps.length})</span>
                {showAllSteps ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
            </div>
          )}

          {/* Collapsible Step-by-Step List */}
          {route && showAllSteps && (
            <ol className="steps-list">
              {route.steps.map((s, idx) => {
                const isCurrent = idx === activeStepIdx && navActive;
                const isDone = navActive && idx < activeStepIdx;
                return (
                  <li
                    key={`${s.road}-${idx}`}
                    className={`${isCurrent ? "step-current" : ""} ${isDone ? "step-done" : ""}`}
                  >
                    <button type="button" onClick={() => handleSelectStep(idx)}>
                      <span className="step-num">
                        {isDone ? <CheckCircle2 size={14} /> : idx + 1}
                      </span>
                      <span className="step-copy">
                        <strong>{s.instruction}</strong>
                        <small>{s.landmarkNote}</small>
                      </span>
                      <span className="step-dist">~{s.distanceMeters} metres</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </div>
    </section>
  );
}
