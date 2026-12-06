import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUp,
  ChevronDown,
  Compass,
  CornerUpLeft,
  CornerUpRight,
  Flag,
  HelpCircle,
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
  VolumeX,
  X
} from "lucide-react";
import {
  findOptimalRoute,
  MAP_HEIGHT,
  MAP_WIDTH,
  VENUE_LOCATIONS
} from "./venueGraph";
import {
  EXPO2_HEIGHT,
  EXPO2_SPACES,
  EXPO2_STALL_BOXES,
  EXPO2_WIDTH
} from "./expo2Graph";
import { EXPO2_EXHIBITORS } from "./summitData";

const V_WIDTH = MAP_HEIGHT; // 842.25 after -90° rotation
const V_HEIGHT = MAP_WIDTH; // 1190.25 after -90° rotation

const QUICK_DESTINATIONS = [
  { id: "Women Enterprise Pavilion", label: "Women Enterprise" },
  { id: "Expo Area 1", label: "Expo 1" },
  { id: "Expo Area 3", label: "Expo 3" },
  { id: "Expo Area 4", label: "Expo 4" },
  { id: "Expo Area 5", label: "Expo 5" },
  { id: "Expo Area 6", label: "Expo 6" },
  { id: "Inaugural Hall", label: "Inaugural" },
  { id: "Telangana Pavilion", label: "Telangana" },
  { id: "AVGC Food Court", label: "Food Court" },
  { id: "General Dining – 1", label: "Dining 1" },
  { id: "Bathukamma", label: "Bathukamma" },
  { id: "Stage Area", label: "Stage Area" },
  { id: "Tribal", label: "Tribal" }
];

const SOURCE_OPTIONS = VENUE_LOCATIONS.map((loc) => ({
  id: loc.id,
  label: loc.shortName
}));

const SHOWCASE_SOURCES = new Set(["Gate", "Registration", "Admin Block"]);

const GROUP_FILL = {
  SERP: { fill: "#eef6ff", stroke: "#0059ff" },
  MEPMA: { fill: "#ecfeff", stroke: "#0891b2" },
  "Women MSME": { fill: "#f5f3ff", stroke: "#6d28d9" },
  "Women Startups": { fill: "#f0fdf4", stroke: "#059669" },
  Special: { fill: "#dbeafe", stroke: "#0059ff" }
};

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

// Convert original horizontal map (x, y) into -90° rotated vertical coordinates
const toVertical = (pt) => ({
  x: pt.y,
  y: MAP_WIDTH - pt.x
});

const stepTurnIcon = (turn, isFinal) => {
  if (isFinal) return <Flag size={18} />;
  if (turn === "left") return <CornerUpLeft size={18} />;
  if (turn === "right") return <CornerUpRight size={18} />;
  if (turn === "start") return <Navigation size={18} />;
  return <ArrowUp size={18} />;
};

const interpolatePolyline = (pts, ratio) => {
  if (!pts || pts.length === 0) return { x: 0, y: 0 };
  if (pts.length === 1 || ratio <= 0) return pts[0];
  if (ratio >= 1) return pts[pts.length - 1];

  let total = 0;
  const segs = [];
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    segs.push(d);
    total += d;
  }
  if (total <= 0) return pts[0];

  const target = total * ratio;
  let acc = 0;
  for (let i = 0; i < segs.length; i++) {
    const d = segs[i];
    if (acc + d >= target && d > 0) {
      const t = (target - acc) / d;
      return {
        x: pts[i].x + (pts[i + 1].x - pts[i].x) * t,
        y: pts[i].y + (pts[i + 1].y - pts[i].y) * t
      };
    }
    acc += d;
  }
  return pts[pts.length - 1];
};

