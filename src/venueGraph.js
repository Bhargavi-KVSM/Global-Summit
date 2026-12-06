// Bharat Future City venue graph calibrated to tgis-floorplan.svg (viewBox 0 0 1190.25 842.25)
// Supports both Showcase Inside Routing (default from Gate/Registration/Admin) and Direct Road Routing.

export const MAP_WIDTH = 1190.25;
export const MAP_HEIGHT = 842.25;
export const PERIMETER_LENGTH_M = 900;
export const PERIMETER_BREADTH_M = 450;

const METERS_PER_X = PERIMETER_LENGTH_M / (1064 - 104);
const METERS_PER_Y = PERIMETER_BREADTH_M / (795 - 190);

export function svgDistMeters(a, b) {
  const dx = (b.x - a.x) * METERS_PER_X;
  const dy = (b.y - a.y) * METERS_PER_Y;
  return Math.hypot(dx, dy);
}

export const VENUE_LOCATIONS = [
  {
    id: "Gate",
    name: "Gate",
    shortName: "Gate",
    category: "Entrance",
    core: true,
    nodeId: "LOC_GATE",
    x: 42,
    y: 474,
    box: { x: 4, y: 435, w: 60, h: 80 },
    relation: "Main summit entrance facing Installation, between Registration and Sand Art."
  },
  {
    id: "Women Enterprise Pavilion",
    name: "Women Enterprise Pavilion",
    shortName: "Women Enterprise (Expo 2)",
    category: "Exhibition",
    core: true,
    nodeId: "LOC_EXPO2",
    x: 790,
    y: 348,
    box: { x: 678, y: 300, w: 239, h: 94 },
    relation: "Telangana Women Enterprises Pavilion (Expo 2) — opposite Stage Area, below General Dining – 1."
  },
  {
    id: "Expo Area 1",
    name: "Expo Area 1",
    shortName: "Expo 1",
    category: "Exhibition",
    core: true,
    nodeId: "LOC_EXPO1",
    x: 296,
    y: 474,
    box: { x: 263, y: 207, w: 69, h: 458 },
    relation: "Located between Admin Block and Inaugural Hanger, beside Expo 1 Dining Area."
  },
  {
    id: "Expo Area 3",
    name: "Expo Area 3",
    shortName: "Expo 3",
    category: "Exhibition",
    core: true,
    nodeId: "LOC_EXPO3",
    x: 982,
    y: 390,
    box: { x: 938, y: 232, w: 92, h: 323 },
    relation: "Positioned along the Service Road across from General Dining – 2, beside Women Enterprise Pavilion and Expo Area 4."
  },
  {
    id: "Expo Area 4",
    name: "Expo Area 4",
    shortName: "Expo 4",
    category: "Exhibition",
    core: true,
    nodeId: "LOC_EXPO4",
    x: 840,
    y: 625,
    box: { x: 705, y: 596, w: 340, h: 61 },
    relation: "Located beside VVIP Dining and Stage Area, across the Service Road from AVGC Food Court."
  },
  {
    id: "Expo Area 5",
    name: "Expo Area 5",
    shortName: "Expo 5",
    category: "Exhibition",
    core: true,
    nodeId: "LOC_EXPO5",
    x: 840,
    y: 734,
    box: { x: 700, y: 698, w: 338, h: 70 },
    relation: "Positioned along the Service Road beside VVIP Dining and Expo Area 4."
  },
  {
    id: "Expo Area 6",
    name: "Expo Area 6",
    shortName: "Expo 6",
    category: "Exhibition",
    core: true,
    nodeId: "LOC_EXPO6",
    x: 731,
    y: 108,
    box: { x: 462, y: 74, w: 518, h: 69 },
    relation: "Located across the Service Road bridges in front of Raksha Outdoor Display, opposite General Dining – 1."
  },
  {
    id: "Inaugural Hall",
    name: "Inaugural Hall",
    shortName: "Inaugural Hall",
    category: "Keynote",
    core: true,
    nodeId: "LOC_INAUGURAL",
    x: 390,
    y: 356,
    box: { x: 348, y: 266, w: 87, h: 181 },
    relation: "Located beside Expo Area 1 and Hanger Area, opposite Organizer Office."
  },
  {
    id: "Telangana Pavilion",
    name: "Telangana Pavilion",
    shortName: "Telangana Pavilion",
    category: "Showcase",
    core: true,
    nodeId: "LOC_TELANGANA",
    x: 392,
    y: 565,
    box: { x: 348, y: 502, w: 87, h: 146 },
    relation: "Situated beside Hanger Area and Inaugural Hanger, opposite Holding Area."
  },
  {
    id: "General Dining – 1",
    name: "General Dining – 1",
    shortName: "Dining 1",
    category: "Dining",
    core: true,
    nodeId: "LOC_GD1",
    x: 785,
    y: 238,
    box: { x: 678, y: 204, w: 222, h: 68 },
    relation: "Located along the Service Road across from Expo Area 6 and above Women Enterprise Pavilion."
  },
  {
    id: "AVGC Food Court",
    name: "AVGC Food Court",
    shortName: "Food Court",
    category: "Dining",
    core: true,
    nodeId: "LOC_AVGC",
    x: 1125,
    y: 625,
    box: { x: 1075, y: 596, w: 105, h: 57 },
    relation: "Located across the Service Road directly opposite Expo Area 4."
  },
  {
    id: "Bathukamma",
    name: "Bathukamma",
    shortName: "Bathukamma",
    category: "Attraction",
    core: false,
    nodeId: "LOC_BATHUKAMMA",
    x: 525,
    y: 476,
    box: { x: 503, y: 452, w: 44, h: 48 },
    relation: "Central landmark circle between Hanger Area and Stage Area, below Ministers Lounge."
  },
  {
    id: "Stage Area",
    name: "Stage Area",
    shortName: "Stage Area",
    category: "Attraction",
    core: false,
    nodeId: "LOC_STAGE",
    x: 743,
    y: 474,
    box: { x: 722, y: 454, w: 42, h: 42 },
    relation: "Central open plaza stage between Bathukamma and Tribal, across from Women Enterprise Pavilion and Expo Area 4."
  },
  {
    id: "Tribal",
    name: "Tribal",
    shortName: "Tribal",
    category: "Showcase",
    core: false,
    nodeId: "LOC_TRIBAL",
    x: 875,
    y: 474,
    box: { x: 840, y: 435, w: 70, h: 77 },
    relation: "Located in the open courtyard beside Stage Area and Expo Area 3."
  },
  {
    id: "General Dining – 2",
    name: "General Dining – 2",
    shortName: "Dining 2",
    category: "Dining",
    core: false,
    nodeId: "LOC_GD2",
    x: 1125,
    y: 295,
    box: { x: 1075, y: 245, w: 105, h: 85 },
    relation: "Located across the Service Road directly opposite Expo Area 3."
  },
  {
    id: "Admin Block",
    name: "Admin Block",
    shortName: "Admin Block",
    category: "Operations",
    core: false,
    nodeId: "LOC_ADMIN",
    x: 206,
    y: 474,
    box: { x: 190, y: 315, w: 33, h: 330 },
    relation: "Situated between Installation and Expo Area 1."
  },
  {
    id: "Registration",
    name: "Registration",
    shortName: "Registration",
    category: "Operations",
    core: false,
    nodeId: "LOC_REG",
    x: 68,
    y: 380,
    box: { x: 48, y: 310, w: 35, h: 100 },
    relation: "Located outside the Service Road right beside the main Gate."
  },
  {
    id: "Ministers Lounge",
    name: "Ministers Lounge",
    shortName: "Ministers Lounge",
    category: "Lounge",
    core: false,
    nodeId: "LOC_MINISTERS",
    x: 548,
    y: 382,
    box: { x: 515, y: 365, w: 77, h: 30 },
    relation: "Located above Bathukamma and opposite Women Enterprise Pavilion."
  },
  {
    id: "CM Lounge & Holding Area",
    name: "CM Lounge & Holding Area",
    shortName: "CM Lounge",
    category: "Lounge",
    core: false,
    nodeId: "LOC_CM",
    x: 548,
    y: 595,
    box: { x: 505, y: 568, w: 97, h: 56 },
    relation: "Situated beside Holding Area and Bathukamma, above VVIP Dining."
  },
  {
    id: "VVIP Dining",
    name: "VVIP Dining",
    shortName: "VVIP Dining",
    category: "Dining",
    core: false,
    nodeId: "LOC_VVIP",
    x: 635,
    y: 690,
    box: { x: 598, y: 650, w: 77, h: 115 },
    relation: "Located beside Expo Area 4 and Expo Area 5, below CM Lounge."
  }
];

export const CORE_DESTINATIONS = VENUE_LOCATIONS.filter((l) => l.core && l.id !== "Gate").map((l) => l.id);

