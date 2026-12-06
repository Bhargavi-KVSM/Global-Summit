import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUp,
  ChevronDown,
  Compass,
  CornerUpLeft,
  CornerUpRight,
  Droplets,
  Flag,
  Flame,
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
  Toilet,
  Volume2,
  VolumeX,
  X
} from "lucide-react";
import {
  findNearestFacilityRoute,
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

const wrapCompanyLines = (name, maxChars = 10, maxLines = 3) => {
  const cleaned = name
    .replace(/Private Limited/gi, "Pvt Ltd")
    .replace(/\s*\(Brand\s*-\s*([^)]+)\)/i, " ($1)");
  const words = cleaned.split(/\s+/).filter(Boolean);
  const lines = [];
  let i = 0;
  while (i < words.length && lines.length < maxLines) {
    let cur = words[i];
    i += 1;
    while (i < words.length && cur.length + 1 + words[i].length <= maxChars) {
      cur += ` ${words[i]}`;
      i += 1;
    }
    if (lines.length === maxLines - 1 && i < words.length) {
      const rem = `${cur} ${words.slice(i).join(" ")}`;
      lines.push(rem.length > maxChars + 1 ? `${rem.slice(0, maxChars)}…` : rem);
      break;
    }
    lines.push(cur.length > maxChars + 2 ? `${cur.slice(0, maxChars + 1)}…` : cur);
  }
  return lines;
};

// Compute exact SVG viewBox rectangle matching container aspect ratio so text stays 100% vector crisp
const computeViewBox = (fullW, fullH, vpW, vpH, cam) => {
  const safeVpW = Math.max(200, vpW || 360);
  const safeVpH = Math.max(200, vpH || 520);
  const vpAspect = safeVpW / safeVpH;
  const svgAspect = fullW / fullH;
  const baseW = vpAspect > svgAspect ? fullH * vpAspect : fullW;
  const baseH = vpAspect > svgAspect ? fullH : fullW / vpAspect;
  const zoom = clamp(cam.zoom, 1, 6);
  const vw = baseW / zoom;
  const vh = baseH / zoom;
  const cx = clamp(cam.cx, fullW * 0.05, fullW * 0.95);
  const cy = clamp(cam.cy, fullH * 0.05, fullH * 0.95);
  return { vx: cx - vw / 2, vy: cy - vh / 2, vw, vh, baseW, baseH };
};

