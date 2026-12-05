import React, { useMemo, useState } from "react";
import {
  Accessibility,
  ArrowRight,
  Building2,
  CalendarDays,
  ChevronRight,
  Clock3,
  Compass,
  Home,
  Info,
  MapPin,
  Navigation,
  Search,
  Sparkles,
  Store,
  Ticket,
  Utensils
} from "lucide-react";
import VenueMapView from "./VenueMapView.jsx";
import NaviAssistant from "./NaviAssistant.jsx";
import { CORE_DESTINATIONS, VENUE_LOCATIONS } from "./venueGraph.js";
import {
  EXPO2_EXHIBITORS,
  SUMMIT_AGENDA,
  SUMMIT_PAVILIONS
} from "./summitData.js";
import "./styles.css";

const nav = ["Overview", "Venue map", "Exhibitors", "Agenda", "Visitor guide"];

function App() {
  const [tab, setTab] = useState("Overview");
  const [mapMode, setMapMode] = useState("campus"); // "campus" | "expo2"
  const [source, setSource] = useState("Gate");
  const [destination, setDestination] = useState("Expo Area 2");
  const [expo2Source, setExpo2Source] = useState("Main Entry (Left Side)");
  const [expo2Dest, setExpo2Dest] = useState("28");
  const [chat, setChat] = useState(false);

  // Exhibitors filters
  const [exQuery, setExQuery] = useState("");
  const [exFilter, setExFilter] = useState("all");

  // Agenda day filter
  const [dayFilter, setDayFilter] = useState("All Days");

  const goCampusMap = (destName, srcName) => {
    if (srcName) setSource(srcName);
    setDestination(destName || "Expo Area 2");
    setMapMode("campus");
    setTab("Venue map");
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  };

  const goExpo2Booth = (boothOrSpace) => {
    setExpo2Source("Main Entry (Left Side)");
    setExpo2Dest(boothOrSpace || "28");
    setMapMode("expo2");
    setTab("Venue map");
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  };

  const filteredExhibitors = useMemo(() => {
    const q = exQuery.trim().toLowerCase();
    const allItems = [
      ...EXPO2_EXHIBITORS.map((e) => ({ ...e, kind: "expo2" })),
      ...SUMMIT_PAVILIONS.map((p) => ({ ...p, kind: "pavilion" }))
    ];
    return allItems.filter((item) => {
      if (exFilter === "expo2" && item.kind !== "expo2") return false;
      if (exFilter === "pavilions" && item.kind !== "pavilion") return false;
      if (
        exFilter === "tech" &&
        !/(ai|tech|iot|ev|mobility|neuro|edtech|fintech|clean|climate)/i.test(item.sector)
      ) {
        return false;
      }
      if (
        exFilter === "food" &&
        !/(food|wellness|honey|spice|bakery|nutrition|extracts)/i.test(item.sector)
      ) {
        return false;
      }
      if (
        exFilter === "crafts" &&
        !/(handloom|craft|decor|design|apparel|fashion|textile|artisan|heritage)/i.test(
          item.sector
        )
      ) {
        return false;
      }
      if (!q) return true;
      return (
        item.company.toLowerCase().includes(q) ||
        item.sector.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        String(item.booth).toLowerCase().includes(q)
      );
    });
  }, [exQuery, exFilter]);

  const filteredAgenda = useMemo(() => {
    if (dayFilter === "All Days") return SUMMIT_AGENDA;
    return SUMMIT_AGENDA.filter((s) => s.day === dayFilter);
  }, [dayFilter]);

  return (
    <div className="app">
      <div className="topline">
        <div className="wrap topin">
          <span>
            <i /> TELANGANA GLOBAL SUMMIT · DECEMBER 7–9, 2026
          </span>
          <span>
            Telangana Rising 2047 <b>•</b> Bharat Future City, Hyderabad
          </span>
        </div>
      </div>

      <header>
        <div className="wrap head">
          <button
            className="brand"
            onClick={() => setTab("Overview")}
          >
            <img
              src="/navaigator-logo.png"
              alt="NavAIgator"
              className="brand-logo"
            />
            <span>
              <b>NavAIgator</b>
              <small>TELANGANA GLOBAL SUMMIT · BHARAT FUTURE CITY</small>
            </span>
          </button>

          <nav>
            {nav.map((n) => (
              <button
                className={tab === n ? "active" : ""}
                onClick={() => setTab(n)}
                key={n}
              >
                {n}
              </button>
            ))}
          </nav>

          <div className="headright">
            <span className="live">
              <i /> Live Guide
            </span>
            <button className="askbtn" onClick={() => setChat(true)}>
              <Sparkles size={15} /> Ask Navi
            </button>
          </div>
        </div>
      </header>

      {tab === "Overview" && (
        <>
          <section className="hero">
            <div className="wrap herogrid">
              <div className="herotxt">
                <span className="eyebrow">
                  TELANGANA RISING VISION 2047 · BHARAT FUTURE CITY
                </span>
                <h1>
                  Ideas. Investment.
                  <br />
                  <em>Find every space effortlessly.</em>
                </h1>
                <p>
                  Welcome to the official summit wayfinding companion at Bharat
                  Future City. Explore flagship pavilions, navigate directly to
                  67+ Women Enterprise booths inside Expo Area 2, and follow
                  voice-guided directions with ease.
                </p>
                <div className="actions">
                  <button className="primary" onClick={() => goCampusMap("Expo Area 2", "Gate")}>
                    Explore Campus Map <ArrowRight size={16} />
                  </button>
                  <button className="outline" onClick={() => setTab("Exhibitors")}>
                    <Store size={15} /> Browse Exhibitors
                  </button>
                </div>
                <div className="stats">
                  <span>
                    <b>67+</b> Expo 2 booths
                  </span>
                  <span>
                    <b>115+</b> Summit sessions
                  </span>
                  <span>
                    <b>{CORE_DESTINATIONS.length}</b> Major halls
                  </span>
                </div>
              </div>
              <div className="heroimage">
                <div className="herooverlay" />
                <div className="hero-card">
                  <span className="tag">FEATURED PAVILION</span>
                  <b>Telangana Women Enterprises</b>
                  <small>Expo Area 2 · 67 Exhibitors & B2B Lounge</small>
                </div>
                <div className="hero-caption">
                  TELANGANA GLOBAL SUMMIT · HYDERABAD
                </div>
              </div>
            </div>
          </section>

          <section className="wrap shortcuts">
            <button onClick={() => goCampusMap("Expo Area 2", "Gate")}>
              <MapPin />
              <span>
                <b>Campus Navigation</b>
                <small>Turn-by-turn routes across all halls</small>
              </span>
              <ChevronRight />
            </button>
            <button onClick={() => goExpo2Booth("28")}>
              <Store />
              <span>
                <b>Expo 2 Booth Map</b>
                <small>Locate stalls inside Women Enterprises Pavilion</small>
              </span>
              <ChevronRight />
            </button>
            <button onClick={() => setTab("Agenda")}>
              <CalendarDays />
              <span>
                <b>Summit Agenda</b>
                <small>Plenaries, conclaves & session venues</small>
              </span>
              <ChevronRight />
            </button>
            <button onClick={() => setChat(true)}>
              <Sparkles />
              <span>
                <b>Ask Navi AI</b>
                <small>Instant Toilet, Water & Booth finder</small>
              </span>
              <ChevronRight />
            </button>
          </section>

          <section className="wrap section">
            <div className="secthead">
              <div>
                <span className="eyebrow">EXPO AREA 2 SPOTLIGHT</span>
                <h2>
                  Telangana Women Enterprises <em>Pavilion.</em>
                </h2>
                <p>
                  Featuring innovators backed by WE Hub, SIE, ALEAP, FICCI,
                  GYIP & NABARD — all navigable booth by booth.
                </p>
              </div>
              <button className="textlink" onClick={() => setTab("Exhibitors")}>
                View all exhibitors <ArrowRight size={15} />
              </button>
            </div>

            <div className="explorecard">
              <div className="exploreicon">
                <Compass />
              </div>
              <div>
                <span className="eyebrow">INDOOR BOOTH FINDER</span>
                <h3>67 Exhibitors · Food Court · B2B Lounge</h3>
                <p>
                  Search any participating company, inspect its provisional
                  booth, and launch indoor aisle-by-aisle voice directions from
                  the pavilion entrance straight to their stall.
                </p>
                <div className="chips">
                  {[
                    "AI & DeepTech",
                    "CleanTech & EV",
                    "Food & Wellness",
                    "Handloom & Crafts"
                  ].map((x) => (
                    <span key={x}>{x}</span>
                  ))}
                </div>
              </div>
              <div className="explorefoot">
                <b>67 Stalls + Food Court</b>
                <button className="primary" onClick={() => goExpo2Booth("28")}>
                  Open Expo 2 Map <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </section>

          <section className="featureband">
            <div className="wrap featureinner">
              <div>
                <span className="eyebrow">POWERED BY NavAIgator</span>
                <h2>
                  Built for the summit stage.
                  <br />
                  <em>Designed for your phone.</em>
                </h2>
                <p>
                  Whether you are heading from the Main Gate to a keynote
                  plenary or locating an exhibitor stall inside Expo Area 2,
                  NavAIgator keeps every step effortless.
                </p>
                <button className="primary" onClick={() => goCampusMap("Expo Area 2", "Gate")}>
                  Start Navigating <Navigation size={15} />
                </button>
              </div>
              <div className="featurepoints">
                <span>
                  <MapPin /> Pinch & zoom venue maps
                </span>
                <span>
                  <Store /> 67 Expo 2 booth routes
                </span>
                <span>
                  <CalendarDays /> Official summit agenda
                </span>
                <span>
                  <Info /> Instant amenity locator
                </span>
              </div>
            </div>
          </section>
        </>
      )}

      {tab === "Venue map" && (
        <VenueMapView
          mapMode={mapMode}
          setMapMode={setMapMode}
          source={source}
          setSource={setSource}
          destination={destination}
          setDestination={setDestination}
          expo2Source={expo2Source}
          setExpo2Source={setExpo2Source}
          expo2Dest={expo2Dest}
          setExpo2Dest={setExpo2Dest}
        />
      )}

      {tab === "Exhibitors" && (
        <section className="wrap page">
          <div className="pagetitle">
            <div>
              <span className="eyebrow">BHARAT FUTURE CITY · EXHIBITOR DIRECTORY</span>
              <h1>
                Summit <em>Exhibitors & Pavilions.</em>
              </h1>
              <p>
                Explore all 67 enterprises at Expo Area 2 alongside flagship
                summit showcases. Expo 2 booth numbers are provisional pending
                final stall allotment.
              </p>
            </div>
            <span className="schematic">
              {filteredExhibitors.length} exhibitors shown
            </span>
          </div>

          <div className="filterbar">
            <div className="search">
              <Search size={15} />
              <input
                value={exQuery}
                onChange={(e) => setExQuery(e.target.value)}
                placeholder="Search company, booth number, or sector..."
              />
            </div>
            <div className="filter-chips">
              {[
                ["all", "All"],
                ["expo2", "Expo 2 (67)"],
                ["tech", "Tech & AI"],
                ["food", "Food & Wellness"],
                ["crafts", "Crafts & Apparel"],
                ["pavilions", "Summit Pavilions"]
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className={exFilter === id ? "active" : ""}
                  onClick={() => setExFilter(id)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="exgrid">
            {filteredExhibitors.map((item) => (
              <article
                className={`excard ${item.featured ? "excard-featured" : ""}`}
                key={item.id}
              >
                <div className="exvisual">
                  <span className="ex-booth-tag">
                    {item.kind === "expo2" ? `Booth ${item.booth}` : item.booth}
                  </span>
                  <small>{item.group}</small>
                </div>
                <div className="exbody">
                  <h3>{item.company}</h3>
                  <p className="ex-sector">{item.sector}</p>
                  {item.summary ? (
                    <p className="ex-desc">{item.summary}</p>
                  ) : (
                    <p className="ex-desc">
                      {item.pavilionLabel} · Provisional stall placement
                    </p>
                  )}
                  <div className="exfoot">
                    <small>
                      <MapPin size={12} /> {item.pavilion}
                    </small>
                    {item.kind === "expo2" ? (
                      <button
                        type="button"
                        className="find-booth-btn"
                        onClick={() => goExpo2Booth(item.booth)}
                      >
                        Find Booth <ArrowRight size={13} />
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="find-booth-btn"
                        onClick={() => goCampusMap(item.pavilion, "Gate")}
                      >
                        Navigate <ArrowRight size={13} />
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
          {filteredExhibitors.length === 0 && (
            <p className="empty">No matching exhibitor found. Try another search term.</p>
          )}
        </section>
      )}

      {tab === "Agenda" && (
        <section className="wrap page">
          <div className="pagetitle">
            <div>
              <span className="eyebrow">DECEMBER 7–9, 2026 · OFFICIAL PROGRAMME</span>
              <h1>
                Summit <em>Agenda & Conclaves.</em>
              </h1>
              <p>
                Key plenaries, sectoral conclaves, and innovation forums shaping
                Telangana Rising 2047 across Bharat Future City.
              </p>
            </div>
            <span className="count">{filteredAgenda.length} featured tracks</span>
          </div>

          <div className="filter-chips agenda-days">
            {["All Days", "Day 1 · Dec 7", "Day 2 · Dec 8", "Day 3 · Dec 9"].map(
              (d) => (
                <button
                  key={d}
                  type="button"
                  className={dayFilter === d ? "active" : ""}
                  onClick={() => setDayFilter(d)}
                >
                  {d}
                </button>
              )
            )}
          </div>

          <div className="agenda">
            {filteredAgenda.map((s) => (
              <article
                className={`session ${s.featured ? "session-featured" : ""}`}
                key={s.id}
              >
                <div className="sessiontime">
                  <b>{s.time}</b>
                  <small>{s.day}</small>
                </div>
                <div className="sessionbody">
                  <span className="sessiontype">{s.track}</span>
                  <h3>{s.title}</h3>
                  <p>{s.summary}</p>
                  <small>
                    <MapPin size={12} /> {s.hallLabel}
                  </small>
                </div>
                <button
                  type="button"
                  className="session-nav-btn"
                  onClick={() => goCampusMap(s.venue, "Gate")}
                >
                  Navigate <ArrowRight size={14} />
                </button>
              </article>
            ))}
          </div>
        </section>
      )}

      {tab === "Visitor guide" && (
        <section className="wrap page">
          <div className="pagetitle">
            <div>
              <span className="eyebrow">YOUR SUMMIT COMPANION</span>
              <h1>
                Make every moment <em>count.</em>
              </h1>
              <p>
                Quick pointers for navigating Bharat Future City, finding Expo
                2 booths, dining halls, and visitor amenities.
              </p>
            </div>
          </div>
          <div className="guidegrid">
            <article className="guidecard">
              <MapPin />
              <h3>Campus Wayfinder</h3>
              <p>
                Get instant turn-by-turn walking guidance between the Main Gate,
                Inaugural Hall, Expo Areas 1–6, and lounges.
              </p>
              <button onClick={() => goCampusMap("Expo Area 2", "Gate")}>
                Open Campus Map <ArrowRight size={14} />
              </button>
            </article>
            <article className="guidecard">
              <Store />
              <h3>Expo 2 Booth Finder</h3>
              <p>
                Explore all 67 Women Enterprise stalls, SERP / MEPMA showcase,
                B2B Lounge, and Stage inside Expo Area 2.
              </p>
              <button onClick={() => goExpo2Booth("28")}>
                Find a Booth <ArrowRight size={14} />
              </button>
            </article>
            <article className="guidecard">
              <Utensils />
              <h3>Dining & Food Courts</h3>
              <p>
                Locate General Dining – 1 & 2, AVGC Food Court, or the Expo 2
                Food Court (Stalls 68–73).
              </p>
              <button onClick={() => goCampusMap("AVGC Food Court", "Gate")}>
                Find Dining <ArrowRight size={14} />
              </button>
            </article>
            <article className="guidecard">
              <Accessibility />
              <h3>Toilets, Water & Smoking</h3>
              <p>
                Ask Navi for instant left/right directions to the nearest
                restroom, water dispenser, or smoking zone from where you stand.
              </p>
              <button onClick={() => setChat(true)}>
                Ask Navi <ArrowRight size={14} />
              </button>
            </article>
          </div>
        </section>
      )}

      <footer>
        <div className="wrap foot">
          <div className="brand">
            <img
              src="/navaigator-logo.png"
              alt="NavAIgator"
              className="brand-logo"
            />
            <span>
              <b>NavAIgator</b>
              <small>TELANGANA GLOBAL SUMMIT · BHARAT FUTURE CITY</small>
            </span>
          </div>
          <div>
            <b>Discover. Connect. Navigate.</b>
            <p>
              Intelligent indoor & campus navigation for Bharat Future City.
            </p>
          </div>
          <div className="powered">
            <small>OFFICIAL SUMMIT COMPANION</small>
            <b>NavAIgator</b>
          </div>
        </div>
        <div className="wrap footbottom">
          <span>© 2026 NavAIgator · Telangana Global Summit</span>
          <span>Bharat Future City · Hyderabad</span>
        </div>
      </footer>

      <NaviAssistant
        open={chat}
        onClose={() => setChat(false)}
        onOpenCampusRoute={(dest, src) => goCampusMap(dest, src)}
        onOpenExpo2Booth={(booth) => goExpo2Booth(booth)}
      />

      <button className="chatfab" onClick={() => setChat(true)}>
        <Sparkles size={16} /> Ask Navi
      </button>

      {/* Mobile App Bottom Tab Bar */}
      <nav className="mobile-tabbar" aria-label="Mobile navigation">
        <button
          className={tab === "Overview" ? "active" : ""}
          onClick={() => setTab("Overview")}
        >
          <Home size={18} />
          <span>Home</span>
        </button>
        <button
          className={tab === "Venue map" ? "active" : ""}
          onClick={() => setTab("Venue map")}
        >
          <MapPin size={18} />
          <span>Map</span>
        </button>
        <button
          className={tab === "Exhibitors" ? "active" : ""}
          onClick={() => setTab("Exhibitors")}
        >
          <Store size={18} />
          <span>Exhibitors</span>
        </button>
        <button
          className={tab === "Agenda" ? "active" : ""}
          onClick={() => setTab("Agenda")}
        >
          <CalendarDays size={18} />
          <span>Agenda</span>
        </button>
        <button onClick={() => setChat(true)}>
          <Sparkles size={18} />
          <span>Navi</span>
        </button>
      </nav>
    </div>
  );
}

export default App;