const LM = {
  REGISTRATION: { name: "Registration", x: 68, y: 380 },
  INSTALLATION_N: { name: "Installation", x: 138, y: 400 },
  SAND_ART: { name: "Sand Art", x: 65, y: 580 },
  LAB_1: { name: "Lab 1", x: 165, y: 700 },
  KANHA: { name: "Kanha", x: 188, y: 206 },
  ADMIN_BLOCK: { name: "Admin Block", x: 206, y: 474 },
  EXPO_1: { name: "Expo Area 1", x: 296, y: 474 },
  EXPO_1_DINING: { name: "Expo 1 Dining", x: 296, y: 720 },
  INDIAN_ARMY: { name: "Indian Army", x: 380, y: 50 },
  INAUGURAL: { name: "Inaugural Hall", x: 390, y: 356 },
  HANGER_AREA: { name: "Hanger Area", x: 392, y: 474 },
  TELANGANA: { name: "Telangana Pavilion", x: 392, y: 565 },
  ORGANIZER_OFFICE: { name: "Organizer Office", x: 495, y: 250 },
  MINISTERS: { name: "Ministers Lounge", x: 548, y: 382 },
  BATHUKAMMA: { name: "Bathukamma", x: 525, y: 476 },
  HOLDING_AREA: { name: "Holding Area", x: 465, y: 560 },
  CM_LOUNGE: { name: "CM Lounge", x: 548, y: 595 },
  MEDIA_ROOM: { name: "Media Room", x: 392, y: 760 },
  VVIP_DINING: { name: "VVIP Dining", x: 635, y: 690 },
  STAGE_AREA: { name: "Stage Area", x: 743, y: 474 },
  TRIBAL: { name: "Tribal", x: 875, y: 474 },
  EXPO_6: { name: "Expo Area 6", x: 731, y: 108 },
  GD_1: { name: "General Dining – 1", x: 785, y: 238 },
  EXPO_2: { name: "Women Enterprise Pavilion", x: 790, y: 348 },
  EXPO_3: { name: "Expo Area 3", x: 982, y: 390 },
  GD_2: { name: "General Dining – 2", x: 1125, y: 295 },
  EXPO_4: { name: "Expo Area 4", x: 840, y: 625 },
  EXPO_5: { name: "Expo Area 5", x: 840, y: 734 },
  AVGC: { name: "AVGC Food Court", x: 1125, y: 625 }
};

