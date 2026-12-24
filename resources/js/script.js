/* Each page includes the same links, so navigation also works without JavaScript. */
const header = document.querySelector('.site-header');

// A cached pre-redesign page can request this script with the old navbar.
// Fetch the current HTML once, preserving the user's path and any fragment.
if (!header && document.querySelector('nav .top-nav') && /^https?:$/.test(location.protocol)) {
    const fresh = new URL(location.href);
    if (!fresh.searchParams.has('nav')) {
        fresh.searchParams.set('nav', '2');
        location.replace(fresh.href);
    }
}

if (header) {
    const menu = header.querySelector('.menu-toggle');

    function setMenu(open) {
        menu.setAttribute('aria-expanded', String(open));
        menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }

    menu.hidden = false;
    menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('click', event => {
        if (!menu.contains(event.target)) setMenu(false);
    });
    document.addEventListener('focusin', event => {
        if (!header.contains(event.target)) setMenu(false);
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
            setMenu(false);
            menu.focus();
        }
    });
    window.matchMedia('(max-width: 990px)').addEventListener('change', () => setMenu(false));
    window.addEventListener('pageshow', () => setMenu(false));
}

// Bookmarks from the original single-page site.
function followSectionLink() {
    if (document.getElementById('home')) {
        const destinations = {
            '#projects': 'projects.html',
            '#current-projects': 'projects.html',
            '#past-projects': 'projects.html#past-projects',
            '#team': 'leadership.html',
            '#leadership': 'leadership.html',
            '#leadership-title': 'leadership.html',
            '#contact': 'contact.html',
            '#members': 'team_members.html?nav=2',
            '#sponsors': 'sponsors.html'
        };
        const destination = destinations[location.hash];
        if (destination) location.replace(destination);
    }

    const archive = document.getElementById('past-projects');
    if (archive && location.hash === '#past-projects') {
        archive.open = true;
        archive.scrollIntoView({ behavior: 'instant' });
    }
}
followSectionLink();
window.addEventListener('hashchange', followSectionLink);

// Retain the homepage entrance effect without making content depend on it.
if ('IntersectionObserver' in window && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
            if (entry.isIntersecting) {
                entry.target.classList.add('animated', 'fadeInRight');
                observer.unobserve(entry.target);
            }
        }
    }, { rootMargin: '0px 0px -20% 0px' });
    document.querySelectorAll('.js--wp-1, .js--wp-2').forEach(element => observer.observe(element));
}

// Role descriptions on the Join page.
for (const role of ['general', 'electronics']) {
    const button = document.getElementById('btn-' + role);
    if (!button) continue;
    const modal = document.getElementById(role + '-member');
    const close = () => { modal.style.display = 'none'; };
    button.addEventListener('click', () => { modal.style.display = 'block'; });
    modal.querySelector('.close').addEventListener('click', close);
    modal.addEventListener('click', event => {
        if (event.target === modal) close();
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') close();
    });
}
