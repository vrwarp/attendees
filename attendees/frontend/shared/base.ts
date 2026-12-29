/**
 * Shared base module for Attendees frontend applications.
 * Sets client timezone cookie for backend detection and highlights active navbar navigation link.
 */

export const initBase = (): void => {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }

  // Detect and set client timezone cookie for Django backend
  try {
    const timeZoneName = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (timeZoneName) {
      document.cookie = 'timezone=' + encodeURIComponent(timeZoneName) + ';SameSite=Lax; path=/';
    }
  } catch (e) {
    console.warn('Failed to detect client timezone:', e);
  }

  // Synchronize Light/Dark/System color scheme with <meta name="color-scheme"> and Bootstrap 5.3 data-bs-theme
  const resolveTheme = (stored: string | null): 'light' | 'dark' => {
    if (stored === 'light' || stored === 'dark') return stored;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  };

  const applyColorScheme = (stored: string | null): void => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
    if (meta) meta.content = stored === 'light' || stored === 'dark' ? stored : 'light dark';
    const resolved = resolveTheme(stored);
    document.documentElement.setAttribute('data-bs-theme', resolved);
    const btn = document.getElementById('ds-theme-toggle');
    if (btn) {
      const next = resolved === 'dark' ? 'light' : 'dark';
      btn.setAttribute('aria-label', `Switch to ${next} theme`);
      btn.setAttribute('aria-pressed', String(resolved === 'dark'));
      const icon = btn.querySelector('[data-theme-icon]');
      const label = btn.querySelector('[data-theme-label]');
      if (icon) icon.textContent = resolved === 'dark' ? '☀' : '☾';
      if (label) label.textContent = resolved === 'dark' ? 'Light' : 'Dark';
    }
  };

  const initThemeToggle = (): void => {
    let stored: string | null = null;
    try {
      stored = localStorage.getItem('color-scheme');
    } catch {
      stored = null;
    }
    applyColorScheme(stored);

    const btn = document.getElementById('ds-theme-toggle');
    if (btn && !btn.dataset.bound) {
      btn.dataset.bound = '1';
      btn.addEventListener('click', () => {
        let currentStored: string | null = null;
        try {
          currentStored = localStorage.getItem('color-scheme');
        } catch {
          currentStored = null;
        }
        const rendered = resolveTheme(currentStored);
        const target = rendered === 'dark' ? 'light' : 'dark';
        const system =
          window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        try {
          if (target === system) {
            localStorage.removeItem('color-scheme');
            applyColorScheme(null);
          } else {
            localStorage.setItem('color-scheme', target);
            applyColorScheme(target);
          }
        } catch {
          applyColorScheme(target);
        }
      });
    }

    window.addEventListener('storage', (e) => {
      if (e.key === 'color-scheme') applyColorScheme(e.newValue);
    });

    if (window.matchMedia) {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
        try {
          applyColorScheme(localStorage.getItem('color-scheme'));
        } catch {
          applyColorScheme(null);
        }
      });
    }
  };

  // Highlight active navbar menu item based on current URL
  const highlightActiveNavbar = () => {
    try {
      const currentPath = location.pathname + location.search;
      const currentMenuItem = document.querySelector(`a[href="${currentPath}"]`);
      if (currentMenuItem) {
        currentMenuItem.classList.add('active');
        currentMenuItem.setAttribute('aria-current', 'page');
        const navItem = currentMenuItem.closest('li.nav-item');
        if (navItem) {
          const navLink = navItem.querySelector('a.nav-link');
          if (navLink) {
            navLink.classList.add('active');
            navLink.setAttribute('aria-current', 'page');
          }
        }
      }
    } catch (e) {
      console.warn('Failed to highlight active navbar item:', e);
    }
  };

  // Collapsible desktop sidebar + mobile slide-out drawer
  const initSidebarShell = (): void => {
    const toggle = document.getElementById('ds-nav-toggle');
    const backdrop = document.getElementById('ds-sidebar-backdrop');
    if (!toggle || toggle.dataset.bound) return;
    toggle.dataset.bound = '1';

    const isDesktop = () => window.matchMedia('(min-width: 992px)').matches;
    try {
      if (isDesktop() && localStorage.getItem('ds-sidebar-collapsed') === '1') {
        document.body.classList.add('ds-sidebar-collapsed');
        toggle.setAttribute('aria-expanded', 'false');
      }
    } catch {
      // Ignore storage errors
    }

    const closeDrawer = () => {
      document.body.classList.remove('ds-drawer-open');
      toggle.setAttribute('aria-expanded', 'false');
    };

    toggle.addEventListener('click', () => {
      if (isDesktop()) {
        const collapsed = document.body.classList.toggle('ds-sidebar-collapsed');
        toggle.setAttribute('aria-expanded', String(!collapsed));
        try {
          localStorage.setItem('ds-sidebar-collapsed', collapsed ? '1' : '0');
        } catch {}
      } else {
        const open = document.body.classList.toggle('ds-drawer-open');
        toggle.setAttribute('aria-expanded', String(open));
      }
    });

    backdrop?.addEventListener('click', closeDrawer);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && document.body.classList.contains('ds-drawer-open')) {
        closeDrawer();
      }
    });
  };

  const onReady = () => {
    initThemeToggle();
    initSidebarShell();
    highlightActiveNavbar();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', onReady);
  } else {
    onReady();
  }
};

// Auto-initialize when imported in browser environment
initBase();
