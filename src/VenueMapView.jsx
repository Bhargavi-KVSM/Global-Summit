import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeftRight,
  ArrowUp,
  CheckCircle2,
  ChevronRight,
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

const CONFETTI_PARTICLES = [
  { tx: -34, ty: -38, rot: -45, color: "#f59e0b", shape: "rect" },
  { tx: 0, ty: -46, rot: 25, color: "#0ea5e9", shape: "circle" },
  { tx: 34, ty: -36, rot: 55, color: "#10b981", shape: "rect" },
  { tx: 46, ty: -10, rot: 80, color: "#ef4444", shape: "circle" },
  { tx: 40, ty: 24, rot: 120, color: "#8b5cf6", shape: "rect" },
  { tx: 18, ty: 42, rot: 150, color: "#f59e0b", shape: "circle" },
  { tx: -16, ty: 44, rot: -140, color: "#0ea5e9", shape: "rect" },
  { tx: -40, ty: 26, rot: -110, color: "#10b981", shape: "circle" },
  { tx: -46, ty: -8, rot: -75, color: "#b65b26", shape: "rect" },
  { tx: -22, ty: -24, rot: -30, color: "#ec4899", shape: "circle" },
  { tx: 22, ty: -22, rot: 40, color: "#eab308", shape: "rect" },
  { tx: 28, ty: 10, rot: 95, color: "#14b8a6", shape: "circle" },
  { tx: -26, ty: 12, rot: -95, color: "#f97316", shape: "rect" },
  { tx: 0, ty: 32, rot: 180, color: "#6366f1", shape: "circle" }
];

