import { matchesArticle } from '@/lib/article-search';

document
  .querySelectorAll<HTMLElement>('[data-article-search]')
  .forEach((root) => {
    const input = root.querySelector<HTMLInputElement>('[data-search-input]');
    const form = root.querySelector<HTMLFormElement>('form');
    const clear = root.querySelector<HTMLButtonElement>('[data-search-clear]');
    const status = root.querySelector<HTMLElement>('[data-search-status]');
    const empty = root.querySelector<HTMLElement>('[data-search-empty]');
    const panel = root.querySelector<HTMLElement>('[data-search-panel]');
    if (!input || !form || !clear || !status || !empty || !panel) return;
    const items = Array.from(
      root.querySelectorAll<HTMLElement>('[data-search-text]'),
    );
    const isDialog = root.dataset.mode === 'dialog';

    function filter(updateUrl = false) {
      if (!input || !clear || !status || !empty) return;
      const query = input.value.trim();
      let count = 0;
      for (const item of items) {
        item.hidden = !matchesArticle(item.dataset.searchText || '', query);
        if (!item.hidden) count++;
      }
      clear.hidden = !query;
      empty.hidden = count > 0;
      status.textContent = query
        ? `${count} ${count === 1 ? 'article' : 'articles'} found.`
        : '';
      if (updateUrl && !isDialog) {
        const url = new URL(window.location.href);
        if (query) url.searchParams.set('q', query);
        else url.searchParams.delete('q');
        window.history.replaceState(null, '', url);
      }
    }

    if (!isDialog)
      input.value = (
        new URLSearchParams(window.location.search).get('q') || ''
      ).slice(0, 160);
    filter();
    const fallback = root.querySelector<HTMLElement>('[data-search-fallback]');
    if (fallback) fallback.hidden = true;
    const hint = root.querySelector<HTMLElement>('.keyboard-hint');
    if (hint) hint.hidden = false;
    input.addEventListener('input', () => filter(true));
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      filter(true);
    });
    clear.addEventListener('click', () => {
      input.value = '';
      filter(true);
      input.focus();
    });

    const trigger = root.querySelector<HTMLAnchorElement>('[data-search-open]');
    const dialog =
      typeof HTMLDialogElement !== 'undefined' &&
      panel instanceof HTMLDialogElement
        ? panel
        : null;
    const modalSupported = dialog && typeof dialog.showModal === 'function';
    // Return focus to whatever opened the dialog, such as a link focused before "/".
    let returnFocus: HTMLElement | null = null;
    function open() {
      if (!input) return;
      if (isDialog) {
        if (!modalSupported || !dialog) {
          trigger?.click();
          return;
        }
        if (!dialog.open) {
          const active = document.activeElement;
          returnFocus =
            active instanceof HTMLElement && active !== document.body
              ? active
              : null;
          dialog.showModal();
        }
      }
      input.focus({ preventScroll: !isDialog });
    }

    if (modalSupported && trigger && dialog) {
      trigger.addEventListener('click', (event) => {
        if (
          event.button !== 0 ||
          event.ctrlKey ||
          event.metaKey ||
          event.altKey ||
          event.shiftKey
        )
          return;
        event.preventDefault();
        open();
      });
      root
        .querySelector('[data-search-close]')
        ?.addEventListener('click', () => dialog.close());
      dialog.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && !event.isComposing) {
          event.preventDefault();
          dialog.close();
        }
      });
      dialog.addEventListener('close', () => {
        const target = returnFocus?.isConnected ? returnFocus : trigger;
        returnFocus = null;
        target.focus({ preventScroll: true });
      });
    }
    window.addEventListener('keydown', (event) => {
      if (
        event.key !== '/' ||
        event.defaultPrevented ||
        event.repeat ||
        event.ctrlKey ||
        event.altKey ||
        event.metaKey
      )
        return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          target.closest('input, textarea, select, [role="textbox"]'))
      )
        return;
      if (document.querySelector('dialog[open]')) return;
      event.preventDefault();
      open();
    });
  });
