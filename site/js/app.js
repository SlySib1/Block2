/* Project filtering: native buttons provide Tab/Enter/Space/screen-reader support. */
(() => {
  'use strict';
  const filters = Array.from(document.querySelectorAll('[data-filter]'));
  const projects = Array.from(document.querySelectorAll('[data-category]'));
  const status = document.getElementById('results-status');
  if (!filters.length || !projects.length || !status) return;

  function applyFilter(selected) {
    let visible = 0;
    filters.forEach((button) => {
      const active = button.dataset.filter === selected;
      button.setAttribute('aria-pressed', String(active));
    });
    projects.forEach((project) => {
      const matches = selected === 'all' || project.dataset.category.split(' ').includes(selected);
      project.hidden = !matches;
      if (matches) visible += 1;
    });
    status.textContent = `Hiển thị ${visible} trên ${projects.length} dự án`;
  }

  filters.forEach((button) => {
    button.addEventListener('click', () => applyFilter(button.dataset.filter));
  });
})();
