// Official Telangana Global Summit (Bharat Future City, Dec 7–9, 2026) agenda, exhibitors & facility guide

const GROUP_FOR_BOOTH = (n) => {
  const num = Number(n);
  if ((num >= 1 && num <= 17) || (num >= 19 && num <= 22) || num === 66 || num === 67) return "SIE + WE Hub";
  if (num >= 23 && num <= 30) return "GYIP";
  if (num === 18 || (num >= 31 && num <= 40)) return "UI Tech";
  if (num >= 41 && num <= 48) return "FICCI";
  if (num >= 49 && num <= 58) return "ALEAP";
  if (num >= 59 && num <= 61) return "NABARD";
  if (num >= 62 && num <= 65) return "UI Tech External";
  return "WE Hub";
};

const RAW_EXPO2_EXHIBITORS = [
  ["01", "Le Savon", "Personal Care & Lifestyle"],
  ["02", "Pakaram Keram", "Food & Artisanal"],
  ["03", "Better food factory", "Food & Nutrition"],
  ["04", "Mokshada Group", "Enterprise & Retail"],
  ["05", "Rare & Authentic Extracts", "Natural Extracts"],
  ["06", "Auwell Global LLP", "Wellness & Exports"],
  ["07", "Pleasing Delicacies", "Food & Culinary"],
  ["08", "Indy Sutra", "Design & Apparel"],
  ["09", "Southern Foods", "Food & Beverages"],
  ["10", "Flourish Foods", "Food & Nutrition"],
  ["11", "Vyka Decor", "Home & Decor"],
  ["12", "Karmin Organic Chilli Powder", "Agri & Spices"],
  ["13", "Bastar Foods", "Food & Culinary"],
  ["14", "Samrudhi Eco Hub Pvt Ltd", "Sustainability & Eco"],
  ["15", "Tanorish Wellness", "Health & Wellness"],
  ["16", "Koundinyasa Kitchen Pvt Ltd", "Food & Culinary"],
  ["17", "Sathyu", "Lifestyle & Wellness"],
  ["18", "ECOSTP Technologies (P) Ltd", "CleanTech & Water"],
  ["19", "Annapurna Handicrafts", "Handicrafts & Artisans"],
  ["20", "Anu's Scroll Painting", "Arts & Crafts"],
  ["21", "Stree Shakthi Mahila Cheyutha Sangam, Tellapur", "Community Enterprise"],
  ["22", "Sarah Avali", "Design & Fashion"],
  ["23", "Hybrid Cognitive Computing", "AI & DeepTech"],
  ["24", "SafeStreet AI", "AI & Smart Mobility"],
  ["25", "Kritham labs", "DeepTech & R&D"],
  ["26", "InfraSightAI", "AI & Infrastructure"],
  ["27", "Sketch Brains", "Design & Tech"],
  ["28", "NavAIgator", "Smart Indoor Wayfinding", true, "Outside, you've got Google Maps. Inside, you've got NavAIgator."],
  ["29", "Smart Pill Dispenser", "HealthTech & IoT"],
  ["30", "Pottery Live stall", "Arts & Crafts"],
  ["31", "EVXpertz", "EV & Clean Mobility"],
  ["32", "Klarfin Technologies Private Limited", "FinTech & SaaS"],
  ["33", "Kreatr AI", "AI & Creative Tech"],
  ["34", "Structural Integrated Panels Pvt Ltd", "Green Construction"],
  ["35", "C-DISC Technologies Private Limited", "Enterprise Tech"],
  ["36", "Hubeco Green Ventures Pvt Ltd", "Sustainability & Eco"],
  ["37", "Floodguard Solutions Private limited", "Climate & Urban Tech"],
  ["38", "Burnmate Wellness Private Limited", "Health & Fitness"],
  ["39", "AI.HYR (Providentia Labs Pvt. Ltd.)", "AI & Talent Tech"],
  ["40", "Errai Labs Pvt. Ltd.", "DeepTech & AI"],
  ["41", "Triambika Foods Pvt Ltd", "Food & Nutrition"],
  ["42", "Bloomfield Foods Private Limited (Brand - Zero30)", "Food & Beverages"],
  ["43", "Ascent YOUniverse School Program Pvt. Ltd.", "EdTech & Skilling"],
  ["44", "ReFlow (Ixora Corporate Services Pvt Ltd)", "Smart Sanitation & IoT"],
  ["45", "Shobha Consultancy", "Business Advisory"],
  ["46", "Moho -by Rinki", "Fashion & Lifestyle"],
  ["47", "Miara Collective LLP", "Fashion & Lifestyle"],
  ["48", "Samyama by Preeti", "Wellness & Lifestyle"],
  ["49", "Globetrotter Artisan India", "Handicrafts & Exports"],
  ["50", "Nava Women Thift Mutual Aided Co", "Community Finance"],
  ["51", "Sacred Honey", "Natural & Agri Foods"],
  ["52", "Forest Flora Greens", "Agri & Botanicals"],
  ["53", "Siri Creations", "Apparel & Crafts"],
  ["54", "Sustech Innovations Pvt Ltd", "CleanTech & Engineering"],
  ["55", "Samprada", "Heritage & Lifestyle"],
  ["56", "Alpha Radius Technology Pvt Ltd", "Technology & Digital"],
  ["57", "Sri Srinivasa Handlooms", "Handloom & Textiles"],
  ["58", "Lil Looms LLP", "Handloom & Apparel"],
  ["59", "Vapra Composting", "Sustainability & Waste"],
  ["60", "AKSHANA Colour S(P) Limted", "Manufacturing & Materials"],
  ["61", "Levain Bakers Pvt. Ltd.", "Artisanal Bakery"],
  ["62", "AVINYA NEUROTECH PRIVATE LIMITED", "NeuroTech & AI"],
  ["63", "Andura Expeditions Pvt. Ltd. (Andurax)", "Travel & Experiential"],
  ["64", "Pradhi AI Solutions Pvt Ltd", "AI & Enterprise"],
  ["65", "Daira Edtech Private Limited", "EdTech & Learning"],
  ["66", "TiE Hyderabad", "Startup Ecosystem"],
  ["67", "WE Hub", "Women Entrepreneurship"]
];

