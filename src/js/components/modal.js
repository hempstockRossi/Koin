import { $ } from '../utils/helpers.js';

export function initModal(overlaySelector) {
  const overlay = $(overlaySelector);
  if (!overlay) return;

  const closeBtn = overlay.querySelector('.modal-close');

  function open() {
    overlay.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function close() {
    overlay.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  closeBtn?.addEventListener('click', close);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
  });

  return { open, close };
}
