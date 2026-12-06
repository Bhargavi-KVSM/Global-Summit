import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUp,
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
  MessageSquareHeart,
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
import ConfettiBurst from "./ConfettiBurst";

const V_WIDTH = MAP_HEIGHT; // 842.25 after -90° rotation
const V_HEIGHT = MAP_WIDTH; // 1190.25 after -90° rotation

const LOCATION_OPTIONS = VENUE_LOCATIONS.map((loc) => ({
  id: loc.id,
  label: loc.id === "Women Enterprise Pavilion" ? "Expo Area 2" : loc.name,
  shortLabel: loc.id === "Women Enterprise Pavilion" ? "Expo Area 2" : loc.shortName
}));

const QUICK_EXPO_AREAS = [
  { id: "Expo Area 1", label: "Expo Area 1" },
  { id: "Women Enterprise Pavilion", label: "Expo Area 2" },
  { id: "Expo Area 3", label: "Expo Area 3" },
  { id: "Expo Area 4", label: "Expo Area 4" },
  { id: "Expo Area 5", label: "Expo Area 5" },
  { id: "Expo Area 6", label: "Expo Area 6" }
];

function formatSimpleStep(step, isFirst, isLast, sourceName, destName) {
  if (!step) return { displayText: "", speechText: "", subNote: "" };
  const m = step.distanceMeters;
  if (m === 0) {
    const txt = `You are already at ${destName}.`;
    return { displayText: txt, speechText: txt, subNote: "" };
  }

  const turnWord =
    step.turn === "left"
      ? "Turn left"
      : step.turn === "right"
        ? "Turn right"
        : step.turn === "back"
          ? "Turn around"
          : "Go straight";

  let displayText = "";
  let speechText = "";

  if (isFirst && isLast) {
    displayText = `Walk ${m} m straight to ${destName}.`;
    speechText = `Walk ${m} metres straight to ${destName}.`;
  } else if (isFirst) {
    displayText = `Start at ${sourceName}. Walk ${m} m straight.`;
    speechText = `Start at ${sourceName}. Walk ${m} metres straight.`;
  } else if (isLast) {
    displayText = `${turnWord}, walk ${m} m to ${destName}.`;
    speechText = `${turnWord}, walk ${m} metres to ${destName}.`;
  } else if (step.road?.includes("Tunnel")) {
    displayText = `${turnWord}, walk ${m} m through tunnel.`;
    speechText = `${turnWord}, walk ${m} metres through the tunnel.`;
  } else if (step.road?.includes("Hanger Area")) {
    displayText = `${turnWord}, walk ${m} m through Hanger Area.`;
    speechText = `${turnWord}, walk ${m} metres through Hanger Area.`;
  } else {
    displayText = `${turnWord}, walk ${m} m.`;
    speechText = `${turnWord}, walk ${m} metres.`;
  }

  return {
    displayText,
    speechText,
    subNote: step.landmarkNote || ""
  };
}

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
  onSelectDestination,
  onStartNavigation,
  onChangeDestination,
  onSelectFacility,
  onClearRoute,
  mapLayer = "campus",
  onChangeMapLayer,
  focusedBooth,
  onSelectBooth,
  onOpenNavi,
  onOpenFeedback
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
  const [tappedZone, setTappedZone] = useState(null);
  const [statusPrompt, setStatusPrompt] = useState("");
  const [arrivalConfetti, setArrivalConfetti] = useState(false);
  const [arrivalModalOpen, setArrivalModalOpen] = useState(false);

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
  const isCamAnimatingRef = useRef(false);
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

  // Measure viewports cleanly (with ResizeObserver) for crisp aspect-ratio viewBox math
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
    let ro = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(measure);
      if (viewportRef.current) ro.observe(viewportRef.current);
      if (expo2ViewportRef.current) ro.observe(expo2ViewportRef.current);
    }
    return () => {
      window.removeEventListener("resize", measure);
      ro?.disconnect();
    };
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
    isCamAnimatingRef.current = true;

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
      } else {
        isCamAnimatingRef.current = false;
      }
    };
    camAnimRef.current = requestAnimationFrame(step);
  }, []);

  const focusCampusPoints = useCallback(
    (origPts, maxZoom = 3.8, instant = false) => {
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
      const spanX = Math.max(120, maxX - minX + 120);
      const spanY = Math.max(150, maxY - minY + 150);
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

  // Zoom closely onto the active navigation step and pan along the path
  const focusNavigationStep = useCallback(
    (stepPts) => {
      if (!stepPts || stepPts.length === 0) return;
      const vPts = stepPts.map(toVertical);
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
      const spanX = maxX - minX;
      const spanY = maxY - minY;
      // Zoom in tight enough to read buildings & the route clearly on both mobile & desktop
      const navZoom = clamp(
        Math.min(campusVb.baseW / 260, campusVb.baseH / 340),
        2.7,
        4.2
      );
      const focusPt =
        spanX < 170 && spanY < 210
          ? { x: (minX + maxX) / 2, y: (minY + maxY) / 2 }
          : toVertical(interpolatePolyline(stepPts, stepPts.length > 1 ? 0.14 : 0));

      animateCameraTo(false, {
        zoom: navZoom,
        cx: clamp(focusPt.x, V_WIDTH * 0.05, V_WIDTH * 0.95),
        cy: clamp(focusPt.y, V_HEIGHT * 0.05, V_HEIGHT * 0.95)
      });
    },
    [campusVb.baseW, campusVb.baseH, animateCameraTo]
  );

  // Reset guidance when a new route activates (or reset zoom when exiting)
  useEffect(() => {
    if (!routeActive) {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      setArrivalConfetti(false);
      setArrivalModalOpen(false);
      setStepProgress(0);
      setCurrentStepIndex(0);
      setShowAllSteps(false);
      animateCameraTo(false, { zoom: 1, cx: V_WIDTH / 2, cy: V_HEIGHT / 2 });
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
    setArrivalModalOpen(false);
    setReplayNonce((n) => n + 1);
  }, [routeActive, source, destination, facilityTarget, routeMode, animateCameraTo]);

  // Re-engage auto-follow pan/zoom whenever advancing to the next instruction
  useEffect(() => {
    if (mapLayer !== "campus" || !routeActive || !route) return;
    setFollowing(true);
    followingRef.current = true;
  }, [mapLayer, routeActive, currentStepIndex, route]);

  // Step-by-step zoom & pan when route is active
  useEffect(() => {
    if (mapLayer !== "campus" || !routeActive || !route) return;
    if (!followingRef.current) return;
    const t = setTimeout(() => {
      if (!followingRef.current) return;
      if (activeStep?.points?.length) {
        focusNavigationStep(activeStep.points);
      } else if (route.points?.length) {
        focusCampusPoints(route.points, 2.8);
      }
    }, 60);
    return () => clearTimeout(t);
  }, [mapLayer, routeActive, currentStepIndex, route, activeStep, focusNavigationStep, focusCampusPoints]);

  // Continuously pan camera smoothly along the route line as the moving dot walks
  useEffect(() => {
    if (
      mapLayer !== "campus" ||
      !routeActive ||
      !isPlaying ||
      isPaused ||
      !followingRef.current ||
      isCamAnimatingRef.current ||
      stepProgress <= 0 ||
      activePts.length < 2
    ) {
      return;
    }
    const lookPt = interpolatePolyline(activePts, Math.min(1, stepProgress + 0.1));
    const vPt = toVertical(lookPt);
    const targetCx = clamp(vPt.x, V_WIDTH * 0.05, V_WIDTH * 0.95);
    const targetCy = clamp(vPt.y, V_HEIGHT * 0.05, V_HEIGHT * 0.95);
    setCampusCam((prev) => {
      const dx = targetCx - prev.cx;
      const dy = targetCy - prev.cy;
      if (Math.hypot(dx, dy) < 0.3) return prev;
      return {
        ...prev,
        cx: prev.cx + dx * 0.16,
        cy: prev.cy + dy * 0.16
      };
    });
  }, [mapLayer, routeActive, isPlaying, isPaused, stepProgress, activePts]);

  const activeSimpleStep = useMemo(() => {
    if (!route || !activeStep) return null;
    return formatSimpleStep(
      activeStep,
      currentStepIndex === 0,
      currentStepIndex >= route.steps.length - 1,
      route.source.name,
      route.destination.name
    );
  }, [route, activeStep, currentStepIndex]);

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
    const stepDistM = activeStep.distanceMeters || 20;
    const dwellMs = clamp(Math.round(1900 + stepDistM * 36), 2400, 12000);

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
          setArrivalModalOpen(true);
          setIsPlaying(false);
        } else {
          setStepProgress(0);
          setCurrentStepIndex((idx) => Math.min(route.steps.length - 1, idx + 1));
        }
      };
      stepAnimRafRef.current = requestAnimationFrame(tick);
    };

    const spokenText = activeSimpleStep
      ? isLastStep
        ? `${activeSimpleStep.speechText} You have arrived.`
        : activeSimpleStep.speechText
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
    activeStep,
    activeSimpleStep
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
        isCamAnimatingRef.current = false;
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
      isCamAnimatingRef.current = false;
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
    setArrivalModalOpen(false);
    setReplayNonce((n) => n + 1);
  };

  const handlePrevStep = () => {
    setStepProgress(0);
    setCurrentStepIndex((i) => Math.max(0, i - 1));
    setIsPaused(false);
    setIsPlaying(true);
    setFollowing(true);
    followingRef.current = true;
    setArrivalConfetti(false);
    setArrivalModalOpen(false);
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
    setArrivalConfetti(false);
    setArrivalModalOpen(false);
    setReplayNonce((n) => n + 1);
  };

  const handleReplayStep = () => {
    setStepProgress(0);
    setIsPaused(false);
    setIsPlaying(true);
    setFollowing(true);
    followingRef.current = true;
    setArrivalConfetti(false);
    setArrivalModalOpen(false);
    setReplayNonce((n) => n + 1);
  };

  const handleZoneClick = (loc, e) => {
    e.stopPropagation();
    if (gestureRef.current.moved) return;
    setTappedZone(loc);
    setStatusPrompt("");
  };

  const campusPointers = makePointerHandlers(false);
  const expo2Pointers = makePointerHandlers(true);
  const hideSetupChrome = mapLayer === "campus" && routeActive;

  return (
    <section
      className={`nav-shell ${hideSetupChrome ? "is-active-route" : ""}`}
      aria-label="Indoor Navigation"
    >
      {/* Setup Top Bar: hidden when active campus navigation starts */}
      {!hideSetupChrome && (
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
            <div className="from-to-panel">
              <div className="from-to-grid">
                <label className="ft-field">
                  <span className="ft-label">
                    <MapPin size={12} className="pin-green" /> From
                  </span>
                  <div className="ft-select-wrap">
                    <select
                      value={source}
                      onChange={(e) => {
                        onChangeSource(e.target.value);
                        setStatusPrompt("");
                      }}
                      aria-label="Starting location"
                    >
                      {LOCATION_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </label>

                <label className="ft-field">
                  <span className="ft-label">
                    <Flag size={12} className="pin-blue" /> To
                  </span>
                  <div className="ft-select-wrap">
                    <select
                      value={destination}
                      onChange={(e) => {
                        onSelectDestination(e.target.value);
                        setStatusPrompt("");
                      }}
                      aria-label="Destination"
                    >
                      <option value="">Select destination...</option>
                      {LOCATION_OPTIONS.filter((opt) => opt.id !== source).map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </label>

                <button
                  type="button"
                  className="ft-start-btn"
                  disabled={!destination}
                  onClick={() => {
                    if (!destination) return;
                    setTappedZone(null);
                    onStartNavigation();
                  }}
                >
                  <Navigation size={15} />
                  <span>Start Navigation</span>
                </button>
              </div>

              <div className="ft-quick-row">
                <div className="ft-fac-group" role="group" aria-label="Quick facilities">
                  <button
                    type="button"
                    className="qdest-chip is-fac"
                    onClick={() => onSelectFacility("toilet")}
                  >
                    <Toilet size={12} /> Nearest Toilet
                  </button>
                  <button
                    type="button"
                    className="qdest-chip is-fac"
                    onClick={() => onSelectFacility("water")}
                  >
                    <Droplets size={12} /> Water
                  </button>
                  <button
                    type="button"
                    className="qdest-chip is-fac"
                    onClick={() => onSelectFacility("smoking")}
                  >
                    <Flame size={12} /> Smoking
                  </button>
                  {QUICK_EXPO_AREAS.filter((ex) => ex.id !== source).map((ex) => (
                    <button
                      key={ex.id}
                      type="button"
                      className={`qdest-chip ${destination === ex.id ? "active" : ""}`}
                      onClick={() => {
                        setTappedZone(null);
                        onChangeDestination(ex.id);
                      }}
                    >
                      {ex.label}
                    </button>
                  ))}
                </div>
                <span className="route-idle-hint">
                  {statusPrompt || "Or tap any block on the map"}
                </span>
              </div>
            </div>
          )}
        </div>
      )}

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
                      `From ${tappedZone.shortName} — choose "To" or tap another block.`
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

          {/* TOP GUIDANCE BANNER (Sits cleanly above the map, never covering it) */}
          {routeActive && route && activeStep && activeSimpleStep && (
            <div className={`gmap-top-banner ${isPaused ? "is-paused" : ""}`}>
              <div className="gmap-banner-main">
                <span className="gmap-turn-badge" aria-hidden="true">
                  {stepTurnIcon(activeStep.turn, currentStepIndex === route.steps.length - 1)}
                </span>
                <div className="gmap-banner-text">
                  <div className="gmap-banner-meta">
                    <span>
                      Step {currentStepIndex + 1}/{route.steps.length} · ~{activeStep.distanceMeters} m
                    </span>
                    <span className="gmap-route-summary">
                      {route.destination.shortName} (~{route.totalMeters} m · {route.walkMinutes} min)
                    </span>
                  </div>
                  <p className="gmap-instruction">{activeSimpleStep.displayText}</p>
                  {activeSimpleStep.subNote && (
                    <p className="gmap-landmark">{activeSimpleStep.subNote}</p>
                  )}
                </div>
                <div className="gmap-banner-actions">
                  <button
                    type="button"
                    className={`gmap-icon-btn ${voiceOn ? "is-on" : ""}`}
                    onClick={() => setVoiceOn((v) => !v)}
                    aria-label={voiceOn ? "Mute voice guidance" : "Turn on voice guidance"}
                    title={voiceOn ? "Voice On" : "Voice Muted"}
                  >
                    {voiceOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
                  </button>
                  <button
                    type="button"
                    className="gmap-icon-btn is-exit"
                    onClick={onClearRoute}
                    aria-label="Exit navigation"
                    title="Exit navigation"
                  >
                    <X size={17} />
                  </button>
                </div>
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
                    <SkipBack size={13} /> <span>Prev</span>
                  </button>
                  <button
                    type="button"
                    className={`ctrl-btn ctrl-primary ${isPaused ? "is-resume" : ""}`}
                    onClick={handlePauseResume}
                  >
                    {isPlaying && !isPaused ? <Pause size={13} /> : <Play size={13} />}
                    <span>{isPlaying && !isPaused ? "Pause" : isPaused ? "Resume" : "Play"}</span>
                  </button>
                  <button type="button" className="ctrl-btn" onClick={handleReplayStep}>
                    <RotateCw size={13} /> <span>Replay</span>
                  </button>
                  <button
                    type="button"
                    className="ctrl-btn"
                    onClick={handleNextStep}
                    disabled={currentStepIndex >= route.steps.length - 1}
                  >
                    <span>Next</span> <SkipForward size={13} />
                  </button>
                  <button type="button" className="ctrl-btn" onClick={handleRestart}>
                    <RotateCcw size={13} /> <span>Restart</span>
                  </button>
                  <button
                    type="button"
                    className="steps-drawer-btn"
                    onClick={() => setShowAllSteps((s) => !s)}
                  >
                    {showAllSteps ? "Hide" : `Steps (${route.steps.length})`}
                  </button>
                  {showcaseApplicable && (
                    <button
                      type="button"
                      className="steps-drawer-btn"
                      onClick={() =>
                        setRouteMode((m) => (m === "showcase" ? "direct" : "showcase"))
                      }
                    >
                      {routeMode === "showcase" ? "Direct" : "Showcase"}
                    </button>
                  )}
                </div>
              </div>

              {showAllSteps && (
                <ol className="all-steps-dropdown">
                  {route.steps.map((st, idx) => {
                    const simple = formatSimpleStep(
                      st,
                      idx === 0,
                      idx >= route.steps.length - 1,
                      route.source.name,
                      route.destination.name
                    );
                    return (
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
                          <strong>{simple.displayText}</strong>
                          {simple.subNote && <small>{simple.subNote}</small>}
                        </div>
                        <span>~{st.distanceMeters} m</span>
                      </li>
                    );
                  })}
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
                      focusNavigationStep(activeStep.points);
                    }
                  }}
                  aria-label="Follow current step"
                  title="Follow current step"
                >
                  <LocateFixed size={16} />
                </button>
              )}
            </div>

            {!routeActive && (
              <div className="orientation-chip" aria-hidden="true">
                Gate at bottom · Expo 3 at top · Tap any block
              </div>
            )}

            <ConfettiBurst active={arrivalConfetti && routeActive} />

            {arrivalModalOpen && routeActive && route && (() => {
              const destLabel =
                route.destination.id === "Women Enterprise Pavilion"
                  ? "Expo Area 2"
                  : route.destination.name;
              const srcLabel =
                route.source.id === "Women Enterprise Pavilion"
                  ? "Expo Area 2"
                  : route.source.name;
              return (
                <div
                  className="arrival-modal-backdrop"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => setArrivalModalOpen(false)}
                >
                  <div
                    className="arrival-modal-card"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Destination reached"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      className="arrival-modal-close"
                      onClick={() => setArrivalModalOpen(false)}
                      aria-label="Close arrival popup"
                    >
                      <X size={16} />
                    </button>
                    <div className="arrival-badge-circle" aria-hidden="true">
                      <Flag size={24} />
                    </div>
                    <span className="arrival-kicker">
                      <Sparkles size={13} /> Destination Reached
                    </span>
                    <h3 className="arrival-modal-title">
                      You have reached {destLabel}
                    </h3>
                    <p className="arrival-modal-sub">
                      From {srcLabel} · ~{route.totalMeters} m walk
                    </p>
                    <div className="arrival-modal-actions">
                      {route.destination.id === "Women Enterprise Pavilion" && (
                        <button
                          type="button"
                          className="arrival-btn-primary"
                          onClick={() => {
                            setArrivalModalOpen(false);
                            onChangeMapLayer("expo2");
                          }}
                        >
                          <Store size={15} /> Explore 67 Stalls
                        </button>
                      )}
                      {onOpenFeedback && (
                        <button
                          type="button"
                          className="arrival-btn-feedback"
                          onClick={() => {
                            setArrivalModalOpen(false);
                            onOpenFeedback(`${srcLabel} -> ${destLabel}`);
                          }}
                        >
                          <MessageSquareHeart size={15} /> Give Quick Feedback
                        </button>
                      )}
                      <button
                        type="button"
                        className="arrival-btn-done"
                        onClick={() => setArrivalModalOpen(false)}
                      >
                        Done
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()}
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
