const app = document.querySelector('#app')

const shores = [
  'Macajalar Bay',
  'Puerto Coast',
  'Opol Coastline',
  'Tagoloan Coastal Waters',
  'El Salvador Coastline',
]

const days = [
  { day: 'Today', date: 'May 21', icon: '☀️', temp: '31°', low: '26°', label: 'Clear skies', wind: '12 km/h', wave: '0.8 m', rain: '10%' },
  { day: 'Thu', date: 'May 22', icon: '🌤️', temp: '30°', low: '25°', label: 'Partly cloudy', wind: '15 km/h', wave: '1.1 m', rain: '20%' },
  { day: 'Fri', date: 'May 23', icon: '🌦️', temp: '29°', low: '25°', label: 'Light showers', wind: '19 km/h', wave: '1.4 m', rain: '55%' },
  { day: 'Sat', date: 'May 24', icon: '⛈️', temp: '28°', low: '24°', label: 'Thunderstorms', wind: '28 km/h', wave: '2.2 m', rain: '80%' },
  { day: 'Sun', date: 'May 25', icon: '🌧️', temp: '28°', low: '25°', label: 'Rainy', wind: '23 km/h', wave: '1.8 m', rain: '70%' },
]

const advisories = [
  { level: 'warning', title: 'Strong wind advisory', area: 'Macajalar Bay outer waters', time: 'Updated 18 minutes ago', body: 'Northeast winds may reach 25–35 km/h this afternoon. Small fishing boats are advised to remain near shore.' },
  { level: 'watch', title: 'Moderate wave conditions', area: 'Cagayan de Oro coastal waters', time: 'Valid until 6:00 PM', body: 'Waves may build from 1.2 to 1.8 meters. Wear life vests and avoid overloading your vessel.' },
  { level: 'safe', title: 'Clear visibility', area: 'Balubal to Opol coastline', time: 'Valid until 11:00 AM', body: 'Visibility is expected to remain above 10 kilometers with no fog reported.' },
]

const state = {
  loggedIn: sessionStorage.getItem('bantay-user') === 'yes',
  name: sessionStorage.getItem('bantay-name') || 'Juan Dela Cruz',
  view: 'dashboard',
  selectedDay: 0,
  advisoryFilter: 'all',
}

// "maria.santos@example.com" -> "Maria Santos"
function nameFromEmail(email) {
  return email.split('@')[0]
    .replace(/[^a-zA-Z0-9._-]/g, '')
    .split(/[._-]+/).filter(Boolean)
    .map(word => word[0].toUpperCase() + word.slice(1)).join(' ') || 'Fisher'
}

function initials(name) {
  const parts = name.trim().split(/\s+/)
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase()
}