function TurnIcon({ turn, size = 16 }) {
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
  source,
  setSource,
  destination,
  setDestination
}) {
  const [search, setSearch] = useState("");
  const [navActive, setNavActive] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [repeatPulseKey, setRepeatPulseKey] = useState(0);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [followCamera, setFollowCamera] = useState(true);

  const [cam, setCam] = useState({ scale: 1, tx: 0, ty: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const viewportRef = useRef(null);
  const dragRef = useRef({ active: false, startX: 0, startY: 0, origTx: 0, origTy: 0, moved: false });
  const pointersRef = useRef(new Map());
  const pinchRef = useRef({ active: false, startDist: 0, startScale: 1, midX: 0, midY: 0, origTx: 0, origTy: 0 });
  const timerRef = useRef(null);

  const coreLocations = useMemo(() => VENUE_LOCATIONS.filter((l) => l.core), []);
  const extraLocations = useMemo(() => VENUE_LOCATIONS.filter((l) => !l.core), []);

  const sidebarLocations = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return CORE_DESTINATIONS;
    return VENUE_LOCATIONS.map((l) => l.id).filter((name) =>
      name.toLowerCase().includes(q)
    );
  }, [search]);

  const route = useMemo(
    () => findOptimalRoute(source, destination),
    [source, destination]
  );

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
        if (onDone) {
          timerRef.current = setTimeout(onDone, 3600);
        }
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

  const focusOnSvgBox = useCallback((pts, minZoom = 1, maxZoom = 2.45, padding = 125) => {
    const el = viewportRef.current;
    if (!el || !pts || pts.length === 0) return;
    const vw = el.clientWidth;
    const vh = el.clientHeight;
    if (!vw || !vh) return;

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
    maxX = Math.min(MAP_WIDTH, maxX + padding);
    maxY = Math.min(MAP_HEIGHT, maxY + padding);

    const boxW = Math.max(150, maxX - minX);
    const boxH = Math.max(110, maxY - minY);

    const baseFit = Math.min(vw / MAP_WIDTH, vh / MAP_HEIGHT);
    const renderedW = MAP_WIDTH * baseFit;
    const renderedH = MAP_HEIGHT * baseFit;

    const targetScale = clamp(
      Math.min(vw / (boxW * baseFit), vh / (boxH * baseFit)),
      minZoom,
      maxZoom
    );

    const cxSvg = (minX + maxX) / 2;
    const cySvg = (minY + maxY) / 2;
    const offsetX = (vw - renderedW) / 2;
    const offsetY = (vh - renderedH) / 2;
    const cxPx = offsetX + cxSvg * baseFit;
    const cyPx = offsetY + cySvg * baseFit;

    let tx = vw / 2 - cxPx * targetScale;
    let ty = vh / 2 - cyPx * targetScale;

    const maxTx = Math.max(0, vw * 0.12);
    const minTx = vw - vw * targetScale - maxTx;
    const maxTy = Math.max(0, vh * 0.12);
    const minTy = vh - vh * targetScale - maxTy;

    tx = clamp(tx, minTx, maxTx);
    ty = clamp(ty, minTy, maxTy);

    setCam({ scale: targetScale, tx, ty });
  }, []);

  const fitFullRoute = useCallback(() => {
    if (!route?.points?.length) {
      setCam({ scale: 1, tx: 0, ty: 0 });
      return;
    }
    focusOnSvgBox(route.points, 1.05, 2.25, 100);
  }, [route, focusOnSvgBox]);

  const resetZoom = useCallback(() => {
    setFollowCamera(false);
    setCam({ scale: 1, tx: 0, ty: 0 });
  }, []);

  // Auto-focus full route whenever source/destination changes
  useEffect(() => {
    stopSpeech();
    setNavActive(false);
    setIsPaused(false);
    setActiveStepIdx(0);
    setFollowCamera(true);
    const id = requestAnimationFrame(() => {
      fitFullRoute();
    });
    return () => cancelAnimationFrame(id);
  }, [source, destination, fitFullRoute, stopSpeech]);

  // Auto-pan & zoom to active step ONLY while followCamera is active
  useEffect(() => {
    if (!navActive || !followCamera || !activeStep) return;
    const pts = activeStep.points?.length
      ? activeStep.points
      : [activeStep.fromPt, activeStep.toPt];
    focusOnSvgBox(pts, 1.38, 2.45, 130);
  }, [navActive, activeStepIdx, followCamera, activeStep, focusOnSvgBox]);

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

  // Step playback loop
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

  // Wheel zoom around pointer (disables auto-follow so user stays in control)
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const onWheel = (e) => {
      e.preventDefault();
      setFollowCamera(false);
      const rect = el.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const factor = e.deltaY < 0 ? 1.18 : 1 / 1.18;
      setCam((prev) => {
        const nextScale = clamp(prev.scale * factor, 1, 5);
        const ratio = nextScale / prev.scale;
        const nextTx = px - (px - prev.tx) * ratio;
        const nextTy = py - (py - prev.ty) * ratio;
        return {
          scale: nextScale,
          tx: clamp(nextTx, rect.width * (1 - nextScale) - 40, 40),
          ty: clamp(nextTy, rect.height * (1 - nextScale) - 40, 40)
        };
      });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  const zoomBy = (factor) => {
    setFollowCamera(false);
    const el = viewportRef.current;
    if (!el) return;
    const vw = el.clientWidth;
    const vh = el.clientHeight;
    const cx = vw / 2;
    const cy = vh / 2;
    setCam((prev) => {
      const nextScale = clamp(prev.scale * factor, 1, 5);
      const ratio = nextScale / prev.scale;
      return {
        scale: nextScale,
        tx: clamp(cx - (cx - prev.tx) * ratio, vw * (1 - nextScale) - 40, 40),
        ty: clamp(cy - (cy - prev.ty) * ratio, vh * (1 - nextScale) - 40, 40)
      };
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
      setFollowCamera(false);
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

    const el = viewportRef.current;
    if (!el) return;
    const vw = el.clientWidth;
    const vh = el.clientHeight;

    if (pointersRef.current.size === 2 && pinchRef.current.active) {
      const pts = [...pointersRef.current.values()];
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
      const p = pinchRef.current;
      const nextScale = clamp(p.startScale * (dist / p.startDist), 1, 5);
      const ratio = nextScale / p.startScale;
      setCam({
        scale: nextScale,
        tx: clamp(p.midX - (p.midX - p.origTx) * ratio, vw * (1 - nextScale) - 40, 40),
        ty: clamp(p.midY - (p.midY - p.origTy) * ratio, vh * (1 - nextScale) - 40, 40)
      });
    } else if (dragRef.current.active) {
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      if (!dragRef.current.moved && Math.hypot(dx, dy) > 4) {
        dragRef.current.moved = true;
        setFollowCamera(false);
      }
      setCam((prev) => ({
        ...prev,
        tx: clamp(dragRef.current.origTx + dx, vw * (1 - prev.scale) - 40, 40),
        ty: clamp(dragRef.current.origTy + dy, vh * (1 - prev.scale) - 40, 40)
      }));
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
    setFollowCamera(true);
    if (!navActive) {
      setActiveStepIdx(0);
      setIsPaused(false);
      setNavActive(true);
      setRepeatPulseKey((k) => k + 1);
      return;
    }
    if (isPaused) {
      if (activeStepIdx >= (route?.steps.length || 1) - 1) {
        setActiveStepIdx(0);
      }
      setIsPaused(false);
    } else {
      stopSpeech();
      setIsPaused(true);
    }
  };

  const handleRestart = () => {
    stopSpeech();
    setFollowCamera(true);
    setActiveStepIdx(0);
    setIsPaused(false);
    setNavActive(true);
    setRepeatPulseKey((k) => k + 1);
    if (route?.steps[0]) {
      focusOnSvgBox(route.steps[0].points, 1.38, 2.45, 130);
    }
  };

  const handleRepeat = () => {
    if (!route || !activeStep) return;
    setFollowCamera(true);
    if (!navActive) {
      setNavActive(true);
      setIsPaused(true);
    }
    setRepeatPulseKey((k) => k + 1);
    focusOnSvgBox(activeStep.points, 1.45, 2.55, 125);
    speakText(buildSpokenInstruction(activeStep, activeStepIdx));
  };

  const handlePrevStep = () => {
    if (!route) return;
    setFollowCamera(true);
    if (!navActive) {
      setNavActive(true);
      setIsPaused(true);
      setActiveStepIdx(0);
      setRepeatPulseKey((k) => k + 1);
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
    setFollowCamera(true);
    if (!navActive) {
      setNavActive(true);
      setIsPaused(true);
      setActiveStepIdx(0);
      setRepeatPulseKey((k) => k + 1);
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
    setFollowCamera(true);
    setNavActive(true);
    setIsPaused(true);
    setActiveStepIdx(idx);
    setRepeatPulseKey((k) => k + 1);
    const s = route.steps[idx];
    if (s) {
      focusOnSvgBox(s.points, 1.45, 2.55, 125);
      speakText(buildSpokenInstruction(s, idx));
    }
  };

  const swapEndpoints = () => {
    const prevSrc = source;
    setSource(destination);
    setDestination(prevSrc);
  };

  return (
    <section className="wrap page map-page">
      <div className="pagetitle">
        <div>
          <span className="eyebrow">BHARAT FUTURE CITY · A* SMART WAYFINDER</span>
          <h1>
            Find your <em>optimal route.</em>
          </h1>
          <p>
            Select any starting point and destination for turn-by-turn A*
            guidance (900 × 450 metres campus scale).
          </p>
        </div>
        <span className="schematic">A* Shortest Road Routing</span>
      </div>

      {/* Interactive Source & Destination Planner */}
      <div className="planner-bar">
        <div className="planner-field">
          <label htmlFor="src-select">STARTING POINT</label>
          <div className="select-wrap">
            <MapPin size={15} className="pin-src" />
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
          </div>
        </div>

        <button
          type="button"
          className="swap-btn"
          onClick={swapEndpoints}
          aria-label="Swap source and destination"
          title="Swap source and destination"
        >
          <ArrowLeftRight size={16} />
        </button>

        <div className="planner-field">
          <label htmlFor="dst-select">DESTINATION</label>
          <div className="select-wrap">
            <Navigation size={15} className="pin-dst" />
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

      <div className="maplayout">
        <aside className="sidebar">
          <div className="search">
            <Search size={15} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter destinations..."
            />
          </div>
          <div className="sidehead">QUICK DESTINATIONS · FROM {source.toUpperCase()}</div>
          <div className="dest-list">
            {sidebarLocations.map((name) => (
              <button
                className={`dest ${destination === name ? "chosen" : ""}`}
                key={name}
                onClick={() => setDestination(name)}
              >
                <span className="booth">
                  {String(VENUE_LOCATIONS.findIndex((l) => l.id === name) + 1).padStart(
                    2,
                    "0"
                  )}
                </span>
                <span>
                  <b>{name}</b>
                  <small>
                    {name === source
                      ? "Selected as starting point"
                      : `Optimal A* route from ${source}`}
                  </small>
                </span>
                <ChevronRight size={15} />
              </button>
            ))}
            {sidebarLocations.length === 0 && (
              <p className="empty">No matching space found.</p>
            )}
          </div>
          <div className="sidebar-note">
            <Sparkles size={16} />
            <span>
              <b>Smart Campus Rules Active</b>
              <small>
                Follows roads & courtyard plaza, enters only at doorway symbols,
                and opens tunnels only when directly connected.
              </small>
            </span>
          </div>
        </aside>

        <div className="maparea">
          <div className="mapheading">
            <div>
              <b>
                {source} → {destination}
              </b>
              <span>
                Drag to pan · Pinch or scroll to zoom · Dotted path keeps roads
                visible
              </span>
            </div>
            <span className="maptag">{Math.round(cam.scale * 100)}% ZOOM</span>
          </div>

          {/* Interactive Google-Maps-Style Pan & Zoom Frame */}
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
              <div className="gmap-media-box">
                <img
                  className="summitmap"
                  src="/tgis-floorplan.svg"
                  alt="Telangana Global Summit venue floorplan"
                  draggable={false}
                />
                {route && (
                  <svg
                    className="route-overlay"
                    viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
                    preserveAspectRatio="none"
                    role="img"
                    aria-label={`A* optimal route from ${source} to ${destination}`}
                  >
                    <defs>
                      <mask id="step-reveal-mask">
                        <rect x="0" y="0" width={MAP_WIDTH} height={MAP_HEIGHT} fill="black" />
                        {activeStep && (
                          <path
                            key={`step-mask-${source}-${destination}-${activeStepIdx}-${repeatPulseKey}`}
                            d={activeStep.segmentD}
                            fill="none"
                            stroke="white"
                            strokeWidth="22"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            pathLength="1"
                            className="step-mask-animate"
                          />
                        )}
                      </mask>
                    </defs>

                    {/* Preview mode: show complete dotted route; Active mode: show completed steps + remaining faint guide */}
                    {!navActive ? (
                      <>
                        <path d={route.pathD} className="route-dotted-halo" />
                        <path d={route.pathD} className="route-dotted-line" />
                      </>
                    ) : (
                      <>
                        <path d={route.pathD} className="route-dotted-upcoming" />
                        {completedPathD && (
                          <>
                            <path d={completedPathD} className="route-dotted-halo" />
                            <path d={completedPathD} className="route-dotted-line" />
                          </>
                        )}
                        {activeStep && (
                          <>
                            <path
                              d={activeStep.segmentD}
                              className="route-step-halo"
                              mask="url(#step-reveal-mask)"
                            />
                            <path
                              key={`step-dots-${activeStepIdx}-${repeatPulseKey}`}
                              d={activeStep.segmentD}
                              className="route-step-active"
                              mask="url(#step-reveal-mask)"
                            />
                            <circle
                              key={`step-beacon-${activeStepIdx}-${repeatPulseKey}`}
                              cx={activeStep.toPt.x}
                              cy={activeStep.toPt.y}
                              r="8"
                              className="step-beacon"
                            />
                          </>
                        )}
                      </>
                    )}

                    {/* Source Marker */}
                    <g transform={`translate(${route.source.x}, ${route.source.y})`}>
                      <circle r="10" className="pin-ring-src" />
                      <circle r="6" className="pin-dot-src" />
                    </g>

                    {/* Destination Marker + Arrival Confetti Burst */}
                    <g transform={`translate(${route.destination.x}, ${route.destination.y})`}>
                      {isAtDestination && (
                        <g
                          key={`confetti-${source}-${destination}-${activeStepIdx}-${repeatPulseKey}`}
                          className="confetti-burst"
                        >
                          {CONFETTI_PARTICLES.map((p, idx) =>
                            p.shape === "rect" ? (
                              <rect
                                key={idx}
                                x="-2.5"
                                y="-4"
                                width="5"
                                height="8"
                                rx="1.2"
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
                                r="3.2"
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
                      <circle r="13" className="pin-pulse-dst" />
                      <circle r="7" className="pin-dot-dst" />
                    </g>
                  </svg>
                )}
              </div>
            </div>

            {/* Live step status badge inside map */}
            <div className="route-live">
              <span
                className={`route-live-dot ${
                  isAtDestination ? "arrived" : navActive && !isPaused ? "pulsing" : ""
                }`}
              />
              <span>
                {!navActive
                  ? "OPTIMAL PATH PREVIEW"
                  : isAtDestination
                  ? `REACHED ${route.destination.shortName.toUpperCase()}`
                  : isPaused
                  ? `PAUSED · STEP ${activeStepIdx + 1}/${route?.steps.length || 1}`
                  : `STEP ${activeStepIdx + 1}/${route?.steps.length || 1} ACTIVE`}
              </span>
            </div>

            {/* Google-Maps-style floating map controls */}
            <div className="map-hud-controls">
              <button
                type="button"
                onClick={() => zoomBy(1.3)}
                title="Zoom in"
                aria-label="Zoom in"
              >
                <Plus size={16} />
              </button>
              <button
                type="button"
                onClick={() => zoomBy(1 / 1.3)}
                title="Zoom out"
                aria-label="Zoom out"
              >
                <Minus size={16} />
              </button>
              <button
                type="button"
                onClick={() => {
                  setFollowCamera(false);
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
                title="Reset full campus view"
                aria-label="Reset view"
              >
                <RotateCcw size={15} />
              </button>
              <button
                type="button"
                className={followCamera ? "hud-on" : ""}
                onClick={() => {
                  const next = !followCamera;
                  setFollowCamera(next);
                  if (next && navActive && activeStep) {
                    focusOnSvgBox(activeStep.points, 1.38, 2.45, 130);
                  }
                }}
                title="Auto-pan & zoom to active step"
                aria-label="Toggle auto-follow camera"
              >
                <LocateFixed size={15} />
              </button>
            </div>
          </div>

          {/* Turn-by-Turn Guidance & Playback Controls */}
          {route && activeStep && (
            <div className="guidance-panel">
              <div className="guidance-hero">
                <div className={`turn-badge turn-${activeStep.turn}`}>
                  <TurnIcon turn={activeStep.turn} size={20} />
                </div>
                <div className="guidance-text">
                  <div className="guidance-meta">
                    <span>
                      STEP {activeStepIdx + 1} OF {route.steps.length}
                    </span>
                    <b>~{activeStep.distanceMeters} metres</b>
                    <small>{activeStep.road}</small>
                  </div>
                  <h3>{activeStep.instruction}</h3>
                  <p>
                    {isAtDestination
                      ? `You have reached ${route.destination.name}. ${activeStep.landmarkNote}`
                      : activeStep.landmarkNote}
                  </p>
                </div>
              </div>

              <div className="playback-bar">
                <button
                  type="button"
                  className="primary playback-main"
                  onClick={handleStartOrTogglePause}
                >
                  {!navActive ? (
                    <>
                      <Play size={15} /> Start guidance
                    </>
                  ) : isPaused ? (
                    <>
                      <Play size={15} /> Resume
                    </>
                  ) : (
                    <>
                      <Pause size={15} /> Pause
                    </>
                  )}
                </button>

                <button
                  type="button"
                  className="ctrl-btn"
                  onClick={handlePrevStep}
                  disabled={!navActive || activeStepIdx <= 0}
                  title="Go to previous step"
                >
                  <SkipBack size={15} /> Previous
                </button>

                <button
                  type="button"
                  className="ctrl-btn"
                  onClick={handleRepeat}
                  title="Repeat current instruction & highlight path"
                >
                  <RotateCw size={15} /> Repeat
                </button>

                <button
                  type="button"
                  className="ctrl-btn"
                  onClick={handleNextStep}
                  disabled={navActive && activeStepIdx >= route.steps.length - 1}
                  title="Go to next step"
                >
                  <SkipForward size={15} /> Next
                </button>

                <button
                  type="button"
                  className="ctrl-btn"
                  onClick={handleRestart}
                  title="Restart journey from Step 1"
                >
                  <RotateCcw size={15} /> Restart
                </button>

                <button
                  type="button"
                  className={`voice-toggle ${voiceEnabled ? "voice-on" : ""}`}
                  onClick={() => {
                    const next = !voiceEnabled;
                    setVoiceEnabled(next);
                    if (!next) stopSpeech();
                  }}
                >
                  {voiceEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
                  <span>{voiceEnabled ? "Voice on" : "Voice off"}</span>
                </button>
              </div>

              {/* Interactive Step-by-Step List */}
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
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
