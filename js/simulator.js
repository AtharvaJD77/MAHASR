/**
 * MAHSR Connect - Train Simulator
 * Simulates a real train journey with configurable speed.
 * 1 real second = N simulated minutes (N = speed multiplier).
 *
 * Stages:
 *  pre-departure (30 min before) → platform assignment → platform change
 *  → boarding → departure → travelling → arrival at each station
 *  → destination approaching → final arrival
 */

const Simulator = {
  // ─── State ───────────────────────────────────────────────────────────────
  isRunning: false,
  isPaused: false,
  speed: 5,          // 1 real second = 5 simulated minutes
  intervalId: null,
  tickIntervalMs: 1000,  // tick every 1 real second

  // Simulated journey state
  state: {
    stage: 'idle',  // idle | pre-departure | platform-assigned | platform-changed | boarding | travelling | arrived
    simTime: null,          // Current simulated Date object
    departureTime: null,    // Departure Date
    originStationId: null,
    destStationId: null,
    trainNumber: null,
    trainData: null,
    scheduleStops: [],       // Array of {stationId, stationName, arrivalTime, departureTime, platform, ...}
    currentStopIndex: 0,     // Which stop we just departed from / are at
    nextStopIndex: 1,
    platform: 1,
    originalPlatform: 1,
    platformChanged: false,
    boardingStatus: 'not-open', // not-open | boarding | closing | departed
    delayMinutes: 0,
    speed_kmh: 0,
    weather: 'clear',        // clear | rain | fog
    congestion: 'low',       // low | medium | high
    hasBoarded: false,
    journeyProgressPercent: 0,
    etaMinutes: 0,
    notifications: [],       // Array of {id, type, title, body, time, icon}
    delayPrediction: {
      risk: 'low',
      predictedDelayMin: 0,
      reasons: [],
      byStation: []
    }
  },

  // ─── Listeners ────────────────────────────────────────────────────────────
  listeners: {
    onTick: [],
    onNotification: [],
    onStageChange: [],
    onPlatformChange: [],
  },

  on(event, callback) {
    if (this.listeners[event]) this.listeners[event].push(callback);
  },

  emit(event, data) {
    if (this.listeners[event]) {
      this.listeners[event].forEach(cb => { try { cb(data); } catch(e) {} });
    }
  },

  // ─── Initialization ───────────────────────────────────────────────────────
  /**
   * Initialize with booking data.
   * @param {object} booking - The user's booking (from App.state.booking)
   * @param {object} trainData - Full train data from trains.json
   */
  init(booking, trainData) {
    this.reset();
    if (!booking || !trainData) return;

    // Build schedule with real Date objects
    // We set "today" as the simulated journey day
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const scheduleStops = [];
    const originId = booking.fromStation.id;
    const destId = booking.toStation.id;

    let started = false;
    for (const stop of trainData.schedule) {
      if (stop.stationId === originId) started = true;
      if (!started) continue;

      const departure = stop.departure ? this._parseTime(stop.departure, today, stop.dayOffset || 0) : null;
      const arrival = stop.arrival ? this._parseTime(stop.arrival, today, stop.dayOffset || 0) : null;

      scheduleStops.push({
        stationId: stop.stationId,
        stationName: stop.stationName,
        arrivalTime: arrival,
        departureTime: departure,
        platform: stop.platform || 1,
        distanceFromOrigin: stop.distanceFromOrigin || 0,
        halt: stop.halt || 0
      });

      if (stop.stationId === destId) break;
    }

    this.state.scheduleStops = scheduleStops;
    this.state.departureTime = scheduleStops[0].departureTime;
    this.state.originStationId = originId;
    this.state.destStationId = destId;
    this.state.trainNumber = trainData.trainNumber;
    this.state.trainData = trainData;
    this.state.platform = scheduleStops[0].platform;
    this.state.originalPlatform = scheduleStops[0].platform;

    // Start simulated time 35 minutes before departure
    const startTime = new Date(this.state.departureTime.getTime() - 35 * 60 * 1000);
    this.state.simTime = startTime;

    // Generate weather and congestion
    this._generateConditions();

    // Calculate delay prediction
    this._calculateDelayPrediction();

    this.state.stage = 'pre-departure';
    this.state.currentStopIndex = 0;
    this.state.nextStopIndex = 1;
  },

  _parseTime(timeStr, baseDate, dayOffset) {
    const [h, m] = timeStr.split(':').map(Number);
    const d = new Date(baseDate);
    d.setDate(d.getDate() + (dayOffset || 0));
    d.setHours(h, m, 0, 0);
    return d;
  },

  _generateConditions() {
    const hour = this.state.departureTime ? this.state.departureTime.getHours() : 10;
    const weathers = ['clear', 'clear', 'clear', 'rain', 'fog'];
    const congestions = ['low', 'low', 'medium', 'medium', 'high'];
    // Peak hours = higher congestion
    if (hour >= 7 && hour <= 10) {
      this.state.congestion = ['medium', 'high'][Math.floor(Math.random() * 2)];
    } else if (hour >= 17 && hour <= 20) {
      this.state.congestion = ['medium', 'high'][Math.floor(Math.random() * 2)];
    } else {
      this.state.congestion = congestions[Math.floor(Math.random() * congestions.length)];
    }
    this.state.weather = weathers[Math.floor(Math.random() * weathers.length)];
  },

  /**
   * Rule-based delay prediction engine.
   * Factors: time of day, weather, congestion.
   * Outputs risk level, predicted delay, reasons.
   */
  _calculateDelayPrediction() {
    let riskScore = 0;
    const reasons = [];

    // Factor 1: Time of day
    const hour = this.state.departureTime ? new Date(this.state.departureTime).getHours() : 10;
    if ((hour >= 7 && hour <= 10) || (hour >= 17 && hour <= 20)) {
      riskScore += 25;
      reasons.push('Peak hour travel corridor');
    }

    // Factor 2: Weather
    if (this.state.weather === 'rain') {
      riskScore += 20;
      reasons.push('Precipitation on Western Coastal sector');
    } else if (this.state.weather === 'fog') {
      riskScore += 35;
      reasons.push('Reduced visibility signaling speed limitation');
    }

    // Factor 3: Congestion
    if (this.state.congestion === 'high') {
      riskScore += 30;
      reasons.push('High station platform occupancy');
    } else if (this.state.congestion === 'medium') {
      riskScore += 15;
      reasons.push('Moderate corridor density');
    }

    // Determine risk level
    let risk, predictedDelayMin;
    if (riskScore >= 60) {
      risk = 'high';
      predictedDelayMin = Math.floor(Math.random() * 10) + 12; // 12-22 min
    } else if (riskScore >= 30) {
      risk = 'medium';
      predictedDelayMin = Math.floor(Math.random() * 6) + 4; // 4-10 min
    } else {
      risk = 'low';
      predictedDelayMin = 0;
    }

    // Build per-station predictions (for chart)
    const byStation = this.state.scheduleStops.map((stop, i) => ({
      station: stop.stationName.split(' ').slice(-1)[0], // short name
      delayMin: i === 0 ? 0 : Math.max(0, Math.round((i / (this.state.scheduleStops.length || 1)) * predictedDelayMin))
    }));

    this.state.delayPrediction = { risk, predictedDelayMin, reasons, byStation };
  },

  // ─── Simulation Loop ──────────────────────────────────────────────────────
  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.isPaused = false;
    this.intervalId = setInterval(() => this._tick(), this.tickIntervalMs);
    console.log('[Simulator] Started, speed:', this.speed, 'x');
  },

  pause() {
    if (!this.isRunning) return;
    this.isPaused = true;
    this.isRunning = false;
    clearInterval(this.intervalId);
    this.intervalId = null;
  },

  resume() {
    if (this.isRunning) return;
    this.start();
  },

  reset() {
    clearInterval(this.intervalId);
    this.intervalId = null;
    this.isRunning = false;
    this.isPaused = false;
    this.state = {
      stage: 'idle',
      simTime: null,
      departureTime: null,
      originStationId: null,
      destStationId: null,
      trainNumber: null,
      trainData: null,
      scheduleStops: [],
      currentStopIndex: 0,
      nextStopIndex: 1,
      platform: 1,
      originalPlatform: 1,
      platformChanged: false,
      boardingStatus: 'not-open',
      delayMinutes: 0,
      speed_kmh: 0,
      weather: 'clear',
      congestion: 'low',
      hasBoarded: false,
      journeyProgressPercent: 0,
      etaMinutes: 0,
      notifications: [],
      delayPrediction: { risk: 'low', predictedDelayMin: 0, reasons: [], byStation: [] }
    };
  },

  setSpeed(multiplier) {
    this.speed = Number(multiplier) || 5;
  },

  _tick() {
    if (!this.state.simTime) return;

    // Advance simulated time: 1 tick = (speed) simulated minutes
    const advanceMs = this.speed * 60 * 1000;
    this.state.simTime = new Date(this.state.simTime.getTime() + advanceMs);

    this._processStage();
    this.emit('onTick', this.state);
  },

  _processStage() {
    const now = this.state.simTime;
    const dep = this.state.departureTime;
    if (!dep) return;
    const minutesUntilDep = (dep - now) / 60000;
    const stops = this.state.scheduleStops;

    switch (this.state.stage) {
      case 'pre-departure':
        this._updateSpeed(0);
        // 30 min before: announce
        if (minutesUntilDep <= 30 && minutesUntilDep > 25) {
          this._notify('info', '⏰', i18n.t('notif.departure30'), 'departure30');
        }
        // 20 min before: assign platform
        if (minutesUntilDep <= 20) {
          this._notify('info', '🚉', i18n.t('notif.proceedPlatform', { n: this.state.platform }), 'platform-assigned');
          this._setStage('platform-assigned');
        }
        break;

      case 'platform-assigned':
        this._updateSpeed(0);
        // 10 min before: trigger platform change (demo feature requirement)
        if (minutesUntilDep <= 10 && !this.state.platformChanged) {
          this._triggerPlatformChange();
        }
        // 5 min before: boarding starts
        if (minutesUntilDep <= 5) {
          this.state.boardingStatus = 'boarding';
          const coach = this._getMyCoach();
          this._notify('success', '🚂', i18n.t('notif.boardingStarted', { coach }), 'boarding-started');
          this._setStage('boarding');
        }
        break;

      case 'boarding':
        this._updateSpeed(0);
        // 1 min before departure: closing
        if (minutesUntilDep <= 1 && minutesUntilDep > 0) {
          this.state.boardingStatus = 'closing';
        }
        // Departure time reached
        if (now >= dep) {
          this.state.boardingStatus = 'departed';
          this._notify('info', '🚄', i18n.t('notif.trainDeparted'), 'train-departed');
          this._setStage('travelling');
          this.state.currentStopIndex = 0;
          this.state.nextStopIndex = 1;
        }
        break;

      case 'travelling':
        this._processTravelling(now, stops);
        break;

      case 'arrived':
        this._updateSpeed(0);
        break;
    }

    // Update progress and ETA
    this._updateProgress(now, stops);
  },

  _processTravelling(now, stops) {
    const currentStop = stops[this.state.currentStopIndex];
    const nextStop = stops[this.state.nextStopIndex];

    if (!nextStop) {
      if (this.state.stage !== 'arrived') {
        this._setStage('arrived');
        this._updateSpeed(0);
        this.state.boardingStatus = 'departed';
        this._notify('success', '🎉', i18n.t('notif.arrived', { station: stops[stops.length-1].stationName }), 'arrived');
      }
      return;
    }

    const depTime = currentStop.departureTime || currentStop.arrivalTime;
    const nextArrival = nextStop.arrivalTime || nextStop.departureTime;
    if (!depTime || !nextArrival) return;

    const totalMs = nextArrival - depTime;
    const elapsed = now - depTime;
    const frac = Math.max(0, Math.min(1, elapsed / (totalMs || 1)));

    // Cruising speed simulation (~300-320 km/h)
    if (frac > 0.15 && frac < 0.85) {
      this._updateSpeed(this._calcSpeed(currentStop, nextStop));
    } else if (frac <= 0.15) {
      this._updateSpeed(100 + frac * 1200);
    } else {
      this._updateSpeed(Math.max(60, 310 * (1 - (frac - 0.85) * 6)));
    }

    // Approaching next station (10 min before arrival)
    const minsToNext = (nextArrival - now) / 60000;
    if (minsToNext <= 10 && minsToNext > 5) {
      const notifKey = `next-station-${nextStop.stationId}`;
      this._notify('info', '📍', i18n.t('notif.nextStation', { station: nextStop.stationName, mins: Math.max(1, Math.round(minsToNext)) }), notifKey);
    }

    // 15 min before destination
    if (nextStop.stationId === this.state.destStationId && minsToNext <= 15 && minsToNext > 10) {
      this._notify('warning', '🏁', i18n.t('notif.approachingDest', { station: nextStop.stationName }), 'approaching-dest');
    }

    // Arrived at next station
    if (now >= nextArrival) {
      this.state.currentStopIndex = this.state.nextStopIndex;
      this.state.nextStopIndex++;

      if (nextStop.stationId === this.state.destStationId) {
        this._setStage('arrived');
        this._updateSpeed(0);
        this._notify('success', '🎉', i18n.t('notif.arrived', { station: nextStop.stationName }), 'arrived');
        this.emit('onStageChange', { stage: 'arrived', station: nextStop });
      }
    }
  },

  _calcSpeed(fromStop, toStop) {
    const dist = (toStop.distanceFromOrigin || 0) - (fromStop.distanceFromOrigin || 0);
    const type = this.state.trainData?.type || 'Express';
    const base = type === 'Express' ? 315 : 285;
    return base + (Math.floor(Math.random() * 9) - 4);
  },

  _updateSpeed(kmh) {
    this.state.speed_kmh = Math.max(0, Math.round(kmh));
  },

  _updateProgress(now, stops) {
    const origin = stops[0];
    const dest = stops[stops.length - 1];
    if (!origin || !dest) return;

    const depTime = origin.departureTime || origin.arrivalTime;
    const arrTime = dest.arrivalTime || dest.departureTime;
    if (!depTime || !arrTime) return;

    const totalDuration = arrTime - depTime;
    const elapsed = now - depTime;
    this.state.journeyProgressPercent = Math.max(0, Math.min(100, Math.round((elapsed / totalDuration) * 100)));

    const remainingMs = arrTime - now;
    this.state.etaMinutes = Math.max(0, Math.round(remainingMs / 60000));
  },

  _setStage(stage) {
    this.state.stage = stage;
    this.emit('onStageChange', { stage });
  },

  _notify(type, icon, body, dedupeKey) {
    if (dedupeKey && this.state.notifications.some(n => n.dedupeKey === dedupeKey)) return;
    const notif = {
      id: Date.now() + Math.random(),
      type,
      icon,
      title: this._notifTitle(type),
      body,
      time: this._formatSimTime(),
      dedupeKey
    };
    this.state.notifications.unshift(notif);
    this.emit('onNotification', notif);

    // Browser Notification API support if enabled
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      try {
        new Notification(`MAHSR Connect: ${notif.title}`, {
          body: notif.body,
          icon: 'assets/logo.svg'
        });
      } catch(e) {}
    }
  },

  _notifTitle(type) {
    const map = { info: 'Journey Update', success: 'Boarding & Arrival', warning: 'Attention Required', urgent: 'Important Alert' };
    return map[type] || 'Journey Update';
  },

  _triggerPlatformChange() {
    const oldPlatform = this.state.platform;
    const newPlatform = oldPlatform === 1 ? 2 : 1;
    this.state.platform = newPlatform;
    this.state.platformChanged = true;
    if (this.state.scheduleStops.length > 0) {
      this.state.scheduleStops[0].platform = newPlatform;
    }
    this._notify('warning', '⚠️',
      i18n.t('notif.platformChanged', { old: oldPlatform, new: newPlatform }),
      'platform-changed'
    );
    this.emit('onPlatformChange', { oldPlatform, newPlatform });
  },

  _getMyCoach() {
    if (window.App && App.state.booking && App.state.booking.selectedSeats?.length > 0) {
      return App.state.booking.selectedSeats[0].coachId || 'B1';
    }
    return 'B1';
  },

  _formatSimTime() {
    if (!this.state.simTime) return '--:--';
    const h = this.state.simTime.getHours().toString().padStart(2, '0');
    const m = this.state.simTime.getMinutes().toString().padStart(2, '0');
    return `${h}:${m}`;
  },

  // ─── Skip Controls ─────────────────────────────────────────────────────────
  skipToBoarding() {
    if (!this.state.departureTime) return;
    this.state.simTime = new Date(this.state.departureTime.getTime() - 6 * 60 * 1000);
    this.state.stage = 'boarding';
    this.state.boardingStatus = 'boarding';
    this.state.platformChanged = true;
    const coach = this._getMyCoach();
    this._notify('success', '🚂', i18n.t('notif.boardingStarted', { coach }), 'boarding-started');
    this.emit('onStageChange', { stage: 'boarding' });
    this.emit('onTick', this.state);
  },

  skipToTravelling() {
    if (!this.state.departureTime) return;
    this.state.simTime = new Date(this.state.departureTime.getTime() + 4 * 60 * 1000);
    this.state.stage = 'travelling';
    this.state.boardingStatus = 'departed';
    this.state.currentStopIndex = 0;
    this.state.nextStopIndex = 1;
    this._updateSpeed(295);
    this._notify('info', '🚄', i18n.t('notif.trainDeparted'), 'train-departed');
    this.emit('onStageChange', { stage: 'travelling' });
    this.emit('onTick', this.state);
  },

  skipToDestination() {
    const stops = this.state.scheduleStops;
    if (!stops.length) return;
    const dest = stops[stops.length - 1];
    const arrTime = dest.arrivalTime || dest.departureTime;
    if (!arrTime) return;
    this.state.simTime = new Date(arrTime.getTime() - 12 * 60 * 1000);
    this.state.stage = 'travelling';
    this.state.boardingStatus = 'departed';
    this.state.currentStopIndex = Math.max(0, stops.length - 2);
    this.state.nextStopIndex = stops.length - 1;
    this._updateSpeed(260);
    this.emit('onStageChange', { stage: 'travelling' });
    this.emit('onTick', this.state);
  },

  triggerDelay() {
    const delayMin = 12;
    this.state.delayMinutes += delayMin;
    const stops = this.state.scheduleStops;
    const idx = this.state.currentStopIndex;
    for (let i = idx; i < stops.length; i++) {
      if (stops[i].arrivalTime) stops[i].arrivalTime = new Date(stops[i].arrivalTime.getTime() + delayMin * 60000);
      if (stops[i].departureTime) stops[i].departureTime = new Date(stops[i].departureTime.getTime() + delayMin * 60000);
    }
    if (this.state.departureTime && idx === 0) {
      this.state.departureTime = new Date(this.state.departureTime.getTime() + delayMin * 60000);
    }
    const dest = stops[stops.length - 1];
    const newEta = (dest.arrivalTime || dest.departureTime);
    const etaStr = newEta ? `${newEta.getHours().toString().padStart(2,'0')}:${newEta.getMinutes().toString().padStart(2,'0')}` : '--:--';
    this._notify('warning', '⚠️', i18n.t('notif.delayAlert', { mins: this.state.delayMinutes, eta: etaStr }), `delay-${Date.now()}`);
    this.emit('onTick', this.state);
  },

  // ─── Getters for UI ────────────────────────────────────────────────────────
  getCurrentStationName() {
    const stops = this.state.scheduleStops;
    return stops[this.state.currentStopIndex]?.stationName || '--';
  },

  getNextStationName() {
    const stops = this.state.scheduleStops;
    return stops[this.state.nextStopIndex]?.stationName || '--';
  },

  getNextStationETA() {
    const stops = this.state.scheduleStops;
    const next = stops[this.state.nextStopIndex];
    if (!next || !this.state.simTime) return '--';
    const arrival = next.arrivalTime || next.departureTime;
    if (!arrival) return '--';
    const mins = Math.max(0, Math.round((arrival - this.state.simTime) / 60000));
    if (mins === 0) return 'Arriving';
    return `${mins} min`;
  },

  getFormattedSimTime() {
    return this._formatSimTime();
  }
};

window.Simulator = Simulator;
