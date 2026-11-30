/**
 * MAHSR Connect - Internationalization (i18n)
 * Supports: English (en), Hindi (hi), Marathi (mr)
 * All UI text switches instantly without page reload.
 */

const i18n = {
  currentLang: 'en',

  translations: {
    en: {
      // Splash
      'splash.tagline': 'One Journey. One Platform.',
      'splash.feature1': 'Plan & Book in seconds',
      'splash.feature2': 'Step-by-step navigation',
      'splash.feature3': 'Smart real-time alerts',
      'splash.getStarted': 'Get Started',

      // Steps
      'step.plan': 'Plan',
      'step.book': 'Book',
      'step.navigate': 'Navigate',
      'step.board': 'Board',
      'step.travel': 'Travel',
      'step.arrive': 'Arrive',

      // Home
      'home.title': 'Plan Your Journey',
      'home.from': 'From',
      'home.to': 'To',
      'home.selectStation': 'Select Station',
      'home.date': 'Date',
      'home.passengers': 'Passengers',
      'home.class': 'Class',
      'home.search': '🔍 Search Trains',
      'home.quickActions': 'Quick Actions',
      'home.liveStatus': 'Live Status',
      'home.bookingTitle': 'Mumbai–Ahmedabad High Speed Rail',

      // Classes
      'class.executive': 'Executive',
      'class.business': 'Business',

      // Results
      'results.title': 'Available Trains',
      'results.sortEarliest': 'Earliest',
      'results.sortFastest': 'Fastest',
      'results.sortCheapest': 'Cheapest',
      'results.loading': 'Searching trains...',
      'results.noTrains': 'No trains found for this route and date.',
      'results.stops': 'stops',
      'results.stop': 'stop',
      'results.seatsLeft': 'seats left',
      'results.seatLeft': 'seat left',
      'results.intermediate': 'Show intermediate stations',
      'results.hideIntermediate': 'Hide intermediate stations',
      'results.book': 'Book',

      // Booking
      'booking.selectSeat': 'Select Seats',
      'booking.selectCoach': 'Select Coach',
      'booking.proceed': 'Proceed',
      'booking.selectRequired': 'Please select {n} seat(s)',

      // Seats
      'seat.available': 'Available',
      'seat.booked': 'Booked',
      'seat.selected': 'Selected',
      'seat.accessible': 'Accessible',
      'seat.window': 'Window',
      'seat.aisle': 'Aisle',
      'seat.noneSelected': 'No seats selected',
      'seat.selected_count': '{n} of {total} seats selected',

      // Details
      'details.title': 'Passenger Details',
      'details.passenger': 'Passenger',
      'details.name': 'Full Name',
      'details.age': 'Age',
      'details.gender': 'Gender',
      'details.gender.male': 'Male',
      'details.gender.female': 'Female',
      'details.gender.other': 'Other',
      'details.contact': 'Contact Details',
      'details.phone': 'Mobile Number',
      'details.email': 'Email (optional)',
      'details.continue': 'Continue to Payment',
      'details.namePlaceholder': 'Enter full name',
      'details.agePlaceholder': 'Age',

      // Payment
      'payment.title': 'Fare Summary',
      'payment.payWith': 'Pay With',
      'payment.card': 'Card',
      'payment.netbanking': 'Net Banking',
      'payment.processing': 'Processing payment...',
      'payment.secure': 'Secured by MAHSR Payment Gateway (Demo)',
      'payment.payNow': 'Pay Now',
      'payment.baseFare': 'Base Fare',
      'payment.gst': 'GST (5%)',
      'payment.total': 'Total Amount',
      'payment.perPax': 'per passenger',
      'payment.passengers': 'passengers',

      // Confirmation
      'confirm.title': 'Booking Confirmed!',
      'confirm.startJourney': 'Start Journey Experience',
      'confirm.viewTicket': 'View My Ticket',

      // Ticket
      'ticket.pnr': 'PNR',
      'ticket.train': 'Train',
      'ticket.coach': 'Coach',
      'ticket.seats': 'Seats',
      'ticket.date': 'Date',
      'ticket.passengers': 'Passengers',
      'ticket.platform': 'Platform',
      'ticket.qrHint': 'Scan at station gates',
      'ticket.noTicket': 'No ticket booked yet',
      'ticket.bookFirst': 'Search and book a train to see your ticket here.',
      'ticket.bookNow': 'Book Now',

      // Live Status
      'live.title': 'Live Train Status',
      'live.trainNo': 'Train',
      'live.speed': 'Speed',
      'live.delay': 'Status',
      'live.onTime': 'On Time',
      'live.delayed': 'Delayed',
      'live.delayPrediction': 'Delay Prediction',
      'live.riskLevel': 'Risk Level:',
      'live.departedFrom': 'Departed from',
      'live.arrivingAt': 'Arriving at',
      'live.atStation': 'At',
      'live.passed': 'Passed',
      'live.current': 'Current',
      'live.upcoming': 'Upcoming',

      // Platform
      'platform.title': 'Platform & Boarding',
      'platform.coachPosition': 'Coach Position on Platform',
      'platform.boardingOpens': 'Boarding Opens',
      'platform.boardingCloses': 'Boarding Closes',
      'platform.gate': 'Gate',
      'platform.boarded': 'I Have Boarded ✓',
      'platform.boardingNotOpen': 'Boarding Not Yet Open',
      'platform.boardingOpen': 'Boarding in Progress',
      'platform.boardingClosing': 'Boarding Closing Soon!',
      'platform.departed': 'Train Departed',
      'platform.changed': 'Platform Changed!',

      // Station Navigation
      'stationNav.guide': 'Guide',
      'stationNav.facilities': 'Facilities',
      'stationNav.transport': 'Transport',
      'stationNav.accessibility': 'Access',
      'nav.stationNav': 'Station Navigation',
      'stationNav.nextStep': 'Next Step →',
      'stationNav.allStepsDone': 'You have reached your seat! Enjoy your journey.',
      'stationNav.stepOf': 'Step {current} of {total}',
      'stationNav.walkTime': 'Walk time: ~{n} min',
      'stationNav.requestWheelchair': '♿ Request Wheelchair Assistance',
      'stationNav.wheelchairRequested': 'Wheelchair assistance requested! Staff will assist you.',

      // Journey Mode
      'journey.title': 'Journey Mode',
      'journey.currentLocation': 'Current Location',
      'journey.nextStation': 'Next Station',
      'journey.coach': 'Coach',
      'journey.seat': 'Seat',
      'journey.destination': 'Destination',
      'journey.eta': 'Destination ETA',
      'journey.recentUpdates': 'Recent Updates',

      // Notifications
      'nav.home': 'Home',
      'nav.myTicket': 'My Ticket',
      'nav.live': 'Live',
      'nav.help': 'Help',
      'nav.navigate': 'Navigate',
      'nav.platform': 'Platform',
      'notif.title': 'Notifications',
      'notif.clearAll': 'Clear All',
      'notif.empty': 'No notifications yet',

      // Help
      'help.whyMahsr': 'Why MAHSR Connect?',
      'help.feature': 'Feature',
      'help.today': 'Today',
      'help.c1': 'Booking',
      'help.c1t': 'Multiple websites',
      'help.c2': 'Train Status',
      'help.c2t': 'Separate app',
      'help.c3': 'Station Guide',
      'help.c3t': 'Not available',
      'help.c4': 'Delay Alerts',
      'help.c4t': 'No prediction',
      'help.c5': 'Languages',
      'help.c5t': 'English only',
      'help.c6': 'Accessibility',
      'help.c6t': 'Limited',
      'help.c7': 'Notifications',
      'help.c7t': 'SMS only',
      'help.contact': 'Contact & Support',
      'help.emergency': 'Emergency Services',
      'help.emergency.train': 'Train Emergency',
      'help.emergency.medical': 'Medical Help',
      'help.simNote': 'All data is simulated for demonstration purposes.',

      // Chat
      'chat.title': 'Ask MAHSR',
      'chat.greeting': 'Hi! I\'m your MAHSR assistant. Ask me anything about your journey! 🚄',
      'chat.placeholder': 'Type a question...',

      // Simulator notifications
      'notif.departure30': 'Your train departs in 30 minutes.',
      'notif.proceedPlatform': 'Please proceed to Platform {n}.',
      'notif.platformChanged': 'Platform changed from {old} to {new}. Please proceed to Platform {new}.',
      'notif.boardingStarted': 'Boarding has started for your train. Proceed to coach {coach}.',
      'notif.trainDeparted': 'Your train has departed. Bon voyage!',
      'notif.nextStation': 'Next station: {station} in {mins} minutes.',
      'notif.approachingDest': 'Your destination {station} is approaching. Please prepare to deboard.',
      'notif.arrived': 'You have arrived at {station}. Thank you for travelling with MAHSR!',
      'notif.delayAlert': 'Your train is delayed by {mins} minutes. New ETA: {eta}.',
    },

    hi: {
      // Splash
      'splash.tagline': 'एक यात्रा। एक मंच।',
      'splash.feature1': 'सेकंड में योजना बनाएं और बुक करें',
      'splash.feature2': 'कदम-दर-कदम नेविगेशन',
      'splash.feature3': 'स्मार्ट रियल-टाइम अलर्ट',
      'splash.getStarted': 'शुरू करें',

      // Steps
      'step.plan': 'योजना',
      'step.book': 'बुकिंग',
      'step.navigate': 'नेविगेट',
      'step.board': 'बोर्ड',
      'step.travel': 'यात्रा',
      'step.arrive': 'पहुंचें',

      // Home
      'home.title': 'अपनी यात्रा की योजना बनाएं',
      'home.from': 'से',
      'home.to': 'तक',
      'home.selectStation': 'स्टेशन चुनें',
      'home.date': 'तारीख',
      'home.passengers': 'यात्री',
      'home.class': 'श्रेणी',
      'home.search': '🔍 ट्रेनें खोजें',
      'home.quickActions': 'त्वरित कार्य',
      'home.liveStatus': 'लाइव स्थिति',

      // Classes
      'class.executive': 'एग्जीक्यूटिव',
      'class.business': 'बिजनेस',

      // Results
      'results.title': 'उपलब्ध ट्रेनें',
      'results.sortEarliest': 'सबसे पहले',
      'results.sortFastest': 'सबसे तेज',
      'results.sortCheapest': 'सबसे सस्ता',
      'results.loading': 'ट्रेनें खोज रहे हैं...',
      'results.noTrains': 'इस मार्ग और तारीख के लिए कोई ट्रेन नहीं मिली।',
      'results.stops': 'स्टॉप',
      'results.stop': 'स्टॉप',
      'results.seatsLeft': 'सीटें बची हैं',
      'results.seatLeft': 'सीट बची है',
      'results.intermediate': 'मध्यवर्ती स्टेशन दिखाएं',
      'results.hideIntermediate': 'मध्यवर्ती स्टेशन छुपाएं',
      'results.book': 'बुक करें',

      // Booking
      'booking.selectSeat': 'सीट चुनें',
      'booking.selectCoach': 'कोच चुनें',
      'booking.proceed': 'आगे बढ़ें',
      'booking.selectRequired': 'कृपया {n} सीट(ें) चुनें',

      // Seats
      'seat.available': 'उपलब्ध',
      'seat.booked': 'बुक',
      'seat.selected': 'चुनी गई',
      'seat.accessible': 'सुलभ',
      'seat.window': 'खिड़की',
      'seat.aisle': 'गलियारा',
      'seat.noneSelected': 'कोई सीट नहीं चुनी गई',
      'seat.selected_count': '{total} में से {n} सीटें चुनी गईं',

      // Details
      'details.title': 'यात्री विवरण',
      'details.passenger': 'यात्री',
      'details.name': 'पूरा नाम',
      'details.age': 'आयु',
      'details.gender': 'लिंग',
      'details.gender.male': 'पुरुष',
      'details.gender.female': 'महिला',
      'details.gender.other': 'अन्य',
      'details.contact': 'संपर्क विवरण',
      'details.phone': 'मोबाइल नंबर',
      'details.email': 'ईमेल (वैकल्पिक)',
      'details.continue': 'भुगतान पर जाएं',
      'details.namePlaceholder': 'पूरा नाम दर्ज करें',
      'details.agePlaceholder': 'आयु',

      // Payment
      'payment.title': 'किराया सारांश',
      'payment.payWith': 'भुगतान करें',
      'payment.card': 'कार्ड',
      'payment.netbanking': 'नेट बैंकिंग',
      'payment.processing': 'भुगतान हो रहा है...',
      'payment.secure': 'MAHSR पेमेंट गेटवे द्वारा सुरक्षित (डेमो)',
      'payment.payNow': 'अभी भुगतान करें',
      'payment.baseFare': 'मूल किराया',
      'payment.gst': 'GST (5%)',
      'payment.total': 'कुल राशि',
      'payment.perPax': 'प्रति यात्री',
      'payment.passengers': 'यात्री',

      // Confirmation
      'confirm.title': 'बुकिंग सफल!',
      'confirm.startJourney': 'यात्रा अनुभव शुरू करें',
      'confirm.viewTicket': 'मेरा टिकट देखें',

      // Ticket
      'ticket.pnr': 'PNR',
      'ticket.train': 'ट्रेन',
      'ticket.coach': 'कोच',
      'ticket.seats': 'सीटें',
      'ticket.date': 'तारीख',
      'ticket.passengers': 'यात्री',
      'ticket.platform': 'प्लेटफ़ॉर्म',
      'ticket.qrHint': 'स्टेशन गेट पर स्कैन करें',
      'ticket.noTicket': 'अभी तक कोई टिकट बुक नहीं हुआ',
      'ticket.bookFirst': 'अपना टिकट देखने के लिए एक ट्रेन बुक करें।',
      'ticket.bookNow': 'अभी बुक करें',

      // Live Status
      'live.title': 'लाइव ट्रेन स्थिति',
      'live.trainNo': 'ट्रेन',
      'live.speed': 'गति',
      'live.delay': 'स्थिति',
      'live.onTime': 'समय पर',
      'live.delayed': 'विलंब',
      'live.delayPrediction': 'विलंब पूर्वानुमान',
      'live.riskLevel': 'जोखिम स्तर:',
      'live.departedFrom': 'से रवाना',
      'live.arrivingAt': 'पहुंच रही है',
      'live.atStation': 'पर',
      'live.passed': 'गुजरा',
      'live.current': 'वर्तमान',
      'live.upcoming': 'आगे',

      // Platform
      'platform.title': 'प्लेटफ़ॉर्म और बोर्डिंग',
      'platform.coachPosition': 'प्लेटफ़ॉर्म पर कोच की स्थिति',
      'platform.boardingOpens': 'बोर्डिंग खुलती है',
      'platform.boardingCloses': 'बोर्डिंग बंद होती है',
      'platform.gate': 'गेट',
      'platform.boarded': 'मैं चढ़ गया ✓',
      'platform.boardingNotOpen': 'बोर्डिंग अभी शुरू नहीं हुई',
      'platform.boardingOpen': 'बोर्डिंग जारी है',
      'platform.boardingClosing': 'बोर्डिंग जल्द बंद होगी!',
      'platform.departed': 'ट्रेन रवाना हो गई',
      'platform.changed': 'प्लेटफ़ॉर्म बदला गया!',

      // Station Nav
      'stationNav.guide': 'गाइड',
      'stationNav.facilities': 'सुविधाएं',
      'stationNav.transport': 'परिवहन',
      'stationNav.accessibility': 'सुलभता',
      'nav.stationNav': 'स्टेशन नेविगेशन',
      'stationNav.nextStep': 'अगला कदम →',
      'stationNav.allStepsDone': 'आप अपनी सीट पर पहुंच गए! यात्रा का आनंद लें।',
      'stationNav.stepOf': 'कदम {current}/{total}',
      'stationNav.walkTime': 'पैदल समय: ~{n} मिनट',
      'stationNav.requestWheelchair': '♿ व्हीलचेयर सहायता का अनुरोध करें',
      'stationNav.wheelchairRequested': 'व्हीलचेयर सहायता का अनुरोध किया गया! कर्मचारी आपकी सहायता करेंगे।',

      // Journey Mode
      'journey.title': 'यात्रा मोड',
      'journey.currentLocation': 'वर्तमान स्थान',
      'journey.nextStation': 'अगला स्टेशन',
      'journey.coach': 'कोच',
      'journey.seat': 'सीट',
      'journey.destination': 'गंतव्य',
      'journey.eta': 'गंतव्य ETA',
      'journey.recentUpdates': 'हाल के अपडेट',

      // Nav & Notifications
      'nav.home': 'होम',
      'nav.myTicket': 'मेरा टिकट',
      'nav.live': 'लाइव',
      'nav.help': 'सहायता',
      'nav.navigate': 'नेविगेट',
      'nav.platform': 'प्लेटफ़ॉर्म',
      'notif.title': 'सूचनाएं',
      'notif.clearAll': 'सभी साफ करें',
      'notif.empty': 'अभी तक कोई सूचना नहीं',

      // Help
      'help.whyMahsr': 'MAHSR Connect क्यों?',
      'help.feature': 'सुविधा',
      'help.today': 'आज',
      'help.c1': 'बुकिंग',
      'help.c1t': 'कई वेबसाइट',
      'help.c2': 'ट्रेन स्थिति',
      'help.c2t': 'अलग ऐप',
      'help.c3': 'स्टेशन गाइड',
      'help.c3t': 'उपलब्ध नहीं',
      'help.c4': 'विलंब अलर्ट',
      'help.c4t': 'कोई पूर्वानुमान नहीं',
      'help.c5': 'भाषाएं',
      'help.c5t': 'केवल अंग्रेजी',
      'help.c6': 'सुलभता',
      'help.c6t': 'सीमित',
      'help.c7': 'सूचनाएं',
      'help.c7t': 'केवल SMS',
      'help.contact': 'संपर्क और सहायता',
      'help.emergency': 'आपातकालीन सेवाएं',
      'help.emergency.train': 'ट्रेन आपात',
      'help.emergency.medical': 'चिकित्सा सहायता',
      'help.simNote': 'सभी डेटा प्रदर्शन उद्देश्यों के लिए सिम्युलेटेड है।',

      // Chat
      'chat.title': 'MAHSR से पूछें',
      'chat.greeting': 'नमस्ते! मैं आपका MAHSR सहायक हूं। अपनी यात्रा के बारे में कुछ भी पूछें! 🚄',
      'chat.placeholder': 'एक प्रश्न टाइप करें...',

      // Notifications
      'notif.departure30': 'आपकी ट्रेन 30 मिनट में रवाना होगी।',
      'notif.proceedPlatform': 'कृपया प्लेटफ़ॉर्म {n} पर जाएं।',
      'notif.platformChanged': 'प्लेटफ़ॉर्म {old} से {new} पर बदल गया। कृपया प्लेटफ़ॉर्म {new} पर जाएं।',
      'notif.boardingStarted': 'आपकी ट्रेन के लिए बोर्डिंग शुरू हो गई है। कोच {coach} पर जाएं।',
      'notif.trainDeparted': 'आपकी ट्रेन रवाना हो गई। शुभ यात्रा!',
      'notif.nextStation': 'अगला स्टेशन: {station} {mins} मिनट में।',
      'notif.approachingDest': 'आपका गंतव्य {station} नजदीक है। उतरने की तैयारी करें।',
      'notif.arrived': 'आप {station} पहुंच गए। MAHSR के साथ यात्रा के लिए धन्यवाद!',
      'notif.delayAlert': 'आपकी ट्रेन {mins} मिनट विलंब से है। नई ETA: {eta}।',
    },

    mr: {
      // Splash
      'splash.tagline': 'एक प्रवास. एक व्यासपीठ.',
      'splash.feature1': 'सेकंदात योजना करा आणि बुक करा',
      'splash.feature2': 'पायरी-पायरी मार्गदर्शन',
      'splash.feature3': 'स्मार्ट रिअल-टाइम सूचना',
      'splash.getStarted': 'सुरुवात करा',

      // Steps
      'step.plan': 'योजना',
      'step.book': 'बुकिंग',
      'step.navigate': 'मार्ग',
      'step.board': 'चढा',
      'step.travel': 'प्रवास',
      'step.arrive': 'पोहोचा',

      // Home
      'home.title': 'तुमच्या प्रवासाची योजना करा',
      'home.from': 'कोठून',
      'home.to': 'कोठे',
      'home.selectStation': 'स्थानक निवडा',
      'home.date': 'तारीख',
      'home.passengers': 'प्रवासी',
      'home.class': 'वर्ग',
      'home.search': '🔍 गाड्या शोधा',
      'home.quickActions': 'जलद क्रिया',
      'home.liveStatus': 'थेट स्थिती',

      // Classes
      'class.executive': 'एग्झिक्युटिव्ह',
      'class.business': 'बिझनेस',

      // Results
      'results.title': 'उपलब्ध गाड्या',
      'results.sortEarliest': 'सर्वात आधी',
      'results.sortFastest': 'सर्वात जलद',
      'results.sortCheapest': 'सर्वात स्वस्त',
      'results.loading': 'गाड्या शोधत आहे...',
      'results.noTrains': 'या मार्गासाठी आणि तारखेसाठी कोणतीही गाडी सापडली नाही.',
      'results.stops': 'थांबे',
      'results.stop': 'थांबा',
      'results.seatsLeft': 'जागा शिल्लक',
      'results.seatLeft': 'जागा शिल्लक',
      'results.intermediate': 'मध्यवर्ती स्थानके दाखवा',
      'results.hideIntermediate': 'मध्यवर्ती स्थानके लपवा',
      'results.book': 'बुक करा',

      // Booking
      'booking.selectSeat': 'जागा निवडा',
      'booking.selectCoach': 'कोच निवडा',
      'booking.proceed': 'पुढे जा',
      'booking.selectRequired': 'कृपया {n} जागा निवडा',

      // Seats
      'seat.available': 'उपलब्ध',
      'seat.booked': 'बुक',
      'seat.selected': 'निवडलेली',
      'seat.accessible': 'सुलभ',
      'seat.window': 'खिडकी',
      'seat.aisle': 'मार्ग',
      'seat.noneSelected': 'कोणतीही जागा निवडलेली नाही',
      'seat.selected_count': '{total} पैकी {n} जागा निवडल्या',

      // Details
      'details.title': 'प्रवासी तपशील',
      'details.passenger': 'प्रवासी',
      'details.name': 'पूर्ण नाव',
      'details.age': 'वय',
      'details.gender': 'लिंग',
      'details.gender.male': 'पुरुष',
      'details.gender.female': 'महिला',
      'details.gender.other': 'इतर',
      'details.contact': 'संपर्क तपशील',
      'details.phone': 'मोबाइल नंबर',
      'details.email': 'ईमेल (पर्यायी)',
      'details.continue': 'पेमेंटकडे जा',
      'details.namePlaceholder': 'पूर्ण नाव प्रविष्ट करा',
      'details.agePlaceholder': 'वय',

      // Payment
      'payment.title': 'तिकीट सारांश',
      'payment.payWith': 'पेमेंट करा',
      'payment.card': 'कार्ड',
      'payment.netbanking': 'नेट बँकिंग',
      'payment.processing': 'पेमेंट प्रक्रिया सुरू आहे...',
      'payment.secure': 'MAHSR पेमेंट गेटवेद्वारे सुरक्षित (डेमो)',
      'payment.payNow': 'आता पेमेंट करा',
      'payment.baseFare': 'मूळ भाडे',
      'payment.gst': 'GST (5%)',
      'payment.total': 'एकूण रक्कम',
      'payment.perPax': 'प्रति प्रवासी',
      'payment.passengers': 'प्रवासी',

      // Confirmation
      'confirm.title': 'बुकिंग यशस्वी!',
      'confirm.startJourney': 'प्रवास अनुभव सुरू करा',
      'confirm.viewTicket': 'माझे तिकीट पहा',

      // Ticket
      'ticket.pnr': 'PNR',
      'ticket.train': 'गाडी',
      'ticket.coach': 'कोच',
      'ticket.seats': 'जागा',
      'ticket.date': 'तारीख',
      'ticket.passengers': 'प्रवासी',
      'ticket.platform': 'फलाट',
      'ticket.qrHint': 'स्थानक प्रवेशद्वारावर स्कॅन करा',
      'ticket.noTicket': 'अद्याप तिकीट बुक केले नाही',
      'ticket.bookFirst': 'तुमचे तिकीट पाहण्यासाठी गाडी बुक करा.',
      'ticket.bookNow': 'आता बुक करा',

      // Live Status
      'live.title': 'थेट गाडी स्थिती',
      'live.trainNo': 'गाडी',
      'live.speed': 'गती',
      'live.delay': 'स्थिती',
      'live.onTime': 'वेळेवर',
      'live.delayed': 'उशीर',
      'live.delayPrediction': 'उशीर अंदाज',
      'live.riskLevel': 'जोखीम पातळी:',
      'live.departedFrom': 'निघाले',
      'live.arrivingAt': 'पोहोचत आहे',
      'live.atStation': 'येथे',
      'live.passed': 'पार',
      'live.current': 'सद्य',
      'live.upcoming': 'पुढे',

      // Platform
      'platform.title': 'फलाट आणि बोर्डिंग',
      'platform.coachPosition': 'फलाटावर कोचची स्थिती',
      'platform.boardingOpens': 'बोर्डिंग उघडते',
      'platform.boardingCloses': 'बोर्डिंग बंद होते',
      'platform.gate': 'दरवाजा',
      'platform.boarded': 'मी चढलो ✓',
      'platform.boardingNotOpen': 'बोर्डिंग अद्याप सुरू झाली नाही',
      'platform.boardingOpen': 'बोर्डिंग सुरू आहे',
      'platform.boardingClosing': 'बोर्डिंग लवकरच बंद होणार!',
      'platform.departed': 'गाडी निघाली',
      'platform.changed': 'फलाट बदलला!',

      // Station Nav
      'stationNav.guide': 'मार्गदर्शक',
      'stationNav.facilities': 'सुविधा',
      'stationNav.transport': 'वाहतूक',
      'stationNav.accessibility': 'सुलभता',
      'nav.stationNav': 'स्थानक नेव्हिगेशन',
      'stationNav.nextStep': 'पुढील पायरी →',
      'stationNav.allStepsDone': 'आपण आपल्या जागी पोहोचलात! प्रवासाचा आनंद घ्या.',
      'stationNav.stepOf': 'पायरी {current}/{total}',
      'stationNav.walkTime': 'चालण्याची वेळ: ~{n} मिनिटे',
      'stationNav.requestWheelchair': '♿ व्हीलचेअर सहाय्याची विनंती करा',
      'stationNav.wheelchairRequested': 'व्हीलचेअर सहाय्याची विनंती केली! कर्मचारी तुम्हाला मदत करतील.',

      // Journey Mode
      'journey.title': 'प्रवास मोड',
      'journey.currentLocation': 'सद्य स्थान',
      'journey.nextStation': 'पुढील स्थानक',
      'journey.coach': 'कोच',
      'journey.seat': 'जागा',
      'journey.destination': 'गंतव्य',
      'journey.eta': 'गंतव्य ETA',
      'journey.recentUpdates': 'अलीकडील अपडेट',

      // Nav & Notifications
      'nav.home': 'मुख्यपृष्ठ',
      'nav.myTicket': 'माझे तिकीट',
      'nav.live': 'थेट',
      'nav.help': 'मदत',
      'nav.navigate': 'मार्ग',
      'nav.platform': 'फलाट',
      'notif.title': 'सूचना',
      'notif.clearAll': 'सर्व साफ करा',
      'notif.empty': 'अद्याप कोणत्याही सूचना नाहीत',

      // Help
      'help.whyMahsr': 'MAHSR Connect का?',
      'help.feature': 'वैशिष्ट्य',
      'help.today': 'आज',
      'help.c1': 'बुकिंग',
      'help.c1t': 'अनेक वेबसाइट',
      'help.c2': 'गाडी स्थिती',
      'help.c2t': 'वेगळे ऍप',
      'help.c3': 'स्थानक मार्गदर्शक',
      'help.c3t': 'उपलब्ध नाही',
      'help.c4': 'उशीर सूचना',
      'help.c4t': 'अंदाज नाही',
      'help.c5': 'भाषा',
      'help.c5t': 'फक्त इंग्रजी',
      'help.c6': 'सुलभता',
      'help.c6t': 'मर्यादित',
      'help.c7': 'सूचना',
      'help.c7t': 'फक्त SMS',
      'help.contact': 'संपर्क आणि सहाय्य',
      'help.emergency': 'आपत्कालीन सेवा',
      'help.emergency.train': 'गाडी आपत्काल',
      'help.emergency.medical': 'वैद्यकीय मदत',
      'help.simNote': 'सर्व डेटा प्रात्यक्षिक हेतूंसाठी सिम्युलेटेड आहे.',

      // Chat
      'chat.title': 'MAHSR ला विचारा',
      'chat.greeting': 'नमस्ते! मी तुमचा MAHSR सहायक आहे. तुमच्या प्रवासाबद्दल काहीही विचारा! 🚄',
      'chat.placeholder': 'प्रश्न टाइप करा...',

      // Notifications
      'notif.departure30': 'तुमची गाडी ३० मिनिटांत निघेल.',
      'notif.proceedPlatform': 'कृपया फलाट {n} वर जा.',
      'notif.platformChanged': 'फलाट {old} वरून {new} वर बदलला. कृपया फलाट {new} वर जा.',
      'notif.boardingStarted': 'तुमच्या गाडीसाठी बोर्डिंग सुरू झाली. कोच {coach} वर जा.',
      'notif.trainDeparted': 'तुमची गाडी निघाली. शुभ प्रवास!',
      'notif.nextStation': 'पुढील स्थानक: {station} {mins} मिनिटांत.',
      'notif.approachingDest': 'तुमचे गंतव्य {station} जवळ येत आहे. उतरण्याची तयारी करा.',
      'notif.arrived': 'तुम्ही {station} ला पोहोचलात. MAHSR सोबत प्रवासाबद्दल धन्यवाद!',
      'notif.delayAlert': 'तुमची गाडी {mins} मिनिटे उशीर झाली. नवीन ETA: {eta}.',
    }
  },

  /**
   * Get a translated string by key.
   * Supports {placeholder} substitution.
   * @param {string} key - Translation key
   * @param {object} [params] - Optional placeholder values
   * @returns {string}
   */
  t(key, params = {}) {
    const lang = this.translations[this.currentLang] || this.translations.en;
    const fallback = this.translations.en;
    let str = lang[key] || fallback[key] || key;
    // Replace {placeholder} with actual values
    Object.keys(params).forEach(k => {
      str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), params[k]);
    });
    return str;
  },

  /**
   * Set language and update all UI elements.
   * @param {string} lang - 'en', 'hi', or 'mr'
   */
  setLanguage(lang) {
    if (!this.translations[lang]) return;
    this.currentLang = lang;
    try { localStorage.setItem('mahsr_lang', lang); } catch(e) {}
    this.applyTranslations();
    this.updateLangButtons(lang);
    // Dispatch event so other modules can react
    document.dispatchEvent(new CustomEvent('languageChanged', { detail: { lang } }));
  },

  /**
   * Apply all data-i18n translations to the DOM.
   */
  applyTranslations() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      const translation = this.t(key);
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
        el.placeholder = translation;
      } else if (el.tagName === 'OPTION') {
        el.textContent = translation;
      } else {
        el.textContent = translation;
      }
    });
    // Update html lang attribute
    document.documentElement.lang = this.currentLang;
  },

  /**
   * Mark the active language button.
   */
  updateLangButtons(lang) {
    document.querySelectorAll('.lang-btn, .lang-btn-mini').forEach(btn => {
      if (btn.getAttribute('data-lang') === lang) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
  },

  /**
   * Initialize: load saved language and apply.
   */
  init() {
    let saved = 'en';
    try { saved = localStorage.getItem('mahsr_lang') || 'en'; } catch(e) {}
    this.currentLang = saved;
    this.applyTranslations();
    this.updateLangButtons(saved);

    // Attach language switcher click handlers
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-lang]');
      if (btn && (btn.classList.contains('lang-btn') || btn.classList.contains('lang-btn-mini'))) {
        this.setLanguage(btn.getAttribute('data-lang'));
      }
    });
  }
};

// Make globally accessible
window.i18n = i18n;
