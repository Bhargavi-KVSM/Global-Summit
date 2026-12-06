import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Building2,
  Calendar,
  Compass,
  Download,
  Droplets,
  Flame,
  Home,
  Info,
  MapPin,
  MessageCircle,
  MessageSquareHeart,
  Navigation,
  Search,
  Sparkles,
  Store,
  X
} from "lucide-react";
import VenueMapView from "./VenueMapView";
import NaviAssistant from "./NaviAssistant";
import FeedbackModal from "./FeedbackModal";
import { EXPO2_EXHIBITORS, SUMMIT_AGENDA, SUMMIT_PAVILIONS } from "./summitData";

const EXPO2_GROUPS = ["All", "SERP", "MEPMA", "Women MSME", "Women Startups", "Summit Pavilions"];
const INSTALL_DISMISSED_KEY = "navaigator_pwa_install_clicked_v1";

export default function App() {
  const [tab, setTab] = useState("home"); // "home" | "navigate" | "info"
  const [infoSubTab, setInfoSubTab] = useState("exhibitors"); // "exhibitors" | "agenda" | "guide"
  const [source, setSource] = useState("Gate");
  const [destination, setDestination] = useState("");
  const [routeActive, setRouteActive] = useState(false);
  const [facilityTarget, setFacilityTarget] = useState(null); // null | "toilet" | "water" | "smoking"
  const [mapLayer, setMapLayer] = useState("campus");
  const [focusedBooth, setFocusedBooth] = useState(null);
  const [naviOpen, setNaviOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackRouteContext, setFeedbackRouteContext] = useState("");
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState(null);
  const [installHidden, setInstallHidden] = useState(() => {
    try {
      const standalone =
        window.matchMedia("(display-mode: standalone)").matches ||
        window.navigator.standalone === true;
      return standalone || localStorage.getItem(INSTALL_DISMISSED_KEY) === "1";
    } catch {
      return false;
    }
  });
  const [installGuideToast, setInstallGuideToast] = useState(false);

  useEffect(() => {
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredInstallPrompt(e);
    };
    const onAppInstalled = () => {
      setDeferredInstallPrompt(null);
      setInstallHidden(true);
      setInstallGuideToast(false);
      try {
        localStorage.setItem(INSTALL_DISMISSED_KEY, "1");
      } catch {
        // Ignore storage errors
      }
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onAppInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredInstallPrompt) {
      try {
        deferredInstallPrompt.prompt();
        await deferredInstallPrompt.userChoice;
      } catch {
        // Ignore prompt errors
      }
      setDeferredInstallPrompt(null);
    } else {
      setInstallGuideToast(true);
    }
    setInstallHidden(true);
    try {
      localStorage.setItem(INSTALL_DISMISSED_KEY, "1");
    } catch {
      // Ignore storage errors
    }
  };

  const [exQuery, setExQuery] = useState("");
  const [exGroup, setExGroup] = useState("All");
  const [agendaDay, setAgendaDay] = useState("All");

  const startNavigation = (
    src = "Gate",
    dest = "",
    layer = "campus",
    activate = true
  ) => {
    setSource(src);
    setDestination(dest);
    setFacilityTarget(null);
    setRouteActive(activate);
    setMapLayer(layer);
    if (layer === "campus") setFocusedBooth(null);
    setTab("navigate");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openFacilityRoute = (src, facilityType) => {
    setSource(src);
    setFacilityTarget(facilityType);
    setRouteActive(true);
    setMapLayer("campus");
    setFocusedBooth(null);
    setTab("navigate");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openExpo2Booth = (boothCode) => {
    setMapLayer("expo2");
    setFocusedBooth(boothCode === "Food Court (68–73)" ? null : boothCode);
    setTab("navigate");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const filteredExhibitors = useMemo(() => {
    if (exGroup === "Summit Pavilions") return [];
    const q = exQuery.trim().toLowerCase();
    return EXPO2_EXHIBITORS.filter((item) => {
      const matchGroup = exGroup === "All" || item.group === exGroup || (item.booth === "28" && exGroup === "All");
      if (!matchGroup) return false;
      if (!q) return true;
      return (
        item.company.toLowerCase().includes(q) ||
        item.booth.includes(q) ||
        item.sector.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
      );
    });
  }, [exQuery, exGroup]);

  const filteredPavilions = useMemo(() => {
    if (exGroup !== "All" && exGroup !== "Summit Pavilions") return [];
    const q = exQuery.trim().toLowerCase();
    if (!q) return SUMMIT_PAVILIONS;
    return SUMMIT_PAVILIONS.filter(
      (p) =>
        p.company.toLowerCase().includes(q) ||
        p.sector.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q)
    );
  }, [exQuery, exGroup]);

  const filteredAgenda = useMemo(() => {
    if (agendaDay === "All") return SUMMIT_AGENDA;
    return SUMMIT_AGENDA.filter((a) => a.day.toLowerCase().includes(agendaDay.toLowerCase()));
  }, [agendaDay]);

  const isFullscreenNav = tab === "navigate" && routeActive && mapLayer === "campus";

  return (
    <div className={`app-root ${tab === "navigate" ? "is-nav-mode" : ""} ${isFullscreenNav ? "is-fullscreen-nav" : ""}`}>
      {/* Slim Brand Header */}
      {!isFullscreenNav && (
        <header className="top-brandbar">
        <button type="button" className="brand-lockup" onClick={() => setTab("home")}>
          <img src="/navaigator-logo.png" alt="NavAIgator Logo" className="brand-logo" />
          <div className="brand-wordmark">
            <strong>NavAIgator</strong>
            <small>Telangana Global Summit</small>
          </div>
        </button>

        <nav className="desktop-nav" aria-label="Primary navigation">
          <button
            type="button"
            className={tab === "home" ? "active" : ""}
            onClick={() => setTab("home")}
          >
            Home
          </button>
          <button
            type="button"
            className={tab === "navigate" ? "active" : ""}
            onClick={() => setTab("navigate")}
          >
            Navigate
          </button>
          <button
            type="button"
            className={tab === "info" ? "active" : ""}
            onClick={() => setTab("info")}
          >
            Summit Info
          </button>
        </nav>

        <button type="button" className="ask-navi-pill" onClick={() => setNaviOpen(true)}>
          <MessageCircle size={15} />
          <span>Ask Navi</span>
        </button>
      </header>
      )}

      <main className="main-container">
        {/* TAB 1: ULTRA-MINIMAL QR WELCOME HOME */}
        {tab === "home" && (
          <section className="qr-welcome-page" aria-label="Welcome to Telangana Global Summit">
            <div className="welcome-card">
              <div className="welcome-halo">
                <img src="/navaigator-logo.png" alt="NavAIgator" className="welcome-logo" />
              </div>

              <span className="welcome-kicker">
                <Sparkles size={13} /> WELCOME TO TELANGANA GLOBAL SUMMIT
              </span>

              <h1 className="welcome-headline">
                Outside, you&apos;ve got Google Maps.{" "}
                <span className="accent-blue">Inside, you&apos;ve got NavAIgator.</span>
              </h1>

              <p className="welcome-copy">
                Your instant indoor wayfinder at Bharat Future City — guiding every visitor smoothly
                from the main gate through expo showcases, halls, dining courts, and all 67 stalls in
                the Women Enterprise Pavilion.
              </p>

              <button
                type="button"
                className="cta-start-nav"
                onClick={() => startNavigation("Gate", "", "campus", false)}
              >
                <Navigation size={19} />
                <span>Start Indoor Navigation</span>
                <ArrowRight size={18} />
              </button>

              <div className="welcome-secondary-row">
                <button
                  type="button"
                  className="welcome-sub-btn"
                  onClick={() => openExpo2Booth("28")}
                >
                  <Store size={15} />
                  <span>Explore Women Enterprise (67 Stalls)</span>
                </button>
                <button
                  type="button"
                  className="welcome-sub-btn"
                  onClick={() => {
                    setInfoSubTab("exhibitors");
                    setTab("info");
                  }}
                >
                  <Info size={15} />
                  <span>Summit Agenda &amp; Exhibitors</span>
                </button>
              </div>
            </div>

            <footer className="welcome-foot">
              <p>Tap any building block on the map for turn-by-turn walking guidance in metres.</p>
              <button
                type="button"
                className="welcome-feedback-link"
                onClick={() => {
                  setFeedbackRouteContext("Home");
                  setFeedbackOpen(true);
                }}
              >
                <MessageSquareHeart size={14} />
                <span>Share Feedback</span>
              </button>
            </footer>
          </section>
        )}

        {/* TAB 2: FULL-SCREEN MOBILE-FIRST NAVIGATION */}
        {tab === "navigate" && (
          <VenueMapView
            source={source}
            destination={destination}
            routeActive={routeActive}
            facilityTarget={facilityTarget}
            onChangeSource={(s) => {
              setSource(s);
              if (s === destination) setDestination("");
            }}
            onSelectDestination={(d) => {
              setDestination(d);
              setFacilityTarget(null);
            }}
            onStartNavigation={() => {
              if (!destination) return;
              setFacilityTarget(null);
              setRouteActive(true);
            }}
            onChangeDestination={(d) => {
              setDestination(d);
              setFacilityTarget(null);
              setRouteActive(true);
            }}
            onSelectFacility={(fac) => {
              setFacilityTarget(fac);
              setRouteActive(Boolean(fac));
            }}
            onClearRoute={() => {
              setFacilityTarget(null);
              setRouteActive(false);
            }}
            mapLayer={mapLayer}
            onChangeMapLayer={setMapLayer}
            focusedBooth={focusedBooth}
            onSelectBooth={setFocusedBooth}
            onOpenNavi={() => setNaviOpen(true)}
            onOpenFeedback={(routeLabel) => {
              setFeedbackRouteContext(routeLabel || "");
              setFeedbackOpen(true);
            }}
          />
        )}

        {/* TAB 3: SUMMIT INFO (Exhibitors, Agenda, Visitor Guide) */}
        {tab === "info" && (
          <section className="info-page" aria-label="Summit Information">
            <div className="info-header-card">
              <div>
                <span className="info-kicker">BHARAT FUTURE CITY · DEC 8–9</span>
                <h2>Summit Directory &amp; Visitor Info</h2>
              </div>
              <div className="info-subtabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={infoSubTab === "exhibitors"}
                  className={infoSubTab === "exhibitors" ? "active" : ""}
                  onClick={() => setInfoSubTab("exhibitors")}
                >
                  <Store size={14} /> Exhibitors (67+)
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={infoSubTab === "agenda"}
                  className={infoSubTab === "agenda" ? "active" : ""}
                  onClick={() => setInfoSubTab("agenda")}
                >
                  <Calendar size={14} /> Agenda
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={infoSubTab === "guide"}
                  className={infoSubTab === "guide" ? "active" : ""}
                  onClick={() => setInfoSubTab("guide")}
                >
                  <Info size={14} /> Visitor Guide
                </button>
              </div>
            </div>

            {/* EXHIBITOR LIST */}
            {infoSubTab === "exhibitors" && (
              <div className="info-section">
                <div className="ex-toolbar">
                  <div className="ex-search-wrap">
                    <Search size={16} />
                    <input
                      type="search"
                      value={exQuery}
                      onChange={(e) => setExQuery(e.target.value)}
                      placeholder="Search exhibitor name, booth 01–67, sector, or pavilion..."
                      aria-label="Search exhibitors"
                    />
                  </div>
                  <div className="ex-group-chips">
                    {EXPO2_GROUPS.map((g) => (
                      <button
                        key={g}
                        type="button"
                        className={exGroup === g ? "active" : ""}
                        onClick={() => setExGroup(g)}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredPavilions.length > 0 && (
                  <div className="ex-block">
                    <h3 className="ex-block-title">Summit Flagship Pavilions</h3>
                    <div className="ex-grid">
                      {filteredPavilions.map((pav) => (
                        <article key={pav.id} className="ex-card is-pavilion">
                          <div className="ex-card-top">
                            <span className="ex-badge">{pav.sector}</span>
                            <button
                              type="button"
                              className="ex-route-btn"
                              onClick={() => startNavigation("Gate", pav.pavilion, "campus")}
                            >
                              <Navigation size={13} /> Route
                            </button>
                          </div>
                          <h4>{pav.company}</h4>
                          <p>{pav.summary}</p>
                        </article>
                      ))}
                    </div>
                  </div>
                )}

                {filteredExhibitors.length > 0 && (
                  <div className="ex-block">
                    <div className="ex-block-head">
                      <h3 className="ex-block-title">
                        Women Enterprise Pavilion — 67 Exhibitors (Provisional)
                      </h3>
                      <button
                        type="button"
                        className="ex-open-floor-btn"
                        onClick={() => openExpo2Booth("28")}
                      >
                        Open Floorplan →
                      </button>
                    </div>
                    <div className="ex-grid">
                      {filteredExhibitors.map((ex) => (
                        <article
                          key={ex.id}
                          className={`ex-card ${ex.booth === "28" ? "is-navaigator" : ""}`}
                        >
                          <div className="ex-card-top">
                            <span className="ex-booth-pill">Booth {ex.booth}</span>
                            <span className="ex-group-tag">{ex.group}</span>
                          </div>
                          <h4>{ex.company}</h4>
                          <p>{ex.description || `${ex.sector} · Women Enterprise Pavilion`}</p>
                          <div className="ex-card-foot">
                            <button
                              type="button"
                              className="ex-stall-btn"
                              onClick={() => openExpo2Booth(ex.booth)}
                            >
                              <MapPin size={13} /> Locate Stall {ex.booth}
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* AGENDA */}
            {infoSubTab === "agenda" && (
              <div className="info-section">
                <div className="day-filter-row">
                  {["All", "Dec 8", "Dec 9"].map((d) => (
                    <button
                      key={d}
                      type="button"
                      className={agendaDay === d ? "active" : ""}
                      onClick={() => setAgendaDay(d)}
                    >
                      {d === "All" ? "All Sessions" : d}
                    </button>
                  ))}
                </div>
                <div className="agenda-grid">
                  {filteredAgenda.map((item) => (
                    <article key={item.id} className="agenda-card">
                      <div className="agenda-meta">
                        <span>{item.day} · {item.time}</span>
                        <span className="agenda-track">{item.track}</span>
                      </div>
                      <h4>{item.title}</h4>
                      <p className="agenda-hall">
                        <Building2 size={14} /> {item.hallLabel}
                      </p>
                      <button
                        type="button"
                        className="ex-route-btn"
                        onClick={() => startNavigation("Gate", item.venue, "campus")}
                      >
                        <Navigation size={13} /> Navigate from Gate
                      </button>
                    </article>
                  ))}
                </div>
              </div>
            )}

            {/* VISITOR GUIDE */}
            {infoSubTab === "guide" && (
              <div className="info-section guide-grid">
                <article className="guide-card">
                  <h3>Quick Facility Locator</h3>
                  <p>Ask Navi for exact left/right directions from your nearest hall to campus amenities:</p>
                  <div className="guide-facility-btns">
                    <button type="button" onClick={() => setNaviOpen(true)}>
                      <MapPin size={15} /> Nearest Toilet
                    </button>
                    <button type="button" onClick={() => setNaviOpen(true)}>
                      <Droplets size={15} /> Water Dispenser
                    </button>
                    <button type="button" onClick={() => setNaviOpen(true)}>
                      <Flame size={15} /> Smoking Area
                    </button>
                  </div>
                </article>

                <article className="guide-card">
                  <h3>How Indoor Navigation Works</h3>
                  <ul className="guide-list">
                    <li>Tap any building block on the vertical campus map to set it as your destination or starting point.</li>
                    <li>Routes from Gate, Registration, and Admin Block guide you through the Expo Showcase walk first, with a quick option to switch to direct roads anytime.</li>
                    <li>Steps advance automatically at walking pace after voice guidance, and you can Pause, Replay, or Restart at the top bar whenever you want to explore.</li>
                    <li>Inside Women Enterprise Pavilion (Expo 2), tap any of the 67 named stalls to inspect exhibitors and visit NavAIgator at Booth 28.</li>
                  </ul>
                  <div className="guide-feedback-row">
                    <button
                      type="button"
                      className="ex-route-btn"
                      onClick={() => {
                        setFeedbackRouteContext("Visitor Guide");
                        setFeedbackOpen(true);
                      }}
                    >
                      <MessageSquareHeart size={14} /> Share Feedback
                    </button>
                  </div>
                </article>
              </div>
            )}
          </section>
        )}
      </main>

      {/* Desktop Bottom Install Pill (disappears after clicking once) */}
      {!isFullscreenNav && !installHidden && (
        <div className="desktop-install-wrap">
          <button
            type="button"
            className="desktop-install-btn"
            onClick={handleInstallClick}
          >
            <Download size={15} />
            <span>Install</span>
          </button>
        </div>
      )}

      {installGuideToast && (
        <div className="install-hint-toast" role="status">
          <span>
            Tap your browser&apos;s <strong>Share / Menu</strong> button and choose{" "}
            <strong>Add to Home Screen</strong> to install NavAIgator.
          </span>
          <button
            type="button"
            onClick={() => setInstallGuideToast(false)}
            aria-label="Dismiss install instructions"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Bottom Tab Bar (Mobile-First) */}
      {!isFullscreenNav && (
        <nav
          className={`mobile-bottom-nav ${!installHidden ? "has-install" : ""}`}
          aria-label="Bottom navigation"
        >
        <button
          type="button"
          className={tab === "home" ? "active" : ""}
          onClick={() => setTab("home")}
        >
          <Home size={19} />
          <span>Home</span>
        </button>
        <button
          type="button"
          className={tab === "navigate" ? "active" : ""}
          onClick={() => setTab("navigate")}
        >
          <Compass size={19} />
          <span>Navigate</span>
        </button>
        <button
          type="button"
          className={tab === "info" ? "active" : ""}
          onClick={() => setTab("info")}
        >
          <Info size={19} />
          <span>Summit Info</span>
        </button>
        <button type="button" onClick={() => setNaviOpen(true)}>
          <MessageCircle size={19} />
          <span>Ask Navi</span>
        </button>
        {!installHidden && (
          <button type="button" className="nav-install-btn" onClick={handleInstallClick}>
            <Download size={19} />
            <span>Install</span>
          </button>
        )}
      </nav>
      )}

      <NaviAssistant
        open={naviOpen}
        onClose={() => setNaviOpen(false)}
        onOpenCampusRoute={(dest, src = "Gate") => startNavigation(src, dest, "campus", true)}
        onOpenFacilityRoute={(src, fac) => openFacilityRoute(src, fac)}
        onOpenExpo2Booth={openExpo2Booth}
      />

      <FeedbackModal
        open={feedbackOpen}
        routeContext={feedbackRouteContext}
        onClose={() => setFeedbackOpen(false)}
      />
    </div>
  );
}
