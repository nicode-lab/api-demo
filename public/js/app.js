'use strict';

const API_BASE = 'http://localhost:3000';

/**
 * Escapa texto para evitar inyección de HTML al renderizar datos de la API.
 * @param {unknown} value
 * @returns {string}
 */
function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Obtiene un recurso JSON desde la API. Lanza error si la respuesta no es 2xx.
 * @param {string} path
 * @returns {Promise<any>}
 */
async function fetchJson(path) {
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  return res.json();
}

/**
 * Muestra un mensaje de estado/error en una sección.
 * @param {HTMLElement} statusEl
 * @param {string} message
 * @param {boolean} isError
 */
function setStatus(statusEl, message, isError) {
  if (!statusEl) return;
  statusEl.textContent = message;
  statusEl.classList.toggle('error', Boolean(isError));
  statusEl.classList.remove('hidden');
}

/** Carga y renderiza la lista de usuarios. */
async function loadUsers() {
  const statusEl = document.getElementById('users-status');
  const listEl = document.getElementById('users-list');
  try {
    const users = await fetchJson('/users');
    listEl.innerHTML = (users || [])
      .map(
        (u) =>
          `<li><span class="item-name">${escapeHtml(u.name)}</span>` +
          `<span class="item-meta">${escapeHtml(u.email)}</span></li>`
      )
      .join('');
    if (!users || users.length === 0) {
      setStatus(statusEl, 'No hay usuarios para mostrar.', false);
    } else {
      statusEl.classList.add('hidden');
    }
  } catch (err) {
    listEl.innerHTML = '';
    setStatus(statusEl, 'No se pudo conectar con la API (usuarios).', true);
  }
}

/** Carga y renderiza la lista de productos. */
async function loadProducts() {
  const statusEl = document.getElementById('products-status');
  const listEl = document.getElementById('products-list');
  try {
    const products = await fetchJson('/products');
    listEl.innerHTML = (products || [])
      .map(
        (p) =>
          `<li><span class="item-name">${escapeHtml(p.name)}</span>` +
          `<span class="item-meta price">$${escapeHtml(p.price)}</span></li>`
      )
      .join('');
    if (!products || products.length === 0) {
      setStatus(statusEl, 'No hay productos para mostrar.', false);
    } else {
      statusEl.classList.add('hidden');
    }
  } catch (err) {
    listEl.innerHTML = '';
    setStatus(statusEl, 'No se pudo conectar con la API (productos).', true);
  }
}

// Cada sección carga de forma independiente: si una falla, la otra sigue.
document.addEventListener('DOMContentLoaded', () => {
  loadUsers();
  loadProducts();
});
