import { useCallback, useEffect, useRef, useState } from "react";
import Backdrop from "./components/Backdrop.jsx";
import Carousel from "./components/Carousel.jsx";
import Reader from "./components/Reader.jsx";
import AskBar from "./components/AskBar.jsx";
import HUD from "./components/HUD.jsx";
import Home from "./pages/Home.jsx";
import About from "./pages/About.jsx";
import Album from "./pages/Album.jsx";
import Contact from "./pages/Contact.jsx";
import { POSTS } from "./data/posts.js";
import { SITE } from "./config.js";
import { detectTier, saveTier } from "./lib/perf.js";
import { createInteractions, revealOnScroll } from "./fx/interact.js";

const initialTier = detectTier();
const ROUTES = ["home", "blog", "about", "album", "contact"];
const TITLES = {
  home: `${SITE.author.name} — ${SITE.author.role} | ${SITE.name}`,
  blog: `Blog — ${SITE.name}`,
  about: `About me — ${SITE.name}`,
  album: `Album — ${SITE.name}`,
  contact: `Contact ${SITE.author.name} — ${SITE.name}`,
};

/**
 * Hash routes: #/ (home), #/blog, #/about, #/album, #/contact, #/post/<slug>.
 * Hash routing works on any static host, including GitHub Pages, with no server setup.
 */
