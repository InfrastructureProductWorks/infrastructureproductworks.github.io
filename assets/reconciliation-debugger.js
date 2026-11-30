/* Progressive-enhancement tab switcher for the Two-Audience Reconciliation Debugger preview. */
(function () {
  var roots = document.querySelectorAll('[data-debugger-preview]');
  if (!roots.length) return;

  roots.forEach(function (root) {
    var tabs = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));
    var panels = Array.prototype.slice.call(root.querySelectorAll('[role="tabpanel"]'));
    if (!tabs.length || !panels.length) return;

    function activate(targetId, moveFocus) {
      tabs.forEach(function (tab) {
        var isActive = tab.getAttribute('aria-controls') === targetId;
        tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
        tab.tabIndex = isActive ? 0 : -1;
        if (isActive && moveFocus) {
          tab.focus();
        }
      });
      panels.forEach(function (panel) {
        var isActive = panel.id === targetId;
        panel.hidden = !isActive;
      });
    }

    tabs.forEach(function (tab, index) {
      tab.addEventListener('click', function () {
        activate(tab.getAttribute('aria-controls'), false);
      });
      tab.addEventListener('keydown', function (event) {
        var nextIndex = null;
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
          nextIndex = (index + 1) % tabs.length;
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
          nextIndex = (index - 1 + tabs.length) % tabs.length;
        } else if (event.key === 'Home') {
          nextIndex = 0;
        } else if (event.key === 'End') {
          nextIndex = tabs.length - 1;
        }
        if (nextIndex !== null) {
          event.preventDefault();
          activate(tabs[nextIndex].getAttribute('aria-controls'), true);
        }
      });
    });

    var triggers = root.querySelectorAll('[data-debugger-switch]');
    triggers.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var targetId = btn.getAttribute('data-debugger-switch');
        if (targetId) {
          activate(targetId, true);
        }
      });
    });

    var initial = tabs.find(function (t) {
      return t.getAttribute('aria-selected') === 'true';
    }) || tabs[0];
    activate(initial.getAttribute('aria-controls'), false);
  });
})();