const NODES = {
  LOC_GATE: { x: 42, y: 474, kind: "loc", label: "Gate" },
  LOC_EXPO1: { x: 296, y: 474, kind: "loc", label: "Expo Area 1" },
  LOC_EXPO2: { x: 790, y: 348, kind: "loc", label: "Women Enterprise Pavilion" },
  LOC_EXPO3: { x: 982, y: 390, kind: "loc", label: "Expo Area 3" },
  LOC_EXPO4: { x: 840, y: 625, kind: "loc", label: "Expo Area 4" },
  LOC_EXPO5: { x: 840, y: 734, kind: "loc", label: "Expo Area 5" },
  LOC_EXPO6: { x: 731, y: 108, kind: "loc", label: "Expo Area 6" },
  LOC_INAUGURAL: { x: 390, y: 356, kind: "loc", label: "Inaugural Hall" },
  LOC_TELANGANA: { x: 392, y: 565, kind: "loc", label: "Telangana Pavilion" },
  LOC_GD1: { x: 785, y: 238, kind: "loc", label: "General Dining – 1" },
  LOC_AVGC: { x: 1125, y: 625, kind: "loc", label: "AVGC Food Court" },
  LOC_GD2: { x: 1125, y: 295, kind: "loc", label: "General Dining – 2" },
  LOC_ADMIN: { x: 206, y: 474, kind: "loc", label: "Admin Block" },
  LOC_REG: { x: 68, y: 380, kind: "loc", label: "Registration" },
  LOC_MINISTERS: { x: 548, y: 382, kind: "loc", label: "Ministers Lounge" },
  LOC_CM: { x: 548, y: 595, kind: "loc", label: "CM Lounge & Holding Area" },
  LOC_VVIP: { x: 635, y: 690, kind: "loc", label: "VVIP Dining" },
  LOC_BATHUKAMMA: { x: 525, y: 476, kind: "loc", label: "Bathukamma" },
  LOC_STAGE: { x: 743, y: 474, kind: "loc", label: "Stage Area" },
  LOC_TRIBAL: { x: 875, y: 474, kind: "loc", label: "Tribal" },

  // West Service Road & Trapezium Road junctions (x = 104, 178)
  W_NW: { x: 104, y: 190, road: "Service Road" },
  W_TRAP_N: { x: 104, y: 293, road: "Service Road" },
  W_REG: { x: 104, y: 380, road: "Service Road" },
  W_GATE: { x: 104, y: 474, road: "Service Road" },
  W_TRAP_S: { x: 104, y: 677, road: "Service Road" },
  W_SW: { x: 104, y: 795, road: "Service Road" },

  // Trapezium Road along Installation & Admin Block (x = 178)
  TRAP_NW: { x: 178, y: 355, road: "Trapezium Road" },
  TRAP_MID: { x: 178, y: 474, road: "Trapezium Road" },
  TRAP_SW: { x: 178, y: 613, road: "Trapezium Road" },
  ADM_TUN_C: { x: 206, y: 474, road: "Admin Block Tunnel" },

  // Service Road — Top (y = 190)
  T_ADMIN: { x: 235, y: 190, road: "Service Road" },
  T_INAUG_1: { x: 390, y: 190, road: "Service Road" },
  T_INAUG_2: { x: 415, y: 190, road: "Service Road" },
  T_CENTRAL: { x: 456, y: 190, road: "Service Road" },
  T_EXPO6_W: { x: 661, y: 190, road: "Service Road" },
  T_EXPO6_M: { x: 731, y: 190, road: "Service Road" },
  T_GD1_W: { x: 738, y: 190, road: "Service Road" },
  T_EXPO6_E: { x: 817, y: 190, road: "Service Road" },
  T_GD1_E: { x: 832, y: 190, road: "Service Road" },
  T_EXPO3_W: { x: 958, y: 190, road: "Service Road" },
  T_EXPO3_E: { x: 998, y: 190, road: "Service Road" },
  E_NE: { x: 1064, y: 190, road: "Service Road" },

  // Service Road — East (x = 1064)
  E_GD2: { x: 1064, y: 295, road: "Service Road" },
  E_EXPO3_N: { x: 1064, y: 348, road: "Service Road" },
  E_EXPO3_M: { x: 1064, y: 450, road: "Service Road" },
  E_EXPO3_S: { x: 1064, y: 520, road: "Service Road" },
  E_AVGC: { x: 1064, y: 625, road: "Service Road" },
  E_SE: { x: 1064, y: 795, road: "Service Road" },

  // Service Road — Bottom (y = 795)
  B_ADMIN: { x: 235, y: 795, road: "Service Road" },
  B_CENTRAL: { x: 459, y: 795, road: "Service Road" },
  B_WATER_5: { x: 570, y: 795, road: "Service Road" },
  B_TOILET_5: { x: 690, y: 795, road: "Service Road" },
  B_EXPO5_1: { x: 750, y: 795, road: "Service Road" },
  B_EXPO5_2: { x: 828, y: 795, road: "Service Road" },
  B_EXPO5_3: { x: 908, y: 795, road: "Service Road" },
  B_EXPO5_4: { x: 988, y: 795, road: "Service Road" },

  // Verified Facilities (Toilets, Water Dispensers, Smoking Area from tgis-floorplan.svg)
  FAC_T_INAUG: { x: 439, y: 246, kind: "facility", facilityType: "toilet", label: "Toilet (near Inaugural Hall)" },
  FAC_T_HOLDING: { x: 474, y: 613, kind: "facility", facilityType: "toilet", label: "Toilet (near Holding Area)" },
  FAC_T_EXPO5_S: { x: 690, y: 825, kind: "facility", facilityType: "toilet", label: "Toilet (beside Expo 5 Road)" },
  FAC_T_EXPO2: { x: 651, y: 396, kind: "facility", facilityType: "toilet", label: "Toilet (beside Women Enterprise Pavilion)" },
  FAC_T_GD1: { x: 637, y: 288, kind: "facility", facilityType: "toilet", label: "Toilet (near General Dining – 1)" },
  FAC_T_GD2: { x: 1103, y: 203, kind: "facility", facilityType: "toilet", label: "Toilet (near General Dining – 2)" },
  FAC_T_AVGC: { x: 1097, y: 542, kind: "facility", facilityType: "toilet", label: "Toilet (near AVGC Food Court)" },
  FAC_T_EXPO1_D: { x: 301, y: 782, kind: "facility", facilityType: "toilet", label: "Toilet (near Expo 1 Dining)" },
  FAC_W_ML_L: { x: 493, y: 405, kind: "facility", facilityType: "water", label: "Water Dispenser (near Bathukamma & Ministers Lounge)" },
  FAC_W_ML_R: { x: 609, y: 404, kind: "facility", facilityType: "water", label: "Water Dispenser (near Women Enterprise Pavilion)" },
  FAC_W_EXPO5_S: { x: 570, y: 820, kind: "facility", facilityType: "water", label: "Water Dispenser (near Expo 5 & VVIP Dining)" },
  FAC_SMK_E2: { x: 619, y: 338, kind: "facility", facilityType: "smoking", label: "Smoking Area (Red Zone beside Ministers Lounge Road)" },

  // Admin – Expo 1 Avenue (x = 235)
  IW_ADMIN_TOP: { x: 235, y: 316, road: "Admin – Expo 1 Avenue" },
  IW_N: { x: 235, y: 319, road: "Admin – Expo 1 Avenue" },
  IW_MID: { x: 235, y: 474, road: "Admin – Expo 1 Avenue" },
  IW_S: { x: 235, y: 622, road: "Admin – Expo 1 Avenue" },
  IW_ADMIN_BOT: { x: 235, y: 642, road: "Admin – Expo 1 Avenue" },

  // Showcase corridor through Expo 1 vestibule -> Hanger Area
  SC_EXPO1_W: { x: 263, y: 474, road: "Expo 1 Showcase Corridor" },
  SC_EXPO1_C: { x: 296, y: 474, road: "Expo 1 Showcase Corridor" },
  SC_EXPO1_E: { x: 332, y: 474, road: "Hanger Area Corridor" },

  // Central Spine Road (x = 450)
  C_TOP_CORR: { x: 456, y: 266, road: "Central Courtyard Walkway" },
  C_TOP: { x: 450, y: 274, road: "Central Spine Road" },
  C_295: { x: 450, y: 295, road: "Central Spine Road" },
  C_353: { x: 450, y: 353, road: "Central Spine Road" },
  C_422: { x: 450, y: 422, road: "Central Spine Road" },
  C_474: { x: 450, y: 474, road: "Central Spine Road" },
  C_526: { x: 450, y: 526, road: "Central Spine Road" },

  // Ministers Lounge / Bathukamma / Expo 2 Road (y = 353)
  ML_N: { x: 548, y: 353, road: "Ministers Lounge Road" },
  ML_625: { x: 625, y: 353, road: "Ministers Lounge Road" },

  // Bathukamma Loop Road (avoids Bathukamma circle and Holding Area)
  BK_W: { x: 482, y: 474, road: "Bathukamma Loop Road" },
  BK_NW: { x: 482, y: 423, road: "Bathukamma Loop Road" },
  BK_NE: { x: 548, y: 423, road: "Bathukamma Loop Road" },
  BK_SW: { x: 482, y: 526, road: "Bathukamma Loop Road" },
  BK_SE: { x: 548, y: 526, road: "Bathukamma Loop Road" },

  // VVIP Side Road & CM Lounge Road (y = 635)
  IS_459: { x: 459, y: 635, road: "VVIP Side Road" },
  IS_CM_S: { x: 548, y: 635, road: "CM Lounge Road" },
  IS_625: { x: 625, y: 635, road: "CM Lounge Road" },
  IS_VVIP: { x: 635, y: 635, road: "CM Lounge Road" },
  IS_696: { x: 696, y: 635, road: "CM Lounge Road" },
  E4_NW_CORNER: { x: 696, y: 580, road: "Expo 4 Walkway" },

  // Central Courtyard White-Space Plaza (between Expo 2, CM Lounge, Ministers Lounge, Expo 4)
  WS_625_540: { x: 625, y: 540, road: "Central Courtyard Path" },
  WS_625_474: { x: 625, y: 474, road: "Central Courtyard Path" },
  WS_625_415: { x: 625, y: 415, road: "Central Courtyard Path" },
  WS_558_474: { x: 558, y: 474, road: "Central Courtyard Path" },
  WS_695_474: { x: 695, y: 474, road: "Central Courtyard Path" },
  WS_732_540: { x: 732, y: 540, road: "Central Courtyard Path" },
  WS_750_580: { x: 750, y: 580, road: "Expo 4 Entry" },
  WS_732_415: { x: 732, y: 415, road: "Women Enterprise Pavilion Entry" },
  WS_794_415: { x: 794, y: 415, road: "Women Enterprise Pavilion Entry" },
  WS_785_474: { x: 785, y: 474, road: "Central Courtyard Path" },
  WS_840_474: { x: 840, y: 474, road: "Tribal Plaza Path" },

  // Exact Entry Symbol Portals
  ENT_EXPO1_WN: { x: 263, y: 319, entryOf: "Expo Area 1", inside: { x: 286, y: 319 } },
  ENT_EXPO1_WS: { x: 263, y: 622, entryOf: "Expo Area 1", inside: { x: 286, y: 622 } },
  // Circled main entrance for Women Enterprise Pavilion (Expo 2) ONLY!
  ENT_EXPO2_SW: { x: 732, y: 394, entryOf: "Women Enterprise Pavilion", inside: { x: 732, y: 368 } },
  ENT_EXPO2_SM: { x: 794, y: 394, entryOf: "Women Enterprise Pavilion", inside: { x: 794, y: 368 } },
  ENT_EXPO3_NW: { x: 958, y: 232, entryOf: "Expo Area 3", inside: { x: 958, y: 262 } },
  ENT_EXPO3_NE: { x: 998, y: 232, entryOf: "Expo Area 3", inside: { x: 998, y: 262 } },
  ENT_EXPO3_EN: { x: 1030, y: 348, entryOf: "Expo Area 3", inside: { x: 1004, y: 348 } },
  ENT_EXPO3_EM: { x: 1030, y: 450, entryOf: "Expo Area 3", inside: { x: 1004, y: 450 } },
  ENT_EXPO3_ES: { x: 1030, y: 520, entryOf: "Expo Area 3", inside: { x: 1004, y: 520 } },
  ENT_EXPO4_N1: { x: 750, y: 596, entryOf: "Expo Area 4", inside: { x: 750, y: 622 } },
  ENT_EXPO5_S1: { x: 750, y: 768, entryOf: "Expo Area 5", inside: { x: 750, y: 742 } },
  ENT_EXPO5_S2: { x: 828, y: 768, entryOf: "Expo Area 5", inside: { x: 828, y: 742 } },
  ENT_EXPO5_S3: { x: 908, y: 768, entryOf: "Expo Area 5", inside: { x: 908, y: 742 } },
  ENT_EXPO5_S4: { x: 988, y: 768, entryOf: "Expo Area 5", inside: { x: 988, y: 742 } },
  ENT_EXPO6_W: { x: 661, y: 143, entryOf: "Expo Area 6", inside: { x: 661, y: 118 } },
  ENT_EXPO6_M: { x: 731, y: 143, entryOf: "Expo Area 6", inside: { x: 731, y: 118 } },
  ENT_EXPO6_E: { x: 817, y: 143, entryOf: "Expo Area 6", inside: { x: 817, y: 118 } },
  ENT_INAUG_N1: { x: 390, y: 266, entryOf: "Inaugural Hall", inside: { x: 390, y: 294 } },
  ENT_INAUG_N2: { x: 415, y: 266, entryOf: "Inaugural Hall", inside: { x: 415, y: 294 } },
  ENT_INAUG_EN: { x: 435, y: 295, entryOf: "Inaugural Hall", inside: { x: 412, y: 295 } },
  ENT_INAUG_ES: { x: 435, y: 422, entryOf: "Inaugural Hall", inside: { x: 412, y: 422 } },
  ENT_HANGER_E: { x: 435, y: 474, entryOf: "Telangana Pavilion", inside: { x: 392, y: 525 } },
  HANGER_HUB: { x: 400, y: 474, road: "Hanger Area" },
  ENT_GD1_W: { x: 738, y: 204, entryOf: "General Dining – 1", inside: { x: 738, y: 230 } },
  ENT_GD1_E: { x: 832, y: 204, entryOf: "General Dining – 1", inside: { x: 832, y: 230 } },
  ENT_VVIP_N: { x: 635, y: 650, entryOf: "VVIP Dining", inside: { x: 635, y: 678 } },
  ENT_ADMIN_N: { x: 206, y: 316, entryOf: "Admin Block", inside: { x: 206, y: 342 } },
  ENT_ADMIN_S: { x: 206, y: 642, entryOf: "Admin Block", inside: { x: 206, y: 618 } }
};

