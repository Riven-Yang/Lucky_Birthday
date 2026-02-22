/* ===== Lucky Birthday — App Core ===== */
(() => {
  const App = window.App || (window.App = {});

  App.utils = {
    $: (selector, root = document) => root.querySelector(selector),
    $$: (selector, root = document) => Array.from(root.querySelectorAll(selector))
  };
})();
