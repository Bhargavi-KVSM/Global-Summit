// Indoor navigation graph for Expo 2 (Telangana Women Enterprises Pavilion)
// Floorplan SVG: /expo2-floorplan.svg (viewBox 0 0 1190.55 841.89)
// Architectural scale from sheet 1: 46.00 m = 869.2913 SVG units -> 18.897637 SVG units per metre

export const EXPO2_WIDTH = 1190.55;
export const EXPO2_HEIGHT = 841.89;
const PX_PER_METRE = 869.2913 / 46.0; // ~18.8976 px/m

export function expo2DistMetres(a, b) {
  return Math.hypot(b.x - a.x, b.y - a.y) / PX_PER_METRE;
}

// Major pavilion landmarks & entrances inside Expo 2
export const EXPO2_SPACES = [
  { id: "Main Entry (Left Side)", name: "Main Entry (Left Side)", kind: "Entrance", x: 168, y: 314, nodeId: "E2_MAIN_ENTRY", relation: "Primary entrance to Expo 2 on the left side, opening straight onto the central frontage aisle." },
  { id: "Secondary Entrance", name: "Secondary Public Entrance", kind: "Entrance", x: 520, y: 682, nodeId: "E2_SEC_ENTRY", relation: "Open arch public entrance at the bottom of Expo 2, between Audience Seating and B2B Lounge." },
  { id: "Stage & Seating", name: "Stage & Audience Seating", kind: "Stage", x: 350, y: 585, nodeId: "E2_STAGE", relation: "Located in the front-left seating zone beside the Open Arch Approach." },
  { id: "B2B Lounge", name: "B2B Lounge", kind: "Lounge", x: 775, y: 635, nodeId: "E2_B2B", relation: "Located along the cross aisle across from SERP / MEPMA 4 & 5, beside Storage." },
  { id: "Food Court (68–73)", name: "Food Court (Stalls 68–73)", kind: "Dining", x: 965, y: 550, nodeId: "E2_FOOD", relation: "Positioned on the far right past Stalls 19–22 and beside Storage." },
  { id: "SERP / MEPMA Zone", name: "SERP / MEPMA Zone (1–5)", kind: "Showcase", x: 557, y: 437, nodeId: "E2_SERP", relation: "Central Demonstration Zone in the heart of Expo 2, directly opposite Stalls 01–18." }
];

// Generate booth metadata & coordinates cleanly matching PDF sheet 1
const BOOTH_COORDS = {};
const setRow = (nums, x0, y, stepX, openDir) => {
  nums.forEach((n, idx) => {
    const cx = x0 + idx * stepX;
    BOOTH_COORDS[n] = { cx, cy: y, openDir };
  });
};

// Stalls 01-18: x from 274.02 step 37.80, cy = 313.94, open down into y = 361.18
setRow(["01","02","03","04","05","06","07","08","09","10","11","12","13","14","15","16","17","18"], 274.02, 313.94, 37.7953, "down");
// Stalls 23-40: x from 274.02 step 37.80, cy = 276.14, open up into y = 228.90
setRow(["23","24","25","26","27","28","29","30","31","32","33","34","35","36","37","38","39","40"], 274.02, 276.14, 37.7953, "up");
// Stalls 42-47: x from 217.32 step 37.80, cy = 181.65, open down into y = 228.90
setRow(["42","43","44","45","46","47"], 217.32, 181.65, 37.7953, "down");
// Stalls 62-67: x from 500.79 step 37.80, cy = 181.65, open down into y = 228.90
setRow(["62","63","64","65","66","67"], 500.79, 181.65, 37.7953, "down");
// Stalls 49-54: x from 784.25 step 37.80, cy = 181.65, open down into y = 228.90
setRow(["49","50","51","52","53","54"], 784.25, 181.65, 37.7953, "down");
// Stalls 48, 41: far-left column, cx = 179.53, open right into x = 226.77
BOOTH_COORDS["48"] = { cx: 179.53, cy: 219.45, openDir: "right" };
BOOTH_COORDS["41"] = { cx: 179.53, cy: 257.24, openDir: "right" };
// Stalls 19-22: inner-right vertical column, cx = 916.54, open left into x = 869.29
["19","20","21","22"].forEach((n, idx) => {
  BOOTH_COORDS[n] = { cx: 916.54, cy: 351.73 + idx * 37.7953, openDir: "left" };
});
// Stalls 58-55 (top-right): cx = 1011.02, open left into x = 963.78
["58","57","56","55"].forEach((n, idx) => {
  BOOTH_COORDS[n] = { cx: 1011.02, cy: 219.45 + idx * 37.7953, openDir: "left" };
});
// Stalls 61, 60, 59 (mid-right): cx = 1011.02, open left into x = 963.78
["61","60","59"].forEach((n, idx) => {
  BOOTH_COORDS[n] = { cx: 1011.02, cy: 370.63 + idx * 37.7953, openDir: "left" };
});

