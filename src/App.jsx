import { useCallback, useEffect, useRef, useState } from "react";
import Backdrop from "./components/Backdrop.jsx";
import Carousel from "./components/Carousel.jsx";
import Reader from "./components/Reader.jsx";
import AskBar from "./components/AskBar.jsx";
import HUD from "./components/HUD.jsx";
import AuthorCard from "./components/AuthorCard.jsx";
import { POSTS } from "./data/posts.js";
import { SITE } from "./config.js";
import { detectTier, saveTier } from "./lib/perf.js";

const initialTier = detectTier();

/** "#/post/<slug>" opens an article, "#/about" opens the author card. */
function parseHash() {
  const h = location.hash;
  const m = h.match(/^#\/post\/([\w-]+)/);
  return {
    post: m ? POSTS.findIndex((p) => p.slug === m[1]) : -1,
    about: h === "#/about",
  };
}

export default function App() {
  const [tier, setTier] = useState(initialTier.tier);
  const [tierReasons, setTierReasons] = useState(initialTier.reasons.join(", "));
  const [tierLocked, setTierLocked] = useState(Boolean(initialTier.locked));
  const start = parseHash();
  const [active, setActive] = useState(Math.max(0, start.post));
  const [reader, setReader] = useState(start.post >= 0 ? { index: start.post, origin: null } : null);
  const [author, setAuthor] = useState(start.about);
  const engineRef = useRef(null);
  const pushed = useRef(false);

  /* Accent colour + liquid pulse whenever the active post changes */
  useEffect(() => {
    const post = POSTS[active];
    document.documentElement.style.setProperty("--accent", post.accentHex);
    engineRef.current?.setAccent(post.accent);
    engineRef.current?.pulse(0.55);
  }, [active]);

  /* Dim the scene behind the reader and author card */
  useEffect(() => {
    engineRef.current?.setDim(reader || author ? 1 : 0);
    document.title = reader
      ? `${POSTS[reader.index].title} — ${SITE.name}`
      : `${SITE.name} — AI systems, emerging-market tech and the future of learning`;
  }, [reader, author]);

  /* Browser back/forward */
  useEffect(() => {
    function onPop() {
      const r = parseHash();
      if (r.post >= 0) {
        setActive(r.post);
        setReader((cur) => (cur && cur.index === r.post ? cur : { index: r.post, origin: null }));
      } else {
        pushed.current = false;
        setReader(null);
      }
      setAuthor(r.about);
    }
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const onProgress = useCallback((p) => engineRef.current?.setScroll(p), []);
  const goTo = useCallback((i) => setActive(i), []);

  const openPost = useCallback((i, origin) => {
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
      history.replaceState(null, "", location.pathname + location.search);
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

  const overlay = Boolean(reader || author);
  const readerPost = reader ? POSTS[reader.index] : null;

  return (
    <>
      <Backdrop tier={tier} locked={tierLocked} engineRef={engineRef} dim={overlay} onDowngrade={onDowngrade} />

      <div inert={overlay ? true : undefined} className="fixed inset-0">
        <HUD
          active={active}
          total={POSTS.length}
          tier={tier}
          tierReasons={tierReasons}
          onToggleTier={toggleTier}
          onAuthor={() => setAuthor(true)}
          onHome={() => setActive(0)}
        />

        <main className="relative h-full w-full">
          <div className="pointer-events-none absolute top-24 left-1/2 z-10 w-[min(90vw,560px)] -translate-x-1/2 text-center sm:top-28">
            <h1 className="sr-only">{SITE.name}</h1>
            <p className="text-xs tracking-[0.22em] text-white/45 uppercase sm:text-[13px]">{SITE.tagline}</p>
          </div>
          <Carousel posts={POSTS} active={active} onChange={goTo} onOpen={openPost} onProgress={onProgress} disabled={overlay} />
        </main>

        <AskBar posts={POSTS} onGoTo={goTo} onOpen={(i) => openPost(i, null)} onAuthor={() => setAuthor(true)} hidden={overlay} />
      </div>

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
      {author && <AuthorCard onClose={() => setAuthor(false)} />}
    </>
  );
}