export default function VenueMapView({
  source,
  destination,
  routeActive = false,
  facilityTarget = null,
  onChangeSource,
  onChangeDestination,
  onSelectFacility,
  onClearRoute,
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
  const [statusPrompt, setStatusPrompt] = useState("");
  const [arrivalConfetti, setArrivalConfetti] = useState(false);

  const [boothFilter, setBoothFilter] = useState("");
  const [selectedSpaceNote, setSelectedSpaceNote] = useState(null);

  // Camera stored in SVG center + zoom (renders native crisp SVG viewBox!)
  const [campusCam, setCampusCam] = useState({
    zoom: 1,
    cx: V_WIDTH / 2,
    cy: V_HEIGHT / 2
  });
  const [expo2Cam, setExpo2Cam] = useState({
    zoom: 1.18,
    cx: EXPO2_WIDTH / 2,
    cy: EXPO2_HEIGHT * 0.44
  });

  const [campusSize, setCampusSize] = useState({ w: 380, h: 520 });
  const [expo2Size, setExpo2Size] = useState({ w: 380, h: 460 });

  const viewportRef = useRef(null);
  const expo2ViewportRef = useRef(null);
  const followingRef = useRef(true);
  followingRef.current = following;

  const camAnimRef = useRef(null);
  const pointersRef = useRef(new Map());
  const gestureRef = useRef({
    dragging: false,
    moved: false,
    startX: 0,
    startY: 0,
    startCx: 0,
    startCy: 0,
    pinchDist: 0,
    pinchZoom: 1
  });

  const stepAnimRafRef = useRef(null);
  const watchdogRef = useRef(null);

  const route = useMemo(() => {
    if (!routeActive) return null;
    if (facilityTarget) {
      return findNearestFacilityRoute(source, facilityTarget);
    }
    return findOptimalRoute(source, destination, routeMode);
  }, [routeActive, facilityTarget, source, destination, routeMode]);

  const activeStep = route
    ? route.steps[currentStepIndex] || route.steps[route.steps.length - 1] || null
    : null;
  const activePts = activeStep?.points || route?.points || [];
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

  const showcaseApplicable = !facilityTarget && SHOWCASE_SOURCES.has(source);

  // Measure viewports cleanly for crisp aspect-ratio viewBox math
  useEffect(() => {
    const measure = () => {
      if (viewportRef.current) {
        setCampusSize({
          w: viewportRef.current.clientWidth || 380,
          h: viewportRef.current.clientHeight || 520
        });
      }
      if (expo2ViewportRef.current) {
        setExpo2Size({
          w: expo2ViewportRef.current.clientWidth || 380,
          h: expo2ViewportRef.current.clientHeight || 460
        });
      }
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [mapLayer, routeActive, tappedZone]);

  const campusVb = useMemo(
    () => computeViewBox(V_WIDTH, V_HEIGHT, campusSize.w, campusSize.h, campusCam),
    [campusSize.w, campusSize.h, campusCam]
  );

  const expo2Vb = useMemo(
    () => computeViewBox(EXPO2_WIDTH, EXPO2_HEIGHT, expo2Size.w, expo2Size.h, expo2Cam),
    [expo2Size.w, expo2Size.h, expo2Cam]
  );

  const animateCameraTo = useCallback((isExpo2, target) => {
    if (camAnimRef.current) cancelAnimationFrame(camAnimRef.current);
    const setter = isExpo2 ? setExpo2Cam : setCampusCam;
    let startCam = null;
    const duration = 360;
    const startAt = performance.now();

    const step = (now) => {
      const t = clamp((now - startAt) / duration, 0, 1);
      const ease = 1 - Math.pow(1 - t, 3);
      setter((prev) => {
        if (!startCam) startCam = prev;
        return {
          zoom: startCam.zoom + (target.zoom - startCam.zoom) * ease,
          cx: startCam.cx + (target.cx - startCam.cx) * ease,
          cy: startCam.cy + (target.cy - startCam.cy) * ease
        };
      });
      if (t < 1) {
        camAnimRef.current = requestAnimationFrame(step);
      }
    };
    camAnimRef.current = requestAnimationFrame(step);
  }, []);

  const focusCampusPoints = useCallback(
    (origPts, maxZoom = 2.6, instant = false) => {
      if (!origPts || origPts.length === 0) return;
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
      const spanX = Math.max(120, maxX - minX + 160);
      const spanY = Math.max(150, maxY - minY + 190);
      const fitZ = clamp(
        Math.min(campusVb.baseW / spanX, campusVb.baseH / spanY),
        1,
        maxZoom
      );
      const target = {
        zoom: fitZ,
        cx: (minX + maxX) / 2,
        cy: (minY + maxY) / 2
      };
      if (instant) setCampusCam(target);
      else animateCameraTo(false, target);
    },
    [campusVb.baseW, campusVb.baseH, animateCameraTo]
  );

  // Reset guidance when a new route activates
  useEffect(() => {
    if (!routeActive) {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      setArrivalConfetti(false);
      setStepProgress(0);
      setCurrentStepIndex(0);
      return;
    }
    setCurrentStepIndex(0);
    setStepProgress(0);
    setIsPlaying(true);
    setIsPaused(false);
    setFollowing(true);
    followingRef.current = true;
    setTappedZone(null);
    setArrivalConfetti(false);
    setReplayNonce((n) => n + 1);
  }, [routeActive, source, destination, facilityTarget, routeMode]);

  // Follow active step smoothly when route is active
  useEffect(() => {
    if (mapLayer !== "campus" || !routeActive || !route) return;
    if (!followingRef.current) return;
    const t = setTimeout(() => {
      if (!followingRef.current) return;
      if (activeStep?.points?.length) {
        focusCampusPoints(activeStep.points, 2.45);
      } else if (route.points?.length) {
        focusCampusPoints(route.points, 1.9);
      }
    }, 50);
    return () => clearTimeout(t);
  }, [mapLayer, routeActive, currentStepIndex, route, activeStep, focusCampusPoints]);

  // Uncut Voice + Walking Pause Auto-Advance
  useEffect(() => {
    if (stepAnimRafRef.current) cancelAnimationFrame(stepAnimRafRef.current);
    if (watchdogRef.current) clearTimeout(watchdogRef.current);

    if (mapLayer !== "campus" || !routeActive || !route || !activeStep) {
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
    const dwellMs = isLastStep ? 2400 : 2500;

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

    const spokenText = isLastStep
      ? `${activeStep.instruction} You have arrived at ${route.destination.name}.`
      : activeStep.instruction;

    if (voiceOn && typeof window !== "undefined" && window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(spokenText);
        utter.rate = 0.98;
        utter.lang = "en-IN";
        let startedWalk = false;
        const beginOnce = () => {
          if (startedWalk || cancelled) return;
          startedWalk = true;
          if (watchdogRef.current) clearTimeout(watchdogRef.current);
          startWalkProgress();
        };
        utter.onend = beginOnce;
        utter.onerror = beginOnce;

        // Generous watchdog: never interrupt active speech mid-sentence!
        const wordCount = spokenText.split(/\s+/).length;
        const checkDoneOrWait = () => {
          if (cancelled || startedWalk) return;
          if (window.speechSynthesis.speaking) {
            watchdogRef.current = setTimeout(checkDoneOrWait, 1200);
          } else {
            beginOnce();
          }
        };
        watchdogRef.current = setTimeout(
          checkDoneOrWait,
          Math.max(5500, wordCount * 750 + 3000)
        );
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
      if (watchdogRef.current) clearTimeout(watchdogRef.current);
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, [
    mapLayer,
    routeActive,
    isPlaying,
    isPaused,
    currentStepIndex,
    replayNonce,
    voiceOn,
    route,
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

  // Focus Expo 2 booth cleanly via vector viewBox (100% razor sharp)
  useEffect(() => {
    if (mapLayer !== "expo2") return;
    const targetBooth =
      focusedBooth ||
      (normalizedFilter && matchingStalls.length > 0 ? matchingStalls[0].booth : null);
    if (!targetBooth) return;
    const stall = EXPO2_STALL_BOXES.find((s) => s.booth === targetBooth);
    if (!stall) return;
    animateCameraTo(true, {
      zoom: 2.55,
      cx: stall.cx,
      cy: stall.cy
    });
  }, [mapLayer, focusedBooth, normalizedFilter, matchingStalls, animateCameraTo]);

  // Unified SVG viewBox pointer pan & pinch handlers
  const makePointerHandlers = (isExpo2) => {
    const getVpEl = () => (isExpo2 ? expo2ViewportRef.current : viewportRef.current);
    const getCam = () => (isExpo2 ? expo2Cam : campusCam);
    const getVb = () => (isExpo2 ? expo2Vb : campusVb);
    const setCam = isExpo2 ? setExpo2Cam : setCampusCam;

    return {
      onPointerDown: (e) => {
        if (e.button && e.button !== 0) return;
        if (camAnimRef.current) cancelAnimationFrame(camAnimRef.current);
        pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        const c = getCam();

        if (pointersRef.current.size === 1) {
          gestureRef.current = {
            dragging: true,
            moved: false,
            startX: e.clientX,
            startY: e.clientY,
            startCx: c.cx,
            startCy: c.cy,
            pinchDist: 0,
            pinchZoom: c.zoom
          };
        } else if (pointersRef.current.size === 2) {
          const pts = [...pointersRef.current.values()];
          gestureRef.current.pinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
          gestureRef.current.pinchZoom = c.zoom;
          if (!isExpo2) {
            setFollowing(false);
            followingRef.current = false;
          }
        }
      },
      onPointerMove: (e) => {
        if (!pointersRef.current.has(e.pointerId)) return;
        pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        const vpEl = getVpEl();
        if (!vpEl) return;
        const vb = getVb();

        if (pointersRef.current.size === 2) {
          const pts = [...pointersRef.current.values()];
          const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
          if (gestureRef.current.pinchDist > 8) {
            const factor = dist / gestureRef.current.pinchDist;
            const nextZoom = clamp(gestureRef.current.pinchZoom * factor, 1, 5.5);
            setCam((prev) => ({ ...prev, zoom: nextZoom }));
          }
          return;
        }

        if (!gestureRef.current.dragging) return;
        const dx = e.clientX - gestureRef.current.startX;
        const dy = e.clientY - gestureRef.current.startY;
        if (Math.hypot(dx, dy) > 9) {
          if (!gestureRef.current.moved) {
            e.currentTarget.setPointerCapture?.(e.pointerId);
          }
          gestureRef.current.moved = true;
          if (!isExpo2 && followingRef.current) {
            setFollowing(false);
            followingRef.current = false;
          }
        }
        const scaleX = vb.vw / Math.max(1, vpEl.clientWidth);
        const scaleY = vb.vh / Math.max(1, vpEl.clientHeight);
        const fullW = isExpo2 ? EXPO2_WIDTH : V_WIDTH;
        const fullH = isExpo2 ? EXPO2_HEIGHT : V_HEIGHT;
        setCam((prev) => ({
          ...prev,
          cx: clamp(gestureRef.current.startCx - dx * scaleX, fullW * 0.05, fullW * 0.95),
          cy: clamp(gestureRef.current.startCy - dy * scaleY, fullH * 0.05, fullH * 0.95)
        }));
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

  // Non-passive wheel listener for smooth zero-warning desktop cursor zoom
  useEffect(() => {
    const isExpo2 = mapLayer === "expo2";
    const vpEl = isExpo2 ? expo2ViewportRef.current : viewportRef.current;
    if (!vpEl) return;
    const setCam = isExpo2 ? setExpo2Cam : setCampusCam;
    const fullW = isExpo2 ? EXPO2_WIDTH : V_WIDTH;
    const fullH = isExpo2 ? EXPO2_HEIGHT : V_HEIGHT;

    const onNativeWheel = (e) => {
      e.preventDefault();
      if (camAnimRef.current) cancelAnimationFrame(camAnimRef.current);
      if (!isExpo2) {
        setFollowing(false);
        followingRef.current = false;
      }
      const factor = e.deltaY < 0 ? 1.2 : 0.83;
      setCam((prev) => ({
        zoom: clamp(prev.zoom * factor, 1, 5.5),
        cx: clamp(prev.cx, fullW * 0.05, fullW * 0.95),
        cy: clamp(prev.cy, fullH * 0.05, fullH * 0.95)
      }));
    };
    vpEl.addEventListener("wheel", onNativeWheel, { passive: false });
    return () => vpEl.removeEventListener("wheel", onNativeWheel);
  }, [mapLayer]);

  const adjustZoom = (isExpo2, factor) => {
    const setter = isExpo2 ? setExpo2Cam : setCampusCam;
    if (!isExpo2) {
      setFollowing(false);
      followingRef.current = false;
    }
    setter((prev) => ({ ...prev, zoom: clamp(prev.zoom * factor, 1, 5.5) }));
  };

  const resetCampusOverview = () => {
    setFollowing(false);
    followingRef.current = false;
    if (route?.points?.length) {
      focusCampusPoints(route.points, 2.0);
    } else {
      animateCameraTo(false, { zoom: 1, cx: V_WIDTH / 2, cy: V_HEIGHT / 2 });
    }
  };

  const handlePauseResume = () => {
    if (!isPlaying && route) {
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
    if (!route) return;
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
    setStatusPrompt("");
  };

  const campusPointers = makePointerHandlers(false);
  const expo2Pointers = makePointerHandlers(true);

  return (
    <section className="nav-shell" aria-label="Indoor Navigation">
      {/* Compact top bar: Layer switch + Source + Metrics + Quick Destinations + Facility Chips */}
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
            <div className="route-strip">
              <div className="source-picker-wrap">
                <button
                  type="button"
                  className="source-pill"
                  onClick={() => setShowSourceMenu((s) => !s)}
                  aria-expanded={showSourceMenu}
                >
                  <MapPin size={13} className="pin-green" />
                  <span>
                    At: <strong>{source}</strong>
                  </span>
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
                            if (!routeActive) {
                              setStatusPrompt(`At ${opt.label} — tap a block on the map or pick a destination below.`);
                            }
                          }}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {routeActive && route ? (
                <>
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
                        onClick={() =>
                          setRouteMode((m) => (m === "showcase" ? "direct" : "showcase"))
                        }
                      >
                        {routeMode === "showcase" ? "Direct road" : "Showcase route"}
                      </button>
                    )}
                    <button
                      type="button"
                      className="discreet-mode-pill"
                      onClick={onClearRoute}
                      title="Back to clean map selection"
                    >
                      Clear
                    </button>
                  </div>
                </>
              ) : (
                <span className="route-idle-hint">
                  {statusPrompt || "Tap any block on the map or pick a destination"}
                </span>
              )}
            </div>

            {/* 1-Tap Quick Destinations + Instant Nearest Toilet / Water / Smoking */}
            <div className="quick-dest-strip" role="region" aria-label="Quick destinations">
              <button
                type="button"
                className={`qdest-chip is-fac ${facilityTarget === "toilet" && routeActive ? "active" : ""}`}
                onClick={() => onSelectFacility("toilet")}
              >
                <Toilet size={12} /> Nearest Toilet
              </button>
              <button
                type="button"
                className={`qdest-chip is-fac ${facilityTarget === "water" && routeActive ? "active" : ""}`}
                onClick={() => onSelectFacility("water")}
              >
                <Droplets size={12} /> Water
              </button>
              <button
                type="button"
                className={`qdest-chip is-fac ${facilityTarget === "smoking" && routeActive ? "active" : ""}`}
                onClick={() => onSelectFacility("smoking")}
              >
                <Flame size={12} /> Smoking
              </button>
              {QUICK_DESTINATIONS.filter((q) => q.id !== source).map((q) => (
                <button
                  key={q.id}
                  type="button"
                  className={`qdest-chip ${routeActive && !facilityTarget && destination === q.id ? "active" : ""}`}
                  onClick={() => {
                    setTappedZone(null);
                    onChangeDestination(q.id);
                  }}
                >
                  {q.label}
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {/* CAMPUS VERTICAL MAP STAGE */}
      {mapLayer === "campus" ? (
        <div className="campus-stage">
          {/* TOP BLOCK SELECTION CARD (appears at the TOP cleanly whenever a map block is tapped!) */}
          {tappedZone && (
            <div className="top-block-action-card" role="region" aria-label="Selected map block">
              <div className="top-block-head">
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
                  className="pop-btn-secondary"
                  onClick={() => {
                    onChangeSource(tappedZone.id);
                    setStatusPrompt(
                      `Starting from ${tappedZone.shortName} — now tap your destination on the map or quick bar.`
                    );
                    setTappedZone(null);
                  }}
                >
                  <MapPin size={14} /> I&apos;m here
                </button>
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
                {tappedZone.id === "Women Enterprise Pavilion" && (
                  <button
                    type="button"
                    className="pop-btn-outline"
                    onClick={() => {
                      setTappedZone(null);
                      onChangeMapLayer("expo2");
                    }}
                  >
                    <Store size={14} /> 67 Stalls
                  </button>
                )}
              </div>
            </div>
          )}

          {/* TOP GUIDANCE BANNER (Only shows AFTER user selects destination or facility route!) */}
          {routeActive && route && activeStep && (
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

              <div className="step-pace-track" aria-hidden="true">
                <div
                  className="step-pace-fill"
                  style={{ width: `${Math.round(stepProgress * 100)}%` }}
                />
              </div>

              <div className="gmap-controls-bar">
                <div className="gmap-ctrl-btns">
                  <button
                    type="button"
                    className="ctrl-btn"
                    onClick={handlePrevStep}
                    disabled={currentStepIndex === 0}
                  >
                    <SkipBack size={14} /> <span>Prev</span>
                  </button>
                  <button
                    type="button"
                    className={`ctrl-btn ctrl-primary ${isPaused ? "is-resume" : ""}`}
                    onClick={handlePauseResume}
                  >
                    {isPlaying && !isPaused ? <Pause size={14} /> : <Play size={14} />}
                    <span>{isPlaying && !isPaused ? "Pause" : isPaused ? "Resume" : "Play"}</span>
                  </button>
                  <button type="button" className="ctrl-btn" onClick={handleReplayStep}>
                    <RotateCw size={14} /> <span>Replay</span>
                  </button>
                  <button
                    type="button"
                    className="ctrl-btn"
                    onClick={handleNextStep}
                    disabled={currentStepIndex >= route.steps.length - 1}
                  >
                    <span>Next</span> <SkipForward size={14} />
                  </button>
                  <button type="button" className="ctrl-btn" onClick={handleRestart}>
                    <RotateCcw size={14} /> <span>Restart</span>
                  </button>
                </div>
                <div className="gmap-subhint">
                  <span>
                    {isPaused
                      ? "Paused — tap any block to explore or Resume"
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

          {/* Crisp Vector viewBox Vertical Map Viewport */}
          <div
            ref={viewportRef}
            className={`gmap-viewport vertical-viewport ${!routeActive ? "is-full-height" : ""}`}
            {...campusPointers}
            onClick={() => {
              if (!gestureRef.current.moved) {
                setTappedZone(null);
                setShowSourceMenu(false);
              }
            }}
          >
            <svg
              className="crisp-svg"
              viewBox={`${campusVb.vx} ${campusVb.vy} ${campusVb.vw} ${campusVb.vh}`}
              preserveAspectRatio="xMidYMid meet"
              role="img"
              aria-label="Telangana Global Summit Vertical Venue Map"
            >
              <defs>
                <filter id="routeGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feDropShadow
                    dx="0"
                    dy="1"
                    stdDeviation="2.5"
                    floodColor="#0059ff"
                    floodOpacity="0.35"
                  />
                </filter>
              </defs>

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
                  const isDst = routeActive && !facilityTarget && loc.id === destination;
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
                      <title>{loc.name} — Tap to set Start or Destination</title>
                    </rect>
                  );
                })}

                {/* Active Route Dotted Path (zero mask so always visible on Android & desktop) */}
                {routeActive && route?.pathD && (
                  <g filter="url(#routeGlow)" pointerEvents="none">
                    <path
                      d={route.pathD}
                      fill="none"
                      stroke="#ffffff"
                      strokeWidth="12"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeOpacity="0.94"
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

                {routeActive && activeStep?.segmentD && (
                  <g pointerEvents="none">
                    <path
                      d={activeStep.segmentD}
                      fill="none"
                      stroke="#02a6fd"
                      strokeWidth="7.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeOpacity="0.48"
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

                {routeActive && route?.points?.length > 0 && (
                  <g pointerEvents="none">
                    <circle
                      cx={route.points[0].x}
                      cy={route.points[0].y}
                      r="9.5"
                      fill="#16a34a"
                      stroke="#ffffff"
                      strokeWidth="3"
                    />
                    <circle
                      cx={route.points[route.points.length - 1].x}
                      cy={route.points[route.points.length - 1].y}
                      r="11.5"
                      fill="#e11d48"
                      stroke="#ffffff"
                      strokeWidth="3"
                    />
                  </g>
                )}
              </g>
            </svg>

            {/* Bottom-right floating Zoom / Follow controls */}
            <div
              className="map-float-tools"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => e.stopPropagation()}
            >
              <button type="button" onClick={() => adjustZoom(false, 1.32)} aria-label="Zoom in">
                <Plus size={17} />
              </button>
              <button type="button" onClick={() => adjustZoom(false, 0.76)} aria-label="Zoom out">
                <Minus size={17} />
              </button>
              <button
                type="button"
                onClick={resetCampusOverview}
                aria-label="Fit full map"
                title="Fit full map"
              >
                <Maximize2 size={16} />
              </button>
              {routeActive && (
                <button
                  type="button"
                  className={following ? "is-active" : ""}
                  onClick={() => {
                    setFollowing(true);
                    followingRef.current = true;
                    if (activeStep?.points?.length) {
                      focusCampusPoints(activeStep.points, 2.45);
                    }
                  }}
                  aria-label="Follow current step"
                  title="Follow current step"
                >
                  <LocateFixed size={16} />
                </button>
              )}
            </div>

            <div className="orientation-chip" aria-hidden="true">
              Gate at bottom · Expo 3 at top · Tap any block
            </div>

            {arrivalConfetti && routeActive && route && (
              <div className="arrival-toast" role="status">
                <Sparkles size={16} />
                <span>
                  Arrived at <strong>{route.destination.name}</strong>
                </span>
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
        /* WOMEN ENTERPRISE PAVILION (EXPO 2): CRISP VECTOR VIEWBOX STALLS */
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

          {/* Selected Stall Card shown cleanly at TOP (matches mobile visibility rule!) */}
          {selectedExhibitor && (
            <div className="top-block-action-card is-company" role="dialog" aria-label="Exhibitor details">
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
              <h3 className="top-company-title">{selectedExhibitor.company}</h3>
              <p className="company-sector">
                {selectedExhibitor.sector} · Women Enterprise Pavilion (Expo 2)
              </p>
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

          {selectedSpaceNote && !selectedExhibitor && (
            <div className="top-block-action-card is-company">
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
              <h3 className="top-company-title">{selectedSpaceNote.name}</h3>
              <p className="company-sector">{selectedSpaceNote.note}</p>
            </div>
          )}

          <div className="expo2-subbar">
            <span>Pinch or scroll to zoom in · Tap any stall (01–67) for exhibitor details</span>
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
            <svg
              className="crisp-svg expo2-crisp-svg"
              viewBox={`${expo2Vb.vx} ${expo2Vb.vy} ${expo2Vb.vw} ${expo2Vb.vh}`}
              preserveAspectRatio="xMidYMid meet"
              shapeRendering="geometricPrecision"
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
                  <circle
                    cx={sp.x}
                    cy={sp.y}
                    r="13"
                    fill="#0059ff"
                    fillOpacity="0.16"
                    stroke="#0059ff"
                    strokeWidth="1.5"
                  />
                  <circle cx={sp.x} cy={sp.y} r="5" fill="#0059ff" />
                </g>
              ))}

              {/* 67 Clickable Stalls — Crisp Larger Text + Opaque Base */}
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
                const lines = wrapCompanyLines(ex.company, 10, 3);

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
                      x={stall.x + 1.1}
                      y={stall.y + 1.1}
                      width={stall.w - 2.2}
                      height={stall.h - 2.2}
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
                      strokeWidth={isSelected || (isNav && isMatch) ? "1.6" : "0.85"}
                    />
                    <text
                      x={stall.x + 2.8}
                      y={stall.y + 7.2}
                      fontSize="5.6"
                      fontWeight="800"
                      fill={isSelected ? "#ffffff" : isMatch ? "#0059ff" : "#94a3b8"}
                    >
                      {stall.booth}
                    </text>
                    {isNav && !isSelected && (
                      <circle cx={stall.x + stall.w - 5} cy={stall.y + 5.2} r="2.2" fill="#0059ff" />
                    )}
                    {lines.map((ln, idx) => (
                      <text
                        key={idx}
                        x={stall.cx}
                        y={stall.y + 15.2 + idx * 6.7}
                        textAnchor="middle"
                        fontSize="5.0"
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

            <div
              className="map-float-tools"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => e.stopPropagation()}
            >
              <button type="button" onClick={() => adjustZoom(true, 1.35)} aria-label="Zoom in">
                <Plus size={17} />
              </button>
              <button type="button" onClick={() => adjustZoom(true, 0.74)} aria-label="Zoom out">
                <Minus size={17} />
              </button>
              <button
                type="button"
                onClick={() =>
                  animateCameraTo(true, {
                    zoom: 1.18,
                    cx: EXPO2_WIDTH / 2,
                    cy: EXPO2_HEIGHT * 0.44
                  })
                }
                aria-label="Reset zoom"
                title="Reset zoom"
              >
                <Maximize2 size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