export function getExpo2BoothCoords(boothNum) {
  return BOOTH_COORDS[boothNum] || null;
}

export const EXPO2_STALL_BOXES = Object.entries(BOOTH_COORDS)
  .map(([booth, info]) => ({
    booth,
    cx: info.cx,
    cy: info.cy,
    x: info.cx - 18.9,
    y: info.cy - 18.9,
    w: 37.8,
    h: 37.8
  }))
  .sort((a, b) => Number(a.booth) - Number(b.booth));

// Build aisle network dynamically for Expo 2
const AISLE_TOP_Y = 228.90;
const AISLE_MID_Y = 361.18;
const AISLE_CROSS_Y = 540.71;
const AISLE_WEST_X = 226.77;
const AISLE_STAGE_X = 453.54;
const AISLE_INNER_E_X = 869.29;
const AISLE_FAR_E_X = 963.78;

function buildExpo2Graph() {
  const nodes = {
    E2_MAIN_ENTRY: { x: 168, y: 314, kind: "loc", label: "Main Entry" },
    E2_LOBBY: { x: 226.77, y: 314, road: "Main Entry Clear Space" },
    E2_SEC_ENTRY: { x: 519.68, y: 682, kind: "loc", label: "Secondary Entrance" },
    E2_ARCH_MID: { x: 519.68, y: 540.71, road: "Open Arch Approach" },
    E2_STAGE: { x: 350, y: 585, kind: "loc", label: "Stage & Seating" },
    E2_STAGE_AISLE: { x: 453.54, y: 585, road: "Stage Aisle" },
    E2_B2B: { x: 775, y: 615, kind: "loc", label: "B2B Lounge" },
    E2_B2B_AISLE: { x: 775, y: 540.71, road: "Cross Aisle" },
    E2_FOOD: { x: 965, y: 540.71, kind: "loc", label: "Food Court (68–73)" },
    E2_SERP: { x: 557, y: 382, kind: "loc", label: "SERP / MEPMA Zone" },
    E2_SERP_AISLE: { x: 557, y: 361.18, road: "Central Frontage Aisle" },

    // Key aisle intersections
    J_NW: { x: AISLE_WEST_X, y: AISLE_TOP_Y, road: "Top Perimeter Aisle" },
    J_WM: { x: AISLE_WEST_X, y: AISLE_MID_Y, road: "West Aisle" },
    J_MID_STAGE: { x: AISLE_STAGE_X, y: AISLE_MID_Y, road: "Central Frontage Aisle" },
    J_CROSS_STAGE: { x: AISLE_STAGE_X, y: AISLE_CROSS_Y, road: "Cross Aisle" },
    J_MID_IE: { x: AISLE_INNER_E_X, y: AISLE_MID_Y, road: "Inner East Aisle" },
    J_CROSS_IE: { x: AISLE_INNER_E_X, y: AISLE_CROSS_Y, road: "Cross Aisle" },
    J_TOP_FE: { x: AISLE_FAR_E_X, y: AISLE_TOP_Y, road: "Far-East Aisle" },
    J_MID_FE: { x: AISLE_FAR_E_X, y: AISLE_MID_Y, road: "Far-East Aisle" },
    J_BOT_FE: { x: AISLE_FAR_E_X, y: 484.02, road: "Far-East Aisle" }
  };

  const edges = [
    { a: "E2_MAIN_ENTRY", b: "E2_LOBBY", road: "Main Entry Clear Space" },
    { a: "E2_LOBBY", b: "J_WM", road: "West Aisle" },
    { a: "E2_LOBBY", b: "J_NW", road: "West Aisle" },
    { a: "J_WM", b: "J_MID_STAGE", road: "Central Frontage Aisle" },
    { a: "J_MID_STAGE", b: "E2_SERP_AISLE", road: "Central Frontage Aisle" },
    { a: "E2_SERP_AISLE", b: "J_MID_IE", road: "Central Frontage Aisle" },
    { a: "E2_SERP_AISLE", b: "E2_SERP", road: "SERP / MEPMA Zone" },
    { a: "J_MID_STAGE", b: "J_CROSS_STAGE", road: "Stage Aisle" },
    { a: "J_CROSS_STAGE", b: "E2_STAGE_AISLE", road: "Stage Aisle" },
    { a: "E2_STAGE_AISLE", b: "E2_STAGE", road: "Stage & Seating Area" },
    { a: "J_CROSS_STAGE", b: "E2_ARCH_MID", road: "Cross Aisle" },
    { a: "E2_SEC_ENTRY", b: "E2_ARCH_MID", road: "Open Arch Approach" },
    { a: "E2_ARCH_MID", b: "E2_B2B_AISLE", road: "Cross Aisle" },
    { a: "E2_B2B_AISLE", b: "E2_B2B", road: "B2B Lounge Entrance" },
    { a: "E2_B2B_AISLE", b: "J_CROSS_IE", road: "Cross Aisle" },
    { a: "J_MID_IE", b: "J_CROSS_IE", road: "Inner East Aisle" },
    { a: "J_CROSS_IE", b: "E2_FOOD", road: "Food Court Aisle" },
    { a: "J_MID_IE", b: "J_MID_FE", road: "East Cross Passage" },
    { a: "J_NW", b: "J_TOP_FE", road: "Top Perimeter Aisle" },
    { a: "J_TOP_FE", b: "J_MID_FE", road: "Far-East Aisle" },
    { a: "J_MID_FE", b: "J_BOT_FE", road: "Far-East Aisle" }
  ];

  // Attach every booth to its exact open aisle point (no cutting across stalls!)
  const topAisleAnchors = ["J_NW"];
  const midAisleAnchors = ["J_WM", "J_MID_STAGE", "E2_SERP_AISLE", "J_MID_IE"];
  const westAisleAnchors = ["J_NW", "E2_LOBBY", "J_WM"];
  const innerEAisleAnchors = ["J_MID_IE", "J_CROSS_IE"];
  const farEAisleAnchors = ["J_TOP_FE", "J_MID_FE", "J_BOT_FE"];

  const sortedByX = (ids) => [...ids].sort((a, b) => nodes[a].x - nodes[b].x);
  const sortedByY = (ids) => [...ids].sort((a, b) => nodes[a].y - nodes[b].y);

  for (const [num, info] of Object.entries(BOOTH_COORDS)) {
    const locId = `BOOTH_${num}`;
    const entId = `AISLE_${num}`;
    nodes[locId] = { x: info.cx, y: info.cy, kind: "loc", label: `Booth ${num}` };

    if (info.openDir === "up") {
      nodes[entId] = { x: info.cx, y: AISLE_TOP_Y, road: "Top Perimeter Aisle" };
      topAisleAnchors.push(entId);
      edges.push({ a: entId, b: locId, road: `Booth ${num} Front` });
    } else if (info.openDir === "down") {
      const yAisle = info.cy < 200 ? AISLE_TOP_Y : AISLE_MID_Y;
      const rName = info.cy < 200 ? "Top Perimeter Aisle" : "Central Frontage Aisle";
      nodes[entId] = { x: info.cx, y: yAisle, road: rName };
      if (info.cy < 200) topAisleAnchors.push(entId);
      else midAisleAnchors.push(entId);
      edges.push({ a: entId, b: locId, road: `Booth ${num} Front` });
    } else if (info.openDir === "right") {
      nodes[entId] = { x: AISLE_WEST_X, y: info.cy, road: "West Aisle" };
      westAisleAnchors.push(entId);
      edges.push({ a: entId, b: locId, road: `Booth ${num} Front` });
    } else if (info.openDir === "left") {
      const isInner = info.cx < 950;
      const xAisle = isInner ? AISLE_INNER_E_X : AISLE_FAR_E_X;
      const rName = isInner ? "Inner East Aisle" : "Far-East Aisle";
      nodes[entId] = { x: xAisle, y: info.cy, road: rName };
      if (isInner) innerEAisleAnchors.push(entId);
      else farEAisleAnchors.push(entId);
      edges.push({ a: entId, b: locId, road: `Booth ${num} Front` });
    }
  }

  // Wire sorted aisle chains (replacing coarse direct segments with clean segmented chains)
  const removeDirect = (setIds) => {
    const set = new Set(setIds);
    for (let i = edges.length - 1; i >= 0; i--) {
      if (set.has(edges[i].a) && set.has(edges[i].b)) edges.splice(i, 1);
    }
  };

  const linkChain = (ordered, roadName) => {
    for (let i = 0; i < ordered.length - 1; i++) {
      edges.push({ a: ordered[i], b: ordered[i + 1], road: roadName });
    }
  };

  removeDirect(topAisleAnchors);
  linkChain(sortedByX([...topAisleAnchors, "J_TOP_FE"]), "Top Perimeter Aisle");

  removeDirect(midAisleAnchors);
  linkChain(sortedByX(midAisleAnchors), "Central Frontage Aisle");

  removeDirect(westAisleAnchors);
  linkChain(sortedByY(westAisleAnchors), "West Aisle");

  removeDirect(innerEAisleAnchors);
  linkChain(sortedByY(innerEAisleAnchors), "Inner East Aisle");

  removeDirect(farEAisleAnchors);
  linkChain(sortedByY(farEAisleAnchors), "Far-East Aisle");

  const adj = {};
  for (const id of Object.keys(nodes)) adj[id] = [];
  for (const e of edges) {
    const d = expo2DistMetres(nodes[e.a], nodes[e.b]);
    adj[e.a].push({ to: e.b, cost: d, road: e.road });
    adj[e.b].push({ to: e.a, cost: d, road: e.road });
  }
  return { nodes, adj };
}