const EDGES = [
  // Gate & Registration
  { a: "LOC_GATE", b: "W_GATE", road: "Gate Entrance Road", lms: [LM.REGISTRATION, LM.SAND_ART] },
  { a: "W_REG", b: "LOC_REG", road: "Registration Entrance", lms: [LM.REGISTRATION] },

  // West Service Road & Trapezium Road (connects directly into Admin Block Tunnel)
  { a: "W_NW", b: "W_TRAP_N", road: "Service Road", lms: [LM.KANHA] },
  { a: "W_TRAP_N", b: "W_REG", road: "Service Road", lms: [LM.REGISTRATION] },
  { a: "W_REG", b: "W_GATE", road: "Service Road", lms: [LM.REGISTRATION, LM.INSTALLATION_N] },
  { a: "W_GATE", b: "W_TRAP_S", road: "Service Road", lms: [LM.SAND_ART, LM.INSTALLATION_N] },
  { a: "W_TRAP_S", b: "W_SW", road: "Service Road", lms: [LM.LAB_1] },

  // Trapezium-Shaped Road around Installation -> Admin Block Tunnel (x = 178..235, y = 474)
  { a: "W_TRAP_N", b: "TRAP_NW", road: "Trapezium Road", lms: [LM.INSTALLATION_N, LM.ADMIN_BLOCK] },
  { a: "TRAP_NW", b: "TRAP_MID", road: "Trapezium Road", lms: [LM.INSTALLATION_N, LM.ADMIN_BLOCK] },
  { a: "TRAP_MID", b: "TRAP_SW", road: "Trapezium Road", lms: [LM.INSTALLATION_N, LM.ADMIN_BLOCK] },
  { a: "TRAP_SW", b: "W_TRAP_S", road: "Trapezium Road", lms: [LM.INSTALLATION_N, LM.LAB_1] },
  { a: "TRAP_MID", b: "ADM_TUN_C", road: "Admin Block Tunnel", lms: [LM.ADMIN_BLOCK] },
  { a: "ADM_TUN_C", b: "IW_MID", road: "Admin Block Tunnel", lms: [LM.EXPO_1] },
  { a: "LOC_ADMIN", b: "ADM_TUN_C", road: "Inside Admin Block", lms: [LM.ADMIN_BLOCK], portalLink: true },

  // Top Service Road
  { a: "W_NW", b: "T_ADMIN", road: "Service Road", lms: [LM.KANHA] },
  { a: "T_ADMIN", b: "T_INAUG_1", road: "Service Road", lms: [LM.EXPO_1, LM.INDIAN_ARMY] },
  { a: "T_INAUG_1", b: "T_INAUG_2", road: "Service Road", lms: [LM.INAUGURAL] },
  { a: "T_INAUG_2", b: "T_CENTRAL", road: "Service Road", lms: [LM.ORGANIZER_OFFICE] },
  { a: "T_CENTRAL", b: "T_EXPO6_W", road: "Service Road", lms: [LM.ORGANIZER_OFFICE, LM.EXPO_6] },
  { a: "T_EXPO6_W", b: "T_EXPO6_M", road: "Service Road", lms: [LM.EXPO_6, LM.GD_1] },
  { a: "T_EXPO6_M", b: "T_GD1_W", road: "Service Road", lms: [LM.EXPO_6, LM.GD_1] },
  { a: "T_GD1_W", b: "T_EXPO6_E", road: "Service Road", lms: [LM.EXPO_6, LM.GD_1] },
  { a: "T_EXPO6_E", b: "T_GD1_E", road: "Service Road", lms: [LM.EXPO_6, LM.GD_1] },
  { a: "T_GD1_E", b: "T_EXPO3_W", road: "Service Road", lms: [LM.GD_1, LM.EXPO_3] },
  { a: "T_EXPO3_W", b: "T_EXPO3_E", road: "Service Road", lms: [LM.EXPO_3] },
  { a: "T_EXPO3_E", b: "E_NE", road: "Service Road", lms: [LM.EXPO_3] },

  // East Service Road
  { a: "E_NE", b: "E_GD2", road: "Service Road", lms: [LM.GD_2, LM.EXPO_3] },
  { a: "E_GD2", b: "E_EXPO3_N", road: "Service Road", lms: [LM.GD_2, LM.EXPO_3] },
  { a: "E_EXPO3_N", b: "E_EXPO3_M", road: "Service Road", lms: [LM.EXPO_3] },
  { a: "E_EXPO3_M", b: "E_EXPO3_S", road: "Service Road", lms: [LM.EXPO_3] },
  { a: "E_EXPO3_S", b: "E_AVGC", road: "Service Road", lms: [LM.EXPO_4, LM.AVGC] },
  { a: "E_AVGC", b: "E_SE", road: "Service Road", lms: [LM.EXPO_5, LM.AVGC] },

  // Bottom Service Road
  { a: "W_SW", b: "B_ADMIN", road: "Service Road", lms: [LM.LAB_1, LM.EXPO_1_DINING] },
  { a: "B_ADMIN", b: "B_CENTRAL", road: "Service Road", lms: [LM.EXPO_1_DINING, LM.MEDIA_ROOM] },
  { a: "B_CENTRAL", b: "B_WATER_5", road: "Service Road", lms: [LM.VVIP_DINING] },
  { a: "B_WATER_5", b: "B_TOILET_5", road: "Service Road", lms: [LM.VVIP_DINING] },
  { a: "B_TOILET_5", b: "B_EXPO5_1", road: "Service Road", lms: [LM.VVIP_DINING, LM.EXPO_5] },
  { a: "B_EXPO5_1", b: "B_EXPO5_2", road: "Service Road", lms: [LM.EXPO_5] },
  { a: "B_EXPO5_2", b: "B_EXPO5_3", road: "Service Road", lms: [LM.EXPO_5] },
  { a: "B_EXPO5_3", b: "B_EXPO5_4", road: "Service Road", lms: [LM.EXPO_5] },
  { a: "B_EXPO5_4", b: "E_SE", road: "Service Road", lms: [LM.EXPO_5] },

  // Facility Connectors (Toilets, Water Dispensers, Smoking Area)
  { a: "C_TOP_CORR", b: "FAC_T_INAUG", road: "Walkway to Toilet", lms: [LM.INAUGURAL] },
  { a: "IS_459", b: "FAC_T_HOLDING", road: "Walkway to Toilet", lms: [LM.HOLDING_AREA] },
  { a: "B_TOILET_5", b: "FAC_T_EXPO5_S", road: "Service Road Side", lms: [LM.EXPO_5] },
  { a: "WS_625_415", b: "FAC_T_EXPO2", road: "Courtyard Walkway", lms: [LM.EXPO_2] },
  { a: "T_EXPO6_W", b: "FAC_T_GD1", road: "Service Road Side", lms: [LM.GD_1] },
  { a: "E_NE", b: "FAC_T_GD2", road: "Service Road Side", lms: [LM.GD_2] },
  { a: "E_EXPO3_S", b: "FAC_T_AVGC", road: "Service Road Side", lms: [LM.AVGC] },
  { a: "B_ADMIN", b: "FAC_T_EXPO1_D", road: "Service Road Side", lms: [LM.EXPO_1_DINING] },
  { a: "BK_NW", b: "FAC_W_ML_L", road: "Bathukamma Loop Road", lms: [LM.MINISTERS] },
  { a: "WS_625_415", b: "FAC_W_ML_R", road: "Courtyard Walkway", lms: [LM.EXPO_2] },
  { a: "B_WATER_5", b: "FAC_W_EXPO5_S", road: "Service Road Side", lms: [LM.VVIP_DINING] },
  { a: "ML_625", b: "FAC_SMK_E2", road: "Ministers Lounge Road", lms: [LM.MINISTERS] },

  // Admin – Expo 1 Avenue (x = 235)
  { a: "T_ADMIN", b: "IW_ADMIN_TOP", road: "Admin – Expo 1 Avenue", lms: [LM.ADMIN_BLOCK, LM.EXPO_1] },
  { a: "IW_ADMIN_TOP", b: "IW_N", road: "Admin – Expo 1 Avenue", lms: [LM.ADMIN_BLOCK, LM.EXPO_1] },
  { a: "IW_N", b: "IW_MID", road: "Admin – Expo 1 Avenue", lms: [LM.ADMIN_BLOCK, LM.EXPO_1] },
  { a: "IW_MID", b: "IW_S", road: "Admin – Expo 1 Avenue", lms: [LM.ADMIN_BLOCK, LM.EXPO_1] },
  { a: "IW_S", b: "IW_ADMIN_BOT", road: "Admin – Expo 1 Avenue", lms: [LM.ADMIN_BLOCK, LM.EXPO_1_DINING] },
  { a: "IW_ADMIN_BOT", b: "B_ADMIN", road: "Admin – Expo 1 Avenue", lms: [LM.EXPO_1_DINING] },

  // Showcase inside spine (ONLY enabled in Showcase Stage 1: Gate/Registration/Admin -> Hanger Area)
  { a: "IW_MID", b: "SC_EXPO1_W", road: "Expo 1 Showcase Corridor", lms: [LM.EXPO_1], showcaseOnly: true },
  { a: "SC_EXPO1_W", b: "SC_EXPO1_C", road: "Expo 1 Showcase Corridor", lms: [LM.EXPO_1], showcaseOnly: true },
  { a: "SC_EXPO1_C", b: "SC_EXPO1_E", road: "Hanger Area Corridor", lms: [LM.INAUGURAL, LM.TELANGANA], showcaseOnly: true },
  { a: "SC_EXPO1_E", b: "HANGER_HUB", road: "Hanger Area Corridor", lms: [LM.INAUGURAL, LM.TELANGANA], showcaseOnly: true, via: [{ x: 348, y: 474 }] },
  { a: "LOC_ADMIN", b: "IW_MID", road: "Admin Showcase Exit", lms: [LM.EXPO_1], showcaseOnly: true, via: [{ x: 223, y: 474 }] },

  // Central Spine Road
  { a: "T_CENTRAL", b: "C_TOP_CORR", road: "Central Courtyard Walkway", lms: [LM.ORGANIZER_OFFICE, LM.INAUGURAL] },
  { a: "C_TOP_CORR", b: "C_TOP", road: "Central Courtyard Walkway", lms: [LM.ORGANIZER_OFFICE, LM.INAUGURAL] },
  { a: "C_TOP", b: "C_295", road: "Central Spine Road", lms: [LM.INAUGURAL] },
  { a: "C_295", b: "C_353", road: "Central Spine Road", lms: [LM.INAUGURAL] },
  { a: "C_353", b: "C_422", road: "Central Spine Road", lms: [LM.INAUGURAL, LM.BATHUKAMMA] },
  { a: "C_422", b: "C_474", road: "Central Spine Road", lms: [LM.HANGER_AREA, LM.BATHUKAMMA] },
  { a: "C_474", b: "C_526", road: "Central Spine Road", lms: [LM.TELANGANA, LM.HOLDING_AREA] },

  // Ministers Lounge Road (y = 353)
  { a: "C_353", b: "ML_N", road: "Ministers Lounge Road", lms: [LM.MINISTERS] },
  { a: "ML_N", b: "ML_625", road: "Ministers Lounge Road", lms: [LM.MINISTERS] },
  { a: "ML_N", b: "LOC_MINISTERS", road: "Ministers Lounge Entry", lms: [LM.MINISTERS], portalLink: true },

  // Bathukamma Loop Road (never overlaps Bathukamma circle or Holding Area)
  { a: "C_474", b: "BK_W", road: "Bathukamma Loop Road", lms: [LM.BATHUKAMMA] },
  { a: "BK_W", b: "BK_NW", road: "Bathukamma Loop Road", lms: [LM.BATHUKAMMA] },
  { a: "BK_NW", b: "BK_NE", road: "Bathukamma Loop Road", lms: [LM.MINISTERS, LM.BATHUKAMMA] },
  { a: "BK_NE", b: "ML_N", road: "Bathukamma Loop Road", lms: [LM.MINISTERS] },
  { a: "BK_NE", b: "WS_625_415", road: "Central Courtyard Path", lms: [LM.MINISTERS, LM.BATHUKAMMA] },
  { a: "BK_W", b: "BK_SW", road: "Bathukamma Loop Road", lms: [LM.BATHUKAMMA] },
  { a: "BK_SW", b: "BK_SE", road: "Bathukamma Loop Road", lms: [LM.CM_LOUNGE, LM.BATHUKAMMA] },
  { a: "BK_SE", b: "LOC_CM", road: "CM Lounge Entry", lms: [LM.CM_LOUNGE], portalLink: true },

  // VVIP Side Road & CM Lounge Road (y = 635)
  { a: "B_CENTRAL", b: "IS_459", road: "VVIP Side Road", lms: [LM.MEDIA_ROOM] },
  { a: "IS_459", b: "IS_CM_S", road: "CM Lounge Road", lms: [LM.CM_LOUNGE] },
  { a: "IS_CM_S", b: "LOC_CM", road: "CM Lounge Road Entry", lms: [LM.CM_LOUNGE], portalLink: true },
  { a: "IS_CM_S", b: "IS_625", road: "CM Lounge Road", lms: [LM.CM_LOUNGE, LM.VVIP_DINING] },
  { a: "IS_625", b: "IS_VVIP", road: "CM Lounge Road", lms: [LM.VVIP_DINING] },
  { a: "IS_VVIP", b: "IS_696", road: "CM Lounge Road", lms: [LM.VVIP_DINING, LM.EXPO_4] },
  { a: "IS_696", b: "E4_NW_CORNER", road: "Expo 4 Walkway", lms: [LM.EXPO_4] },
  { a: "E4_NW_CORNER", b: "WS_750_580", road: "Expo 4 Entry", lms: [LM.EXPO_4] },

  // Open Courtyard White-Space Plaza
  { a: "IS_625", b: "WS_625_540", road: "Central Courtyard Path", lms: [LM.CM_LOUNGE, LM.STAGE_AREA] },
  { a: "WS_625_540", b: "WS_625_474", road: "Central Courtyard Path", lms: [LM.BATHUKAMMA, LM.STAGE_AREA] },
  { a: "WS_625_474", b: "WS_625_415", road: "Central Courtyard Path", lms: [LM.MINISTERS, LM.STAGE_AREA] },
  { a: "WS_625_415", b: "ML_625", road: "Central Courtyard Path", lms: [LM.MINISTERS] },

  { a: "BK_W", b: "LOC_BATHUKAMMA", road: "Bathukamma Plaza", lms: [LM.BATHUKAMMA], portalLink: true },
  { a: "LOC_BATHUKAMMA", b: "WS_558_474", road: "Bathukamma Plaza", lms: [LM.BATHUKAMMA], portalLink: true },
  { a: "WS_558_474", b: "WS_625_474", road: "Central Courtyard Path", lms: [LM.BATHUKAMMA, LM.STAGE_AREA] },

  { a: "WS_625_474", b: "WS_695_474", road: "Central Courtyard Path", lms: [LM.STAGE_AREA] },
  { a: "WS_625_540", b: "WS_732_540", road: "Central Courtyard Path", lms: [LM.STAGE_AREA, LM.EXPO_4] },
  { a: "WS_732_540", b: "WS_750_580", road: "Expo 4 Entry", lms: [LM.EXPO_4] },
  { a: "WS_732_540", b: "WS_695_474", road: "Central Courtyard Path", lms: [LM.STAGE_AREA] },
  { a: "WS_695_474", b: "WS_732_415", road: "Central Courtyard Path", lms: [LM.STAGE_AREA, LM.EXPO_2] },
  { a: "WS_625_415", b: "WS_732_415", road: "Central Courtyard Path", lms: [LM.EXPO_2] },
  { a: "WS_732_415", b: "WS_794_415", road: "Women Enterprise Pavilion Entry", lms: [LM.EXPO_2] },
  { a: "WS_695_474", b: "LOC_STAGE", road: "Stage Area", lms: [LM.STAGE_AREA], portalLink: true },
  { a: "LOC_STAGE", b: "WS_785_474", road: "Stage Area", lms: [LM.STAGE_AREA], portalLink: true },
  { a: "WS_732_540", b: "WS_785_474", road: "Central Courtyard Path", lms: [LM.STAGE_AREA, LM.TRIBAL] },
  { a: "WS_785_474", b: "WS_840_474", road: "Tribal Plaza Path", lms: [LM.STAGE_AREA, LM.TRIBAL] },
  { a: "WS_840_474", b: "LOC_TRIBAL", road: "Tribal Entry", lms: [LM.TRIBAL], portalLink: true },

  // Entry Symbol Connections
  // Expo 1
  { a: "IW_N", b: "ENT_EXPO1_WN", road: "Expo 1 Main Entry", lms: [LM.EXPO_1] },
  { a: "ENT_EXPO1_WN", b: "LOC_EXPO1", road: "Inside Expo Area 1", lms: [LM.EXPO_1], portalLink: true },
  { a: "IW_S", b: "ENT_EXPO1_WS", road: "Expo 1 Side Entry", lms: [LM.EXPO_1] },
  { a: "ENT_EXPO1_WS", b: "LOC_EXPO1", road: "Inside Expo Area 1", lms: [LM.EXPO_1], portalLink: true },

  // Admin Block
  { a: "IW_ADMIN_TOP", b: "ENT_ADMIN_N", road: "Admin Block Main Entry", lms: [LM.ADMIN_BLOCK] },
  { a: "ENT_ADMIN_N", b: "LOC_ADMIN", road: "Inside Admin Block", lms: [LM.ADMIN_BLOCK], portalLink: true },
  { a: "IW_ADMIN_BOT", b: "ENT_ADMIN_S", road: "Admin Block Side Entry", lms: [LM.ADMIN_BLOCK] },
  { a: "ENT_ADMIN_S", b: "LOC_ADMIN", road: "Inside Admin Block", lms: [LM.ADMIN_BLOCK], portalLink: true },

  // Women Enterprise Pavilion (Expo 2) — Circled Main Entrance ONLY!
  { a: "WS_732_415", b: "ENT_EXPO2_SW", road: "Women Enterprise Main Entry", lms: [LM.EXPO_2] },
  { a: "ENT_EXPO2_SW", b: "LOC_EXPO2", road: "Inside Women Enterprise Pavilion", lms: [LM.EXPO_2], portalLink: true },
  { a: "WS_794_415", b: "ENT_EXPO2_SM", road: "Women Enterprise Courtyard Entry", lms: [LM.EXPO_2] },
  { a: "ENT_EXPO2_SM", b: "LOC_EXPO2", road: "Inside Women Enterprise Pavilion", lms: [LM.EXPO_2], portalLink: true },

  // Expo 3
  { a: "T_EXPO3_W", b: "ENT_EXPO3_NW", road: "Expo 3 Bridge Entry", lms: [LM.EXPO_3] },
  { a: "ENT_EXPO3_NW", b: "LOC_EXPO3", road: "Inside Expo Area 3", lms: [LM.EXPO_3], portalLink: true },
  { a: "T_EXPO3_E", b: "ENT_EXPO3_NE", road: "Expo 3 Bridge Entry", lms: [LM.EXPO_3] },
  { a: "ENT_EXPO3_NE", b: "LOC_EXPO3", road: "Inside Expo Area 3", lms: [LM.EXPO_3], portalLink: true },
  { a: "E_EXPO3_N", b: "ENT_EXPO3_EN", road: "Expo 3 Service Road Tunnel", lms: [LM.EXPO_3] },
  { a: "ENT_EXPO3_EN", b: "LOC_EXPO3", road: "Inside Expo Area 3", lms: [LM.EXPO_3], portalLink: true },
  { a: "E_EXPO3_M", b: "ENT_EXPO3_EM", road: "Expo 3 Service Road Tunnel", lms: [LM.EXPO_3] },
  { a: "ENT_EXPO3_EM", b: "LOC_EXPO3", road: "Inside Expo Area 3", lms: [LM.EXPO_3], portalLink: true },
  { a: "E_EXPO3_S", b: "ENT_EXPO3_ES", road: "Expo 3 Service Road Tunnel", lms: [LM.EXPO_3] },
  { a: "ENT_EXPO3_ES", b: "LOC_EXPO3", road: "Inside Expo Area 3", lms: [LM.EXPO_3], portalLink: true },

  // Expo 4
  { a: "WS_750_580", b: "ENT_EXPO4_N1", road: "Expo 4 Entry", lms: [LM.EXPO_4] },
  { a: "ENT_EXPO4_N1", b: "LOC_EXPO4", road: "Inside Expo Area 4", lms: [LM.EXPO_4], portalLink: true },

  // Expo 5
  { a: "B_EXPO5_1", b: "ENT_EXPO5_S1", road: "Expo 5 Entry", lms: [LM.EXPO_5] },
  { a: "ENT_EXPO5_S1", b: "LOC_EXPO5", road: "Inside Expo Area 5", lms: [LM.EXPO_5], portalLink: true },
  { a: "B_EXPO5_2", b: "ENT_EXPO5_S2", road: "Expo 5 Entry", lms: [LM.EXPO_5] },
  { a: "ENT_EXPO5_S2", b: "LOC_EXPO5", road: "Inside Expo Area 5", lms: [LM.EXPO_5], portalLink: true },
  { a: "B_EXPO5_3", b: "ENT_EXPO5_S3", road: "Expo 5 Entry", lms: [LM.EXPO_5] },
  { a: "ENT_EXPO5_S3", b: "LOC_EXPO5", road: "Inside Expo Area 5", lms: [LM.EXPO_5], portalLink: true },
  { a: "B_EXPO5_4", b: "ENT_EXPO5_S4", road: "Expo 5 Entry", lms: [LM.EXPO_5] },
  { a: "ENT_EXPO5_S4", b: "LOC_EXPO5", road: "Inside Expo Area 5", lms: [LM.EXPO_5], portalLink: true },

  // Expo 6
  { a: "T_EXPO6_W", b: "ENT_EXPO6_W", road: "Expo 6 Bridge", lms: [LM.EXPO_6] },
  { a: "ENT_EXPO6_W", b: "LOC_EXPO6", road: "Inside Expo Area 6", lms: [LM.EXPO_6], portalLink: true },
  { a: "T_EXPO6_M", b: "ENT_EXPO6_M", road: "Expo 6 Central Bridge", lms: [LM.EXPO_6] },
  { a: "ENT_EXPO6_M", b: "LOC_EXPO6", road: "Inside Expo Area 6", lms: [LM.EXPO_6], portalLink: true },
  { a: "T_EXPO6_E", b: "ENT_EXPO6_E", road: "Expo 6 Bridge", lms: [LM.EXPO_6] },
  { a: "ENT_EXPO6_E", b: "LOC_EXPO6", road: "Inside Expo Area 6", lms: [LM.EXPO_6], portalLink: true },

  // Inaugural Hall
  { a: "T_INAUG_1", b: "ENT_INAUG_N1", road: "Inaugural Hall Entry", lms: [LM.INAUGURAL] },
  { a: "ENT_INAUG_N1", b: "LOC_INAUGURAL", road: "Inside Inaugural Hall", lms: [LM.INAUGURAL], portalLink: true },
  { a: "T_INAUG_2", b: "ENT_INAUG_N2", road: "Inaugural Hall Entry", lms: [LM.INAUGURAL] },
  { a: "ENT_INAUG_N2", b: "LOC_INAUGURAL", road: "Inside Inaugural Hall", lms: [LM.INAUGURAL], portalLink: true },
  { a: "C_295", b: "ENT_INAUG_EN", road: "Inaugural Hall Side Entry", lms: [LM.INAUGURAL] },
  { a: "ENT_INAUG_EN", b: "LOC_INAUGURAL", road: "Inside Inaugural Hall", lms: [LM.INAUGURAL], portalLink: true },
  { a: "C_422", b: "ENT_INAUG_ES", road: "Inaugural Hall Side Entry", lms: [LM.INAUGURAL] },
  { a: "ENT_INAUG_ES", b: "LOC_INAUGURAL", road: "Inside Inaugural Hall", lms: [LM.INAUGURAL], portalLink: true },

  // Telangana Pavilion
  { a: "C_474", b: "ENT_HANGER_E", road: "Hanger Area Entry", lms: [LM.HANGER_AREA, LM.TELANGANA] },
  { a: "ENT_HANGER_E", b: "HANGER_HUB", road: "Hanger Area", lms: [LM.HANGER_AREA, LM.TELANGANA] },
  { a: "HANGER_HUB", b: "LOC_TELANGANA", road: "Inside Telangana Pavilion", lms: [LM.TELANGANA], portalLink: true },

  // Dining & VVIP
  { a: "T_GD1_W", b: "ENT_GD1_W", road: "General Dining – 1 Entry", lms: [LM.GD_1] },
  { a: "ENT_GD1_W", b: "LOC_GD1", road: "Inside General Dining – 1", lms: [LM.GD_1], portalLink: true },
  { a: "T_GD1_E", b: "ENT_GD1_E", road: "General Dining – 1 Entry", lms: [LM.GD_1] },
  { a: "ENT_GD1_E", b: "LOC_GD1", road: "Inside General Dining – 1", lms: [LM.GD_1], portalLink: true },
  { a: "E_GD2", b: "LOC_GD2", road: "General Dining – 2 Crossing", lms: [LM.GD_2] },
  { a: "E_AVGC", b: "LOC_AVGC", road: "AVGC Food Court Crossing", lms: [LM.AVGC] },
  { a: "IS_VVIP", b: "ENT_VVIP_N", road: "VVIP Dining Entry", lms: [LM.VVIP_DINING] },
  { a: "ENT_VVIP_N", b: "LOC_VVIP", road: "Inside VVIP Dining", lms: [LM.VVIP_DINING], portalLink: true },

  // Inter-building Tunnels
  {
    a: "LOC_ADMIN",
    b: "LOC_EXPO1",
    road: "Admin Block – Expo 1 Tunnel",
    tunnelPair: ["Admin Block", "Expo Area 1"],
    via: [{ x: 223, y: 474 }, { x: 263, y: 474 }]
  },
  {
    a: "LOC_EXPO1",
    b: "HANGER_HUB",
    road: "Hanger Area Tunnel",
    expo1Tunnel: true,
    via: [{ x: 332, y: 474 }, { x: 348, y: 474 }]
  },
  {
    a: "HANGER_HUB",
    b: "C_474",
    road: "Hanger Area Exit",
    expo1Tunnel: true
  },
  {
    a: "LOC_GD1",
    b: "LOC_EXPO2",
    road: "General Dining 1 – Women Enterprise Tunnel",
    tunnelPair: ["General Dining – 1", "Women Enterprise Pavilion"],
    via: [{ x: 746, y: 272 }, { x: 746, y: 300 }]
  },
  {
    a: "LOC_EXPO2",
    b: "LOC_EXPO3",
    road: "Women Enterprise – Expo 3 Tunnel",
    tunnelPair: ["Women Enterprise Pavilion", "Expo Area 3"],
    via: [{ x: 917, y: 348 }, { x: 938, y: 348 }]
  },
  {
    a: "LOC_EXPO3",
    b: "LOC_EXPO4",
    road: "Expo 3 – Expo 4 Tunnel",
    tunnelPair: ["Expo Area 3", "Expo Area 4"],
    via: [{ x: 964, y: 555 }, { x: 964, y: 596 }]
  },
  {
    a: "LOC_EXPO4",
    b: "LOC_EXPO5",
    road: "Expo 4 – Expo 5 Tunnel",
    tunnelPair: ["Expo Area 4", "Expo Area 5"],
    via: [{ x: 833, y: 657 }, { x: 833, y: 698 }]
  }
];

