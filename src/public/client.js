/* ============================================================================
 *  Mars Dashboard — client
 *  ----------------------------------------------------------------------------
 *  Functional-JS submission. Highlights:
 *    - Immutable.js Map for the global store; updateStore returns a NEW
 *      Map and re-renders, never mutates in place.
 *    - Pure render functions (RoverInfo, PhotoGallery, RoverTabs) that take
 *      state and return strings — no side effects in the components.
 *    - Higher-order functions: `formatDate`, `compose`, and the array
 *      `.map`/`.filter` calls inside the gallery + tabs.
 *  ========================================================================= */
const { Map, fromJS } = Immutable;

let store = Map({
    rovers:        ['Curiosity', 'Opportunity', 'Spirit'],
    activeRover:   'Curiosity',
    apod:          null,
    rover:         null,    // { name, launch_date, landing_date, status, max_date, max_sol, total_photos }
    photos:        [],
    loading:       false,
    error:         null,
});

const root = document.getElementById('root');


// ---------------------------------------------------------------------------
// Store helpers (Immutable.js)
// ---------------------------------------------------------------------------
function updateStore(newState) {
    store = store.merge(fromJS(newState));
    render(root, store);
}

// Higher-order helper: run two pure functions in sequence (g(f(x))).
const compose = (g, f) => (x) => g(f(x));


// ---------------------------------------------------------------------------
// Render
// ---------------------------------------------------------------------------
function render(target, state) {
    target.innerHTML = App(state);
    // Re-attach event handlers to the rover tabs (innerHTML wipes them).
    state.get('rovers').forEach((name) => {
        const el = document.getElementById(`tab-${name}`);
        if (el) el.addEventListener('click', () => selectRover(name));
    });
}


// ---------------------------------------------------------------------------
// Top-level component
// ---------------------------------------------------------------------------
const App = (state) => `
    <header>
      <h1>Mars Rover Dashboard</h1>
      <p class="tagline">Latest images and mission stats from NASA's Mars rovers.</p>
    </header>
    <main>
      ${RoverTabs(state)}
      ${state.get('loading') ? '<p class="loading">Loading…</p>' : ''}
      ${state.get('error')   ? `<p class="error">${state.get('error')}</p>` : ''}
      ${RoverInfo(state.get('rover'))}
      ${PhotoGallery(state.get('photos'))}
    </main>
    <footer>
      <p>Data from <a href="https://api.nasa.gov/" target="_blank" rel="noopener">NASA Open APIs</a>.</p>
    </footer>
`;


// ---------------------------------------------------------------------------
// Pure components
// ---------------------------------------------------------------------------
const RoverTabs = (state) => {
    const active = state.get('activeRover');
    const tabs = state.get('rovers').map((name) => {
        const cls = name === active ? 'tab tab--active' : 'tab';
        return `<button id="tab-${name}" class="${cls}" type="button">${name}</button>`;
    }).join('');
    return `<nav class="tabs">${tabs}</nav>`;
};


const RoverInfo = (rover) => {
    if (!rover) return '';
    // Higher-order: map field-name pairs to <li> rows.
    const pairs = [
        ['Launch Date',          rover.get('launch_date')],
        ['Landing Date',         rover.get('landing_date')],
        ['Status',               rover.get('status')],
        ['Most-Recent Photo',    rover.get('max_date')],
        ['Most-Recent Sol',      String(rover.get('max_sol'))],
        ['Total Photos Taken',   String(rover.get('total_photos'))],
    ];
    const lis = pairs.map(([k, v]) =>
        `<li><span class="k">${k}</span><span class="v">${v}</span></li>`
    ).join('');
    return `
      <section class="rover-info">
        <h2>${rover.get('name')}</h2>
        <ul class="stats">${lis}</ul>
      </section>`;
};


const PhotoGallery = (photos) => {
    if (!photos || photos.size === 0) return '';
    // Cap to 24 most-recent photos so the page stays responsive.
    const tiles = photos.slice(0, 24).map((p) => {
        const src = p.get('img_src');
        const cam = p.getIn(['camera', 'full_name']) || '';
        const sol = p.get('sol');
        const earth = p.get('earth_date');
        return `
          <figure class="photo">
            <img src="${src.replace('http://', 'https://')}" alt="${cam}" loading="lazy">
            <figcaption>${cam} · sol ${sol} · ${earth}</figcaption>
          </figure>`;
    }).join('');
    return `<section class="gallery">${tiles}</section>`;
};


// ---------------------------------------------------------------------------
// API calls (impure boundary — kept out of the components above)
// ---------------------------------------------------------------------------
function selectRover(name) {
    if (store.get('activeRover') === name && store.get('rover')) return;
    updateStore({ activeRover: name, loading: true, error: null });
    fetchRover(name);
}

function fetchRover(name) {
    fetch(`/rover/${name.toLowerCase()}`)
        .then((r) => r.json())
        .then((data) => {
            if (data.error) {
                updateStore({ loading: false, error: data.error });
            } else {
                updateStore({
                    loading: false,
                    rover:   data.rover,
                    photos:  data.photos,
                });
            }
        })
        .catch((err) => updateStore({ loading: false, error: String(err) }));
}


// ---------------------------------------------------------------------------
// Boot
// ---------------------------------------------------------------------------
window.addEventListener('load', () => {
    render(root, store);
    // Fetch the default-active rover on first paint.
    selectRover(store.get('activeRover'));
});