const wrapCompanyLines = (name, maxChars = 11, maxLines = 3) => {
  const words = name.replace(/\s*\(Brand\s*-\s*/i, " (").split(/\s+/);
  const lines = [];
  let cur = "";
  for (const w of words) {
    if (!cur) {
      cur = w;
    } else if (cur.length + 1 + w.length <= maxChars) {
      cur += ` ${w}`;
    } else {
      lines.push(cur);
      cur = w;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (cur && lines.length < maxLines) {
    const remainingWords = words.slice(lines.join(" ").split(/\s+/).filter(Boolean).length);
    const tail = lines.length === maxLines - 1 && remainingWords.length > 0 ? remainingWords.join(" ") : cur;
    lines.push(tail.length > maxChars + 2 ? `${tail.slice(0, maxChars)}…` : tail);
  }
  return lines.slice(0, maxLines);
};

export default function VenueMapView({
  source,
  destination,
  onChangeSource,
  onChangeDestination,
  mapLayer = "campus",
  onChangeMapLayer,
  focusedBooth,
  onSelectBooth,
  onOpenNavi
}) {
  const [routeMode, setRouteMode] = useState("showcase");
  const [isPlaying, setIsPlaying] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [voiceOn, setVoiceOn] = useState(true);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [stepProgress, setStepProgress] = useState(0);
  const [replayNonce, setReplayNonce] = useState(0);
  const [following, setFollowing] = useState(true);
  const [showAllSteps, setShowAllSteps] = useState(false);
  const [showSourceMenu, setShowSourceMenu] = useState(false);
  const [tappedZone, setTappedZone] = useState(null);
  const [arrivalConfetti, setArrivalConfetti] = useState(false);

  // Expo 2 interactive stalls state
  const [boothFilter, setBoothFilter] = useState("");
  const [selectedSpaceNote, setSelectedSpaceNote] = useState(null);

  // Pan & zoom state shared smoothly across views
  const [cam, setCam] = useState({ scale: 1, x: 0, y: 0 });
  const [smoothTransition, setSmoothTransition] = useState(true);
  const [expo2Cam, setExpo2Cam] = useState({ scale: 1, x: 0, y: 0 });

  const viewportRef = useRef(null);
  const mediaRef = useRef(null);
  const expo2ViewportRef = useRef(null);
  const expo2MediaRef = useRef(null);

  const followingRef = useRef(true);
  followingRef.current = following;

  const pointersRef = useRef(new Map());
  const gestureRef = useRef({
    dragging: false,
    moved: false,
    startX: 0,
    startY: 0,
    startCamX: 0,
    startCamY: 0,
    pinchDist: 0,
    pinchScale: 1
  });

  const stepAnimRafRef = useRef(null);
  const autoAdvanceTimerRef = useRef(null);

  const route = useMemo(
    () => findOptimalRoute(source, destination, routeMode),
    [source, destination, routeMode]
  );

  const activeStep =
    route.steps[currentStepIndex] || route.steps[route.steps.length - 1] || null;
  const activePts = activeStep?.points || route.points || [];
  const movingDotPt = useMemo(
    () => interpolatePolyline(activePts, stepProgress),
    [activePts, stepProgress]
  );

  const exhibitorByBooth = useMemo(() => {
    const map = {};
    for (const ex of EXPO2_EXHIBITORS) map[ex.booth] = ex;
    return map;
  }, []);

  const selectedExhibitor = useMemo(
    () => (focusedBooth ? exhibitorByBooth[focusedBooth] || null : null),
    [focusedBooth, exhibitorByBooth]
  );

  const showcaseApplicable = SHOWCASE_SOURCES.has(source);

  const clampCamera = (nextCam, vpEl, mEl) => {
    if (!vpEl || !mEl) return nextCam;
    const vw = vpEl.clientWidth || 360;
    const vh = vpEl.clientHeight || 520;
    const mw = mEl.clientWidth || vw;
    const mh = mEl.clientHeight || vh;
    const scale = clamp(nextCam.scale, 1, 5.2);
    const scaledW = mw * scale;
    const scaledH = mh * scale;
    const minX = Math.min(0, vw - scaledW);
    const maxX = scaledW < vw ? (vw - scaledW) / 2 : 0;
    const minY = Math.min(0, vh - scaledH);
    const maxY = scaledH < vh ? (vh - scaledH) / 2 : 0;
    return {
      scale,
      x: clamp(nextCam.x, minX, maxX),
      y: clamp(nextCam.y, minY, maxY)
    };
  };

  // Focus camera onto original horizontal SVG points converted to rotated vertical frame
  const focusCampusPoints = (origPts, instant = false, maxScale = 2.65) => {
    const vp = viewportRef.current;
    const media = mediaRef.current;
    if (!vp || !media || !origPts || origPts.length === 0) return;

    const vw = vp.clientWidth;
    const vh = vp.clientHeight;
    const mw = media.clientWidth;
    const mh = media.clientHeight;
    if (!vw || !vh || !mw || !mh) return;

    const vPts = origPts.map(toVertical);
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const p of vPts) {
      if (p.x < minX) minX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.x > maxX) maxX = p.x;
      if (p.y > maxY) maxY = p.y;
    }

    const spanX = Math.max(95, maxX - minX + 130);
    const spanY = Math.max(120, maxY - minY + 145);

    const basePtX = (mw / V_WIDTH) * spanX;
    const basePtY = (mh / V_HEIGHT) * spanY;
    const fitScale = clamp(Math.min((vw * 0.84) / basePtX, (vh * 0.8) / basePtY), 1.05, maxScale);

    const cx = ((minX + maxX) / 2 / V_WIDTH) * mw;
    const cy = ((minY + maxY) / 2 / V_HEIGHT) * mh;

    setSmoothTransition(!instant);
    setCam(
      clampCamera(
        {
          scale: fitScale,
          x: vw / 2 - cx * fitScale,
          y: vh / 2 - cy * fitScale
        },
        vp,
        media
      )
    );
  };

  const resetCampusOverview = () => {
    setFollowing(false);
    followingRef.current = false;
    setSmoothTransition(true);
    focusCampusPoints(route.points, false, 1.9);
  };

  // Reset guidance cleanly when route changes
  useEffect(() => {
    setCurrentStepIndex(0);
    setStepProgress(0);
    setIsPlaying(true);
    setIsPaused(false);
    setFollowing(true);
    followingRef.current = true;
    setTappedZone(null);
    setArrivalConfetti(false);
    setReplayNonce((n) => n + 1);
  }, [source, destination, routeMode]);

  // Auto-pan & zoom smoothly to active step when following is ON
  useEffect(() => {
    if (mapLayer !== "campus") return;
    if (!followingRef.current) return;
    const t = setTimeout(() => {
      if (!followingRef.current) return;
      if (activeStep?.points?.length) {
        focusCampusPoints(activeStep.points, false, 2.55);
      } else if (route.points?.length) {
        focusCampusPoints(route.points, false, 1.85);
      }
    }, 60);
    return () => clearTimeout(t);
  }, [currentStepIndex, mapLayer, route.points, activeStep]);

  // Middle-ground paced step-by-step playback: speak -> pause proportional to distance -> advance
  useEffect(() => {
    if (stepAnimRafRef.current) cancelAnimationFrame(stepAnimRafRef.current);
    if (autoAdvanceTimerRef.current) clearTimeout(autoAdvanceTimerRef.current);

    if (mapLayer !== "campus" || !route.steps.length || !activeStep) {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      return;
    }

    if (!isPlaying || isPaused) {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      return;
    }

    let cancelled = false;
    const isLastStep = currentStepIndex >= route.steps.length - 1;
    const dwellMs = isLastStep
      ? 2400
      : Math.round(clamp(2600 + (activeStep.distanceMeters || 60) * 16, 3000, 6200));

    const startWalkProgress = () => {
      if (cancelled) return;
      const startAt = performance.now();
      const tick = (now) => {
        if (cancelled) return;
        const t = Math.min(1, (now - startAt) / dwellMs);
        setStepProgress(t);
        if (t < 1) {
          stepAnimRafRef.current = requestAnimationFrame(tick);
        } else if (isLastStep) {
          setArrivalConfetti(true);
          setIsPlaying(false);
        } else {
          setStepProgress(0);
          setCurrentStepIndex((idx) => Math.min(route.steps.length - 1, idx + 1));
        }
      };
      stepAnimRafRef.current = requestAnimationFrame(tick);
    };

    const spokenText = `${activeStep.instruction.replace(/\bm\b/g, "metres")}${
      activeStep.landmarkNote ? `. ${activeStep.landmarkNote}` : ""
    }${isLastStep ? `. You have arrived at ${route.destination.name}.` : ""}`;

    if (voiceOn && typeof window !== "undefined" && window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(spokenText);
        utter.rate = 1.02;
        utter.lang = "en-IN";
        let startedWalk = false;
        const beginOnce = () => {
          if (startedWalk || cancelled) return;
          startedWalk = true;
          startWalkProgress();
        };
        utter.onend = beginOnce;
        utter.onerror = beginOnce;
        const estSpeechMs = clamp(spokenText.split(/\s+/).length * 430, 1800, 7500);
        autoAdvanceTimerRef.current = setTimeout(beginOnce, estSpeechMs);
        window.speechSynthesis.speak(utter);
      } catch {
        startWalkProgress();
      }
    } else {
      startWalkProgress();
    }

    return () => {
      cancelled = true;
      if (stepAnimRafRef.current) cancelAnimationFrame(stepAnimRafRef.current);
      if (autoAdvanceTimerRef.current) clearTimeout(autoAdvanceTimerRef.current);
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, [
    mapLayer,
    isPlaying,
    isPaused,
    currentStepIndex,
    replayNonce,
    voiceOn,
    route.destination.name,
    route.steps.length,
    activeStep
  ]);

  const normalizedFilter = boothFilter.trim().toLowerCase();

  const matchingStalls = useMemo(() => {
    if (!normalizedFilter) return [];
    return EXPO2_EXHIBITORS.filter(
      (ex) =>
        ex.booth.includes(normalizedFilter) ||
        ex.company.toLowerCase().includes(normalizedFilter) ||
        ex.sector.toLowerCase().includes(normalizedFilter) ||
        ex.group.toLowerCase().includes(normalizedFilter)
    );
  }, [normalizedFilter]);

  // Focus Expo 2 booth when jumped from Assistant/Exhibitors or narrowed via search
  useEffect(() => {
    if (mapLayer !== "expo2") return;
    const targetBooth =
      focusedBooth || (normalizedFilter && matchingStalls.length > 0 ? matchingStalls[0].booth : null);
    if (!targetBooth) return;
    const stall = EXPO2_STALL_BOXES.find((s) => s.booth === targetBooth);
    const vp = expo2ViewportRef.current;
    const media = expo2MediaRef.current;
    if (!stall || !vp || !media) return;
    const vw = vp.clientWidth;
    const vh = vp.clientHeight;
    const mw = media.clientWidth;
    const mh = media.clientHeight;
    if (!vw || !vh || !mw || !mh) return;
    const scale = 2.6;
    const cx = (stall.cx / EXPO2_WIDTH) * mw;
    const cy = (stall.cy / EXPO2_HEIGHT) * mh;
    setExpo2Cam(
      clampCamera(
        { scale, x: vw / 2 - cx * scale, y: vh / 2 - cy * scale },
        vp,
        media
      )
    );
  }, [mapLayer, focusedBooth, normalizedFilter, matchingStalls]);

  // Unified pointer pan & pinch handler generator for Campus and Expo 2 viewports
  const makePointerHandlers = (isExpo2) => {
    const vp = () => (isExpo2 ? expo2ViewportRef.current : viewportRef.current);
    const media = () => (isExpo2 ? expo2MediaRef.current : mediaRef.current);
    const setTargetCam = isExpo2 ? setExpo2Cam : setCam;
    const getCurCam = isExpo2 ? expo2Cam : cam;

    return {
      onPointerDown: (e) => {
        if (e.button && e.button !== 0) return;
        // Defer setPointerCapture until >6px drag so normal taps still click SVG <rect> / buttons cleanly
        pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

        if (!isExpo2) setSmoothTransition(false);

        if (pointersRef.current.size === 1) {
          gestureRef.current = {
            dragging: true,
            moved: false,
            startX: e.clientX,
            startY: e.clientY,
            startCamX: getCurCam.x,
            startCamY: getCurCam.y,
            pinchDist: 0,
            pinchScale: getCurCam.scale
          };
        } else if (pointersRef.current.size === 2) {
          const pts = [...pointersRef.current.values()];
          gestureRef.current.pinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
          gestureRef.current.pinchScale = getCurCam.scale;
          if (!isExpo2) {
            setFollowing(false);
            followingRef.current = false;
          }
        }
      },
      onPointerMove: (e) => {
        if (!pointersRef.current.has(e.pointerId)) return;
        pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

        if (pointersRef.current.size === 2) {
          const pts = [...pointersRef.current.values()];
          const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
          if (gestureRef.current.pinchDist > 8) {
            const factor = dist / gestureRef.current.pinchDist;
            const targetScale = clamp(gestureRef.current.pinchScale * factor, 1, 5.2);
            const vpEl = vp();
            const rect = vpEl?.getBoundingClientRect();
            const midX = rect ? (pts[0].x + pts[1].x) / 2 - rect.left : 0;
            const midY = rect ? (pts[0].y + pts[1].y) / 2 - rect.top : 0;
            setTargetCam((prev) => {
              const ratio = targetScale / prev.scale;
              return clampCamera(
                {
                  scale: targetScale,
                  x: midX - (midX - prev.x) * ratio,
                  y: midY - (midY - prev.y) * ratio
                },
                vp(),
                media()
              );
            });
          }
          return;
        }

        if (!gestureRef.current.dragging) return;
        const dx = e.clientX - gestureRef.current.startX;
        const dy = e.clientY - gestureRef.current.startY;
        if (Math.hypot(dx, dy) > 6) {
          if (!gestureRef.current.moved) {
            e.currentTarget.setPointerCapture?.(e.pointerId);
          }
          gestureRef.current.moved = true;
          if (!isExpo2 && followingRef.current) {
            setFollowing(false);
            followingRef.current = false;
          }
        }
        setTargetCam((prev) =>
          clampCamera(
            {
              scale: prev.scale,
              x: gestureRef.current.startCamX + dx,
              y: gestureRef.current.startCamY + dy
            },
            vp(),
            media()
          )
        );
      },
      onPointerUp: (e) => {
        pointersRef.current.delete(e.pointerId);
        if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
        if (pointersRef.current.size === 0) gestureRef.current.dragging = false;
      }
    };
  };

  // Non-passive wheel zoom so desktop wheel zooms smoothly without console warnings or page scroll
  useEffect(() => {
    const isExpo2 = mapLayer === "expo2";
    const vpEl = isExpo2 ? expo2ViewportRef.current : viewportRef.current;
    const mEl = isExpo2 ? expo2MediaRef.current : mediaRef.current;
    if (!vpEl || !mEl) return;
    const setTargetCam = isExpo2 ? setExpo2Cam : setCam;
    const onNativeWheel = (e) => {
      e.preventDefault();
      if (!isExpo2) {
        setSmoothTransition(false);
        setFollowing(false);
        followingRef.current = false;
      }
      const rect = vpEl.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const delta = e.deltaY < 0 ? 1.18 : 0.85;
      setTargetCam((prev) => {
        const nextScale = clamp(prev.scale * delta, 1, 5.2);
        const ratio = nextScale / prev.scale;
        return clampCamera(
          {
            scale: nextScale,
            x: px - (px - prev.x) * ratio,
            y: py - (py - prev.y) * ratio
          },
          vpEl,
          mEl
        );
      });
    };
    vpEl.addEventListener("wheel", onNativeWheel, { passive: false });
    return () => vpEl.removeEventListener("wheel", onNativeWheel);
  }, [mapLayer]);

  const adjustZoom = (isExpo2, factor) => {
    const vpEl = isExpo2 ? expo2ViewportRef.current : viewportRef.current;
    const mEl = isExpo2 ? expo2MediaRef.current : mediaRef.current;
    const setTargetCam = isExpo2 ? setExpo2Cam : setCam;
    if (!vpEl || !mEl) return;
    if (!isExpo2) {
      setSmoothTransition(true);
      setFollowing(false);
      followingRef.current = false;
    }
    const cx = vpEl.clientWidth / 2;
    const cy = vpEl.clientHeight / 2;
    setTargetCam((prev) => {
      const nextScale = clamp(prev.scale * factor, 1, 5.2);
      const ratio = nextScale / prev.scale;
      return clampCamera(
        { scale: nextScale, x: cx - (cx - prev.x) * ratio, y: cy - (cy - prev.y) * ratio },
        vpEl,
        mEl
      );
    });
  };

  const handlePauseResume = () => {
    if (!isPlaying) {
      // Restart from current or beginning
      if (currentStepIndex >= route.steps.length - 1 && stepProgress >= 0.99) {
        setCurrentStepIndex(0);
        setStepProgress(0);
      }
      setIsPaused(false);
      setIsPlaying(true);
      setReplayNonce((n) => n + 1);
      return;
    }
    setIsPaused((p) => !p);
  };

  const handleRestart = () => {
    setCurrentStepIndex(0);
    setStepProgress(0);
    setIsPaused(false);
    setIsPlaying(true);
    setFollowing(true);
    followingRef.current = true;
    setArrivalConfetti(false);
    setReplayNonce((n) => n + 1);
  };

  const handlePrevStep = () => {
    setStepProgress(0);
    setCurrentStepIndex((i) => Math.max(0, i - 1));
    setIsPaused(false);
    setIsPlaying(true);
    setFollowing(true);
    followingRef.current = true;
    setReplayNonce((n) => n + 1);
  };

  const handleNextStep = () => {
    setStepProgress(0);
    setCurrentStepIndex((i) => Math.min(route.steps.length - 1, i + 1));
    setIsPaused(false);
    setIsPlaying(true);
    setFollowing(true);
    followingRef.current = true;
    setReplayNonce((n) => n + 1);
  };

  const handleReplayStep = () => {
    setStepProgress(0);
    setIsPaused(false);
    setIsPlaying(true);
    setFollowing(true);
    followingRef.current = true;
    setReplayNonce((n) => n + 1);
  };

  const handleZoneClick = (loc, e) => {
    e.stopPropagation();
    if (gestureRef.current.moved) return;
    setTappedZone(loc);
    setShowSourceMenu(false);
  };

  const campusPointers = makePointerHandlers(false);
  const expo2Pointers = makePointerHandlers(true);

  return (
    <section className="nav-shell" aria-label="Indoor Navigation">
      {/* Compact top bar: Layer switch + Source pill + Quick Destinations */}
      <div className="nav-topbar">
        <div className="nav-topbar-row">
          <div className="layer-switch" role="tablist" aria-label="Map level">
            <button
              type="button"
              role="tab"
              aria-selected={mapLayer === "campus"}
              className={mapLayer === "campus" ? "active" : ""}
              onClick={() => onChangeMapLayer("campus")}
            >
              <Compass size={14} /> Campus Map
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mapLayer === "expo2"}
              className={mapLayer === "expo2" ? "active" : ""}
              onClick={() => onChangeMapLayer("expo2")}
            >
              <Store size={14} /> Women Enterprise (67)
            </button>
          </div>

          <button type="button" className="mini-navi-btn" onClick={onOpenNavi} title="Ask Navi">
            <HelpCircle size={14} /> Navi
          </button>
        </div>

        {mapLayer === "campus" && (
          <>
            {/* Source + Discreet Shortcut toggle + Distance metrics */}
            <div className="route-strip">
              <div className="source-picker-wrap">
                <button
                  type="button"
                  className="source-pill"
                  onClick={() => setShowSourceMenu((s) => !s)}
                  aria-expanded={showSourceMenu}
                >
                  <MapPin size={13} className="pin-green" />
                  <span>At: <strong>{route.source.shortName}</strong></span>
                  <ChevronDown size={13} />
                </button>
                {showSourceMenu && (
                  <div className="source-dropdown" role="listbox" aria-label="Select starting point">
                    <div className="source-dd-head">Where are you right now?</div>
                    <div className="source-dd-grid">
                      {SOURCE_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          className={opt.id === source ? "active" : ""}
                          onClick={() => {
                            onChangeSource(opt.id);
                            setShowSourceMenu(false);
                          }}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <span className="route-arrow">→</span>
              <span className="dest-pill-label" title={route.destination.name}>
                {route.destination.shortName}
              </span>

              <div className="route-metrics-end">
                <span className="metric-tag">
                  ~{route.totalMeters} m · {route.walkMinutes} min
                </span>
                {showcaseApplicable && (
                  <button
                    type="button"
                    className={`discreet-mode-pill ${routeMode === "direct" ? "is-direct" : ""}`}
                    onClick={() => setRouteMode((m) => (m === "showcase" ? "direct" : "showcase"))}
                    title={
                      routeMode === "showcase"
                        ? "Currently taking the inside Expo showcase walk. Tap for direct road."
                        : "Currently taking direct perimeter road. Tap for inside Expo showcase walk."
                    }
                  >
                    {routeMode === "showcase" ? "Direct road" : "Showcase route"}
                  </button>
                )}
              </div>
            </div>

            {/* 1-Tap Quick Destination Chips */}
            <div className="quick-dest-strip" role="region" aria-label="Quick destinations">
              {QUICK_DESTINATIONS.filter((q) => q.id !== source).map((q) => (
                <button
                  key={q.id}
                  type="button"
                  className={`qdest-chip ${destination === q.id ? "active" : ""}`}
                  onClick={() => onChangeDestination(q.id)}
                >
                  {q.label}
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {/* CAMPUS VERTICAL MAP + TOP GUIDANCE BANNER */}
      {mapLayer === "campus" ? (
        <div className="campus-stage">
          {/* Google-Maps-Style Top Guidance Banner with Pause / Replay / Restart / Prev / Next */}
          {activeStep && (
            <div className={`gmap-top-banner ${isPaused ? "is-paused" : ""}`}>
              <div className="gmap-banner-main">
                <span className="gmap-turn-badge" aria-hidden="true">
                  {stepTurnIcon(activeStep.turn, currentStepIndex === route.steps.length - 1)}
                </span>
                <div className="gmap-banner-text">
                  <div className="gmap-banner-meta">
                    <span>
                      Step {currentStepIndex + 1} of {route.steps.length} · ~{activeStep.distanceMeters} m
                    </span>
                    {route.isShowcaseRoute && currentStepIndex === 0 && (
                      <span className="showcase-tag">Inside Summit Route</span>
                    )}
                  </div>
                  <p className="gmap-instruction">{activeStep.instruction}</p>
                  {activeStep.landmarkNote && (
                    <p className="gmap-landmark">{activeStep.landmarkNote}</p>
                  )}
                </div>
                <button
                  type="button"
                  className={`gmap-icon-btn ${voiceOn ? "is-on" : ""}`}
                  onClick={() => setVoiceOn((v) => !v)}
                  aria-label={voiceOn ? "Mute voice guidance" : "Turn on voice guidance"}
                  title={voiceOn ? "Voice On" : "Voice Muted"}
                >
                  {voiceOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
                </button>
              </div>

              {/* Animated step-pacing progress indicator */}
              <div className="step-pace-track" aria-hidden="true">
                <div
                  className="step-pace-fill"
                  style={{ width: `${Math.round(stepProgress * 100)}%` }}
                />
              </div>

              {/* Clear Top Playback Controls + Pause Subtext */}
              <div className="gmap-controls-bar">
                <div className="gmap-ctrl-btns">
                  <button
                    type="button"
                    className="ctrl-btn"
                    onClick={handlePrevStep}
                    disabled={currentStepIndex === 0}
                    title="Previous step"
                    aria-label="Previous step"
                  >
                    <SkipBack size={14} /> <span>Prev</span>
                  </button>
                  <button
                    type="button"
                    className={`ctrl-btn ctrl-primary ${isPaused ? "is-resume" : ""}`}
                    onClick={handlePauseResume}
                    title={isPlaying && !isPaused ? "Pause guidance" : "Resume guidance"}
                  >
                    {isPlaying && !isPaused ? <Pause size={14} /> : <Play size={14} />}
                    <span>{isPlaying && !isPaused ? "Pause" : isPaused ? "Resume" : "Play"}</span>
                  </button>
                  <button
                    type="button"
                    className="ctrl-btn"
                    onClick={handleReplayStep}
                    title="Replay current step"
                    aria-label="Replay current step"
                  >
                    <RotateCw size={14} /> <span>Replay</span>
                  </button>
                  <button
                    type="button"
                    className="ctrl-btn"
                    onClick={handleNextStep}
                    disabled={currentStepIndex >= route.steps.length - 1}
                    title="Next step"
                    aria-label="Next step"
                  >
                    <span>Next</span> <SkipForward size={14} />
                  </button>
                  <button
                    type="button"
                    className="ctrl-btn"
                    onClick={handleRestart}
                    title="Restart route from start"
                    aria-label="Restart route"
                  >
                    <RotateCcw size={14} /> <span>Restart</span>
                  </button>
                </div>
                <div className="gmap-subhint">
                  <span>
                    {isPaused
                      ? "Paused — explore any block on the map or tap Resume"
                      : "You can pause anytime to explore nearby halls"}
                  </span>
                  <button
                    type="button"
                    className="steps-drawer-btn"
                    onClick={() => setShowAllSteps((s) => !s)}
                  >
                    {showAllSteps ? "Hide steps" : `All ${route.steps.length} steps`}
                  </button>
                </div>
              </div>

              {showAllSteps && (
                <ol className="all-steps-dropdown">
                  {route.steps.map((st, idx) => (
                    <li
                      key={st.index}
                      className={idx === currentStepIndex ? "is-current" : ""}
                      onClick={() => {
                        setCurrentStepIndex(idx);
                        setStepProgress(0);
                        setIsPaused(false);
                        setIsPlaying(true);
                        setFollowing(true);
                        followingRef.current = true;
                        setReplayNonce((n) => n + 1);
                        setShowAllSteps(false);
                      }}
                    >
                      <span className="st-idx">{idx + 1}</span>
                      <div>
                        <strong>{st.instruction}</strong>
                        {st.landmarkNote && <small>{st.landmarkNote}</small>}
                      </div>
                      <span>~{st.distanceMeters} m</span>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          )}

          {/* Vertical Rotated Map Viewport (Gate at bottom, Expo 3 at top) */}
          <div
            ref={viewportRef}
            className="gmap-viewport vertical-viewport"
            {...campusPointers}
            onClick={() => {
              if (!gestureRef.current.moved) {
                setTappedZone(null);
                setShowSourceMenu(false);
              }
            }}
          >
            <div
              ref={mediaRef}
              className={`gmap-media ${smoothTransition ? "is-smooth" : ""}`}
              style={{
                transform: `translate(${cam.x}px, ${cam.y}px) scale(${cam.scale})`
              }}
            >
              <svg
                className="vertical-map-svg"
                viewBox={`0 0 ${V_WIDTH} ${V_HEIGHT}`}
                role="img"
                aria-label="Telangana Global Summit Vertical Venue Map"
              >
                <defs>
                  <filter id="routeGlow" x="-20%" y="-20%" width="140%" height="140%">
                    <feDropShadow dx="0" dy="1" stdDeviation="2.5" floodColor="#0059ff" floodOpacity="0.35" />
                  </filter>
                </defs>

                {/* Rotate landscape map -90° so Gate (left side) becomes Bottom */}
                <g transform={`translate(0, ${V_HEIGHT}) rotate(-90)`}>
                  <image
                    href="/tgis-floorplan.svg"
                    x="0"
                    y="0"
                    width={MAP_WIDTH}
                    height={MAP_HEIGHT}
                  />

                  {/* Clickable Building Block Hitboxes */}
                  {VENUE_LOCATIONS.map((loc) => {
                    if (!loc.box) return null;
                    const isSrc = loc.id === source;
                    const isDst = loc.id === destination;
                    const isTapped = tappedZone?.id === loc.id;
                    return (
                      <rect
                        key={loc.id}
                        x={loc.box.x}
                        y={loc.box.y}
                        width={loc.box.w}
                        height={loc.box.h}
                        rx="6"
                        className={`map-hitbox ${isSrc ? "is-src" : ""} ${isDst ? "is-dst" : ""} ${
                          isTapped ? "is-tapped" : ""
                        }`}
                        onClick={(e) => handleZoneClick(loc, e)}
                      >
                        <title>{loc.name} — Tap to navigate or set as start</title>
                      </rect>
                    );
                  })}

                  {/* Always-visible route path (no SVG mask so Android Chrome always renders it) */}
                  {route.pathD && (
                    <g filter="url(#routeGlow)" pointerEvents="none">
                      <path
                        d={route.pathD}
                        fill="none"
                        stroke="#ffffff"
                        strokeWidth="12"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeOpacity="0.92"
                      />
                      <path
                        d={route.pathD}
                        fill="none"
                        stroke="#0059ff"
                        strokeWidth="6.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeDasharray="1.5 11.5"
                      />
                    </g>
                  )}

                  {/* Active Step Highlight & Animated Dot */}
                  {activeStep?.segmentD && (
                    <g pointerEvents="none">
                      <path
                        d={activeStep.segmentD}
                        fill="none"
                        stroke="#02a6fd"
                        strokeWidth="7.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeOpacity="0.45"
                      />
                      <circle cx={movingDotPt.x} cy={movingDotPt.y} r="13" fill="#02a6fd" fillOpacity="0.28">
                        <animate attributeName="r" values="10;18;10" dur="1.4s" repeatCount="indefinite" />
                      </circle>
                      <circle
                        cx={movingDotPt.x}
                        cy={movingDotPt.y}
                        r="7"
                        fill="#0059ff"
                        stroke="#ffffff"
                        strokeWidth="3"
                      />
                    </g>
                  )}

                  {/* Source (Green) & Destination (Coral) Pins */}
                  {route.points?.length > 0 && (
                    <g pointerEvents="none">
                      <circle
                        cx={route.points[0].x}
                        cy={route.points[0].y}
                        r="9"
                        fill="#16a34a"
                        stroke="#ffffff"
                        strokeWidth="3"
                      />
                      <circle
                        cx={route.points[route.points.length - 1].x}
                        cy={route.points[route.points.length - 1].y}
                        r="11"
                        fill="#e11d48"
                        stroke="#ffffff"
                        strokeWidth="3"
                      />
                    </g>
                  )}
                </g>
              </svg>
            </div>

            {/* Bottom-right floating Zoom / Follow controls */}
            <div
              className="map-float-tools"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => adjustZoom(false, 1.32)}
                aria-label="Zoom in"
                title="Zoom in"
              >
                <Plus size={17} />
              </button>
              <button
                type="button"
                onClick={() => adjustZoom(false, 0.76)}
                aria-label="Zoom out"
                title="Zoom out"
              >
                <Minus size={17} />
              </button>
              <button
                type="button"
                onClick={resetCampusOverview}
                aria-label="Fit full route"
                title="Fit full route"
              >
                <Maximize2 size={16} />
              </button>
              <button
                type="button"
                className={following ? "is-active" : ""}
                onClick={() => {
                  setFollowing(true);
                  followingRef.current = true;
                  if (activeStep?.points?.length) {
                    focusCampusPoints(activeStep.points, false, 2.55);
                  }
                }}
                aria-label="Follow current step"
                title="Follow current step"
              >
                <LocateFixed size={16} />
              </button>
            </div>

            {/* Orientation Tag */}
            <div className="orientation-chip" aria-hidden="true">
              Gate at bottom · Expo 3 at top · Tap any block
            </div>

            {/* Tapped Map Block Floating Action Card */}
            {tappedZone && (
              <div
                className="block-action-pop"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="block-pop-head">
                  <div>
                    <small>{tappedZone.category}</small>
                    <strong>{tappedZone.name}</strong>
                  </div>
                  <button
                    type="button"
                    className="pop-close-x"
                    onClick={() => setTappedZone(null)}
                    aria-label="Close block menu"
                  >
                    <X size={15} />
                  </button>
                </div>
                <div className="block-pop-actions">
                  <button
                    type="button"
                    className="pop-btn-primary"
                    onClick={() => {
                      onChangeDestination(tappedZone.id);
                      setTappedZone(null);
                    }}
                  >
                    <Navigation size={14} /> Navigate here
                  </button>
                  <button
                    type="button"
                    className="pop-btn-secondary"
                    onClick={() => {
                      onChangeSource(tappedZone.id);
                      setTappedZone(null);
                    }}
                  >
                    <MapPin size={14} /> I'm here
                  </button>
                  {tappedZone.id === "Women Enterprise Pavilion" && (
                    <button
                      type="button"
                      className="pop-btn-outline"
                      onClick={() => {
                        setTappedZone(null);
                        onChangeMapLayer("expo2");
                      }}
                    >
                      <Store size={14} /> Open 67 Stalls
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Arrival Toast + Confetti */}
            {arrivalConfetti && (
              <div className="arrival-toast" role="status">
                <Sparkles size={16} />
                <span>Arrived at <strong>{route.destination.name}</strong></span>
                {route.destination.id === "Women Enterprise Pavilion" && (
                  <button type="button" onClick={() => onChangeMapLayer("expo2")}>
                    Explore 67 Stalls →
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* WOMEN ENTERPRISE PAVILION (EXPO 2): CLICKABLE 67 COMPANY STALLS VIEW */
        <div className="expo2-stage">
          <div className="expo2-bar">
            <div className="expo2-search-box">
              <Search size={15} />
              <input
                type="text"
                value={boothFilter}
                onChange={(e) => {
                  const val = e.target.value;
                  setBoothFilter(val);
                  if (!val.trim()) setSelectedSpaceNote(null);
                }}
                placeholder="Search company, booth 01–67, or Zero30..."
                aria-label="Search Expo 2 stalls"
              />
              {boothFilter && (
                <button type="button" onClick={() => setBoothFilter("")} aria-label="Clear search">
                  <X size={14} />
                </button>
              )}
            </div>
            <button
              type="button"
              className="expo2-booth28-pill"
              onClick={() => onSelectBooth("28")}
            >
              Booth 28 · NavAIgator
            </button>
          </div>

          {normalizedFilter && (
            <div className="expo2-match-strip">
              {matchingStalls.length > 0 ? (
                matchingStalls.slice(0, 6).map((m) => (
                  <button
                    key={m.booth}
                    type="button"
                    className={`match-chip ${focusedBooth === m.booth ? "active" : ""}`}
                    onClick={() => onSelectBooth(m.booth)}
                  >
                    <strong>#{m.booth}</strong> {m.company}
                  </button>
                ))
              ) : (
                <span className="no-match-hint">No stall matched &ldquo;{boothFilter}&rdquo;</span>
              )}
            </div>
          )}

          <div className="expo2-subbar">
            <span>Tap any stall (01–67) to view company details · Provisional allotment</span>
          </div>

          <div
            ref={expo2ViewportRef}
            className="gmap-viewport expo2-viewport"
            {...expo2Pointers}
            onClick={() => {
              if (!gestureRef.current.moved) {
                setSelectedSpaceNote(null);
              }
            }}
          >
            <div
              ref={expo2MediaRef}
              className="gmap-media is-expo2"
              style={{
                transform: `translate(${expo2Cam.x}px, ${expo2Cam.y}px) scale(${expo2Cam.scale})`
              }}
            >
              <svg
                className="expo2-svg"
                viewBox={`0 0 ${EXPO2_WIDTH} ${EXPO2_HEIGHT}`}
                role="img"
                aria-label="Women Enterprise Pavilion Floorplan with 67 Clickable Stalls"
              >
                <image
                  href="/expo2-floorplan.svg"
                  x="0"
                  y="0"
                  width={EXPO2_WIDTH}
                  height={EXPO2_HEIGHT}
                />

                {/* Key Pavilion Zone Clickable Markers */}
                {EXPO2_SPACES.map((sp) => (
                  <g
                    key={sp.id}
                    className="expo2-space-hit"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (gestureRef.current.moved) return;
                      onSelectBooth(null);
                      setSelectedSpaceNote(sp);
                    }}
                  >
                    <circle cx={sp.x} cy={sp.y} r="13" fill="#0059ff" fillOpacity="0.16" stroke="#0059ff" strokeWidth="1.5" />
                    <circle cx={sp.x} cy={sp.y} r="5" fill="#0059ff" />
                  </g>
                ))}

                {/* 67 Clickable Stalls Showing Company Names */}
                {EXPO2_STALL_BOXES.map((stall) => {
                  const ex = exhibitorByBooth[stall.booth];
                  if (!ex) return null;
                  const isMatch =
                    !normalizedFilter ||
                    ex.booth.includes(normalizedFilter) ||
                    ex.company.toLowerCase().includes(normalizedFilter) ||
                    ex.sector.toLowerCase().includes(normalizedFilter) ||
                    ex.group.toLowerCase().includes(normalizedFilter);
                  const isSelected = focusedBooth === stall.booth;
                  const isNav = stall.booth === "28";
                  const theme = GROUP_FILL[ex.group] || GROUP_FILL.SERP;
                  const lines = wrapCompanyLines(ex.company, 11, 3);

                  return (
                    <g
                      key={stall.booth}
                      className={`expo2-stall-group ${isSelected ? "is-selected" : ""}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (gestureRef.current.moved) return;
                        setSelectedSpaceNote(null);
                        onSelectBooth(stall.booth);
                      }}
                    >
                      <rect
                        x={stall.x + 1.4}
                        y={stall.y + 1.4}
                        width={stall.w - 2.8}
                        height={stall.h - 2.8}
                        rx="2"
                        fill={
                          isSelected
                            ? "#0059ff"
                            : isNav
                              ? "#dbeafe"
                              : isMatch
                                ? theme.fill
                                : "#f8fafc"
                        }
                        fillOpacity={1}
                        stroke={
                          isSelected
                            ? "#0f294a"
                            : isNav && isMatch
                              ? "#0059ff"
                              : isMatch
                                ? theme.stroke
                                : "#cbd5e1"
                        }
                        strokeWidth={isSelected || (isNav && isMatch) ? "1.6" : "0.8"}
                      />
                      <text
                        x={stall.x + 3.4}
                        y={stall.y + 7.2}
                        fontSize="5.1"
                        fontWeight="800"
                        fill={isSelected ? "#ffffff" : isMatch ? "#0059ff" : "#94a3b8"}
                      >
                        {stall.booth}
                      </text>
                      {isNav && !isSelected && (
                        <circle cx={stall.x + stall.w - 5.5} cy={stall.y + 5.5} r="2.1" fill="#0059ff" />
                      )}
                      {lines.map((ln, idx) => (
                        <text
                          key={idx}
                          x={stall.cx}
                          y={stall.y + 15.6 + idx * 6.4}
                          textAnchor="middle"
                          fontSize="4.5"
                          fontWeight={isNav ? "800" : "700"}
                          fill={isSelected ? "#ffffff" : isMatch ? "#0f294a" : "#94a3b8"}
                        >
                          {ln}
                        </text>
                      ))}
                    </g>
                  );
                })}
              </svg>
            </div>

            <div
              className="map-float-tools"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => e.stopPropagation()}
            >
              <button type="button" onClick={() => adjustZoom(true, 1.32)} aria-label="Zoom in">
                <Plus size={17} />
              </button>
              <button type="button" onClick={() => adjustZoom(true, 0.76)} aria-label="Zoom out">
                <Minus size={17} />
              </button>
              <button
                type="button"
                onClick={() => setExpo2Cam({ scale: 1, x: 0, y: 0 })}
                aria-label="Reset zoom"
                title="Reset zoom"
              >
                <Maximize2 size={16} />
              </button>
            </div>

            {/* Company Detail Floating Card */}
            {selectedExhibitor && (
              <div
                className="company-sheet"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-label="Exhibitor details"
              >
                <div className="company-sheet-head">
                  <div className="company-badge-row">
                    {selectedExhibitor.booth === "28" && (
                      <img src="/navaigator-logo.png" alt="NavAIgator" className="company-logo-mini" />
                    )}
                    <span className="stall-num-badge">Booth {selectedExhibitor.booth}</span>
                    <span className="group-pill">{selectedExhibitor.group}</span>
                    <span className="prov-pill">Provisional</span>
                  </div>
                  <button
                    type="button"
                    className="pop-close-x"
                    onClick={() => onSelectBooth(null)}
                    aria-label="Close stall details"
                  >
                    <X size={16} />
                  </button>
                </div>
                <h3>{selectedExhibitor.company}</h3>
                <p className="company-sector">{selectedExhibitor.sector} · Women Enterprise Pavilion (Expo 2)</p>
                {selectedExhibitor.description && (
                  <p className="company-desc">{selectedExhibitor.description}</p>
                )}
                <div className="company-sheet-actions">
                  <button
                    type="button"
                    className="pop-btn-primary"
                    onClick={() => {
                      onChangeSource("Gate");
                      onChangeDestination("Women Enterprise Pavilion");
                      onChangeMapLayer("campus");
                    }}
                  >
                    <Navigation size={14} /> Route from Gate to Pavilion
                  </button>
                </div>
              </div>
            )}

            {/* Key Pavilion Zone Sheet */}
            {selectedSpaceNote && !selectedExhibitor && (
              <div
                className="company-sheet is-compact"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="company-sheet-head">
                  <span className="group-pill">{selectedSpaceNote.kind}</span>
                  <button
                    type="button"
                    className="pop-close-x"
                    onClick={() => setSelectedSpaceNote(null)}
                    aria-label="Close space info"
                  >
                    <X size={16} />
                  </button>
                </div>
                <h3>{selectedSpaceNote.name}</h3>
                <p className="company-sector">{selectedSpaceNote.note}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
