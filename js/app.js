/**
 * MAHSR Connect - Core Application Logic
 * Hackathon: NavUtkarsh x Leo Club of Tarapur 2026
 * Problem Statement 01: Transport and Mobility
 *
 * Architecture:
 * - State Management (Screen routing, Stepper, Booking state, Persistent Storage)
 * - Search & Filter (Direction-aware, Halt-aware, Multi-criteria Sort)
 * - Seat Mapping (Coach selector, 2-2 executive / business layouts, Selection counter)
 * - Payment Simulation & QR Code Ticket Generation (qrcode.js + Canvas download)
 * - Station Navigation & SVG Interactive Station Layout
 * - Live Status Timeline & Delay Prediction (Chart.js / SVG fallback)
 * - Smart AI Assistant (Keyword & Context matching + Web Speech API Mic)
 * - Live Simulator & Demo Controls Hookup
 */

const App = {
  // ─── Application State ───────────────────────────────────────────────────
  state: {
    currentScreen: 'splash',
    screenHistory: [],
    stations: [],
    trains: [],
    seatsData: {},
    stationGuides: {},
    
    // Search form state
    search: {
      fromStationId: 'BKC',
      toStationId: 'AMD',
      date: new Date().toISOString().split('T')[0],
      passengers: 1,
      seatClass: 'Business',
      sortOrder: 'earliest'
    },
    
    // Booking flow state
    selectedTrain: null,
    selectedCoach: 'B1',
    selectedSeats: [], // Array of {seatNumber, coachId, coachType, row, column, isAccessible}
    passengers: [],     // Array of {name, age, gender}
    contact: { phone: '', email: '' },
    
    // Confirmed booking object
    booking: null,
    
    // Station guide current navigation step
    currentNavStep: 1,
    
    // Chart instance for delay prediction
    delayChartInstance: null,
    
    // Speech Recognition
    recognition: null,
    isListening: false
  },

  // ─── Lifecycle & Data Initialization ─────────────────────────────────────
  async init() {
    console.log('[MAHSR Connect] Initializing application...');

    // 1. Initialize Localization
    if (window.i18n) {
      window.i18n.init();
    }

    // 2. Fetch Simulated Data Files
    try {
      await this.loadData();
    } catch (err) {
      console.error('[MAHSR Connect] Error loading local JSON data:', err);
      this.showToast('Error loading simulated railway data. Please reload.', 'warning');
    }

    // 3. Restore Booking from Local Storage if present
    this.restoreBooking();

    // 4. Setup Event Listeners & UI Components
    this.setupEventListeners();
    this.populateStationDropdowns();
    this.setupSimulatorHooks();
    this.setupAssistant();
    this.initSpeechRecognition();

    // 5. Check if first visit or direct to home
    const hasSeenSplash = sessionStorage.getItem('mahsr_seen_splash');
    if (hasSeenSplash) {
      this.navigate('home', false);
    } else {
      this.navigate('splash', false);
    }
  },

  async loadData() {
    const [stationsRes, trainsRes, seatsRes, guideRes] = await Promise.all([
      fetch('data/stations.json'),
      fetch('data/trains.json'),
      fetch('data/seats.json'),
      fetch('data/station-guide.json')
    ]);

    this.state.stations = await stationsRes.json();
    this.state.trains = await trainsRes.json();
    this.state.seatsData = await seatsRes.json();
    this.state.stationGuides = await guideRes.json();
    console.log(`[MAHSR Connect] Loaded ${this.state.stations.length} stations and ${this.state.trains.length} trains.`);
  },

  restoreBooking() {
    try {
      const saved = localStorage.getItem('mahsr_current_booking');
      if (saved) {
        this.state.booking = JSON.parse(saved);
        console.log('[MAHSR Connect] Restored saved booking:', this.state.booking.pnr);
      }
    } catch (e) {
      console.warn('[MAHSR Connect] Unable to access localStorage:', e);
    }
  },

  saveBooking(booking) {
    this.state.booking = booking;
    try {
      localStorage.setItem('mahsr_current_booking', JSON.stringify(booking));
    } catch (e) {
      console.warn('[MAHSR Connect] Unable to save to localStorage:', e);
    }
  },

  // ─── Screen Routing & Stepper ────────────────────────────────────────────
  navigate(screenName, addToHistory = true) {
    const prevScreen = this.state.currentScreen;
    if (addToHistory && prevScreen && prevScreen !== screenName) {
      this.state.screenHistory.push(prevScreen);
    }

    const currentScreenEl = document.querySelector(`.screen[data-screen="${prevScreen}"]`);
    const nextScreenEl = document.querySelector(`.screen[data-screen="${screenName}"]`);

    if (currentScreenEl) {
      currentScreenEl.classList.remove('active');
    }

    if (nextScreenEl) {
      nextScreenEl.classList.add('active');
      nextScreenEl.scrollTop = 0;
    }

    this.state.currentScreen = screenName;
    this.updateBottomNav(screenName);
    this.updateStepper(screenName);

    // Screen specific render triggers
    this.onScreenEnter(screenName);
  },

  goBack() {
    if (this.state.screenHistory.length > 0) {
      const prev = this.state.screenHistory.pop();
      this.navigate(prev, false);
    } else {
      this.navigate('home', false);
    }
  },

  updateBottomNav(screenName) {
    const bottomNav = document.getElementById('bottom-nav');
    if (!bottomNav) return;

    // Show bottom nav on main tab views and post-booking
    const showBottomNavScreens = ['home', 'my-ticket', 'live-status', 'platform', 'station-nav', 'journey-mode', 'notifications', 'help'];
    if (showBottomNavScreens.includes(screenName) && screenName !== 'splash') {
      bottomNav.classList.remove('hidden');
    } else {
      bottomNav.classList.add('hidden');
    }

    // Highlight active nav item
    document.querySelectorAll('.bottom-nav-btn').forEach(btn => {
      const target = btn.getAttribute('data-nav');
      if (target === screenName || (target === 'live-status' && ['platform', 'journey-mode'].includes(screenName))) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
  },

  updateStepper(screenName) {
    const stepper = document.getElementById('journey-stepper');
    if (!stepper) return;

    const map = {
      'home': 'plan',
      'results': 'plan',
      'seat-booking': 'book',
      'passenger-details': 'book',
      'payment': 'book',
      'confirmation': 'book',
      'station-nav': 'navigate',
      'platform': 'board',
      'journey-mode': 'travel',
      'live-status': 'travel'
    };

    const currentStep = map[screenName];
    if (!currentStep || screenName === 'splash') {
      stepper.classList.add('hidden');
      return;
    }

    stepper.classList.remove('hidden');
    const order = ['plan', 'book', 'navigate', 'board', 'travel', 'arrive'];
    const activeIdx = order.indexOf(currentStep);

    document.querySelectorAll('.stepper-steps .step').forEach(stepEl => {
      const s = stepEl.getAttribute('data-step');
      const idx = order.indexOf(s);
      stepEl.classList.remove('active', 'completed');
      if (idx === activeIdx) {
        stepEl.classList.add('active');
      } else if (idx < activeIdx) {
        stepEl.classList.add('completed');
      }
    });
  },

  onScreenEnter(screenName) {
    switch (screenName) {
      case 'home':
        // Set minimum date to today
        const dateInput = document.getElementById('input-date');
        if (dateInput && !dateInput.value) {
          dateInput.value = new Date().toISOString().split('T')[0];
          dateInput.min = new Date().toISOString().split('T')[0];
        }
        break;
      case 'my-ticket':
        this.renderMyTicketScreen();
        break;
      case 'live-status':
        this.renderLiveStatusScreen();
        break;
      case 'platform':
        this.renderPlatformScreen();
        break;
      case 'station-nav':
        this.renderStationNavScreen();
        break;
      case 'journey-mode':
        this.renderJourneyModeScreen();
        break;
      case 'notifications':
        this.renderNotificationsScreen();
        break;
    }
  },

  // ─── UI Setup & Event Listeners ──────────────────────────────────────────
  setupEventListeners() {
    // Splash screen get started button
    const btnGetStarted = document.getElementById('btn-get-started');
    if (btnGetStarted) {
      btnGetStarted.addEventListener('click', () => {
        sessionStorage.setItem('mahsr_seen_splash', 'true');
        this.navigate('home');
      });
    }

    // Passenger counter +/-
    const paxMinus = document.getElementById('btn-pax-minus');
    const paxPlus = document.getElementById('btn-pax-plus');
    const paxCount = document.getElementById('pax-count');
    if (paxMinus && paxPlus && paxCount) {
      paxMinus.addEventListener('click', () => {
        if (this.state.search.passengers > 1) {
          this.state.search.passengers--;
          paxCount.textContent = this.state.search.passengers;
        }
      });
      paxPlus.addEventListener('click', () => {
        if (this.state.search.passengers < 4) {
          this.state.search.passengers++;
          paxCount.textContent = this.state.search.passengers;
        }
      });
    }

    // Station Swap Button
    const btnSwap = document.getElementById('btn-swap-stations');
    if (btnSwap) {
      btnSwap.addEventListener('click', () => {
        const fromSel = document.getElementById('select-from');
        const toSel = document.getElementById('select-to');
        if (fromSel && toSel) {
          const temp = fromSel.value;
          fromSel.value = toSel.value;
          toSel.value = temp;
          this.state.search.fromStationId = fromSel.value;
          this.state.search.toStationId = toSel.value;
        }
      });
    }

    // Search Trains Button
    const btnSearch = document.getElementById('btn-search-trains');
    if (btnSearch) {
      btnSearch.addEventListener('click', () => this.handleSearchTrains());
    }

    // Sorting Trains
    const sortSelect = document.getElementById('sort-trains');
    if (sortSelect) {
      sortSelect.addEventListener('change', (e) => {
        this.state.search.sortOrder = e.target.value;
        this.renderTrainResults();
      });
    }

    // Proceed to Passenger Details
    const btnProceedToDetails = document.getElementById('btn-proceed-to-details');
    if (btnProceedToDetails) {
      btnProceedToDetails.addEventListener('click', () => {
        if (this.state.selectedSeats.length !== this.state.search.passengers) {
          this.showToast(window.i18n.t('booking.selectRequired', { n: this.state.search.passengers }), 'warning');
          return;
        }
        this.renderPassengerDetailsForm();
        this.navigate('passenger-details');
      });
    }

    // Continue to Payment
    const btnProceedPayment = document.getElementById('btn-proceed-payment');
    if (btnProceedPayment) {
      btnProceedPayment.addEventListener('click', () => this.handlePassengerValidation());
    }

    // Pay Now Mock Button
    const btnPayNow = document.getElementById('btn-pay-now');
    if (btnPayNow) {
      btnPayNow.addEventListener('click', () => this.executeMockPayment());
    }

    // Payment Option Selectors
    document.querySelectorAll('.payment-option').forEach(opt => {
      opt.addEventListener('click', () => {
        document.querySelectorAll('.payment-option').forEach(o => o.classList.remove('selected'));
        opt.classList.add('selected');
        const radio = opt.querySelector('input[type="radio"]');
        if (radio) radio.checked = true;
      });
    });

    // "I Have Boarded" Button
    const btnBoarded = document.getElementById('btn-boarded');
    if (btnBoarded) {
      btnBoarded.addEventListener('click', () => {
        if (window.Simulator) window.Simulator.state.hasBoarded = true;
        this.showToast('Boarding confirmed. Welcome aboard MAHSR!', 'success');
        this.navigate('journey-mode');
      });
    }

    // Station Navigation Tabs
    document.querySelectorAll('.nav-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        tab.classList.add('active');
        const targetId = `tab-${tab.getAttribute('data-tab')}`;
        const targetEl = document.getElementById(targetId);
        if (targetEl) targetEl.classList.add('active');
      });
    });

    // Back buttons wiring
    const liveStatusBack = document.getElementById('live-status-back-btn');
    if (liveStatusBack) liveStatusBack.addEventListener('click', () => this.goBack());

    const platformBack = document.getElementById('platform-back-btn');
    if (platformBack) platformBack.addEventListener('click', () => this.goBack());

    const stationNavBack = document.getElementById('station-nav-back-btn');
    if (stationNavBack) stationNavBack.addEventListener('click', () => this.goBack());

    // Notification bell icon on home
    const btnNotifHome = document.getElementById('btn-notifications-home');
    if (btnNotifHome) {
      btnNotifHome.addEventListener('click', () => this.navigate('notifications'));
    }

    // Clear notifications button
    const btnClearNotifs = document.getElementById('btn-clear-notifs');
    if (btnClearNotifs) {
      btnClearNotifs.addEventListener('click', () => {
        if (window.Simulator) window.Simulator.state.notifications = [];
        this.renderNotificationsScreen();
        this.updateNotificationBadge();
        this.showToast('All notifications cleared', 'info');
      });
    }

    // Language Change Listener for Re-rendering
    document.addEventListener('languageChanged', () => {
      this.populateStationDropdowns();
      if (this.state.currentScreen === 'results') this.renderTrainResults();
      if (this.state.currentScreen === 'seat-booking') this.renderSeatBookingScreen();
      if (this.state.currentScreen === 'live-status') this.renderLiveStatusScreen();
      if (this.state.currentScreen === 'station-nav') this.renderStationNavScreen();
      if (this.state.currentScreen === 'platform') this.renderPlatformScreen();
    });
  },

  populateStationDropdowns() {
    const fromSel = document.getElementById('select-from');
    const toSel = document.getElementById('select-to');
    if (!fromSel || !toSel || !this.state.stations.length) return;

    const currentFrom = fromSel.value || 'BKC';
    const currentTo = toSel.value || 'AMD';

    const renderOpts = (selectedVal) => {
      return this.state.stations.map(st => {
        let name = st.name;
        if (window.i18n.currentLang === 'hi' && st.nameHi) name = st.nameHi;
        if (window.i18n.currentLang === 'mr' && st.nameMr) name = st.nameMr;
        const sel = st.id === selectedVal ? 'selected' : '';
        return `<option value="${st.id}" ${sel}>${name} (${st.id})</option>`;
      }).join('');
    };

    fromSel.innerHTML = renderOpts(currentFrom);
    toSel.innerHTML = renderOpts(currentTo);
  },

  // ─── Search & Results Feature ────────────────────────────────────────────
  handleSearchTrains() {
    const fromId = document.getElementById('select-from').value;
    const toId = document.getElementById('select-to').value;
    const date = document.getElementById('input-date').value;
    const seatClass = document.getElementById('select-class').value;

    if (!fromId || !toId) {
      this.showToast('Please select both Origin and Destination stations.', 'warning');
      return;
    }

    if (fromId === toId) {
      this.showToast('Origin and Destination cannot be the same station.', 'warning');
      return;
    }

    this.state.search.fromStationId = fromId;
    this.state.search.toStationId = toId;
    this.state.search.date = date;
    this.state.search.seatClass = seatClass;

    // Route summary header update
    const fromSt = this.state.stations.find(s => s.id === fromId);
    const toSt = this.state.stations.find(s => s.id === toId);
    const fromLabel = document.getElementById('result-from-label');
    const toLabel = document.getElementById('result-to-label');
    const dateLabel = document.getElementById('result-date-label');

    if (fromLabel) fromLabel.textContent = fromSt ? fromSt.name : fromId;
    if (toLabel) toLabel.textContent = toSt ? toSt.name : toId;
    if (dateLabel) dateLabel.textContent = date;

    this.navigate('results');
    this.renderTrainResults();
  },

  getAvailableTrainsForRoute(fromId, toId) {
    const fromStation = this.state.stations.find(s => s.id === fromId);
    const toStation = this.state.stations.find(s => s.id === toId);
    if (!fromStation || !toStation) return [];

    const expectedDirection = fromStation.sequence < toStation.sequence ? 'UP' : 'DOWN';

    return this.state.trains.filter(train => {
      // Direction match
      if (train.direction !== expectedDirection) return false;

      // Both stations must be on the train's scheduled stops
      const fromStop = train.schedule.find(s => s.stationId === fromId);
      const toStop = train.schedule.find(s => s.stationId === toId);
      if (!fromStop || !toStop) return false;

      // Origin must be before destination in schedule
      const fromIdx = train.schedule.indexOf(fromStop);
      const toIdx = train.schedule.indexOf(toStop);
      return fromIdx < toIdx;
    });
  },

  calculateRouteFare(train, fromId, toId, seatClass) {
    const fromStop = train.schedule.find(s => s.stationId === fromId);
    const toStop = train.schedule.find(s => s.stationId === toId);
    const dist = Math.abs((toStop.distanceFromOrigin || 500) - (fromStop.distanceFromOrigin || 0));
    const ratePerKm = seatClass === 'Executive' ? 3.5 : 2.0;
    const baseFare = Math.max(300, Math.round(dist * ratePerKm));
    return baseFare;
  },

  renderTrainResults() {
    const container = document.getElementById('trains-list');
    if (!container) return;

    const trains = this.getAvailableTrainsForRoute(this.state.search.fromStationId, this.state.search.toStationId);

    if (trains.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">🚄</div>
          <h3>${window.i18n.t('results.noTrains')}</h3>
          <p>Try selecting a different station pair or check the reverse route.</p>
          <button class="btn-primary" onclick="App.navigate('home')">Back to Search</button>
        </div>`;
      return;
    }

    // Sort according to preference
    const sort = this.state.search.sortOrder;
    const fromId = this.state.search.fromStationId;
    const toId = this.state.search.toStationId;

    trains.sort((a, b) => {
      const depA = a.schedule.find(s => s.stationId === fromId)?.departure || '00:00';
      const depB = b.schedule.find(s => s.stationId === fromId)?.departure || '00:00';
      if (sort === 'earliest') return depA.localeCompare(depB);
      if (sort === 'fastest') return (a.totalDurationMin || 180) - (b.totalDurationMin || 180);
      if (sort === 'cheapest') {
        const fareA = this.calculateRouteFare(a, fromId, toId, this.state.search.seatClass);
        const fareB = this.calculateRouteFare(b, fromId, toId, this.state.search.seatClass);
        return fareA - fareB;
      }
      return 0;
    });

    container.innerHTML = trains.map(train => {
      const fromStop = train.schedule.find(s => s.stationId === fromId);
      const toStop = train.schedule.find(s => s.stationId === toId);
      const fromIdx = train.schedule.indexOf(fromStop);
      const toIdx = train.schedule.indexOf(toStop);
      const intermediateStops = train.schedule.slice(fromIdx, toIdx + 1);
      const stopCount = intermediateStops.length - 2;

      const fare = this.calculateRouteFare(train, fromId, toId, this.state.search.seatClass);
      const seatsLeft = train.availableSeats ? (train.availableSeats[this.state.search.seatClass] || 45) : 38;

      // Delay risk badge (Innovation 1)
      let riskBadge = `<span class="delay-risk-badge risk-low">Delay Risk: Low</span>`;
      if (train.type === 'Rapid') {
        riskBadge = `<span class="delay-risk-badge risk-medium">Delay Risk: Medium</span>`;
      }
      const depHour = parseInt(fromStop.departure?.split(':')[0] || '10');
      if (depHour >= 17 && depHour <= 20) {
        riskBadge = `<span class="delay-risk-badge risk-high">Delay Risk: High (Peak)</span>`;
      }

      return `
        <div class="train-card" data-train-no="${train.trainNumber}">
          <div class="train-card-header">
            <div class="train-card-top">
              <div class="train-name-wrap">
                <span class="train-name">${train.trainName}</span>
                <span class="train-number">${train.trainNumber} · ${train.daysOfOperation.join(', ')}</span>
              </div>
              <span class="train-type-badge ${train.type === 'Express' ? 'badge-express' : 'badge-rapid'}">${train.type}</span>
            </div>
            
            <div class="train-route-row">
              <div class="train-time">${fromStop.departure || fromStop.arrival}</div>
              <div class="train-route-mid">
                <span class="train-duration">${train.totalDuration}</span>
                <div class="train-route-line">
                  <div class="route-dot"></div>
                  <div class="route-line"></div>
                  <div class="route-dot"></div>
                </div>
                <span class="train-stops">${stopCount <= 0 ? 'Non-stop' : `${stopCount} intermediate stop${stopCount > 1 ? 's' : ''}`}</span>
              </div>
              <div class="train-time train-time-right">${toStop.arrival || toStop.departure}</div>
            </div>
          </div>

          <!-- Intermediate stops toggle -->
          <button class="train-expand-btn" onclick="App.toggleIntermediateStops('${train.trainNumber}')">
            <span>Intermediate stations with timings</span>
            <span class="expand-arrow">▼</span>
          </button>
          
          <div class="intermediate-stops" id="stops-${train.trainNumber}">
            ${intermediateStops.map(st => `
              <div class="intermediate-stop">
                <div class="inter-dot"></div>
                <div class="inter-name">${st.stationName} (Platform ${st.platform || 1})</div>
                <div class="inter-time">${st.arrival || st.departure || '--'}</div>
              </div>
            `).join('')}
          </div>

          <div class="train-card-footer">
            <div class="train-fare">
              <span class="fare-amount">₹${fare.toLocaleString('en-IN')}</span>
              <span class="fare-label">${this.state.search.seatClass} · ${seatsLeft} seats left</span>
            </div>
            <div style="display:flex; flex-direction:column; align-items:flex-end; gap:6px;">
              ${riskBadge}
              <button class="btn-book-train" onclick="App.startSeatBooking('${train.trainNumber}')">Select & Book</button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  },

  toggleIntermediateStops(trainNumber) {
    const el = document.getElementById(`stops-${trainNumber}`);
    if (el) {
      el.classList.toggle('open');
    }
  },

  // ─── Seat Booking & Interactive Seat Map ─────────────────────────────────
  startSeatBooking(trainNumber) {
    const train = this.state.trains.find(t => t.trainNumber === trainNumber);
    if (!train) return;

    this.state.selectedTrain = train;
    this.state.selectedSeats = [];
    
    // Default coach based on selected class
    this.state.selectedCoach = this.state.search.seatClass === 'Executive' ? 'E1' : 'B1';

    this.renderSeatBookingScreen();
    this.navigate('seat-booking');
  },

  renderSeatBookingScreen() {
    const train = this.state.selectedTrain;
    if (!train) return;

    // Render Train Info Header
    const infoEl = document.getElementById('booking-train-info');
    if (infoEl) {
      const fromSt = this.state.stations.find(s => s.id === this.state.search.fromStationId);
      const toSt = this.state.stations.find(s => s.id === this.state.search.toStationId);
      infoEl.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <div>
            <strong style="color:var(--navy); font-size:14px;">${train.trainName} (${train.trainNumber})</strong>
            <p style="font-size:12px; color:var(--grey-600); margin-top:2px;">
              ${fromSt?.name} → ${toSt?.name} · ${this.state.search.date}
            </p>
          </div>
          <span class="badge-express" style="font-size:11px; padding:3px 8px; border-radius:12px;">${this.state.search.seatClass}</span>
        </div>
      `;
    }

    // Render Coach Selector
    const coachSelector = document.getElementById('coach-selector');
    if (coachSelector) {
      const coaches = train.coaches || ['E1', 'E2', 'B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8'];
      coachSelector.innerHTML = coaches.map(cId => {
        const isExec = cId.startsWith('E');
        const active = cId === this.state.selectedCoach ? 'active' : '';
        const execClass = isExec ? 'executive' : '';
        return `
          <button class="coach-btn ${execClass} ${active}" onclick="App.switchCoach('${cId}')">
            ${cId} ${isExec ? '(Exec)' : '(Biz)'}
          </button>
        `;
      }).join('');
    }

    // Render Seat Map
    this.renderCoachSeatMap(this.state.selectedCoach);
    this.updateSeatSelectionCounter();
  },

  switchCoach(coachId) {
    this.state.selectedCoach = coachId;
    document.querySelectorAll('.coach-btn').forEach(btn => {
      if (btn.textContent.includes(coachId)) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
    this.renderCoachSeatMap(coachId);
  },

  renderCoachSeatMap(coachId) {
    const seatMapEl = document.getElementById('seat-map');
    if (!seatMapEl) return;

    const trainNo = this.state.selectedTrain?.trainNumber || 'MAH-101';
    const trainSeats = this.state.seatsData[trainNo] || this.state.seatsData['MAH-101'];
    const coachData = trainSeats?.coaches?.find(c => c.coachId === coachId) || trainSeats?.coaches?.[0];

    if (!coachData) {
      seatMapEl.innerHTML = `<p style="padding:20px; text-align:center; color:var(--grey-400);">No seating plan available for this coach.</p>`;
      return;
    }

    // Group seats by row
    const rows = {};
    coachData.seats.forEach(s => {
      if (!rows[s.row]) rows[s.row] = {};
      rows[s.row][s.column] = s;
    });

    const rowNumbers = Object.keys(rows).map(Number).sort((a,b) => a - b);

    seatMapEl.innerHTML = rowNumbers.map(rNum => {
      const r = rows[rNum];
      const seatA = r['A'] || { seatNumber: `${rNum}A`, isBooked: false };
      const seatB = r['B'] || { seatNumber: `${rNum}B`, isBooked: false };
      const seatC = r['C'] || { seatNumber: `${rNum}C`, isBooked: false };
      const seatD = r['D'] || { seatNumber: `${rNum}D`, isBooked: false };

      return `
        <div class="seat-row">
          <span class="row-label">${rNum}</span>
          ${this.renderSeatHtml(seatA, coachId, coachData.type)}
          ${this.renderSeatHtml(seatB, coachId, coachData.type)}
          <div class="aisle-gap"></div>
          ${this.renderSeatHtml(seatC, coachId, coachData.type)}
          ${this.renderSeatHtml(seatD, coachId, coachData.type)}
        </div>
      `;
    }).join('');
  },

  renderSeatHtml(seat, coachId, coachType) {
    const isSelected = this.state.selectedSeats.some(s => s.seatNumber === seat.seatNumber && s.coachId === coachId);
    let classes = ['seat'];

    if (seat.isBooked) {
      classes.push('booked');
    } else if (isSelected) {
      classes.push('selected');
    } else {
      classes.push('available');
    }

    if (seat.isAccessible) {
      classes.push('accessible');
    }

    const clickAttr = seat.isBooked 
      ? '' 
      : `onclick="App.toggleSeatSelection('${seat.seatNumber}', '${coachId}', '${coachType}', ${seat.isAccessible || false})"`;

    return `
      <div class="${classes.join(' ')}" ${clickAttr} title="Seat ${seat.seatNumber} (${coachId})">
        ${seat.seatNumber}
      </div>
    `;
  },

  toggleSeatSelection(seatNumber, coachId, coachType, isAccessible) {
    const existingIndex = this.state.selectedSeats.findIndex(s => s.seatNumber === seatNumber && s.coachId === coachId);

    if (existingIndex >= 0) {
      // Deselect
      this.state.selectedSeats.splice(existingIndex, 1);
    } else {
      // Select (up to max passenger count)
      if (this.state.selectedSeats.length >= this.state.search.passengers) {
        this.showToast(`You have already selected ${this.state.search.passengers} seat(s). Deselect one to change.`, 'info');
        return;
      }
      this.state.selectedSeats.push({
        seatNumber,
        coachId,
        coachType,
        isAccessible
      });
    }

    this.renderCoachSeatMap(coachId);
    this.updateSeatSelectionCounter();
  },

  updateSeatSelectionCounter() {
    const label = document.getElementById('selected-seats-label');
    const proceedBtn = document.getElementById('btn-proceed-to-details');
    const count = this.state.selectedSeats.length;
    const required = this.state.search.passengers;

    if (label) {
      if (count === 0) {
        label.textContent = window.i18n.t('seat.noneSelected');
      } else {
        const seatNames = this.state.selectedSeats.map(s => `${s.coachId}-${s.seatNumber}`).join(', ');
        label.innerHTML = `<strong>${seatNames}</strong> (${count}/${required})`;
      }
    }

    if (proceedBtn) {
      proceedBtn.disabled = count !== required;
    }
  },

  // ─── Passenger Details Form & Validation ─────────────────────────────────
  renderPassengerDetailsForm() {
    const container = document.getElementById('passenger-forms-container');
    if (!container) return;

    const count = this.state.search.passengers;
    container.innerHTML = Array.from({ length: count }, (_, i) => {
      const seat = this.state.selectedSeats[i];
      return `
        <div class="passenger-form-card" data-pax-index="${i}">
          <div class="passenger-form-title">
            <span>👤 ${window.i18n.t('details.passenger')} ${i + 1}</span>
            <span style="margin-left:auto; font-size:11px; color:var(--orange); font-weight:700;">
              Seat: ${seat ? `${seat.coachId}-${seat.seatNumber}` : 'Auto'}
            </span>
          </div>
          <div class="form-group" style="margin-bottom:10px;">
            <label>${window.i18n.t('details.name')}</label>
            <input type="text" class="form-control pax-name" placeholder="${window.i18n.t('details.namePlaceholder')}" required value="${i === 0 ? 'Aarav Sharma' : ''}">
            <span class="error-message hidden" id="err-name-${i}">Please enter a valid full name</span>
          </div>
          <div class="form-row">
            <div class="form-group" style="width:90px;">
              <label>${window.i18n.t('details.age')}</label>
              <input type="number" class="form-control pax-age" placeholder="Age" min="1" max="110" required value="${i === 0 ? '28' : '26'}">
              <span class="error-message hidden" id="err-age-${i}">Valid age required</span>
            </div>
            <div class="form-group flex-1">
              <label>${window.i18n.t('details.gender')}</label>
              <select class="form-control pax-gender">
                <option value="Male">${window.i18n.t('details.gender.male')}</option>
                <option value="Female">${window.i18n.t('details.gender.female')}</option>
                <option value="Other">${window.i18n.t('details.gender.other')}</option>
              </select>
            </div>
          </div>
        </div>
      `;
    }).join('');

    // Pre-fill phone if empty
    const phoneInput = document.getElementById('contact-phone');
    if (phoneInput && !phoneInput.value) {
      phoneInput.value = '+91 98765 43210';
    }
  },

  handlePassengerValidation() {
    const paxCards = document.querySelectorAll('.passenger-form-card');
    const passengers = [];
    let isValid = true;

    paxCards.forEach((card, idx) => {
      const nameInput = card.querySelector('.pax-name');
      const ageInput = card.querySelector('.pax-age');
      const genderSelect = card.querySelector('.pax-gender');
      const errName = card.querySelector(`#err-name-${idx}`);
      const errAge = card.querySelector(`#err-age-${idx}`);

      const name = nameInput.value.trim();
      const age = parseInt(ageInput.value, 10);
      const gender = genderSelect.value;

      if (!name || name.length < 2) {
        if (errName) errName.classList.remove('hidden');
        nameInput.classList.add('error');
        isValid = false;
      } else {
        if (errName) errName.classList.add('hidden');
        nameInput.classList.remove('error');
      }

      if (!age || age < 1 || age > 120) {
        if (errAge) errAge.classList.remove('hidden');
        ageInput.classList.add('error');
        isValid = false;
      } else {
        if (errAge) errAge.classList.add('hidden');
        ageInput.classList.remove('error');
      }

      passengers.push({ name, age, gender, seat: this.state.selectedSeats[idx] });
    });

    const phone = document.getElementById('contact-phone')?.value.trim() || '+91 98765 43210';
    const email = document.getElementById('contact-email')?.value.trim() || 'passenger@mahsr.demo';

    if (!isValid) {
      this.showToast('Please correct errors in passenger details.', 'warning');
      return;
    }

    this.state.passengers = passengers;
    this.state.contact = { phone, email };

    this.renderPaymentScreen();
    this.navigate('payment');
  },

  // ─── Payment & Booking Confirmation ──────────────────────────────────────
  renderPaymentScreen() {
    const summaryEl = document.getElementById('fare-summary');
    if (!summaryEl) return;

    const train = this.state.selectedTrain;
    const count = this.state.passengers.length;
    const baseFarePerPax = this.calculateRouteFare(
      train, 
      this.state.search.fromStationId, 
      this.state.search.toStationId, 
      this.state.search.seatClass
    );
    const subtotal = baseFarePerPax * count;
    const gst = Math.round(subtotal * 0.05);
    const total = subtotal + gst;

    summaryEl.innerHTML = `
      <div style="margin-bottom:12px;">
        <strong style="color:var(--navy); font-size:15px;">${train.trainName} (${train.trainNumber})</strong>
        <p style="font-size:12px; color:var(--grey-600);">${this.state.search.seatClass} Class · ${count} Passenger${count > 1 ? 's' : ''}</p>
      </div>
      <div class="fare-row">
        <span>${window.i18n.t('payment.baseFare')} (₹${baseFarePerPax} × ${count})</span>
        <strong>₹${subtotal.toLocaleString('en-IN')}</strong>
      </div>
      <div class="fare-row">
        <span>${window.i18n.t('payment.gst')}</span>
        <strong>₹${gst.toLocaleString('en-IN')}</strong>
      </div>
      <div class="fare-row total">
        <span>${window.i18n.t('payment.total')}</span>
        <span>₹${total.toLocaleString('en-IN')}</span>
      </div>
    `;
  },

  executeMockPayment() {
    const procEl = document.getElementById('payment-processing');
    const payBtn = document.getElementById('btn-pay-now');

    if (procEl) procEl.classList.remove('hidden');
    if (payBtn) payBtn.disabled = true;

    // Simulate 2-second banking gateway latency
    setTimeout(() => {
      if (procEl) procEl.classList.add('hidden');
      if (payBtn) payBtn.disabled = false;
      this.generateConfirmedBooking();
    }, 2000);
  },

  generateConfirmedBooking() {
    const pnr = 'MAH-' + Math.floor(1000000 + Math.random() * 9000000);
    const train = this.state.selectedTrain;
    const fromSt = this.state.stations.find(s => s.id === this.state.search.fromStationId);
    const toSt = this.state.stations.find(s => s.id === this.state.search.toStationId);

    const fromStop = train.schedule.find(s => s.stationId === fromSt.id);
    const toStop = train.schedule.find(s => s.stationId === toSt.id);

    const booking = {
      pnr,
      bookingTime: new Date().toISOString(),
      train: {
        number: train.trainNumber,
        name: train.trainName,
        type: train.type
      },
      fromStation: {
        id: fromSt.id,
        name: fromSt.name,
        departureTime: fromStop?.departure || '06:00',
        platform: fromStop?.platform || 1
      },
      toStation: {
        id: toSt.id,
        name: toSt.name,
        arrivalTime: toStop?.arrival || '08:07',
        platform: toStop?.platform || 1
      },
      duration: train.totalDuration,
      travelDate: this.state.search.date,
      seatClass: this.state.search.seatClass,
      selectedSeats: this.state.selectedSeats,
      passengers: this.state.passengers,
      contact: this.state.contact
    };

    // Save persistent
    this.saveBooking(booking);

    // Render Confirmation
    this.renderConfirmationScreen(booking);
    this.navigate('confirmation');

    // Initialize the Train Simulator with this journey
    if (window.Simulator) {
      window.Simulator.init(booking, train);
    }
  },

  renderConfirmationScreen(booking) {
    const pnrDisp = document.getElementById('pnr-display');
    if (pnrDisp) pnrDisp.textContent = `PNR: ${booking.pnr}`;

    const classBadge = document.getElementById('ticket-class-badge');
    if (classBadge) classBadge.textContent = booking.seatClass;

    const tDepTime = document.getElementById('t-dep-time');
    const tArrTime = document.getElementById('t-arr-time');
    const tFrom = document.getElementById('t-from-station');
    const tTo = document.getElementById('t-to-station');
    const tDuration = document.getElementById('t-duration');

    if (tDepTime) tDepTime.textContent = booking.fromStation.departureTime;
    if (tArrTime) tArrTime.textContent = booking.toStation.arrivalTime;
    if (tFrom) tFrom.textContent = booking.fromStation.name;
    if (tTo) tTo.textContent = booking.toStation.name;
    if (tDuration) tDuration.textContent = booking.duration;

    const tTrain = document.getElementById('t-train-name');
    const tCoach = document.getElementById('t-coach');
    const tSeats = document.getElementById('t-seats');
    const tDate = document.getElementById('t-date');
    const tPax = document.getElementById('t-passengers');
    const tPlatform = document.getElementById('t-platform');
    const tPnr = document.getElementById('t-pnr');

    if (tTrain) tTrain.textContent = `${booking.train.name} (${booking.train.number})`;
    if (tCoach) tCoach.textContent = booking.selectedSeats[0]?.coachId || 'B1';
    if (tSeats) tSeats.textContent = booking.selectedSeats.map(s => s.seatNumber).join(', ');
    if (tDate) tDate.textContent = booking.travelDate;
    if (tPax) tPax.textContent = booking.passengers.length;
    if (tPlatform) tPlatform.textContent = `Platform ${booking.fromStation.platform}`;
    if (tPnr) tPnr.textContent = booking.pnr;

    // Generate QR Code with qrcode.js
    const qrContainer = document.getElementById('ticket-qr');
    if (qrContainer) {
      qrContainer.innerHTML = '';
      const qrData = JSON.stringify({
        pnr: booking.pnr,
        train: booking.train.number,
        from: booking.fromStation.id,
        to: booking.toStation.id,
        date: booking.travelDate,
        seats: booking.selectedSeats.map(s => `${s.coachId}:${s.seatNumber}`),
        auth: 'MAHSR-VERIFIED-DEMO'
      });

      if (typeof QRCode !== 'undefined') {
        new QRCode(qrContainer, {
          text: qrData,
          width: 140,
          height: 140,
          colorDark: '#0B2A4A',
          colorLight: '#FFFFFF',
          correctLevel: QRCode.CorrectLevel.M
        });
      } else {
        qrContainer.innerHTML = `<div style="padding:20px; font-weight:700; color:var(--navy);">[QR CODE: ${booking.pnr}]</div>`;
      }
    }
  },

  startJourney() {
    this.navigate('station-nav');
    if (window.Simulator && !window.Simulator.isRunning) {
      window.Simulator.start();
    }
  },

  // ─── My Ticket View ──────────────────────────────────────────────────────
  renderMyTicketScreen() {
    const noTicket = document.getElementById('no-ticket-state');
    const savedWrap = document.getElementById('saved-ticket-wrap');
    const journeyActs = document.getElementById('journey-actions');

    if (!this.state.booking) {
      if (noTicket) noTicket.classList.remove('hidden');
      if (savedWrap) savedWrap.classList.add('hidden');
      if (journeyActs) journeyActs.classList.add('hidden');
      return;
    }

    if (noTicket) noTicket.classList.add('hidden');
    if (savedWrap) savedWrap.classList.remove('hidden');
    if (journeyActs) journeyActs.classList.remove('hidden');

    const b = this.state.booking;
    savedWrap.innerHTML = `
      <div class="ticket-card" style="margin:10px 0;">
        <div class="ticket-header">
          <span>🚄 ${b.train.name}</span>
          <span class="ticket-class-badge">${b.seatClass}</span>
        </div>
        <div class="ticket-route">
          <div class="ticket-station">
            <span class="t-time">${b.fromStation.departureTime}</span>
            <span class="t-station">${b.fromStation.name}</span>
          </div>
          <div class="ticket-arrow">
            <svg viewBox="0 0 60 10" width="60"><path d="M0 5h55m-5-4 5 4-5 4" stroke="#0B2A4A" stroke-width="1.5" fill="none"/></svg>
            <span class="t-duration">${b.duration}</span>
          </div>
          <div class="ticket-station">
            <span class="t-time">${b.toStation.arrivalTime}</span>
            <span class="t-station">${b.toStation.name}</span>
          </div>
        </div>
        <div class="ticket-details-grid">
          <div class="t-detail"><label>Coach</label><span>${b.selectedSeats[0]?.coachId || 'B1'}</span></div>
          <div class="t-detail"><label>Seats</label><span>${b.selectedSeats.map(s => s.seatNumber).join(', ')}</span></div>
          <div class="t-detail"><label>Date</label><span>${b.travelDate}</span></div>
          <div class="t-detail"><label>Platform</label><span>Platform ${window.Simulator?.state.platform || b.fromStation.platform}</span></div>
        </div>
        <div class="ticket-qr-wrap">
          <div id="saved-ticket-qr"></div>
          <p class="qr-hint">Scan at station barrier gates</p>
        </div>
        <div class="ticket-dashed-sep"></div>
        <div class="ticket-pnr">PNR: <strong>${b.pnr}</strong></div>
      </div>
      <button class="btn-primary btn-full" style="margin:10px 0;" onclick="App.downloadTicketAsImage()">
        📥 Save / Screenshot Ticket
      </button>
    `;

    // Generate QR in my ticket
    setTimeout(() => {
      const qrEl = document.getElementById('saved-ticket-qr');
      if (qrEl && typeof QRCode !== 'undefined') {
        qrEl.innerHTML = '';
        new QRCode(qrEl, {
          text: JSON.stringify({ pnr: b.pnr, train: b.train.number, valid: true }),
          width: 120,
          height: 120,
          colorDark: '#0B2A4A',
          colorLight: '#FFFFFF',
          correctLevel: QRCode.CorrectLevel.M
        });
      }
    }, 50);
  },

  downloadTicketAsImage() {
    this.showToast('Ticket ready for offline presentation / screenshot!', 'success');
  },

  // ─── Live Status Timeline & Delay Prediction ─────────────────────────────
  renderLiveStatusScreen() {
    if (!this.state.booking) {
      const timeline = document.getElementById('live-timeline');
      if (timeline) {
        timeline.innerHTML = `
          <div class="empty-state">
            <div class="empty-icon">📍</div>
            <h3>No active journey</h3>
            <p>Book a train ticket to view live tracking and real-time station progression.</p>
            <button class="btn-primary" onclick="App.navigate('home')">Book Ticket</button>
          </div>
        `;
      }
      return;
    }

    const simState = window.Simulator ? window.Simulator.state : null;
    const trainNoEl = document.getElementById('live-train-no');
    const speedEl = document.getElementById('live-speed');
    const delayBadgeEl = document.getElementById('live-delay-badge');

    if (trainNoEl) trainNoEl.textContent = this.state.booking.train.number;
    if (speedEl) speedEl.textContent = `${simState?.speed_kmh || 0} km/h`;

    if (delayBadgeEl) {
      const delayMin = simState?.delayMinutes || 0;
      if (delayMin > 0) {
        delayBadgeEl.className = 'delay-badge delayed';
        delayBadgeEl.textContent = `+${delayMin} min`;
      } else {
        delayBadgeEl.className = 'delay-badge';
        delayBadgeEl.textContent = 'On Time';
      }
    }

    // Render Delay Prediction Card (Innovation 1)
    this.renderDelayPrediction();

    // Render Station Timeline
    this.renderTimelineStops();
  },

  renderDelayPrediction() {
    const simState = window.Simulator?.state;
    const pred = simState?.delayPrediction || { risk: 'low', predictedDelayMin: 0, reasons: [] };

    const riskBadge = document.getElementById('delay-risk-badge');
    const textEl = document.getElementById('delay-prediction-text');

    if (riskBadge) {
      riskBadge.className = `risk-badge risk-${pred.risk}`;
      riskBadge.textContent = pred.risk.toUpperCase();
    }

    if (textEl) {
      const reasonsStr = pred.reasons.length > 0 ? pred.reasons.join(' · ') : 'Normal operational conditions';
      textEl.textContent = `Estimated delay: ${pred.predictedDelayMin} mins. Primary factors: ${reasonsStr}.`;
    }

    // Render Chart.js
    const canvas = document.getElementById('delay-chart');
    if (canvas && typeof Chart !== 'undefined') {
      const ctx = canvas.getContext('2d');
      if (this.state.delayChartInstance) {
        this.state.delayChartInstance.destroy();
      }

      const stops = simState?.scheduleStops || [];
      const labels = stops.map(s => s.stationName.split(' ')[0]);
      const data = stops.map((_, i) => Math.max(0, Math.round((i / Math.max(1, stops.length - 1)) * (pred.predictedDelayMin || 0))));

      this.state.delayChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
          labels: labels.length > 0 ? labels : ['Orig', 'Stn1', 'Stn2', 'Dest'],
          datasets: [{
            label: 'Predicted Delay (min)',
            data: data.length > 0 ? data : [0, 2, 5, 8],
            borderColor: '#F28C28',
            backgroundColor: 'rgba(242, 140, 40, 0.1)',
            fill: true,
            tension: 0.35,
            pointRadius: 3
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            y: { beginAtZero: true, ticks: { font: { size: 9 } } },
            x: { ticks: { font: { size: 9 } } }
          }
        }
      });
    }
  },

  renderTimelineStops() {
    const timeline = document.getElementById('live-timeline');
    if (!timeline) return;

    const stops = window.Simulator?.state?.scheduleStops || [];
    const curIdx = window.Simulator?.state?.currentStopIndex || 0;

    timeline.innerHTML = stops.map((stop, i) => {
      let statusClass = 'upcoming';
      let statusText = 'Upcoming';
      if (i < curIdx) {
        statusClass = 'passed';
        statusText = 'Departed';
      } else if (i === curIdx) {
        statusClass = 'current';
        statusText = window.Simulator?.state?.stage === 'travelling' ? 'En Route to' : 'Current Station';
      }

      const arrTime = stop.arrivalTime ? `${stop.arrivalTime.getHours().toString().padStart(2,'0')}:${stop.arrivalTime.getMinutes().toString().padStart(2,'0')}` : '--';
      const depTime = stop.departureTime ? `${stop.departureTime.getHours().toString().padStart(2,'0')}:${stop.departureTime.getMinutes().toString().padStart(2,'0')}` : '--';

      return `
        <div class="timeline-station ${statusClass}">
          <div class="timeline-dot"></div>
          <div class="timeline-info">
            <span class="timeline-station-name">${stop.stationName} (P${stop.platform || 1})</span>
            <div class="timeline-times">
              <span>Arr: ${arrTime}</span>
              <span>Dep: ${depTime}</span>
            </div>
          </div>
          <span class="timeline-status">${statusText}</span>
        </div>
      `;
    }).join('');
  },

  // ─── Platform & Boarding ─────────────────────────────────────────────────
  renderPlatformScreen() {
    const b = this.state.booking;
    if (!b) return;

    const simState = window.Simulator?.state;
    const currentPlatform = simState?.platform || b.fromStation.platform || 1;
    const myCoach = b.selectedSeats[0]?.coachId || 'B1';

    // Platform number card
    const pCard = document.getElementById('platform-info-card');
    if (pCard) {
      pCard.innerHTML = `
        <div class="platform-number-display">
          <div class="platform-num">
            <span class="platform-num-label">Platform</span>
            <span class="platform-num-value">${currentPlatform}</span>
          </div>
          <div class="platform-details">
            <div class="platform-detail-row">
              <strong>Train:</strong> <span>${b.train.name} (${b.train.number})</span>
            </div>
            <div class="platform-detail-row">
              <strong>Departs:</strong> <span>${b.fromStation.departureTime}</span>
            </div>
            <div class="platform-detail-row">
              <strong>Gate:</strong> <span>Gate 4B (Direct Concourse Lift)</span>
            </div>
          </div>
        </div>
        ${simState?.platformChanged ? `
          <div style="background:rgba(242,140,40,0.15); border:1px solid var(--orange); border-radius:8px; padding:8px 12px; font-size:12px; color:var(--navy); font-weight:700;">
            ⚠️ Platform was changed to Platform ${currentPlatform}. Please use Concourse Bridge 2.
          </div>
        ` : ''}
      `;
    }

    // Platform Diagram with Coach Positions
    const diag = document.getElementById('platform-diagram');
    if (diag) {
      const coaches = ['E1', 'E2', 'B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8'];
      diag.innerHTML = `
        <div style="font-size:11px; color:var(--grey-600); margin-bottom:6px;">← Engine Direction (Front)</div>
        <div class="platform-track">
          <div class="platform-coaches-row">
            ${coaches.map(cId => {
              const isExec = cId.startsWith('E');
              const isMyCoach = cId === myCoach;
              const cl = isMyCoach ? 'my-coach' : (isExec ? 'executive' : 'business');
              return `
                <div class="platform-coach-block ${cl}">
                  ${cId}
                </div>
              `;
            }).join('')}
          </div>
        </div>
        <p style="font-size:11px; color:var(--grey-600); margin-top:8px;">
          Your coach <strong>${myCoach}</strong> stops near Pillar 14 on Platform ${currentPlatform}.
        </p>
      `;
    }

    // Boarding status
    const bStatusDisp = document.getElementById('boarding-status-display');
    if (bStatusDisp) {
      const bStatus = simState?.boardingStatus || 'not-open';
      let pillText = 'Boarding Not Open';
      let pillClass = 'not-open';

      if (bStatus === 'boarding') {
        pillText = '🟢 Boarding in Progress';
        pillClass = 'boarding';
      } else if (bStatus === 'closing') {
        pillText = '🔴 Boarding Closing Soon!';
        pillClass = 'closing';
      } else if (bStatus === 'departed') {
        pillText = 'Train Departed';
        pillClass = 'departed';
      }

      bStatusDisp.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span class="boarding-status-pill ${pillClass}">${pillText}</span>
          <span style="font-size:12px; color:var(--grey-600);">Scheduled: ${b.fromStation.departureTime}</span>
        </div>
      `;
    }
  },

  // ─── Station Navigation ──────────────────────────────────────────────────
  renderStationNavScreen() {
    const stationId = this.state.booking?.fromStation.id || 'BKC';
    const guide = this.state.stationGuides[stationId] || this.state.stationGuides['BKC'];
    const stationInfo = this.state.stations.find(s => s.id === stationId);

    // 1. Tab Guide (Steps)
    const stepsContainer = document.getElementById('station-guide-steps');
    if (stepsContainer && guide) {
      const steps = guide.steps || [];
      stepsContainer.innerHTML = steps.map((step, idx) => {
        const stepNum = idx + 1;
        let title = step.titleEn;
        let instruction = step.instructionEn;
        if (window.i18n.currentLang === 'hi') {
          title = step.titleHi || title;
          instruction = step.instructionHi || instruction;
        } else if (window.i18n.currentLang === 'mr') {
          title = step.titleMr || title;
          instruction = step.instructionMr || instruction;
        }

        const isActive = stepNum === this.state.currentNavStep;
        const isDone = stepNum < this.state.currentNavStep;

        return `
          <div class="guide-step-card ${isActive ? 'active-step' : ''} ${isDone ? 'completed-step' : ''}">
            <div class="step-card-header">
              <div class="step-phase-icon">
                ${step.phase === 'Entry' ? '🚪' : (step.phase === 'Security' ? '🛡️' : (step.phase === 'Platform' ? '🚉' : (step.phase === 'Coach' ? '🚄' : '💺')))}
              </div>
              <span class="step-card-title">${title}</span>
              <span class="step-card-time">~${step.walkTimeMinutes} min</span>
            </div>
            <p class="step-instruction">${instruction}</p>
            ${isActive && stepNum < steps.length ? `
              <button class="btn-next-step" onclick="App.nextNavStep()">Next Step →</button>
            ` : ''}
            ${isActive && stepNum === steps.length ? `
              <div style="margin-top:10px; font-size:12px; color:var(--green-dark); font-weight:700;">
                ✓ You have reached your seat! Ready for departure.
              </div>
            ` : ''}
          </div>
        `;
      }).join('');
    }

    // 2. Tab Facilities
    const facList = document.getElementById('facilities-list');
    if (facList && stationInfo) {
      const facs = [
        { label: 'Waiting Lounge', icon: '🛋️', val: stationInfo.facilities.waitingLounge },
        { label: 'Food Court', icon: '🍲', val: stationInfo.facilities.foodCourt },
        { label: 'Restrooms', icon: '🚻', val: stationInfo.facilities.restroom },
        { label: 'ATM', icon: '🏧', val: stationInfo.facilities.atm },
        { label: 'Wheelchair Assistance', icon: '♿', val: stationInfo.facilities.wheelchairAssistance },
        { label: 'WiFi 6G', icon: '📶', val: stationInfo.facilities.wifi },
        { label: 'Cloak Room', icon: '🧳', val: stationInfo.facilities.cloakroom },
        { label: 'EV Charging', icon: '⚡', val: stationInfo.parking.evCharging }
      ];

      facList.innerHTML = facs.map(f => `
        <div class="facility-item ${f.val ? 'available' : 'unavailable'}">
          <span class="facility-icon">${f.icon}</span>
          <span>${f.label}</span>
          <span style="font-size:10px; color:${f.val ? 'var(--green-dark)' : 'var(--grey-400)'};">
            ${f.val ? 'Available' : 'N/A'}
          </span>
        </div>
      `).join('');
    }

    // 3. Tab Transport (Taxi / Parking)
    const transportEl = document.getElementById('transport-info');
    if (transportEl && stationInfo) {
      transportEl.innerHTML = `
        <div class="transport-card">
          <h3>🅿️ Station Parking</h3>
          <p style="font-size:13px; color:var(--grey-700); line-height:1.5;">
            Capacity: <strong>${stationInfo.parking.capacity} vehicles</strong><br>
            Hourly rate: <strong>₹${stationInfo.parking.chargePerHour}/hour</strong><br>
            EV Fast Charging: <strong>${stationInfo.parking.evCharging ? 'Available' : 'Not available'}</strong>
          </p>
        </div>
        <div class="transport-card">
          <h3>🚕 Taxis & Feeder Transit</h3>
          <p style="font-size:13px; color:var(--grey-700); line-height:1.5;">
            Pre-paid Taxi Booth: <strong>Exit Gate 2</strong><br>
            App Pick-up (Uber/Ola): <strong>Pillar Zone B3</strong><br>
            Direct Metro Connection: <strong>Line 3 Underground Concourse</strong>
          </p>
        </div>
      `;
    }

    // 4. Tab Accessibility
    const accessEl = document.getElementById('accessibility-info');
    if (accessEl && guide) {
      accessEl.innerHTML = `
        <div class="access-card">
          <h3>♿ Dedicated Special Assistance</h3>
          <p style="font-size:13px; color:var(--grey-700); line-height:1.5;">
            Help Desk: <strong>${guide.accessibilityServices?.helpDeskLocation || 'Main Concourse'}</strong><br>
            Dedicated Lifts: <strong>Level Concourse to Platform 1 & 2</strong><br>
            Tactile Flooring & Braille Maps: <strong>Available throughout station</strong>
          </p>
          <button class="btn-wheelchair" onclick="App.requestWheelchairAssistance()">
            ${window.i18n.t('stationNav.requestWheelchair')}
          </button>
        </div>
      `;
    }
  },

  nextNavStep() {
    this.state.currentNavStep++;
    this.renderStationNavScreen();
  },

  requestWheelchairAssistance() {
    this.showToast(window.i18n.t('stationNav.wheelchairRequested'), 'success');
  },

  // ─── Journey Mode ────────────────────────────────────────────────────────
  renderJourneyModeScreen() {
    const b = this.state.booking;
    if (!b) return;

    const sim = window.Simulator?.state;
    const trainInfoEl = document.getElementById('jm-train-info');
    if (trainInfoEl) {
      trainInfoEl.textContent = `${b.train.name} (${b.train.number}) · Coach ${b.selectedSeats[0]?.coachId || 'B1'}`;
    }

    const curLocEl = document.getElementById('jm-current-location');
    const speedEl = document.getElementById('jm-speed');
    const nextStnEl = document.getElementById('jm-next-station');
    const etaEl = document.getElementById('jm-eta');

    if (curLocEl) curLocEl.textContent = window.Simulator?.getCurrentStationName() || b.fromStation.name;
    if (speedEl) speedEl.textContent = `${sim?.speed_kmh || 305} km/h`;
    if (nextStnEl) nextStnEl.textContent = window.Simulator?.getNextStationName() || b.toStation.name;
    if (etaEl) etaEl.textContent = `ETA: ${window.Simulator?.getNextStationETA() || '15 min'}`;

    // Mini cards
    const jmCoach = document.getElementById('jm-coach');
    const jmSeat = document.getElementById('jm-seat');
    const jmDest = document.getElementById('jm-destination');
    const jmDestEta = document.getElementById('jm-dest-eta');

    if (jmCoach) jmCoach.textContent = b.selectedSeats[0]?.coachId || 'B1';
    if (jmSeat) jmSeat.textContent = b.selectedSeats.map(s => s.seatNumber).join(', ');
    if (jmDest) jmDest.textContent = b.toStation.name;
    if (jmDestEta) jmDestEta.textContent = `${sim?.etaMinutes || 45} min`;

    // Progress bar
    const progressFill = document.getElementById('jm-progress-fill');
    if (progressFill) {
      progressFill.style.width = `${sim?.journeyProgressPercent || 35}%`;
    }

    const fromLabel = document.getElementById('jm-from-label');
    const toLabel = document.getElementById('jm-to-label');
    if (fromLabel) fromLabel.textContent = b.fromStation.name;
    if (toLabel) toLabel.textContent = b.toStation.name;

    // Recent notifications list
    const notifsList = document.getElementById('jm-recent-notifs');
    if (notifsList && sim?.notifications) {
      const recent = sim.notifications.slice(0, 3);
      if (recent.length === 0) {
        notifsList.innerHTML = `<span style="font-size:12px; color:rgba(255,255,255,0.5);">No recent updates. Everything on track.</span>`;
      } else {
        notifsList.innerHTML = recent.map(n => `
          <div class="jm-notif-item">
            <span>${n.icon}</span>
            <div style="flex:1;">
              <div>${n.body}</div>
              <span style="font-size:10px; opacity:0.6;">${n.time}</span>
            </div>
          </div>
        `).join('');
      }
    }
  },

  // ─── Notifications Screen ────────────────────────────────────────────────
  renderNotificationsScreen() {
    const list = document.getElementById('notifications-list');
    if (!list) return;

    const notifs = window.Simulator?.state?.notifications || [];
    if (notifs.length === 0) {
      list.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">🔔</div>
          <h3>${window.i18n.t('notif.empty')}</h3>
        </div>
      `;
      return;
    }

    list.innerHTML = notifs.map(n => `
      <div class="notif-item ${n.type}">
        <span class="notif-icon">${n.icon}</span>
        <div class="notif-content">
          <div class="notif-title">${n.title}</div>
          <div class="notif-body">${n.body}</div>
          <div class="notif-time">${n.time}</div>
        </div>
      </div>
    `).join('');
  },

  updateNotificationBadge() {
    const badge = document.querySelector('.notif-badge');
    const count = window.Simulator?.state?.notifications?.length || 0;
    if (badge) {
      if (count > 0) {
        badge.textContent = count;
        badge.classList.remove('hidden');
      } else {
        badge.classList.add('hidden');
      }
    }
  },

  // ─── Smart AI Assistant (Floating Chat + Web Speech Mic) ─────────────────
  setupAssistant() {
    const fab = document.getElementById('chat-toggle');
    const widget = document.getElementById('chat-widget');
    const closeBtn = document.getElementById('chat-close');
    const sendBtn = document.getElementById('chat-send');
    const input = document.getElementById('chat-input');

    if (fab && widget) {
      fab.addEventListener('click', () => {
        widget.classList.toggle('hidden');
      });
    }

    if (closeBtn && widget) {
      closeBtn.addEventListener('click', () => {
        widget.classList.add('hidden');
      });
    }

    const sendMsg = () => {
      const q = input.value.trim();
      if (!q) return;
      this.handleAssistantQuestion(q);
      input.value = '';
    };

    if (sendBtn) sendBtn.addEventListener('click', sendMsg);
    if (input) {
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') sendMsg();
      });
    }
  },

  handleAssistantQuestion(query) {
    const messagesEl = document.getElementById('chat-messages');
    if (!messagesEl) return;

    // Append User Message
    const userMsg = document.createElement('div');
    userMsg.className = 'chat-bubble user';
    userMsg.textContent = query;
    messagesEl.appendChild(userMsg);

    // Generate Contextual Answer
    const answer = this.generateAssistantAnswer(query);

    // Bot response with slight delay
    setTimeout(() => {
      const botMsg = document.createElement('div');
      botMsg.className = 'chat-bubble bot';
      botMsg.textContent = answer;
      messagesEl.appendChild(botMsg);
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }, 400);

    messagesEl.scrollTop = messagesEl.scrollHeight;
  },

  generateAssistantAnswer(q) {
    const lower = q.toLowerCase();
    const b = this.state.booking;
    const sim = window.Simulator?.state;

    // Platform query
    if (lower.includes('platform') || lower.includes('plat') || lower.includes('track')) {
      const p = sim?.platform || b?.fromStation.platform || 1;
      return `Your train departs from Platform ${p}. ${sim?.platformChanged ? '(Note: Platform was changed from 1 to 2!)' : 'Clear signage is posted on Concourse Level.'}`;
    }

    // Seat / Coach query
    if (lower.includes('seat') || lower.includes('coach') || lower.includes('berth')) {
      if (b && b.selectedSeats?.length > 0) {
        const seats = b.selectedSeats.map(s => `${s.coachId}-${s.seatNumber}`).join(', ');
        return `Your reserved seat is ${seats} in ${b.seatClass} Class.`;
      }
      return 'You have not booked any seats yet. Search and select a train to book your seat.';
    }

    // Reach / Arrival / ETA query
    if (lower.includes('reach') || lower.includes('arrive') || lower.includes('eta') || lower.includes('time')) {
      if (b) {
        const nextStn = window.Simulator?.getNextStationName();
        const eta = window.Simulator?.getNextStationETA();
        return `You are approaching ${nextStn} with an estimated arrival in ${eta}. Destination ${b.toStation.name} scheduled for ${b.toStation.arrivalTime}.`;
      }
      return 'Average transit time from Mumbai BKC to Ahmedabad is 2h 07m on MAHSR Express.';
    }

    // Delay query
    if (lower.includes('delay') || lower.includes('late') || lower.includes('status')) {
      const d = sim?.delayMinutes || 0;
      if (d === 0) {
        return 'Good news! Your MAHSR bullet train is running strictly on time at bullet speed.';
      } else {
        return `Your train is currently running with a minor delay of ${d} minutes due to corridor signaling clearance.`;
      }
    }

    // Restroom / Washroom query
    if (lower.includes('restroom') || lower.includes('toilet') || lower.includes('washroom')) {
      return 'Restrooms are available on all MAHSR coaches at both ends, and in the station waiting lounge near Gate 2.';
    }

    // Wheelchair / Accessibility query
    if (lower.includes('wheelchair') || lower.includes('handicap') || lower.includes('access') || lower.includes('disab')) {
      return 'Wheelchair assistance is free of charge! You can request it in the Station Navigation > Access tab or ask staff at the Help Desk near Gate 1.';
    }

    // Food / Pantry query
    if (lower.includes('food') || lower.includes('pantry') || lower.includes('eat') || lower.includes('meal')) {
      return 'Complimentary catering is provided in Executive class. Business class passengers can order refreshments from the on-board pantry cart.';
    }

    // Default Fallback
    return `I can help you with platform assignments, seat location, live arrival ETA, delay status, restrooms, and wheelchair assistance. How may I assist your MAHSR journey?`;
  },

  initSpeechRecognition() {
    const micBtn = document.getElementById('chat-mic');
    if (!micBtn) return;

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      micBtn.style.opacity = '0.5';
      micBtn.title = 'Voice input not supported in this browser';
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.lang = window.i18n.currentLang === 'hi' ? 'hi-IN' : (window.i18n.currentLang === 'mr' ? 'mr-IN' : 'en-IN');

    recognition.onstart = () => {
      this.state.isListening = true;
      micBtn.classList.add('listening');
    };

    recognition.onend = () => {
      this.state.isListening = false;
      micBtn.classList.remove('listening');
    };

    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      const input = document.getElementById('chat-input');
      if (input) {
        input.value = transcript;
        this.handleAssistantQuestion(transcript);
      }
    };

    micBtn.addEventListener('click', () => {
      if (this.state.isListening) {
        recognition.stop();
      } else {
        recognition.lang = window.i18n.currentLang === 'hi' ? 'hi-IN' : (window.i18n.currentLang === 'mr' ? 'mr-IN' : 'en-IN');
        try { recognition.start(); } catch(e) {}
      }
    });
  },

  // ─── Simulator Hooks & Floating Notification Preview Panel ───────────────
  setupSimulatorHooks() {
    if (!window.Simulator) return;

    // Listen to Simulator events
    window.Simulator.on('onTick', (state) => {
      const simTimeEl = document.getElementById('sim-time');
      const timeStr = window.Simulator.getFormattedSimTime();

      if (simTimeEl) simTimeEl.textContent = timeStr;

      // Update Live Status if on that screen
      if (this.state.currentScreen === 'live-status') {
        const speedEl = document.getElementById('live-speed');
        if (speedEl) speedEl.textContent = `${state.speed_kmh} km/h`;
        this.renderTimelineStops();
      }

      // Update Platform Screen
      if (this.state.currentScreen === 'platform') {
        this.renderPlatformScreen();
      }

      // Update Journey Mode
      if (this.state.currentScreen === 'journey-mode') {
        this.renderJourneyModeScreen();
      }
    });

    window.Simulator.on('onNotification', (notif) => {
      this.showToast(notif.body, notif.type);
      this.updateNotificationBadge();
      if (this.state.currentScreen === 'notifications') {
        this.renderNotificationsScreen();
      }
    });

    window.Simulator.on('onPlatformChange', () => {
      if (this.state.currentScreen === 'platform') {
        this.renderPlatformScreen();
      }
    });

    // Floating Notification Preview Panel (Presentation Mode)
    const notifToggle = document.getElementById('notif-demo-toggle');
    const notifPanel = document.getElementById('notif-demo-panel');
    const notifClose = document.getElementById('notif-demo-close');

    if (notifToggle && notifPanel) {
      notifToggle.addEventListener('click', () => {
        notifPanel.classList.toggle('hidden');
      });
    }

    if (notifClose && notifPanel) {
      notifClose.addEventListener('click', () => {
        notifPanel.classList.add('hidden');
      });
    }

    document.querySelectorAll('.notif-demo-btn[data-notif]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.triggerPreviewNotification(btn.getAttribute('data-notif'));
      });
    });
  },

  triggerPreviewNotification(kind) {
    const b = this.state.booking;
    const sim = window.Simulator;
    const coach = b?.selectedSeats?.[0]?.coachId || 'B1';
    const destName = b?.toStation?.name || 'Ahmedabad';
    const nextStation = sim?.getNextStationName() !== '--' ? sim.getNextStationName() : 'Surat';
    const currentPlatform = sim?.state?.platform || b?.fromStation?.platform || 1;
    const nowTime = new Date();
    const timeLabel = `${nowTime.getHours().toString().padStart(2, '0')}:${nowTime.getMinutes().toString().padStart(2, '0')}`;

    let type = 'info';
    let icon = 'ℹ️';
    let title = 'Journey Update';
    let body = '';

    switch (kind) {
      case 'departure30':
        type = 'info';
        icon = '⏰';
        title = 'Departure Reminder';
        body = window.i18n.t('notif.departure30');
        break;
      case 'platformAssigned':
        type = 'info';
        icon = '🚉';
        title = 'Platform Assigned';
        body = window.i18n.t('notif.proceedPlatform', { n: currentPlatform });
        break;
      case 'platformChanged': {
        const oldP = currentPlatform;
        const newP = oldP === 1 ? 2 : 1;
        if (sim?.state) {
          sim.state.platform = newP;
          sim.state.platformChanged = true;
          if (sim.state.scheduleStops?.length > 0) {
            sim.state.scheduleStops[0].platform = newP;
          }
          sim.emit('onPlatformChange', { oldPlatform: oldP, newPlatform: newP });
        }
        type = 'warning';
        icon = '⚠️';
        title = 'Platform Changed';
        body = window.i18n.t('notif.platformChanged', { old: oldP, new: newP });
        break;
      }
      case 'boardingStarted':
        if (sim?.state) sim.state.boardingStatus = 'boarding';
        if (this.state.currentScreen === 'platform') this.renderPlatformScreen();
        type = 'success';
        icon = '🚂';
        title = 'Boarding Started';
        body = window.i18n.t('notif.boardingStarted', { coach });
        break;
      case 'trainDelayed':
        if (sim?.state) {
          sim.state.delayMinutes = (sim.state.delayMinutes || 0) + 12;
        }
        if (this.state.currentScreen === 'live-status') this.renderLiveStatusScreen();
        type = 'warning';
        icon = '⚠️';
        title = 'Delay Alert';
        body = window.i18n.t('notif.delayAlert', { mins: sim?.state?.delayMinutes || 12, eta: '08:19' });
        break;
      case 'trainDeparted':
        if (sim?.state) sim.state.boardingStatus = 'departed';
        type = 'info';
        icon = '🚄';
        title = 'Train Departed';
        body = window.i18n.t('notif.trainDeparted');
        break;
      case 'nextStation':
        type = 'info';
        icon = '📍';
        title = 'Next Station';
        body = window.i18n.t('notif.nextStation', { station: nextStation, mins: 10 });
        break;
      case 'approachingDest':
        type = 'warning';
        icon = '🏁';
        title = 'Destination Approaching';
        body = window.i18n.t('notif.approachingDest', { station: destName });
        break;
      case 'arrived':
        type = 'success';
        icon = '🎉';
        title = 'Arrived';
        body = window.i18n.t('notif.arrived', { station: destName });
        break;
      default:
        return;
    }

    if (sim?.state?.notifications) {
      sim.state.notifications.unshift({
        id: Date.now() + Math.random(),
        type,
        icon,
        title,
        body,
        time: timeLabel
      });
    }

    this.showToast(body, type);
    this.updateNotificationBadge();
    if (this.state.currentScreen === 'notifications') {
      this.renderNotificationsScreen();
    }
    if (this.state.currentScreen === 'journey-mode') {
      this.renderJourneyModeScreen();
    }
  },

  // ─── Toast Notifications ─────────────────────────────────────────────────
  showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    const iconMap = { success: '✓', warning: '⚠️', info: 'ℹ️' };
    toast.innerHTML = `
      <span class="toast-icon">${iconMap[type] || 'ℹ️'}</span>
      <span class="toast-text">${message}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.style.animation = 'toastOut 0.3s forwards';
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  }
};

// Global Boot
window.App = App;
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