function parseHash() {
  const h = location.hash.replace(/^#\/?/, "");
  const post = h.match(/^post\/([\w-]+)/);
  if (post) {
    const i = POSTS.findIndex((p) => p.slug === post[1]);
    if (i >= 0) return { route: "blog", post: i };
  }
  return { route: ROUTES.includes(h) ? h : "home", post: -1 };
}

export default function App() {
  const [tier, setTier] = useState(initialTier.tier);
  const [tierReasons, setTierReasons] = useState(initialTier.reasons.join(", "));
  const [tierLocked, setTierLocked] = useState(Boolean(initialTier.locked));
  const start = parseHash();
  const [route, setRoute] = useState(start.route);
  const [active, setActive] = useState(Math.max(0, start.post));
  const [reader, setReader] = useState(start.post >= 0 ? { index: start.post, origin: null } : null);
  const engineRef = useRef(null);
  const pushed = useRef(false);
  const scroller = useRef(null);
  const [wipe, setWipe] = useState(0);
  const firstRoute = useRef(true);

  /* Custom cursor, magnetic buttons and 3D tilt (all render tiers) */
  useEffect(() => {
    const fx = createInteractions();
    return () => fx.destroy();
  }, []);

  /* Liquid colour wipe between pages (not on first load) */
  useEffect(() => {
    if (firstRoute.current) {
      firstRoute.current = false;
      return;
    }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setWipe((n) => n + 1);
    const t = setTimeout(() => setWipe(0), 1100);
    return () => clearTimeout(t);
  }, [route]);

  /* Sections glide in as they scroll into view */
  const cleanupReveal = useRef(null);
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      cleanupReveal.current = revealOnScroll(scroller.current);
    });
    return () => {
      cancelAnimationFrame(id);
      cleanupReveal.current?.();
    };
  }, [route]);

  /* Accent colour + liquid pulse whenever the active post changes */
  useEffect(() => {
    const post = POSTS[active];
    document.documentElement.style.setProperty("--accent", post.accentHex);
    engineRef.current?.pulse(0.55);
  }, [active]);

  /* Page changes: liquid pulse, dim the scene behind text-heavy pages */
  useEffect(() => {
    engineRef.current?.pulse(0.9);
  }, [route]);
  const dimLevel = reader ? 1 : route === "home" ? 0.75 : route === "blog" ? 0 : 0.9;
  useEffect(() => {
    document.title = reader ? `${POSTS[reader.index].title} — ${SITE.name}` : TITLES[route];
  }, [reader, route]);

  /* Browser back/forward */
  useEffect(() => {
    function onPop() {
      const r = parseHash();
      setRoute(r.route);
      if (r.post >= 0) {
        setActive(r.post);
        setReader((cur) => (cur && cur.index === r.post ? cur : { index: r.post, origin: null }));
      } else {
        pushed.current = false;
        setReader(null);
      }
    }
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const go = useCallback((next) => {
    setReader(null);
    setRoute(next);
    const hash = next === "home" ? "#/" : `#/${next}`;
    if (location.hash !== hash) history.pushState(null, "", hash);
  }, []);

  const onProgress = useCallback((p) => engineRef.current?.setScroll(p), []);
  const glideTo = useCallback((i) => setActive(i), []);

  const openPost = useCallback((i, origin = null) => {
    setRoute("blog");
    setActive(i);
    engineRef.current?.pulse(1);
    setReader({ index: i, origin });
    const hash = `#/post/${POSTS[i].slug}`;
    if (location.hash !== hash) {
      history.pushState(null, "", hash);
      pushed.current = true;
    }
  }, []);

  const closeReader = useCallback(() => {
    setReader(null);
    if (pushed.current) {
      pushed.current = false;
      history.back();
    } else {
      history.replaceState(null, "", "#/blog");
    }
  }, []);

  const nextPost = useCallback((post) => {
    const i = POSTS.indexOf(post);
    setActive(i);
    engineRef.current?.pulse(0.8);
    setReader((cur) => ({ ...cur, index: i }));
    history.replaceState(null, "", `#/post/${post.slug}`);
  }, []);

  const onDowngrade = useCallback((to) => {
    setTier(to);
    setTierReasons("stepped down automatically to keep things smooth");
  }, []);

  function toggleTier() {
    const next = tier === "low" ? "high" : "low";
    saveTier(next);
    setTierLocked(true);
    setTier(next);
    setTierReasons("your choice");
  }

  const readerPost = reader ? POSTS[reader.index] : null;
  const scrollPage = route === "about" || route === "album" || route === "contact";

  return (
    <>
      <Backdrop tier={tier} locked={tierLocked} engineRef={engineRef} dim={Boolean(reader)} dimLevel={dimLevel} accent={POSTS[active].accent} onDowngrade={onDowngrade} />

      <div inert={reader ? true : undefined}>
        <HUD route={route} go={go} active={active} total={POSTS.length} tier={tier} tierReasons={tierReasons} onToggleTier={toggleTier} />

        {route === "home" && (
          <div key="home" className="page-in fixed inset-0">
            <Home go={go} openPost={openPost} />
          </div>
        )}

        {route === "blog" && (
          <div key="blog" className="page-in fixed inset-0">
            <h1 className="sr-only">Blog</h1>
            <Carousel posts={POSTS} active={active} onChange={glideTo} onOpen={openPost} onProgress={onProgress} disabled={Boolean(reader)} />
            <AskBar posts={POSTS} onGoTo={glideTo} onOpen={(i) => openPost(i)} onAuthor={() => go("about")} hidden={Boolean(reader)} />
          </div>
        )}

        {scrollPage && (
          <>
          {/* Fade under the menu so scrolled text never collides with it */}
          <div className="pointer-events-none fixed inset-x-0 top-0 z-30 h-28 bg-gradient-to-b from-[#050508] from-55% to-transparent sm:h-32" aria-hidden="true" />
          <main key={route} ref={scroller} className="page-in reader-scroll fixed inset-0 overflow-y-auto pt-28 pb-24 sm:pt-32">
            {route === "about" && <About go={go} openPost={openPost} />}
            {route === "album" && <Album />}
            {route === "contact" && <Contact />}
          </main>
          </>
        )}
      </div>

      {wipe > 0 && <div key={wipe} className="page-wipe" aria-hidden="true" />}

      {readerPost && (
        <Reader
          key="reader"
          post={readerPost}
          next={POSTS[(reader.index + 1) % POSTS.length]}
          origin={reader.origin}
          onClose={closeReader}
          onNext={nextPost}
        />
      )}
    </>
  );
}