function icon(name, size = 20) {
  const paths = {
    anchor: '<circle cx="12" cy="5" r="2"/><path d="M12 7v12M5 12H2a10 10 0 0 0 20 0h-3M7 12h10"/>',
    home: '<path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10M9 20v-6h6v6"/>',
    cloud: '<path d="M16 16H6a4 4 0 1 1 1-7.87A6 6 0 0 1 18.5 10 3 3 0 0 1 16 16Z"/><path d="m8 20 1-2m4 2 1-2"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
    route: '<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h3a3 3 0 0 0 3-3V8a3 3 0 0 1 3-3"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/>',
    pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2"/>',
    wind: '<path d="M3 8h10a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h6"/>',
    wave: '<path d="M2 9c3 0 3-2 6-2s3 2 6 2 3-2 6-2M2 14c3 0 3-2 6-2s3 2 6 2 3-2 6-2M2 19c3 0 3-2 6-2s3 2 6 2 3-2 6-2"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4m8-4v4M3 10h18"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    alert: '<path d="M12 3 2 21h20L12 3Z"/><path d="M12 9v5m0 3h.01"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5m5 5H9"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    arrow: '<path d="M5 12h14m-5-5 5 5-5 5"/>',
    eye: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/>',
  }
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[name] || ''}</svg>`
}

function logo(dark = false) {
  return `<div class="logo ${dark ? 'logo-dark' : ''}"><span>${icon('anchor', 23)}</span><div><strong>BantayDagat</strong><small>Weather & Sea Advisory</small></div></div>`
}

function fish(className) {
  return `<svg class="${className}" viewBox="0 0 100 55"><path d="M13 28C25 5 64 7 77 25c8-8 15-9 17-6 2 4 2 16 0 20-3 4-11 1-18-6C60 50 25 49 13 28Z"/><circle cx="29" cy="25" r="2.5"/><path d="M38 17c4 7 4 15 0 22"/></svg>`
}

function seaDecor() {
  return `<div class="sea-decor" aria-hidden="true">
    ${fish('swim-fish fish-one')}${fish('swim-fish fish-two')}${fish('swim-fish fish-three')}${fish('swim-fish fish-four')}${fish('swim-fish fish-five')}
    <i class="bubble bubble-one"></i><i class="bubble bubble-two"></i><i class="bubble bubble-three"></i><i class="bubble bubble-four"></i><i class="bubble bubble-five"></i><i class="bubble bubble-six"></i>
  </div>`
}

function deepSeaGlass() {
  return `<div class="deep-sea-glass" aria-hidden="true"><div class="sea-glass-layer sea-glass-one"></div><div class="sea-glass-layer sea-glass-two"></div><div class="sea-glass-layer sea-glass-three"></div><div class="sea-glass-layer sea-glass-four"></div></div>`
}

function liquidCyan() {
  return `<div class="liquid-cyan" aria-hidden="true"><div class="liquid-layer liquid-layer-one"></div><div class="liquid-layer liquid-layer-two"></div><div class="liquid-layer liquid-layer-three"></div><div class="liquid-layer liquid-layer-four"></div></div>`
}

function pageHeading(eyebrow, title, text) {
  return `<div class="page-heading"><div><p class="eyebrow">${eyebrow}</p><h1>${title}</h1><p>${text}</p></div></div>`
}

function loginView() {
  return `<main class="login-page">
    ${seaDecor()}
    <section class="login-brand">
      ${logo(true)}
      <div class="hero-copy"><p class="eyebrow light">SAFER WATERS, BETTER DAYS</p><h1>Know the sea<br>before you sail.</h1><p>Local weather, trusted coastal advisories, and safer trip planning—built for our fishing communities.</p></div>
      <div class="sea-art" aria-hidden="true"><div class="sun"></div><div class="boat"><i></i><b></b></div><div class="wave-lines"></div></div>
    </section>
    <section class="login-panel">
      <form class="login-card" id="login-form" novalidate>
        <div class="mobile-logo">${logo()}</div>
        <p class="eyebrow">WELCOME BACK</p><h2>Sign in to your account</h2><p class="muted">Get the latest conditions before heading out.</p>
        <label>Email address<input id="email" type="email" inputmode="email" autocomplete="email" placeholder="e.g. juan.delacruz@example.com"></label>
        <label>Password<input id="password" type="password" autocomplete="current-password" placeholder="Enter your password"></label>
        <div id="login-error"></div>
        <button class="primary-btn" type="submit">Sign in ${icon('arrow')}</button>
        <button class="text-btn" id="forgot-password" type="button">Forgot your Password?</button>
        <div class="login-help">${icon('shield')}<span><strong>Need an account?</strong><br>Register at your local fisheries office.</span></div>
      </form>
    </section>
  </main>`
}

const navItems = [
  ['dashboard', 'Dashboard', 'home'],
  ['forecast', 'Forecast', 'cloud'],
  ['advisories', 'Advisories', 'shield'],
  ['trip', 'Plan a trip', 'route'],
]

function shell() {
  const nav = navItems.map(([id, label, iconName]) => `<button data-view="${id}" class="${state.view === id ? 'active' : ''}">${icon(iconName)}<span>${label}</span>${id === 'advisories' ? '<i>2</i>' : ''}</button>`).join('')
  const mobileNav = navItems.map(([id, label, iconName]) => `<button data-view="${id}" class="${state.view === id ? 'active' : ''}">${icon(iconName)}<small>${label}</small></button>`).join('')
  return `<div class="app-shell">
    <aside class="sidebar">${deepSeaGlass()}<div class="sidebar-sea">${fish('sidebar-fish sidebar-fish-one')}${fish('sidebar-fish sidebar-fish-two')}<i></i><i></i><i></i><i></i></div>
      <div class="sidebar-top">${logo(true)}<button class="icon-btn close-menu" aria-label="Close menu">${icon('close')}</button></div>
      <nav aria-label="Main navigation">${nav}</nav>
      <div class="help-card">${icon('shield', 26)}<strong>Emergency at sea?</strong><span>Coast Guard District Northern Mindanao</span><a href="tel:+639674380918">+63 967 438 0918</a><span>MRSC Cagayan de Oro</span><a href="tel:+63882316634">(088) 231-6634</a></div>
      <button class="logout">${icon('logout')} Sign out</button>
    </aside>
    <button class="backdrop" aria-label="Close navigation"></button>
    <div class="main-wrap">${liquidCyan()}${seaDecor()}
      <header class="topbar"><button class="icon-btn menu-btn" aria-label="Open menu">${icon('menu')}</button><div class="mobile-top-logo">${logo()}</div><div class="location">${icon('pin')}<span><small>YOUR LOCATION</small><strong>Cagayan de Oro</strong></span></div><div class="header-actions"><button class="notification" aria-label="Notifications">${icon('bell')}<i></i></button><span class="avatar">${initials(state.name)}</span><div class="profile"><strong>${state.name}</strong><small>Registered Fisher</small></div></div></header>
      <main class="content">${renderPage()}</main>
      <nav class="bottom-nav" aria-label="Mobile navigation">${mobileNav}</nav>
    </div>
  </div>`
}

function dashboardPage() {
  const options = shores.map(shore => `<option>${shore}</option>`).join('')
  return `${pageHeading('TUESDAY, MAY 21', `Maayong buntag, ${state.name.split(' ')[0]}!`, 'Conditions are looking good for coastal fishing this morning.')}
    <section class="status-banner"><span class="status-icon">${icon('check', 28)}</span><div><p class="eyebrow">CURRENT SEA STATUS</p><h2>Safe to sail near shore</h2><p>Conditions may change after 2:00 PM. Check advisories before leaving.</p></div><button data-view="advisories">View advisory ${icon('arrow')}</button></section>
    <div class="dashboard-grid">
      <section class="weather-card"><div class="card-title"><div><p class="eyebrow">CURRENT WEATHER</p><select aria-label="Select coastal area" class="shore-select">${options}</select></div><span>Updated 6:42 AM</span></div>
        <div class="current-weather"><div class="weather-symbol"><div class="sun-small"></div><div class="cloud-small"></div></div><div><strong>30°</strong><span>Feels like 33°</span></div><div class="weather-label"><strong>Mostly sunny</strong><span>Clear visibility</span></div></div>
        <div class="metrics"><div>${icon('wind')}<span>Wind<strong>12 km/h</strong><small>NE</small></span></div><div>${icon('wave')}<span>Waves<strong>0.8 m</strong><small>Low</small></span></div><div>${icon('eye')}<span>Visibility<strong>10+ km</strong><small>Clear</small></span></div></div>
        <button class="card-link" data-view="forecast">View full forecast ${icon('arrow')}</button>
      </section>
      <section class="tide-card"><div class="card-title"><div><p class="eyebrow">TODAY'S TIDE</p><h3>Cagayan de Oro</h3></div>${icon('wave')}</div><div class="tide-graph"><svg viewBox="0 0 500 130" preserveAspectRatio="none"><path d="M0 90 C80 90 90 20 180 22 S290 112 370 92 S440 35 500 38" fill="none" stroke="#19b5b1" stroke-width="4"/></svg></div><div class="tide-times"><span><small>LOW TIDE</small><strong>2:16 AM</strong><em>0.3 m</em></span><span><small>HIGH TIDE</small><strong>8:42 AM</strong><em>1.6 m</em></span><span><small>LOW TIDE</small><strong>3:04 PM</strong><em>0.4 m</em></span></div></section>
    </div>
    <section class="quick-section"><div class="section-heading"><div><p class="eyebrow">PLAN AHEAD</p><h2>What do you need?</h2></div></div><div class="quick-grid">
      <button data-view="forecast"><span class="quick-icon blue">${icon('cloud')}</span><div><strong>5-day forecast</strong><small>Check wind, waves & rain</small></div>${icon('arrow')}</button>
      <button data-view="advisories"><span class="quick-icon amber">${icon('shield')}</span><div><strong>Safety advisories</strong><small>2 active notices nearby</small></div>${icon('arrow')}</button>
      <button data-view="trip"><span class="quick-icon green">${icon('route')}</span><div><strong>Plan a fishing trip</strong><small>Find the safest time to go</small></div>${icon('arrow')}</button>
    </div></section>`
}

function forecastPage() {
  const selected = days[state.selectedDay]
  return `${pageHeading('MARINE FORECAST', 'Weather & sea conditions', 'A 5-day outlook for Cagayan de Oro coastal waters.')}
    <div class="forecast-strip">${days.map((day, index) => `<button class="day-btn ${index === state.selectedDay ? 'selected' : ''}" data-day="${index}"><span>${day.day}</span><small>${day.date}</small><b>${day.icon}</b><strong>${day.temp}</strong><em>${day.low}</em></button>`).join('')}</div>
    <section class="forecast-detail"><div class="forecast-main"><p class="eyebrow">${selected.day.toUpperCase()} · ${selected.date.toUpperCase()}</p><div class="big-condition"><span>${selected.icon}</span><div><strong>${selected.temp}</strong><small>${selected.label}</small></div></div><p>Morning conditions are expected to be calm. Wind and waves may strengthen later in the afternoon.</p></div>
      <div class="detail-metrics"><div>${icon('wind')}<span>Wind speed<strong>${selected.wind}</strong><small>Northeast</small></span></div><div>${icon('wave')}<span>Wave height<strong>${selected.wave}</strong><small>Calm to moderate</small></span></div><div>${icon('cloud')}<span>Chance of rain<strong>${selected.rain}</strong><small>Afternoon</small></span></div><div>${icon('clock')}<span>Next high tide<strong>8:42 AM</strong><small>1.6 meters</small></span></div></div>
    </section>
    <section class="hourly"><div class="section-heading"><div><p class="eyebrow">HOURLY OUTLOOK</p><h2>Best time to sail</h2></div><span class="safe-pill">${icon('check')} Recommended: 5 AM – 11 AM</span></div><div class="hour-row">${['5 AM','8 AM','11 AM','2 PM','5 PM'].map((time, i) => `<div class="${i < 3 ? 'safe-hour' : ''}"><span>${time}</span><b>${i < 2 ? '☀️' : i === 2 ? '🌤️' : '🌦️'}</b><strong>${27 + i}°</strong><small>${icon('wind',14)}${10 + i * 3} km/h</small></div>`).join('')}</div></section>`
}

function advisoriesPage() {
  const list = state.advisoryFilter === 'active' ? advisories.slice(0, 2) : state.advisoryFilter === 'safety' ? advisories.slice(1) : advisories
  return `${pageHeading('STAY INFORMED', 'Advisories & safety', 'Official updates for coastal waters near your location.')}
    <div class="advisory-summary"><span>${icon('alert',26)}</span><div><p class="eyebrow">2 ACTIVE ADVISORIES</p><h2>Use extra caution this afternoon</h2><p>Conditions are safe now, but stronger wind and waves are expected after 2:00 PM.</p></div></div>
    <div class="filter-tabs">${['all','active','safety'].map(filter => `<button data-filter="${filter}" class="${state.advisoryFilter === filter ? 'active' : ''}">${filter === 'all' ? 'All updates' : filter === 'active' ? 'Active advisories' : 'Safety tips'}</button>`).join('')}</div>
    <div class="advisory-layout"><section class="advisory-list">${list.map(item => `<article class="advisory-item ${item.level}"><div class="advisory-icon">${icon(item.level === 'safe' ? 'check' : 'alert')}</div><div><div class="advisory-meta"><span>${item.level.toUpperCase()}</span><small>${item.time}</small></div><h3>${item.title}</h3><p class="area">${icon('pin',15)}${item.area}</p><p>${item.body}</p></div></article>`).join('')}</section>
      <aside class="safety-checklist"><p class="eyebrow">BEFORE YOU SAIL</p><h3>Quick safety check</h3>${['Check the latest forecast','Wear a proper life vest','Bring a charged phone or radio','Tell someone your route','Carry drinking water'].map(item => `<p><span>${icon('check',14)}</span>${item}</p>`).join('')}<small>Never sail when a gale warning is active.</small></aside>
    </div>`
}

function tripPage() {
  let saved = null
  try { saved = JSON.parse(localStorage.getItem('bantay-trip') || 'null') } catch {}
  if (saved) {
    return `${pageHeading('SAFER TRIP PLANNING', 'Plan your fishing trip', 'Tell us where and when. We’ll check the expected sea conditions.')}
      <section class="trip-success"><div class="success-mark">${icon('check',32)}</div><p class="eyebrow">TRIP PLAN SAVED</p><h2>You’re ready to prepare</h2><p>Conditions currently look suitable for your planned trip. Check again before leaving.</p><div class="trip-ticket"><div>${icon('pin')}<span>Destination<strong>${saved.destination}</strong></span></div><div>${icon('calendar')}<span>Date<strong>${saved.date}</strong></span></div><div>${icon('clock')}<span>Schedule<strong>${saved.departure} – ${saved.returnTime}</strong></span></div><div>${icon('home')}<span>Crew<strong>${saved.crew} people</strong></span></div></div><div class="success-actions"><button class="primary-btn" id="new-trip">Plan another trip</button><button class="secondary-btn" id="print-trip">Print plan</button></div></section>`
  }
  const options = shores.map(shore => `<option>${shore}</option>`).join('')
  return `${pageHeading('SAFER TRIP PLANNING', 'Plan your fishing trip', 'Tell us where and when. We’ll check the expected sea conditions.')}
    <div class="planner-layout"><form class="trip-form" id="trip-form" novalidate><div class="form-heading"><span>1</span><div><h2>Trip details</h2><p>All fields are required.</p></div></div>
      <label>Fishing area<select name="destination"><option value="">Select a fishing area</option>${options}</select><small class="field-error" data-error="destination"></small></label>
      <div class="form-row"><label>Trip date<input name="date" type="date" min="${new Date().toISOString().split('T')[0]}"><small class="field-error" data-error="date"></small></label><label>Number of crew<input name="crew" type="number" min="1" max="12" value="1"><small class="field-error" data-error="crew"></small></label></div>
      <div class="form-row"><label>Departure time<input name="departure" type="time"><small class="field-error" data-error="departure"></small></label><label>Expected return<input name="returnTime" type="time"><small class="field-error" data-error="returnTime"></small></label></div>
      <button class="primary-btn" type="submit">Check conditions & save ${icon('arrow')}</button>
    </form><aside class="planning-aside"><div class="map-card"><div class="map-grid"></div><span class="map-land">CAGAYAN DE ORO</span><i class="map-pin">${icon('pin')}</i><b>MACAJALAR BAY</b></div><div class="tip-card">${icon('shield')}<div><strong>Your plan stays on this device</strong><p>Trip details are saved locally so you can view them even with limited signal.</p></div></div></aside></div>`
}

function renderPage() {
  if (state.view === 'forecast') return forecastPage()
  if (state.view === 'advisories') return advisoriesPage()
  if (state.view === 'trip') return tripPage()
  return dashboardPage()
}

function render() {
  app.innerHTML = state.loggedIn ? shell() : loginView()
  bindEvents()
}

function showLoginError(message) {
  document.querySelector('#login-error').innerHTML = message ? `<div class="form-error" role="alert">${icon('alert',17)}${message}</div>` : ''
}

function bindEvents() {
  const loginForm = document.querySelector('#login-form')
  if (loginForm) {
    loginForm.addEventListener('submit', event => {
      event.preventDefault()
      const email = document.querySelector('#email').value.trim()
      const password = document.querySelector('#password').value
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return showLoginError('Enter a valid email address.')
      if (password.length < 8) return showLoginError('Password must contain at least 8 characters.')
      state.name = nameFromEmail(email)
      sessionStorage.setItem('bantay-name', state.name)
      sessionStorage.setItem('bantay-user', 'yes')
      state.loggedIn = true
      render()
    })
    document.querySelector('#forgot-password').addEventListener('click', () => alert('Please visit your local Bantay Dagat desk to reset your password.'))
    return
  }

  document.querySelectorAll('[data-view]').forEach(button => button.addEventListener('click', () => {
    state.view = button.dataset.view
    window.scrollTo(0, 0)
    render()
  }))
  document.querySelector('.logout')?.addEventListener('click', () => {
    sessionStorage.removeItem('bantay-user')
    sessionStorage.removeItem('bantay-name')
    state.loggedIn = false
    render()
  })
  document.querySelector('.menu-btn')?.addEventListener('click', () => document.querySelector('.sidebar').classList.add('open'))
  document.querySelector('.close-menu')?.addEventListener('click', () => document.querySelector('.sidebar').classList.remove('open'))
  document.querySelector('.backdrop')?.addEventListener('click', () => document.querySelector('.sidebar').classList.remove('open'))
  document.querySelectorAll('[data-day]').forEach(button => button.addEventListener('click', () => {
    state.selectedDay = Number(button.dataset.day)
    render()
  }))
  document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
    state.advisoryFilter = button.dataset.filter
    render()
  }))
  document.querySelector('#new-trip')?.addEventListener('click', () => {
    localStorage.removeItem('bantay-trip')
    render()
  })
  document.querySelector('#print-trip')?.addEventListener('click', () => window.print())

  const tripForm = document.querySelector('#trip-form')
  tripForm?.addEventListener('submit', event => {
    event.preventDefault()
    const values = Object.fromEntries(new FormData(tripForm))
    const errors = {}
    if (!values.destination) errors.destination = 'Choose where you plan to fish.'
    if (!values.date) errors.date = 'Select your trip date.'
    if (!values.departure) errors.departure = 'Select a departure time.'
    if (!values.returnTime) errors.returnTime = 'Select an expected return time.'
    if (values.departure && values.returnTime && values.departure >= values.returnTime) errors.returnTime = 'Return time must be after departure.'
    if (+values.crew < 1 || +values.crew > 12) errors.crew = 'Crew size must be between 1 and 12.'
    document.querySelectorAll('[data-error]').forEach(element => {
      const message = errors[element.dataset.error] || ''
      element.textContent = message
      element.previousElementSibling?.classList.toggle('invalid', Boolean(message))
    })
    if (Object.keys(errors).length) return
    localStorage.setItem('bantay-trip', JSON.stringify(values))
    render()
  })
}

render()
