/* One shared IntersectionObserver for every reveal on the page.
   It never reads layout on the main thread (no forced reflows). */

type Cb = () => void;
const callbacks = new Map<Element, Cb>();
let io: IntersectionObserver | null = null;

export function observeOnce(el: Element, cb: Cb) {
  if (typeof IntersectionObserver === "undefined") {
    cb();
    return () => {};
  }
  io ??= new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const fn = callbacks.get(e.target);
        callbacks.delete(e.target);
        io!.unobserve(e.target);
        fn?.();
      }
    },
    { rootMargin: "0px 0px -12% 0px", threshold: 0 },
  );
  callbacks.set(el, cb);
  io.observe(el);
  return () => {
    callbacks.delete(el);
    io?.unobserve(el);
  };
}