export const EXPO2_EXHIBITORS = RAW_EXPO2_EXHIBITORS.map(([booth, company, sector, featured, description]) => ({
  id: `expo2-${booth}`,
  booth,
  company,
  sector,
  group: GROUP_FOR_BOOTH(booth),
  pavilion: "Women Enterprise Pavilion",
  pavilionLabel: "Women Enterprise Pavilion (Expo 2)",
  provisional: true,
  featured: Boolean(featured),
  description: description || `${company} — ${sector} showcase supported by ${GROUP_FOR_BOOTH(booth)}. Detailed exhibitor profile coming soon.`
}));

export const SUMMIT_PAVILIONS = [
  {
    id: "pav-bfc",
    company: "Bharat Future City Showcase",
    sector: "Net-Zero Urban Masterplan",
    group: "Official Pavilion",
    pavilion: "Telangana Pavilion",
    pavilionLabel: "Telangana Pavilion",
    booth: "Main Showcase",
    summary: "30,000+ acre sustainable city blueprint, policy launches & Vision 2047 exhibits."
  },
  {
    id: "pav-raksha",
    company: "Raksha Aerospace & Defence Expo",
    sector: "Aerospace, Defence & Space",
    group: "Official Pavilion",
    pavilion: "Expo Area 6",
    pavilionLabel: "Expo Area 6 & Raksha Outdoor Display",
    booth: "North Annex",
    summary: "Defence manufacturing, Indian Army displays, avionics & space systems."
  },
  {
    id: "pav-pharma",
    company: "Life Sciences & Genome Valley Arena",
    sector: "Pharma, Biotech & MedTech",
    group: "Sector Showcase",
    pavilion: "Expo Area 1",
    pavilionLabel: "Expo Area 1",
    booth: "Life Sciences",
    summary: "Global biopharma leaders including Bharat Biotech, Dr. Reddy's, Aurobindo, Hetero, Sanofi & Roche."
  },
  {
    id: "pav-ev",
    company: "Clean Energy & EV Mobility Arena",
    sector: "EVs, Solar & Battery Tech",
    group: "Sector Showcase",
    pavilion: "Expo Area 3",
    pavilionLabel: "Expo Area 3",
    booth: "Clean Mobility",
    summary: "Clean-tech manufacturing and EV showcases from Tata Motors, Hyundai, BMW, JSW MG & VinFast."
  },
  {
    id: "pav-startup",
    company: "T-Hub & T-Works Innovation Arena",
    sector: "Startups, DeepTech & Prototyping",
    group: "Ecosystem Partner",
    pavilion: "Expo Area 4",
    pavilionLabel: "Expo Area 4",
    booth: "Startup Arena",
    summary: "Venture showcases, hardware prototyping & emerging tech startups across Telangana."
  },
  {
    id: "pav-avgc",
    company: "IndiaJoy & AVGC Creative Hub",
    sector: "Animation, Gaming, VFX & Film",
    group: "Creative Forum",
    pavilion: "Expo Area 5",
    pavilionLabel: "Expo Area 5 & AVGC Food Court",
    booth: "Creative Hub",
    summary: "Digital entertainment, gaming studios, OTT creators & immersive media showcases."
  }
];