function buildAdjacency(sourceName, destName, allowShowcase = false) {
  const adj = {};
  for (const id of Object.keys(NODES)) adj[id] = [];

  for (const edge of EDGES) {
    if (edge.tunnelPair) {
      const [p1, p2] = edge.tunnelPair;
      const allowed =
        (sourceName === p1 && destName === p2) ||
        (sourceName === p2 && destName === p1);
      if (!allowed) continue;
    }
    if (edge.expo1Tunnel) {
      const allowed =
        allowShowcase || sourceName === "Expo Area 1" || destName === "Expo Area 1";
      if (!allowed) continue;
    }
    if (edge.showcaseOnly && !allowShowcase) continue;

    const dist = svgDistMeters(NODES[edge.a], NODES[edge.b]);
    const cost = edge.tunnelPair ? 2 : edge.portalLink ? 0.5 : dist;
    const viaFwd = edge.via || [];
    const viaRev = edge.via ? [...edge.via].reverse() : [];
    adj[edge.a].push({
      to: edge.b,
      cost,
      realDist: dist,
      road: edge.road,
      lms: edge.lms || [],
      isTunnel: Boolean(edge.tunnelPair),
      isShowcase: Boolean(edge.showcaseOnly || edge.expo1Tunnel),
      portalLink: Boolean(edge.portalLink),
      via: viaFwd
    });
    adj[edge.b].push({
      to: edge.a,
      cost,
      realDist: dist,
      road: edge.road,
      lms: edge.lms || [],
      isTunnel: Boolean(edge.tunnelPair),
      isShowcase: Boolean(edge.showcaseOnly || edge.expo1Tunnel),
      portalLink: Boolean(edge.portalLink),
      via: viaRev
    });
  }
  return adj;
}