const EXPO2_GRAPH = buildExpo2Graph();

function getTurn(prev, cur) {
  const l1 = Math.hypot(prev.dx, prev.dy);
  const l2 = Math.hypot(cur.dx, cur.dy);
  if (l1 < 0.5 || l2 < 0.5) return "straight";
  const dot = (prev.dx * cur.dx + prev.dy * cur.dy) / (l1 * l2);
  const cross = prev.dx * cur.dy - prev.dy * cur.dx;
  if (dot > 0.92) return "straight";
  if (dot < -0.92) return "back";
  return cross < 0 ? "left" : "right";
}

export function findExpo2Route(sourceId, destId, exhibitors = []) {
  const { nodes, adj } = EXPO2_GRAPH;
  const resolveNodeId = (id) => {
    const sp = EXPO2_SPACES.find((s) => s.id === id);
    if (sp) return { nodeId: sp.nodeId, name: sp.name, relation: sp.relation };
    const m = /^Booth\s+(\d{2})$/i.exec(id);
    const num = m ? m[1] : id;
    if (nodes[`BOOTH_${num}`]) {
      const ex = exhibitors.find((e) => e.booth === num);
      const label = ex ? `Booth ${num} (${ex.company})` : `Booth ${num}`;
      return {
        nodeId: `BOOTH_${num}`,
        name: label,
        relation: ex
          ? `${ex.company} (${ex.group}) inside Telangana Women Enterprises Pavilion.`
          : `Stall ${num} inside Expo Area 2.`
      };
    }
    return null;
  };

  const src = resolveNodeId(sourceId);
  const dst = resolveNodeId(destId);
  if (!src || !dst) return null;

  if (src.nodeId === dst.nodeId) {
    const pt = nodes[src.nodeId];
    return {
      source: { id: sourceId, name: src.name, shortName: src.name, x: pt.x, y: pt.y },
      destination: { id: destId, name: dst.name, shortName: dst.name, x: pt.x, y: pt.y, relation: dst.relation },
      points: [{ x: pt.x, y: pt.y }],
      pathD: `M ${pt.x} ${pt.y}`,
      totalMeters: 0,
      walkMinutes: 1,
      steps: [
        {
          index: 0,
          turn: "arrive",
          distanceMeters: 0,
          road: src.name,
          instruction: `You are right at ${dst.name}.`,
          landmarkNote: dst.relation,
          fromPt: pt,
          toPt: pt,
          points: [pt],
          segmentD: `M ${pt.x} ${pt.y}`
        }
      ]
    };
  }

  const startId = src.nodeId;
  const goalId = dst.nodeId;
  const open = new Set([startId]);
  const cameFrom = {};
  const cameEdge = {};
  const gScore = { [startId]: 0 };
  const fScore = { [startId]: expo2DistMetres(nodes[startId], nodes[goalId]) };

  while (open.size > 0) {
    let cur = null;
    let bestF = Infinity;
    for (const id of open) {
      const f = fScore[id] ?? Infinity;
      if (f < bestF) {
        bestF = f;
        cur = id;
      }
    }
    if (cur === goalId) {
      const nodeIds = [cur];
      const edgesUsed = [];
      while (cameFrom[cur]) {
        edgesUsed.unshift(cameEdge[cur]);
        cur = cameFrom[cur];
        nodeIds.unshift(cur);
      }

      // Merge collinear aisle legs
      const legs = [];
      for (let i = 0; i < edgesUsed.length; i++) {
        const a = nodes[nodeIds[i]];
        const b = nodes[nodeIds[i + 1]];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const distM = edgesUsed[i].cost;
        const prev = legs[legs.length - 1];
        if (prev) {
          const dot = (prev.dx * dx + prev.dy * dy) / ((Math.hypot(prev.dx, prev.dy) * Math.hypot(dx, dy)) || 1);
          if (dot > 0.96 && !edgesUsed[i].road.startsWith("Booth ") && !prev.road.startsWith("Booth ")) {
            prev.b = b;
            prev.dx = b.x - prev.a.x;
            prev.dy = b.y - prev.a.y;
            prev.distM += distM;
            prev.points.push({ x: b.x, y: b.y });
            continue;
          }
        }
        legs.push({ a, b, dx, dy, distM, road: edgesUsed[i].road, points: [{ x: a.x, y: a.y }, { x: b.x, y: b.y }] });
      }

      const steps = [];
      let totalM = 0;
      for (let i = 0; i < legs.length; i++) {
        const leg = legs[i];
        const m = Math.max(2, Math.round(leg.distM));
        totalM += leg.distM;
        const isFirst = i === 0;
        const isLast = i === legs.length - 1;
        const turn = isFirst ? "start" : getTurn(legs[i - 1], leg);

        let instruction = "";
        if (isFirst && isLast) {
          instruction = `Walk about ${m} metres straight ahead to reach ${dst.name}.`;
        } else if (isFirst) {
          instruction = `Start at ${src.name} and walk about ${m} metres straight ahead along the ${leg.road}.`;
        } else if (isLast) {
          const tp = turn === "left" ? "Turn left" : turn === "right" ? "Turn right" : "Go straight ahead";
          instruction = `${tp} and walk about ${m} metres to arrive at ${dst.name}.`;
        } else {
          const tp = turn === "left" ? "Turn left" : turn === "right" ? "Turn right" : turn === "back" ? "Turn around" : "Continue straight";
          instruction = `${tp} onto the ${leg.road} and walk about ${m} metres.`;
        }

        steps.push({
          index: i,
          turn: isLast ? "arrive" : turn,
          distanceMeters: m,
          road: leg.road,
          instruction,
          landmarkNote: isLast ? dst.relation : `Stay in the ${leg.road} (3 metres clear aisle).`,
          fromPt: leg.a,
          toPt: leg.b,
          points: leg.points,
          segmentD: leg.points.map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ")
        });
      }

      const allPts = nodeIds.map((id) => ({ x: nodes[id].x, y: nodes[id].y }));
      const roundedTotal = Math.max(4, Math.round(totalM));
      return {
        source: { id: sourceId, name: src.name, shortName: src.name, x: allPts[0].x, y: allPts[0].y },
        destination: { id: destId, name: dst.name, shortName: dst.name, x: allPts[allPts.length - 1].x, y: allPts[allPts.length - 1].y, relation: dst.relation },
        points: allPts,
        pathD: allPts.map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" "),
        totalMeters: roundedTotal,
        walkMinutes: Math.max(1, Math.round(roundedTotal / 65)),
        steps
      };
    }

    open.delete(cur);
    for (const e of adj[cur]) {
      if (e.to !== goalId && nodes[e.to].kind === "loc") continue;
      const g = (gScore[cur] ?? Infinity) + e.cost;
      if (g < (gScore[e.to] ?? Infinity)) {
        cameFrom[e.to] = cur;
        cameEdge[e.to] = e;
        gScore[e.to] = g;
        fScore[e.to] = g + expo2DistMetres(nodes[e.to], nodes[goalId]);
        open.add(e.to);
      }
    }
  }
  return null;
}