export const SUMMIT_AGENDA = [
  {
    id: "ag-1",
    day: "Day 1 · Dec 7",
    time: "09:30 AM",
    track: "Women Enterprise",
    title: "Women Enterprise Conclave & Pavilion Inauguration",
    venue: "Women Enterprise Pavilion",
    hallLabel: "Women Enterprise Pavilion (Expo 2)",
    summary: "Spotlight on women-led deep-tech, sustainability, culinary, and handloom ventures backed by WE Hub, SIE, ALEAP, FICCI, GYIP & NABARD.",
    featured: true
  },
  {
    id: "ag-2",
    day: "Day 1 · Dec 7",
    time: "11:00 AM",
    track: "Opening Plenary",
    title: "Telangana Rising Vision 2047: Building a $3 Trillion Economy",
    venue: "Inaugural Hall",
    hallLabel: "Inaugural Hanger",
    summary: "Opening keynote address, launch of 13 industrial & investment policies, and unveiling of 51 new industrial parks across Telangana."
  },
  {
    id: "ag-3",
    day: "Day 1 · Dec 7",
    time: "02:30 PM",
    track: "IT & AI",
    title: "Hyderabad's AI Moment: Global Capability Centres & Compute",
    venue: "Expo Area 1",
    hallLabel: "Expo Area 1 · Main Tech Track",
    summary: "Scaling enterprise AI, data centres, and next-generation Global Capability Centres from Hyderabad to the world."
  },
  {
    id: "ag-4",
    day: "Day 2 · Dec 8",
    time: "10:00 AM",
    track: "Life Sciences",
    title: "Genome Valley 2.0 & Bharat Future City Life Sciences Hub",
    venue: "Expo Area 1",
    hallLabel: "Expo Area 1",
    summary: "Showcasing the new 2,100-acre life sciences zone, vaccines, biologics, and global med-tech R&D partnerships."
  },
  {
    id: "ag-5",
    day: "Day 2 · Dec 8",
    time: "12:00 PM",
    track: "Aerospace & Defence",
    title: "Telangana Flying High: Aerospace, Defence & Space Manufacturing",
    venue: "Expo Area 6",
    hallLabel: "Expo Area 6 · Raksha Expo",
    summary: "Executive forum alongside the Raksha Outdoor Display and Indian Army technology showcase."
  },
  {
    id: "ag-6",
    day: "Day 2 · Dec 8",
    time: "03:00 PM",
    track: "Clean-Tech & Climate",
    title: "Telangana Climate Conclave & EV Mobility Transition",
    venue: "Expo Area 3",
    hallLabel: "Expo Area 3",
    summary: "Drought-proofing Telangana, blue-green Musi infrastructure, solar manufacturing, battery storage, and EV ecosystems."
  },
  {
    id: "ag-7",
    day: "Day 3 · Dec 9",
    time: "10:30 AM",
    track: "Education & AVGC",
    title: "Global Education, Skills & IndiaJoy Creative Economy Forum",
    venue: "Expo Area 5",
    hallLabel: "Expo Area 5",
    summary: "Young India Skills University initiatives, global campuses, AVGC gaming/VFX talent, and cultural economy pathways."
  },
  {
    id: "ag-8",
    day: "Day 3 · Dec 9",
    time: "04:00 PM",
    track: "Culture & Showcase",
    title: "Telangana Vision Showcase & Public Innovation Walk",
    venue: "Telangana Pavilion",
    hallLabel: "Telangana Pavilion & Stage Area",
    summary: "Closing state showcase, MoU announcements, and cultural performances across Bathukamma, Stage Area & Tribal Plaza."
  }
];

