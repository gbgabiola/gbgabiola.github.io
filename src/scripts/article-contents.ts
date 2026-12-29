document
  .querySelectorAll<HTMLElement>('.article-contents')
  .forEach((contents) => {
    const entries = Array.from(
      contents.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'),
    ).flatMap((link) => {
      const heading = document.getElementById(
        decodeURIComponent(link.hash.slice(1)),
      );
      return heading ? [{ link, heading }] : [];
    });
    if (!entries.length) return;

    const desktop = window.matchMedia('(min-width: 1240px)');
    let active: HTMLAnchorElement | undefined;
    let frame = 0;
    let observer: IntersectionObserver | undefined;

    function update() {
      frame = 0;
      let current: HTMLAnchorElement | undefined;
      if (desktop.matches) {
        const offset =
          Number.parseFloat(
            getComputedStyle(entries[0].heading).scrollMarginTop,
          ) || 0;
        current = entries[0].link;
        for (const { link, heading } of entries) {
          if (heading.getBoundingClientRect().top > offset + 1) break;
          current = link;
        }
        // Short final sections may never reach the heading activation line.
        if (
          window.scrollY > 0 &&
          Math.ceil(window.scrollY + window.innerHeight) >=
            document.documentElement.scrollHeight
        ) {
          current = entries.at(-1)?.link;
        }
      }
      if (current === active) return;
      active?.removeAttribute('aria-current');
      current?.setAttribute('aria-current', 'location');
      active = current;
    }

    function scheduleUpdate() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    function observe() {
      observer?.disconnect();
      if (desktop.matches && 'IntersectionObserver' in window) {
        const offset =
          Number.parseFloat(
            getComputedStyle(entries[0].heading).scrollMarginTop,
          ) || 0;
        observer = new IntersectionObserver(scheduleUpdate, {
          rootMargin: `-${offset}px 0px 0px 0px`,
        });
        entries.forEach(({ heading }) => observer?.observe(heading));
      }
      scheduleUpdate();
    }

    // Observe headings, and account for long sections or jumps past the viewport.
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', observe);
    window.addEventListener('hashchange', scheduleUpdate);
    window.addEventListener('pageshow', scheduleUpdate);
    desktop.addEventListener('change', observe);
    observe();
  });
