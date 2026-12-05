import React, { useState } from "react";
import {
  Accessibility,
  ArrowRight,
  Building2,
  CalendarDays,
  ChevronRight,
  Compass,
  Home,
  Info,
  MapPin,
  Menu,
  Navigation,
  Search,
  Sparkles,
  Ticket,
  Utensils,
  X
} from "lucide-react";
import VenueMapView from "./VenueMapView.jsx";
import { CORE_DESTINATIONS, VENUE_LOCATIONS } from "./venueGraph.js";
import "./styles.css";

const nav = ["Overview", "Venue map", "Agenda", "Visitor guide"];

function App() {
  const [tab, setTab] = useState("Overview");
  const [source, setSource] = useState("Gate");
  const [destination, setDestination] = useState("Expo Area 1");
  const [menu, setMenu] = useState(false);
  const [chat, setChat] = useState(false);

  const goMap = (destName, srcName) => {
    if (srcName) setSource(srcName);
    setDestination(destName || "Expo Area 1");
    setTab("Venue map");
    setMenu(false);
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  };

  return (
    <div className="app">
      <div className="topline">
        <div className="wrap topin">
          <span>
            <i /> TELANGANA GLOBAL SUMMIT · BHARAT FUTURE CITY
          </span>
          <span>
            Ideas. Investment. Innovation. <b>•</b> Hyderabad, Telangana
          </span>
        </div>
      </div>

      <header>
        <div className="wrap head">
          <button
            className="brand"
            onClick={() => {
              setTab("Overview");
              setMenu(false);
            }}
          >
            <span className="mark">N</span>
            <span>
              <b>NavAIgator</b>
              <small>YOUR SUMMIT. ONE CONNECTED EXPERIENCE.</small>
            </span>
          </button>

          <nav className={menu ? "open" : ""}>
            {nav.map((n) => (
              <button
                className={tab === n ? "active" : ""}
                onClick={() => {
                  setTab(n);
                  setMenu(false);
                }}
                key={n}
              >
                {n}
              </button>
            ))}
          </nav>

          <div className="headright">
            <span className="live">
              <i /> Summit guide
            </span>
            <button className="askbtn" onClick={() => setChat(true)}>
              <Sparkles size={15} /> Ask Navi
            </button>
            <button
              className="menubtn"
              onClick={() => setMenu(!menu)}
              aria-label="Toggle navigation menu"
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>

      {tab === "Overview" && (
        <>
          <section className="hero">
            <div className="wrap herogrid">
              <div className="herotxt">
                <span className="eyebrow">WELCOME TO BHARAT FUTURE CITY</span>
                <h1>
                  Discover what’s next.
                  <br />
                  <em>Find your way there.</em>
                </h1>
                <p>
                  Experience the Telangana Global Summit with NavAIgator — your
                  connected mobile guide with A* optimal wayfinding, turn-by-turn
                  voice directions, and interactive campus maps across Bharat
                  Future City.
                </p>
                <div className="actions">
                  <button className="primary" onClick={() => goMap()}>
                    Explore the venue <ArrowRight size={16} />
                  </button>
                  <button
                    className="outline"
                    onClick={() => setTab("Visitor guide")}
                  >
                    <Compass size={15} /> Visitor information
                  </button>
                </div>
                <div className="stats">
                  <span>
                    <b>{VENUE_LOCATIONS.length}</b> mapped zones
                  </span>
                  <span>
                    <b>A*</b> optimal routing
                  </span>
                  <span>
                    <b>900×450m</b> campus scale
                  </span>
                </div>
              </div>
              <div className="heroimage">
                <div className="herooverlay" />
                <div className="hero-card">
                  <span className="tag">FEATURED SESSION</span>
                  <b>Women Enterprise</b>
                  <small>9:30 AM · Expo – 2</small>
                </div>
                <div className="hero-caption">
                  TELANGANA GLOBAL SUMMIT · BHARAT FUTURE CITY
                </div>
              </div>
            </div>
          </section>

          <section className="wrap shortcuts">
            <button onClick={() => goMap()}>
              <MapPin />
              <span>
                <b>Explore summit destinations</b>
                <small>A* routes between any two spaces</small>
              </span>
              <ChevronRight />
            </button>
            <button onClick={() => goMap("Telangana Pavilion", "Gate")}>
              <Building2 />
              <span>
                <b>Discover Telangana</b>
                <small>Visit the Telangana Pavilion</small>
              </span>
              <ChevronRight />
            </button>
            <button onClick={() => setTab("Agenda")}>
              <CalendarDays />
              <span>
                <b>Summit highlights</b>
                <small>Featured sessions and gatherings</small>
              </span>
              <ChevronRight />
            </button>
            <button onClick={() => setTab("Visitor guide")}>
              <Ticket />
              <span>
                <b>Plan your visit</b>
                <small>Helpful information for attendees</small>
              </span>
              <ChevronRight />
            </button>
          </section>

          <section className="wrap section">
            <div className="secthead">
              <div>
                <span className="eyebrow">YOUR SUMMIT, MADE ACCESSIBLE</span>
                <h2>
                  One destination. <em>Many opportunities.</em>
                </h2>
                <p>
                  Move confidently between the spaces shaping Telangana’s next
                  chapter.
                </p>
              </div>
              <button className="textlink" onClick={() => setTab("Venue map")}>
                Open venue map <ArrowRight size={15} />
              </button>
            </div>
            <div className="explorecard">
              <div className="exploreicon">
                <Compass />
              </div>
              <div>
                <span className="eyebrow">START EXPLORING</span>
                <h3>Explore Bharat Future City</h3>
                <p>
                  Pinch, zoom, and pan across the summit floorplan just like a
                  map app — pick any source and destination for step-by-step
                  voice and text guidance.
                </p>
                <div className="chips">
                  {[
                    "A* shortest road routing",
                    "Turn-by-turn voice steps",
                    "Pinch & zoom map"
                  ].map((x) => (
                    <span key={x}>{x}</span>
                  ))}
                </div>
              </div>
              <div className="explorefoot">
                <b>{CORE_DESTINATIONS.length} core halls</b>
                <button className="primary" onClick={() => goMap()}>
                  Explore now <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </section>

          <section className="featureband">
            <div className="wrap featureinner">
              <div>
                <span className="eyebrow">POWERED BY NavAIgator</span>
                <h2>
                  Less searching.
                  <br />
                  <em>More meaningful connections.</em>
                </h2>
                <p>
                  A mobile-first venue companion that helps summit visitors
                  discover destinations and navigate Bharat Future City with
                  clarity.
                </p>
                <button className="primary" onClick={() => goMap()}>
                  Find a destination <Navigation size={15} />
                </button>
              </div>
              <div className="featurepoints">
                <span>
                  <MapPin /> Any-to-any A* routes
                </span>
                <span>
                  <Search /> Instant space search
                </span>
                <span>
                  <CalendarDays /> Summit highlights
                </span>
                <span>
                  <Info /> Turn-by-turn guidance
                </span>
              </div>
            </div>
          </section>
        </>
      )}

      {tab === "Venue map" && (
        <VenueMapView
          source={source}
          setSource={setSource}
          destination={destination}
          setDestination={setDestination}
        />
      )}

      {tab === "Agenda" && (
        <section className="wrap page">
          <div className="pagetitle">
            <div>
              <span className="eyebrow">SUMMIT HIGHLIGHTS</span>
              <h1>
                Ideas that <em>move us forward.</em>
              </h1>
              <p>
                Discover conversations and initiatives shaping enterprise,
                innovation and opportunity.
              </p>
            </div>
            <span className="count">Featured session</span>
          </div>
          <div className="agenda">
            <article className="session">
              <div className="sessiontime">
                <b>9:30 AM</b>
                <small>Expo – 2</small>
              </div>
              <div className="sessionbody">
                <span className="sessiontype">FEATURED SESSION</span>
                <h3>Women Enterprise</h3>
                <p>
                  <Sparkles size={13} /> Celebrating women-led enterprise,
                  ambition and impact
                </p>
                <small>
                  <MapPin size={12} /> Expo – 2 · Bharat Future City
                </small>
              </div>
              <button onClick={() => goMap("Expo Area 2")}>
                View location <ArrowRight size={14} />
              </button>
            </article>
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
              <p>Useful pointers for exploring the Telangana Global Summit.</p>
            </div>
          </div>
          <div className="guidegrid">
            <article className="guidecard">
              <MapPin />
              <h3>Explore the venue</h3>
              <p>
                Browse the interactive summit map and compute optimal A* walking
                routes between any two spaces.
              </p>
              <button onClick={() => goMap()}>
                Open venue map <ArrowRight size={14} />
              </button>
            </article>
            <article className="guidecard">
              <Building2 />
              <h3>Telangana Pavilion</h3>
              <p>
                Discover the state’s showcase and explore the opportunities
                presented at the summit.
              </p>
              <button onClick={() => goMap("Telangana Pavilion", "Gate")}>
                Find pavilion <ArrowRight size={14} />
              </button>
            </article>
            <article className="guidecard">
              <Utensils />
              <h3>Dining & refreshments</h3>
              <p>
                Find General Dining – 1, General Dining – 2, and the AVGC Food
                Court on the venue layout.
              </p>
              <button onClick={() => goMap("AVGC Food Court", "Gate")}>
                Find dining <ArrowRight size={14} />
              </button>
            </article>
            <article className="guidecard">
              <Accessibility />
              <h3>Need assistance?</h3>
              <p>
                Use the destination search or ask Navi for help discovering
                summit spaces.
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
            <span className="mark">N</span>
            <span>
              <b>NavAIgator</b>
              <small>YOUR SUMMIT. ONE CONNECTED EXPERIENCE.</small>
            </span>
          </div>
          <div>
            <b>Discover. Connect. Navigate.</b>
            <p>A connected summit experience for Bharat Future City.</p>
          </div>
          <div className="powered">
            <small>VENUE EXPERIENCE TECHNOLOGY</small>
            <b>NavAIgator</b>
          </div>
        </div>
        <div className="wrap footbottom">
          <span>© 2026 NavAIgator · Telangana Global Summit</span>
          <span>Venue layout supplied for summit navigation</span>
        </div>
      </footer>

      {chat && (
        <div className="shade" onClick={() => setChat(false)}>
          <section className="chat" onClick={(e) => e.stopPropagation()}>
            <header>
              <span className="chatlogo">
                <Sparkles />
              </span>
              <div>
                <b>Navi</b>
                <small>NavAIgator · Telangana Global Summit</small>
              </div>
              <button onClick={() => setChat(false)} aria-label="Close Navi">
                <X />
              </button>
            </header>
            <div className="chatbody">
              <div className="chatwelcome">
                <Sparkles />
                <h3>
                  Your summit,
                  <br />
                  one conversation away.
                </h3>
                <p>Choose a destination to explore on the venue map.</p>
                <div>
                  {CORE_DESTINATIONS.slice(0, 6).map((d) => (
                    <button
                      key={d}
                      onClick={() => {
                        setChat(false);
                        goMap(d);
                      }}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const q = e.currentTarget.elements.ask.value.toLowerCase();
                const match = VENUE_LOCATIONS.find((l) =>
                  l.name.toLowerCase().includes(q)
                );
                setChat(false);
                goMap(match ? match.id : "Expo Area 1");
              }}
            >
              <input name="ask" placeholder="Search any venue space..." />
              <button aria-label="Go to venue space">
                <Search />
              </button>
            </form>
          </section>
        </div>
      )}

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
          className={tab === "Agenda" ? "active" : ""}
          onClick={() => setTab("Agenda")}
        >
          <CalendarDays size={18} />
          <span>Agenda</span>
        </button>
        <button
          className={tab === "Visitor guide" ? "active" : ""}
          onClick={() => setTab("Visitor guide")}
        >
          <Compass size={18} />
          <span>Guide</span>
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