// Map-verified nearest Toilet, Water Dispenser, and Smoking Area directions per campus location
export const FACILITY_LOCATIONS = [
  "Women Enterprise Pavilion",
  "Expo Area 1",
  "Expo Area 3",
  "Expo Area 4",
  "Expo Area 5",
  "Expo Area 6",
  "Inaugural Hall",
  "Telangana Pavilion",
  "General Dining – 1",
  "AVGC Food Court",
  "Stage Area",
  "Gate"
];

export function getFacilityGuidance(locationId, facilityType) {
  const smokingCommon =
    "The designated Smoking Area (marked as the red zone on the campus map) is right beside Expo 2 Road, between General Dining – 1 and Ministers Lounge.";

  const map = {
    "Women Enterprise Pavilion": {
      toilet:
        "Step out of Women Enterprise Pavilion (Expo 2) through the main courtyard entrance and turn right around the left corner toward Ministers Lounge — the nearest Toilet is right beside Expo 2 Road (~25 metres).",
      water:
        "Step out of Women Enterprise Pavilion (Expo 2) toward Ministers Lounge — the Water Dispenser is right ahead beside the Toilet, opposite Ministers Lounge (~30 metres).",
      smoking:
        "Step out of Women Enterprise Pavilion (Expo 2) toward Ministers Lounge and walk up to Expo 2 Road — the Smoking Area (red box) is just across Expo 2 Road (~35 metres)."
    },
    "Expo Area 1": {
      toilet:
        "Exit from the lower end of Expo Area 1 beside Expo 1 Dining Area — you'll find a Toilet directly outside near TGIC Control on your left, and another right below Expo 1 Dining Area.",
      water:
        "Go through Hanger Area (middle corridor of Expo 1) out to the Central Spine Road, then turn left toward Ministers Lounge — a Water Dispenser is just ahead on your right.",
      smoking:
        `Exit Expo 1 via Hanger Area, turn left up Central Spine Road, then turn right onto Expo 2 Road past Ministers Lounge — ${smokingCommon}`
    },
    "Expo Area 3": {
      toilet:
        "Step out of Expo Area 3's Service Road exit — there is a Toilet right across the Service Road between General Dining – 2 and AVGC Food Court.",
      water:
        "Walk out via the courtyard side between Expo Area 2 and Stage Area toward Ministers Lounge — the Water Dispenser is just past the Toilet near Expo Area 2.",
      smoking:
        `Walk past General Dining – 1 / Expo Area 2 along Expo 2 Road — ${smokingCommon}`
    },
    "Expo Area 4": {
      toilet:
        "Exit Expo Area 4 toward the central courtyard / CM Lounge Road and head left past VVIP Dining & Holding Area — there is a Toilet right below Holding Area and another beside VVIP Dining.",
      water:
        "Head straight out of Expo Area 4 across the open courtyard past Stage Area toward Expo Area 2's left corner — the Water Dispenser sits right beside Ministers Lounge. Or step down to the bottom Service Road below VVIP Dining.",
      smoking:
        `Walk straight north through the open courtyard between Stage Area and Ministers Lounge to Expo 2 Road — ${smokingCommon}`
    },
    "Expo Area 5": {
      toilet:
        "Step out of Expo Area 5 onto the bottom Service Road and turn right — there is a Toilet right across the Service Road beside VVIP Dining.",
      water:
        "Step out onto the bottom Service Road and turn right past VVIP Dining — a Water Dispenser sits directly across the bottom Service Road.",
      smoking:
        `Walk past VVIP Dining and straight through the open courtyard up to Expo 2 Road — ${smokingCommon}`
    },
    "Expo Area 6": {
      toilet:
        "There are two Toilets right outside the far-right end of Expo Area 6, plus another Toilet near the left end beside Indian Army.",
      water:
        "Cross any Expo 6 bridge onto the Service Road, head toward Organizer Office / Central Spine Road, and walk down to Ministers Lounge — a Water Dispenser is right beside Ministers Lounge.",
      smoking:
        `Cross the central Expo 6 bridge to the Service Road and step down behind General Dining – 1 / Diesel Block — ${smokingCommon}`
    },
    "Inaugural Hall": {
      toilet:
        "Step out of Inaugural Hall's side exits — there is a Toilet immediately to your left at the top corner near Organizer Office, and another below Telangana Pavilion.",
      water:
        "Step out onto the Central Spine Road and look just across toward Bathukamma / Ministers Lounge — there is a Water Dispenser right beside the road (~25 metres).",
      smoking:
        `Step out onto Central Spine Road, turn onto Expo 2 Road past Ministers Lounge — ${smokingCommon}`
    },
    "Telangana Pavilion": {
      toilet:
        "Exit Hanger Area to the Central Spine Road and turn right past Holding Area — a Toilet is just ahead beside Holding Area, and another is directly outside the bottom of Telangana Pavilion.",
      water:
        "Exit Hanger Area to the Central Spine Road and turn left toward Ministers Lounge — a Water Dispenser is just ahead on your right (~40 metres).",
      smoking:
        `Exit Hanger Area, turn left onto Central Spine Road, then right onto Expo 2 Road — ${smokingCommon}`
    },
    "General Dining – 1": {
      toilet:
        "Step out of the left side of General Dining – 1 past Diesel Block — the nearest Toilet is right outside (~20 metres).",
      water:
        "Step down beside Diesel Block toward Expo 2 Road — a Water Dispenser is just across Expo 2 Road beside Ministers Lounge.",
      smoking:
        `Step out of the left side of General Dining – 1 beside Diesel Block — the Smoking Area (red box) is right there just above Expo 2 Road.`
    },
    "AVGC Food Court": {
      toilet:
        "Step out of AVGC Food Court onto the Service Road and turn right — the nearest Toilet is immediately on your right along the Service Road (~30 metres).",
      water:
        "Walk down to the corner of the bottom Service Road and turn right past Expo Area 5 — a Water Dispenser sits across the Service Road below VVIP Dining.",
      smoking:
        `Follow the Service Road around to Expo Area 2 / General Dining – 1 — ${smokingCommon}`
    },
    "Stage Area": {
      toilet:
        "Walk straight toward the left side of Expo Area 2 — a Toilet is right beside Expo Area 2's corner (~50 metres).",
      water:
        "Walk toward Ministers Lounge / Expo Area 2's corner — the Water Dispenser is right beside the Toilet near Ministers Lounge (~55 metres).",
      smoking:
        `Walk past the left corner of Expo Area 2 up to Expo 2 Road — ${smokingCommon}`
    },
    "Gate": {
      toilet:
        "Head down the Service Road past Sand Art toward Media Room & Expo 1 Dining Area — Toilets are located just beside Expo 1 Dining Area.",
      water:
        "Walk up to the top Service Road, turn right past Organizer Office down Central Spine Road — a Water Dispenser is right beside Ministers Lounge.",
      smoking:
        `Follow the top Service Road past Organizer Office and Diesel Block — ${smokingCommon}`
    }
  };

  const entry = map[locationId] || map["Women Enterprise Pavilion"];
  if (facilityType === "toilet") return entry.toilet;
  if (facilityType === "water") return entry.water;
  return entry.smoking;
}
