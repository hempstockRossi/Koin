import { initNavbar } from './components/navbar.js';
import { initModal } from './components/modal.js';

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initModal('#modal-overlay');
});