function runShortestPath(startId, goalId, adj) {
  const open = new Set([startId]);
  const cameFrom = {};
  const cameEdge = {};
  const gScore = { [startId]: 0 };
  const fScore = { [startId]: 0 };

  while (open.size > 0) {
    let current = null;
    let bestF = Infinity;
    for (const id of open) {
      const f = fScore[id] ?? Infinity;
      if (f < bestF) {
        bestF = f;
        current = id;
      }
    }

    if (current === goalId) {
      const nodeIds = [current];
      const edgesUsed = [];
      while (cameFrom[current]) {
        edgesUsed.unshift(cameEdge[current]);
        current = cameFrom[current];
        nodeIds.unshift(current);
      }
      return { nodeIds, edgesUsed };
    }

    open.delete(current);
    for (const edge of adj[current]) {
      const nKind = NODES[edge.to].kind;
      if (edge.to !== goalId && (nKind === "loc" || nKind === "facility")) continue;
      const tentativeG = (gScore[current] ?? Infinity) + edge.cost;
      if (tentativeG < (gScore[edge.to] ?? Infinity)) {
        cameFrom[edge.to] = current;
        cameEdge[edge.to] = edge;
        gScore[edge.to] = tentativeG;
        fScore[edge.to] = tentativeG;
        open.add(edge.to);
      }
    }
  }
  return null;
}

const SHOWCASE_STARTS = new Set(["Gate", "Registration", "Admin Block"]);
const SHOWCASE_SKIP_DESTS = new Set([
  "Gate",
  "Registration",
  "Admin Block",
  "Expo Area 1",
  "General Dining – 1",
  "General Dining – 2",
  "AVGC Food Court",
  "Expo Area 6"
]);

export function findNearestFacilityRoute(sourceName, facilityType) {
  const srcLoc = VENUE_LOCATIONS.find((l) => l.id === sourceName);
  if (!srcLoc) return null;
  const candidates = Object.entries(NODES)
    .filter(([, n]) => n.kind === "facility" && n.facilityType === facilityType)
    .map(([id, n]) => ({ id, ...n }));
  if (!candidates.length) return null;

  const adj = buildAdjacency(sourceName, "__FACILITY__", false);
  let best = null;
  let bestDist = Infinity;

  for (const fac of candidates) {
    const res = runShortestPath(srcLoc.nodeId, fac.id, adj);
    if (!res) continue;
    const dist = res.edgesUsed.reduce((s, e) => s + (e.realDist || 0), 0);
    if (dist < bestDist) {
      bestDist = dist;
      best = { fac, res };
    }
  }
  if (!best) return null;

  const dstLoc = {
    id: best.fac.label,
    name: best.fac.label,
    shortName: best.fac.label,
    category: "Facility",
    x: best.fac.x,
    y: best.fac.y,
    relation: `Direct route from ${srcLoc.name}.`
  };
  const out = buildRouteOutput(srcLoc, dstLoc, best.res.nodeIds, best.res.edgesUsed, false);
  return { ...out, facilityType };
}

export function findOptimalRoute(sourceName, destName, routeMode = "showcase") {
  const srcLoc = VENUE_LOCATIONS.find((l) => l.id === sourceName);
  const dstLoc = VENUE_LOCATIONS.find((l) => l.id === destName);
  if (!srcLoc || !dstLoc) return null;

  if (sourceName === destName) {
    return {
      source: srcLoc,
      destination: dstLoc,
      points: [{ x: srcLoc.x, y: srcLoc.y }],
      pathD: `M ${srcLoc.x} ${srcLoc.y}`,
      totalMeters: 0,
      walkMinutes: 0,
      isShowcaseRoute: false,
      steps: [
        {
          index: 0,
          turn: "arrive",
          distanceMeters: 0,
          road: dstLoc.name,
          instruction: `You are already at ${dstLoc.name}.`,
          landmarkNote: dstLoc.relation,
          fromPt: { x: srcLoc.x, y: srcLoc.y },
          toPt: { x: srcLoc.x, y: srcLoc.y },
          points: [{ x: srcLoc.x, y: srcLoc.y }],
          segmentD: `M ${srcLoc.x} ${srcLoc.y}`
        }
      ]
    };
  }

  const startId = srcLoc.nodeId;
  const goalId = dstLoc.nodeId;

  // Showcase mode from Gate/Registration/Admin Block walks inside via Expo 1 -> Hanger Area (Inaugural/Telangana)
  const useShowcase =
    routeMode === "showcase" &&
    SHOWCASE_STARTS.has(sourceName) &&
    !SHOWCASE_SKIP_DESTS.has(destName);

  if (useShowcase) {
    const adjStage1 = buildAdjacency(sourceName, "Hanger Area", true);

    // For Telangana Pavilion, walk through Hanger Area directly into Telangana Pavilion
    if (destName === "Telangana Pavilion") {
      const stage1 = runShortestPath(startId, "HANGER_HUB", adjStage1);
      if (stage1) {
        const nodeIds = [...stage1.nodeIds, "LOC_TELANGANA"];
        const edgesUsed = [
          ...stage1.edgesUsed,
          {
            road: "Inside Telangana Pavilion",
            lms: [LM.TELANGANA],
            portalLink: true,
            isShowcase: true
          }
        ];
        return buildRouteOutput(srcLoc, dstLoc, nodeIds, edgesUsed, true);
      }
    }

    // Exit Hanger Area forward onto Central Spine Road (C_474) without backtracking
    const stage1 = runShortestPath(startId, "C_474", adjStage1);
    const adjStage2 = buildAdjacency("Hanger Area", destName, false);
    const stage2 = stage1 ? runShortestPath("C_474", goalId, adjStage2) : null;
    if (stage1 && stage2) {
      const nodeIds = [...stage1.nodeIds, ...stage2.nodeIds.slice(1)];
      const edgesUsed = [...stage1.edgesUsed, ...stage2.edgesUsed];
      return buildRouteOutput(srcLoc, dstLoc, nodeIds, edgesUsed, true);
    }
  }

  const adj = buildAdjacency(sourceName, destName, false);
  const res = runShortestPath(startId, goalId, adj);
  if (!res) return null;
  return buildRouteOutput(srcLoc, dstLoc, res.nodeIds, res.edgesUsed, false);
}

function getTurnType(prevVec, curVec) {
  const len1 = Math.hypot(prevVec.dx, prevVec.dy);
  const len2 = Math.hypot(curVec.dx, curVec.dy);
  if (len1 < 1 || len2 < 1) return "straight";
  const dot = (prevVec.dx * curVec.dx + prevVec.dy * curVec.dy) / (len1 * len2);
  const cross = prevVec.dx * curVec.dy - prevVec.dy * curVec.dx;
  if (dot > 0.9) return "straight";
  if (dot < -0.9) return "back";
  return cross < 0 ? "left" : "right";
}

function pickKeyLandmarks(leg, excludeNames) {
  const seen = new Set();
  const candidates = [];

  for (const lm of leg.lms || []) {
    if (excludeNames.has(lm.name) || seen.has(lm.name)) continue;
    seen.add(lm.name);

    const cross = leg.dx * (lm.y - leg.a.y) - leg.dy * (lm.x - leg.a.x);
    const scale = Math.hypot(leg.dx, leg.dy) || 1;
    const perp = cross / scale;

    if (perp < -10) candidates.push({ label: `${lm.name} on your left` });
    else if (perp > 10) candidates.push({ label: `${lm.name} on your right` });
  }

  return candidates.slice(0, 2).map((c) => c.label);
}

function buildRouteOutput(srcLoc, dstLoc, nodeIds, edgesUsed, isShowcaseRoute) {
  const trimmedNodes = [...nodeIds];
  const trimmedEdges = [...edgesUsed];

  const resolvedCoords = trimmedNodes.map((id) => ({ x: NODES[id].x, y: NODES[id].y }));
  if (trimmedEdges.length > 0 && trimmedEdges[0].portalLink) {
    const portal = NODES[trimmedNodes[1]];
    if (portal?.inside) resolvedCoords[0] = { x: portal.inside.x, y: portal.inside.y };
  }
  const lastIdx = trimmedEdges.length - 1;
  if (lastIdx >= 0 && trimmedEdges[lastIdx].portalLink) {
    const portal = NODES[trimmedNodes[lastIdx]];
    if (portal?.inside) {
      resolvedCoords[resolvedCoords.length - 1] = { x: portal.inside.x, y: portal.inside.y };
    }
  }

  const rawLegs = [];
  for (let i = 0; i < trimmedEdges.length; i++) {
    const a = resolvedCoords[i];
    const b = resolvedCoords[i + 1];
    const edge = trimmedEdges[i];
    const via = edge.via || [];
    const pts = [{ x: a.x, y: a.y }, ...via, { x: b.x, y: b.y }];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const distM = svgDistMeters(a, b);
    const prev = rawLegs[rawLegs.length - 1];

    if (prev && !edge.isTunnel && !prev.isTunnel) {
      const lenP = Math.hypot(prev.dx, prev.dy);
      const lenC = Math.hypot(dx, dy);
      const dot = (prev.dx * dx + prev.dy * dy) / ((lenP * lenC) || 1);
      const sameRoad = prev.road === edge.road;
      const isShowcaseMerge =
        (prev.road.includes("Showcase") || prev.road.includes("Hanger Area")) &&
        (edge.road.includes("Showcase") || edge.road.includes("Hanger Area")) &&
        dot > 0.92;
      const isEntryMerge =
        (edge.road.startsWith("Inside ") &&
          (prev.road.includes("Entry") ||
            prev.road.includes("Bridge") ||
            prev.road.includes("Corridor") ||
            prev.road.includes("Hanger"))) ||
        (prev.road.startsWith("Inside ") &&
          (edge.road.includes("Entry") ||
            edge.road.includes("Bridge") ||
            edge.road.includes("Corridor") ||
            edge.road.includes("Hanger"))) ||
        (prev.road.includes("Central Courtyard") &&
          (edge.road.includes("Central Courtyard") || edge.road.includes("Central Spine")));

      if ((dot > 0.96 && sameRoad) || isEntryMerge || isShowcaseMerge) {
        prev.b = b;
        prev.dx = b.x - prev.a.x;
        prev.dy = b.y - prev.a.y;
        prev.distM += distM;
        prev.points.push(...via, { x: b.x, y: b.y });
        prev.lms = [...prev.lms, ...(edge.lms || [])];
        if (
          edge.road.includes("Entry") ||
          edge.road.includes("Bridge") ||
          edge.road.includes("Hanger Area")
        ) {
          prev.road = edge.road;
        }
        continue;
      }
    }

    rawLegs.push({
      a,
      b,
      dx,
      dy,
      distM,
      road: edge.road,
      isTunnel: edge.isTunnel,
      lms: edge.lms || [],
      points: pts
    });
  }

  const legs = [];
  for (let i = 0; i < rawLegs.length; i++) {
    const leg = rawLegs[i];
    const next = rawLegs[i + 1];
    if (
      leg.distM < 22 &&
      !leg.isTunnel &&
      next &&
      !next.isTunnel &&
      !leg.road.includes("Service Road")
    ) {
      next.a = leg.a;
      next.dx = next.b.x - leg.a.x;
      next.dy = next.b.y - leg.a.y;
      next.distM += leg.distM;
      next.lms = [...leg.lms, ...next.lms];
      next.points = [...leg.points, ...next.points.slice(1)];
      continue;
    }
    legs.push(leg);
  }

  const exclude = new Set([srcLoc.name, dstLoc.name, dstLoc.shortName, srcLoc.shortName]);
  const steps = [];
  let totalMeters = 0;

  for (let i = 0; i < legs.length; i++) {
    const leg = legs[i];
    const roundedM = Math.max(5, Math.round(leg.distM / 5) * 5);
    totalMeters += leg.distM;
    const isFirst = i === 0;
    const isLast = i === legs.length - 1;

    const turn = isFirst
      ? "start"
      : getTurnType(
          {
            dx:
              legs[i - 1].points[legs[i - 1].points.length - 1].x -
              legs[i - 1].points[Math.max(0, legs[i - 1].points.length - 2)].x,
            dy:
              legs[i - 1].points[legs[i - 1].points.length - 1].y -
              legs[i - 1].points[Math.max(0, legs[i - 1].points.length - 2)].y
          },
          {
            dx: (leg.points[1]?.x ?? leg.b.x) - leg.points[0].x,
            dy: (leg.points[1]?.y ?? leg.b.y) - leg.points[0].y
          }
        );

    const lmList = pickKeyLandmarks(leg, exclude).slice(0, 1);

    let instruction = "";
    let landmarkNote = "";

    if (leg.isTunnel) {
      instruction = `Go ${roundedM} metres through the tunnel to ${dstLoc.name}.`;
      landmarkNote = "";
    } else if (leg.road.includes("Admin Block Tunnel")) {
      const turnWord = turn === "left" ? "Turn left" : turn === "right" ? "Turn right" : "Go straight";
      instruction = `${turnWord} and walk ${roundedM} metres through Admin Block Tunnel.`;
      landmarkNote = "Direct indoor shortcut to Expo Area 1.";
    } else if (leg.road.includes("Hanger Area") && !isLast) {
      const prefix =
        turn === "left"
          ? "Turn left, walk"
          : turn === "right"
          ? "Turn right, walk"
          : "Walk straight";
      instruction = `${prefix} ${roundedM} metres through Hanger Area.`;
      landmarkNote = "Inaugural Hall left · Telangana Pavilion right.";
    } else if (isFirst && isLast) {
      instruction = `Walk ${roundedM} metres straight to ${dstLoc.name}.`;
      landmarkNote = "";
    } else if (isFirst) {
      instruction = `Start at ${srcLoc.name}. Walk ${roundedM} metres forward.`;
      landmarkNote = lmList[0] ? `Pass ${lmList[0]}.` : "";
    } else if (isLast) {
      const turnPhrase =
        turn === "left"
          ? "Turn left"
          : turn === "right"
          ? "Turn right"
          : turn === "back"
          ? "Turn around"
          : "Go straight";
      instruction = `${turnPhrase}, walk ${roundedM} metres to ${dstLoc.name}.`;
      landmarkNote = "";
    } else {
      const turnPhrase =
        turn === "left"
          ? "Turn left"
          : turn === "right"
          ? "Turn right"
          : turn === "back"
          ? "Turn around"
          : "Go straight";
      instruction = `${turnPhrase} onto ${leg.road}. Walk ${roundedM} metres.`;
      landmarkNote = lmList[0] ? `Pass ${lmList[0]}.` : "";
    }

    const segD = leg.points.map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
    steps.push({
      index: i,
      turn: isLast ? "arrive" : turn,
      distanceMeters: roundedM,
      road: leg.road,
      instruction,
      landmarkNote,
      fromPt: leg.a,
      toPt: leg.b,
      points: leg.points,
      segmentD: segD
    });
  }

  const allPts = [];
  for (let i = 0; i < trimmedEdges.length; i++) {
    const a = resolvedCoords[i];
    if (i === 0) allPts.push({ x: a.x, y: a.y });
    if (trimmedEdges[i].via) allPts.push(...trimmedEdges[i].via);
    const b = resolvedCoords[i + 1];
    allPts.push({ x: b.x, y: b.y });
  }
  const pathD = allPts.map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  const roundedTotal = Math.max(10, Math.round(totalMeters / 5) * 5);
  const walkMinutes = Math.max(1, Math.round(roundedTotal / 72));

  return {
    source: { ...srcLoc, x: allPts[0].x, y: allPts[0].y },
    destination: { ...dstLoc, x: allPts[allPts.length - 1].x, y: allPts[allPts.length - 1].y },
    points: allPts,
    pathD,
    totalMeters: roundedTotal,
    walkMinutes,
    isShowcaseRoute,
    steps
  };
}
