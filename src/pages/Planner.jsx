import { useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../SupabaseClient';

const DESTINATIONS = [
  { name: "Adam's Peak (Sri Pada)", durationHours: 8.5, effort: 'high' },
  { name: 'Anuradhapura', durationHours: 4.5, effort: 'medium' },
  { name: 'Sigiriya', durationHours: 4.5, effort: 'medium' },
  { name: 'Ella', durationHours: 4.0, effort: 'medium' },
  { name: 'Nuwara Eliya', durationHours: 3.5, effort: 'low' },
  { name: 'Colombo', durationHours: 3.0, effort: 'low' },
  { name: 'Galle', durationHours: 3.5, effort: 'low' },
  { name: 'Kandy', durationHours: 3.5, effort: 'low' },
  { name: 'Yala', durationHours: 5.0, effort: 'medium' },
  { name: 'others', durationHours: 3.0, effort: 'low' }
];

const DEST_META = Object.fromEntries(DESTINATIONS.map((d) => [d.name, d]));

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const SHORT_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const SPECIAL_EVENTS = {
  '2026-12-23': {
    name: 'Unduvap Full Moon Poya Day',
    roadAlert: 'Roads near major temples, pilgrimage towns, and sacred sites face heavy crowds and local road closures.',
    routeIssue: 'Direct temple/pilgrimage routes can be blocked or congested; avoid tight schedules on this route.',
    delayNote: 'Travel will be late/delayed (35% extra road time). Start earlier than usual.'
  },
  '2026-12-25': {
    name: 'Christmas Day',
    roadAlert: 'Church streets and popular holiday roads experience heavy traffic and parking restrictions.',
    routeIssue: 'Coastal and hill-country routes can slow down heavily during peak holiday hours.',
    delayNote: 'Expect delays (25% extra travel time) on main highways.'
  },
  '2027-01-15': {
    name: 'Thai Pongal Day',
    roadAlert: 'Temple festival crowds and local street gatherings can restrict nearby roads.',
    routeIssue: 'Avoid tight long-distance transfers through crowded festival towns.',
    delayNote: 'Travel may run late (20% extra buffer recommended).'
  },
  '2027-01-22': {
    name: 'Duruthu Full Moon Poya Day',
    roadAlert: 'Poya day processions and temple crowds cause road closures and traffic bottlenecks.',
    routeIssue: 'Some temple and city routes are not suitable for fast transit; detours may apply.',
    delayNote: 'Expect delays (35% longer travel time) around procession zones.'
  },
  '2027-02-04': {
    name: 'Independence Day (National Day)',
    roadAlert: 'Ceremonies and security zones around Colombo close key city and coastal roads.',
    routeIssue: 'Central Colombo & coastal routes can be closed/diverted—this route is not recommended during ceremony hours.',
    delayNote: 'Severe delays (45% extra time) if passing through or near Colombo.'
  },
  '2027-02-20': {
    name: 'Navam Full Moon Poya Day',
    roadAlert: 'Poya observance and procession traffic restrict streets near major temples.',
    routeIssue: 'City and temple-adjacent routes may face temporary closures.',
    delayNote: 'Expect delays (35% extra travel time).'
  },
  '2027-03-22': {
    name: 'Madin Full Moon Poya Day',
    roadAlert: 'Pilgrimage and temple traffic increases around central and hill-country roads.',
    routeIssue: 'Winding hill routes and temple access roads can slow down.',
    delayNote: 'Allow 35% extra travel time to avoid arriving late.'
  },
  '2027-04-13': {
    name: 'Sinhala & Tamil New Year’s Eve',
    roadAlert: 'Nationwide holiday rush—major highways and A-roads get heavily packed.',
    routeIssue: 'Inter-city routes experience heavy congestion; avoid late-day departures.',
    delayNote: 'High delay risk (50% extra travel time) across major routes.'
  },
  '2027-04-14': {
    name: 'Sinhala & Tamil New Year (Avurudu)',
    roadAlert: 'Avurudu celebrations and local closures affect village/town roads and shops.',
    routeIssue: 'Some local routes and rural connectors are not ideal for tight schedules.',
    delayNote: 'Expect delays (45% extra travel time) and slower local movement.'
  },
  '2027-04-20': {
    name: 'Bak Full Moon Poya Day',
    roadAlert: 'Poya crowds and temple access restrictions cause local road slowdowns.',
    routeIssue: 'Routes near major shrines may have temporary closures.',
    delayNote: 'Expect delays (35% extra travel time).'
  },
  '2027-05-01': {
    name: 'May Day',
    roadAlert: 'Public rallies and gatherings—especially in Colombo—can close major roads.',
    routeIssue: 'Main city routes may be closed or rerouted.',
    delayNote: 'Expect delays (40% extra travel time) in city centers.'
  },
  '2027-05-19': {
    name: 'Vesak Full Moon Poya Day',
    roadAlert: 'Vesak pandals, lanterns, dansal crowds, and evening/night road closures across towns and cities.',
    routeIssue: 'Many streets and city loops are closed to normal traffic in the evening—night driving routes are heavily blocked/delayed.',
    delayNote: 'Major delays (60% extra travel time); evening/night routes will run very late.'
  },
  '2027-05-20': {
    name: 'Day Following Vesak Poya',
    roadAlert: 'Continued Vesak crowd traffic, pandal viewing zones, and evening road blocks.',
    routeIssue: 'Avoid evening driving through busy towns; lantern routes experience heavy slowdowns.',
    delayNote: 'Expect significant delays (50% extra travel time).'
  },
  '2027-06-18': {
    name: 'Poson Full Moon Poya Day',
    roadAlert: 'Heavy pilgrimage traffic and road restrictions especially around Anuradhapura / Mihintale.',
    routeIssue: 'Routes toward Anuradhapura and sacred sites face heavy congestion or closures.',
    delayNote: 'Expect delays (45% extra travel time) on pilgrimage routes.'
  },
  '2027-07-18': {
    name: 'Esala Full Moon Poya Day',
    roadAlert: 'Esala crowds and procession road closures (especially around Kandy and major shrines).',
    routeIssue: 'Kandy and central routes face road closures and heavy traffic.',
    delayNote: 'Expect delays (50% extra travel time) near procession routes.'
  }
};

const GOOD = {
  "Adam's Peak (Sri Pada)": [12, 1, 2, 3, 4, 5],
  'Colombo': [12, 1, 2, 3],
  'Galle': [12, 1, 2, 3, 4],
  'Kandy': [1, 2, 3, 4, 8, 9],
  'Sigiriya': [1, 2, 3, 4, 5, 6, 7, 8, 9],
  'Anuradhapura': [1, 2, 3, 4, 5, 6, 7, 8, 9],
  'Ella': [1, 2, 3, 4, 8, 9],
  'Nuwara Eliya': [2, 3, 4, 8],
  'Yala': [2, 3, 4, 5, 6, 7]
};

const BLURB = {
  "Adam's Peak (Sri Pada)":
    'Sacred sunrise climb (5,500+ steps). Start early (around 2:00 AM) and keep the rest of the day light for recovery.',
  'Anuradhapura': 'Explore the ancient sacred city: Ruwanwelisaya and the Sri Maha Bodhi tree.',
  'Sigiriya': 'Climb the Lion Rock fortress and enjoy a village tour nearby.',
  'Ella': 'Nine Arch Bridge, Little Adam’s Peak and a scenic hill-country train ride.',
  'Nuwara Eliya': 'Tea estates, Gregory Lake and cool “Little England” air.',
  'Colombo': 'Galle Face Green, local markets, museums and street food.',
  'Galle': 'Walk the Galle Fort walls, relax on the beach and catch the sunset.',
  'Kandy': 'Temple of the Tooth, the lake walk and Peradeniya Botanical Gardens.',
  'Yala': 'Morning and evening jeep safaris for leopards and elephants.'
};

function toDateKey(d) {
  if (!d) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getEventsInRange(start, end) {
  if (!start) return [];
  const s = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const e = end ? new Date(end.getFullYear(), end.getMonth(), end.getDate()) : new Date(s);
  const found = [];
  for (let cur = new Date(s); cur <= e; cur.setDate(cur.getDate() + 1)) {
    const key = toDateKey(cur);
    if (SPECIAL_EVENTS[key]) {
      found.push({
        dateKey: key,
        label: `${cur.getDate()} ${MONTHS[cur.getMonth()].slice(0, 3)} ${cur.getFullYear()}`,
        ...SPECIAL_EVENTS[key]
      });
    }
  }
  return found;
}

export default function Planner() {
  const [step, setStep] = useState(1);
  const [sixMode, setSixMode] = useState('summary');

  const [state, setState] = useState({
    style: '', who: '', type: '', name: '', email: '', phone: '', country: '+94',
    dests: [], start: null, end: null,
    adults: 2, children: 0,
    budget: 3000, tier: 'Mid-Range',
    stays: [], acts: [], requests: ''
  });

  // Modal date picker state (appears when clicking Departure/Arrival Date or Return Date)
  const [pickerTarget, setPickerTarget] = useState(null); // 'start' | 'end' | null
  const [tempDate, setTempDate] = useState(null);

  const [errors, setErrors] = useState({});
  const [prediction, setPrediction] = useState(null);

  // Newsletter states
  const [subscriberName, setSubscriberName] = useState('');
  const [subscriberEmail, setSubscriberEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  // Calendar view state
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [viewDate, setViewDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));

  const goTo = (n) => {
    const target = Math.max(1, Math.min(6, n));
    setStep(target);
    if (target === 6) setSixMode('summary');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const validate = (n) => {
    let ok = true;
    let errs = {};

    if (n === 1) {
      if (!state.type) errs.type = 'Please choose what you are planning.';
      if (state.name.length < 2) errs.name = 'Please enter your full name.';
      const mailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(state.email);
      if (!mailOk) errs.email = 'Please enter a valid email.';
      const digits = state.phone.replace(/\D/g, '');
      if (digits.length < 7) errs.phone = 'Please enter a valid mobile number.';
      ok = !errs.type && !errs.name && mailOk && digits.length >= 7;
    } else if (n === 2) {
      ok = state.dests.length > 0;
      if (!ok) errs.dest = 'Select at least one destination.';
    } else if (n === 3) {
      if (!state.start || !state.end) {
        ok = false;
        errs.dates = 'Please pick your arrival and return dates.';
      } else {
        const spanDays = Math.round((state.end - state.start) / 86400000);
        if (spanDays < 1) {
          ok = false;
          errs.dates = 'Return date must be after the arrival date.';
        } else if (spanDays > 21) {
          ok = false;
          errs.dates = 'Trip length cannot exceed 21 days.';
        }
      }
    }

    setErrors(errs);
    return ok;
  };

  const handleNext = () => {
    if (validate(step)) goTo(step + 1);
  };

  const handleBack = () => {
    goTo(step - 1);
  };

  const fmt = (d) => (d ? `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)} ${d.getFullYear()}` : '');

  const openDateModal = (target) => {
    const initial =
      target === 'start'
        ? state.start || today
        : state.end || state.start || today;
    setTempDate(new Date(initial));
    setViewDate(new Date(initial.getFullYear(), initial.getMonth(), 1));
    setPickerTarget(target);
  };

  const confirmDateModal = () => {
    if (!tempDate || !pickerTarget) {
      setPickerTarget(null);
      return;
    }

    if (pickerTarget === 'start') {
      const nextEnd = state.end && state.end <= tempDate ? null : state.end;
      setState((prev) => ({ ...prev, start: tempDate, end: nextEnd }));
    } else {
      if (state.start && tempDate <= state.start) {
        setErrors((prev) => ({ ...prev, dates: 'Return date must be after the arrival date.' }));
        return;
      }
      if (state.start && Math.round((tempDate - state.start) / 86400000) > 21) {
        setErrors((prev) => ({ ...prev, dates: 'Maximum trip duration is 21 days.' }));
        return;
      }
      setState((prev) => ({ ...prev, end: tempDate }));
    }

    setErrors((prev) => ({ ...prev, dates: '' }));
    setPickerTarget(null);
  };

  const clearDateModal = () => {
    setTempDate(null);
    if (pickerTarget === 'start') {
      setState((prev) => ({ ...prev, start: null, end: null }));
    } else if (pickerTarget === 'end') {
      setState((prev) => ({ ...prev, end: null }));
    }
    setPickerTarget(null);
  };

  const toggleDest = (name) => {
    setState((prev) => {
      const exists = prev.dests.includes(name);
      return {
        ...prev,
        dests: exists ? prev.dests.filter((d) => d !== name) : [...prev.dests, name]
      };
    });
    setErrors((prev) => ({ ...prev, dest: '' }));
  };

  const toggleChip = (field, val) => {
    setState((prev) => {
      const list = prev[field];
      const exists = list.includes(val);
      return {
        ...prev,
        [field]: exists ? list.filter((v) => v !== val) : [...list, val]
      };
    });
  };

  const nightsBetween = () =>
    state.start && state.end ? Math.max(1, Math.round((state.end - state.start) / 86400000)) : 1;

  const buildSmartItinerary = (dests, daysCount, hasHikingAct) => {
    const safeDays = Math.max(1, Number(daysCount) || 1);
    const hasAdamsPeak = dests.some(
      (d) => d.toLowerCase().includes("adam's peak") || d.toLowerCase().includes('sri pada')
    );

    const enriched = dests.map((name) => {
      const base = DEST_META[name] || { durationHours: 3.0, effort: 'low' };
      const isPeak =
        name.toLowerCase().includes("adam's peak") || name.toLowerCase().includes('sri pada');
      if (isPeak) {
        return {
          name,
          durationHours: 8.5,
          effort: 'high',
          note: 'Dedicated trek day: early start, 5,500+ steps & post-climb recovery.'
        };
      }
      const extra = hasHikingAct && base.effort === 'low' ? 1.0 : 0;
      return {
        name,
        durationHours: base.durationHours + extra,
        effort: base.effort,
        note:
          base.effort === 'medium'
            ? 'Active sightseeing (4–5 hrs); pair with light stops or rest.'
            : 'Relaxed sightseeing (3–4 hrs); easy to combine with nearby stops.'
      };
    });

    const heavyItems = enriched.filter((item) => item.effort === 'high' || item.durationHours >= 7);
    const standardItems = enriched.filter((item) => !(item.effort === 'high' || item.durationHours >= 7));

    const dayBuckets = Array.from({ length: safeDays }, (_, idx) => {
      const dateObj = state.start
        ? new Date(state.start.getFullYear(), state.start.getMonth(), state.start.getDate() + idx)
        : null;
      const dayEvent = dateObj ? SPECIAL_EVENTS[toDateKey(dateObj)] : null;
      const isRecoveryBuffer = hasAdamsPeak && idx === 1 && safeDays >= 3;

      return {
        dayNumber: idx + 1,
        dateLabel: dateObj ? fmt(dateObj) : `Day ${idx + 1}`,
        dayEvent,
        isRecoveryBuffer,
        items: [],
        usedHours: 0,
        hasHeavy: false,
        pacingLabel: isRecoveryBuffer ? 'Post-Trek Recovery Day' : 'Balanced day'
      };
    });

    const overflowItems = [];
    let heavyCursor = 0;

    for (const item of heavyItems) {
      const targetBucket = dayBuckets.find((b, i) => i >= heavyCursor && !b.isRecoveryBuffer);
      if (targetBucket) {
        targetBucket.items.push(item);
        targetBucket.usedHours = Number((targetBucket.usedHours + item.durationHours).toFixed(1));
        targetBucket.hasHeavy = true;
        targetBucket.pacingLabel = 'Heavy Trek Day';
        heavyCursor = targetBucket.dayNumber;
      } else {
        overflowItems.push(item);
      }
    }

    for (const item of standardItems) {
      const sorted = [...dayBuckets]
        .filter((b) => !b.isRecoveryBuffer)
        .sort((a, b) => (a.hasHeavy ? 1 : 0) - (b.hasHeavy ? 1 : 0) || a.usedHours - b.usedHours);

      const target = sorted.find((bucket) => {
        const maxHours = bucket.hasHeavy ? 10.0 : 9.0;
        const avoidMediumWithHeavy = bucket.hasHeavy && item.effort === 'medium';
        return !avoidMediumWithHeavy && bucket.usedHours + item.durationHours <= maxHours;
      });

      if (target) {
        target.items.push(item);
        target.usedHours = Number((target.usedHours + item.durationHours).toFixed(1));
        if (!target.hasHeavy) {
          target.pacingLabel = target.usedHours >= 7 ? 'Full Sightseeing Day' : 'Light / Easy Day';
        }
      } else {
        overflowItems.push(item);
      }
    }

    const itinerary = dayBuckets.map((b) => {
      const titles = b.items.map((x) => x.name);
      const eventTag = b.dayEvent ? ` · Event: ${b.dayEvent.name}` : '';
      const eventNote = b.dayEvent
        ? ` [Road & Delay Alert: ${b.dayEvent.roadAlert} ${b.dayEvent.delayNote}]`
        : '';
      const baseDetails =
        b.items.length > 0
          ? b.items
              .map((x) => `${x.name} (${x.durationHours}h): ${BLURB[x.name] || `Explore ${x.name}.`}`)
              .join(' ')
          : b.isRecoveryBuffer
          ? 'Light rest & recovery after the climb—avoiding back-to-back heavy stops.'
          : 'Open rest / buffer time so your trip is not rushed.';

      return {
        day: `Day ${b.dayNumber} (${b.dateLabel})`,
        title:
          (titles.length
            ? `${titles.join(' + ')} (${b.usedHours}h est.)`
            : b.isRecoveryBuffer
            ? 'Post-Climb Rest & Recovery'
            : 'Rest & Buffer Day') + eventTag,
        pacing: b.pacingLabel,
        note: b.items[0]?.note || (b.isRecoveryBuffer ? 'Recovery pace after heavy trek.' : 'Relaxed pace.'),
        details: baseDetails + eventNote
      };
    });

    const recommendedDays = Math.max(
      safeDays,
      safeDays + (overflowItems.length > 0 ? Math.ceil(overflowItems.length / 2) : 0)
    );

    return { itinerary, overflowItems, recommendedDays };
  };

  const runPrediction = () => {
    setSixMode('loading');
    setTimeout(() => {
      const nights = nightsBetween();
      const daysCount = Math.max(1, nights);
      const hasHikingAct = state.acts.includes('Hiking');
      const activeEvents = getEventsInRange(state.start, state.end);

      const base = { 'Mid-Range': 85, 'Luxury': 220, 'Boutique': 140 }[state.tier] || 100;
      const pp = nights * base + state.dests.length * 35 + state.acts.length * 25;
      const total = pp * state.adults + pp * 0.6 * state.children;
      const month = state.start ? state.start.getMonth() + 1 : 1;

      const { itinerary, overflowItems, recommendedDays } = buildSmartItinerary(
        state.dests,
        daysCount,
        hasHikingAct
      );

      let score = state.budget >= pp ? Math.min(92, 72 + (state.budget / pp - 1) * 30) : 72 * (state.budget / pp);
      const notes = [];
      const eventAlerts = [];
      const wet = [];

      state.dests.forEach((d) => {
        if (GOOD[d] && !GOOD[d].includes(month)) wet.push(d);
      });

      score -= wet.length * 6;
      score -= overflowItems.length * 8;
      score -= activeEvents.length * 6;

      activeEvents.forEach((ev) => {
        eventAlerts.push({
          title: `${ev.name} (${ev.label})`,
          roadClosure: ev.roadAlert,
          routeIssue: ev.routeIssue,
          delayNote: ev.delayNote
        });
        notes.push(
          `Special Event on ${ev.label} (${ev.name}): Roads may be closed/crowded, certain routes are not suitable/blocked, and travel will be late/delayed.`
        );
      });

      if (wet.length) {
        notes.push(`Expect showers in ${wet.join(', ')} around your travel dates. Pack a light rain jacket.`);
      }
      if (
        state.dests.some(
          (d) => d.toLowerCase().includes("adam's peak") || d.toLowerCase().includes('sri pada')
        )
      ) {
        notes.push(
          "Adam's Peak (Sri Pada) takes 8.5 hrs round-trip with heavy stair effort—we do not pack 3 full stops onto the climb day."
        );
      }
      if (overflowItems.length > 0) {
        notes.push(
          `${overflowItems.map((o) => o.name).join(', ')} could not fit comfortably within ${daysCount} day(s). Consider ${recommendedDays} days.`
        );
      }
      if (state.budget < pp) {
        notes.push('Your budget is below the estimated cost. Consider fewer nights or a Mid-Range tier.');
      }
      if (state.children > 0) {
        notes.push('Travelling with children: we will prefer family rooms and shorter drives.');
      }

      const hops = Math.max(0, state.dests.length - 1);
      score = Math.max(20, Math.min(96, Math.round(score - hops * 1.5)));

      const hotels = state.dests.slice(0, 4).map((d) => ({
        name: `${state.tier} stay in ${d}`,
        location: d,
        price_per_night_usd: Math.round(base * 1.4)
      }));

      setPrediction({
        fit_score: score,
        predicted_cost_usd_per_person: pp,
        cost_low: pp * 0.88,
        cost_high: pp * 1.12,
        total_cost_usd: total,
        best_season: wet.length ? 'Dec – Mar' : 'Your dates',
        weather: wet.length ? 'Some wet weather likely' : 'Mostly favourable',
        travel_hours: Math.round(hops * 2.8 * 10) / 10,
        eventAlerts,
        summary: `A ${daysCount}-day / ${nights}-night ${(state.type || 'Tailor-Made')} trip for ${state.adults} adult${state.adults > 1 ? 's' : ''}${state.children ? ` and ${state.children} child${state.children > 1 ? 'ren' : ''}` : ''}, covering ${state.dests.join(', ')}.`,
        hotels,
        itinerary,
        overflow: overflowItems.map((o) => o.name),
        recommendedDays,
        notes: notes.length ? notes : ['Your plan looks well balanced for the season and budget.'],
        source: 'smart-engine'
      });
      setSixMode('result');
    }, 900);
  };

  const handleSubmit = async () => {
    const quote = { ...state, prediction, created_at: new Date().toISOString() };
    try {
      localStorage.setItem('lankaGoLastQuote', JSON.stringify(quote));

      await supabase.from('planner_predictions').insert([
        {
          user_name: state.name,
          travel_style: state.type || 'Tailor-Made',
          budget: state.budget,
          predicted_cost: prediction?.predicted_cost_usd_per_person || 0,
          recommended_season: prediction?.best_season || 'Any',
          itinerary_summary: prediction?.summary || 'Custom plan'
        }
      ]);
    } catch (e) {
      console.error('Error saving quote:', e.message);
    }
    setSixMode('done');
  };

  // Supabase Database Handler & Safe EmailJS Confirmation for Newsletter Subscription
  const handleSubscribeSubmit = async (e) => {
    e.preventDefault();
    if (!subscriberName.trim() || !subscriberEmail.trim()) {
      alert('Please enter both your name and email.');
      return;
    }

    setSubscribing(true);
    try {
      // 1. Save subscriber data to Supabase Database
      const { error } = await supabase
        .from('subscribers')
        .insert([{ name: subscriberName.trim(), email: subscriberEmail.trim() }]);

      if (error) {
        if (error.code === '23505') {
          alert('This email address is already subscribed to Lanka Stay!');
        } else {
          alert('Subscription failed: ' + error.message);
        }
      } else {
        // 2. Try sending confirmation email via EmailJS (safely wrapped so it won't crash if placeholders are not set)
        try {
          if (typeof emailjs !== 'undefined') {
            await emailjs.send(
              'YOUR_SERVICE_ID',
              'YOUR_TEMPLATE_ID',
              {
                to_name: subscriberName.trim(),
                to_email: subscriberEmail.trim(),
                message: 'Thank you for subscribing to Lanka Stay! You will now receive exclusive travel tips, destination updates, and special offers. Your journey, our care.'
              },
              'YOUR_PUBLIC_KEY'
            );
          }
          alert('Successfully subscribed to Lanka Stay!');
        } catch (emailErr) {
          console.warn('EmailJS note: Configure your service ID, template ID, and public key to enable automatic emails.', emailErr);
          alert('Successfully subscribed to Lanka Stay!');
        }

        setSubscriberName('');
        setSubscriberEmail('');
      }
    } catch (err) {
      alert('An unexpected error occurred: ' + (err?.message || err));
    } finally {
      setSubscribing(false);
    }
  };

  const activePickerDate = tempDate || today;

  return (
    <main className="screen planner-screen" style={{ width: '100%', boxSizing: 'border-box' }}>
      <header className="page-header">
        <Link to="/"><i className="fa-solid fa-arrow-left"></i></Link>
        <h2 data-i18n="planner">Trip Planner &amp; Scoring</h2>
      </header>

      <div className="planner-wrapper">
        <div className="plan-progress" id="progress">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <span key={i} className={i < step ? 'done' : (i === step ? 'now' : '')}></span>
          ))}
        </div>
        <p className="plan-step-meta" id="stepMeta"><b>Step {step} of 6</b></p>

        {/* STEP 1 */}
        <section className={`plan-step ${step === 1 ? 'active' : ''}`} data-step="1">
          <div className="plan-card">
            <div className="plan-card-header">
              <h1 className="plan-heading" data-i18n="get_quote">Get a Personal Quote</h1>
              <p className="plan-sub" data-i18n="tell_us">Tell us about your travel plans and contact details so we can tailor the best experience for you.</p>
            </div>

            <div className="plan-section">
              <label className="plan-lbl" data-i18n="what_planning">What are you planning?<b className="plan-req"></b></label>
              <div className="plan-types" id="types">
                {['Tailor-Made', 'Honeymoon', 'Family', 'Group', 'MICE'].map((v) => {
                  const isStyle = ['Tailor-Made', 'Honeymoon'].includes(v);
                  const sel = isStyle ? state.style === v : state.who === v;
                  return (
                    <button
                      key={v}
                      type="button"
                      className={`plan-type ${['Tailor-Made', 'Honeymoon', 'MICE'].includes(v) ? 'wide' : ''} ${sel ? 'sel' : ''}`}
                      onClick={() => {
                        const g = isStyle ? 'style' : 'who';
                        const newVal = sel ? '' : v;
                        setState((prev) => {
                          const updated = { ...prev, [g]: newVal };
                          return { ...updated, type: [updated.style, updated.who].filter(Boolean).join(' ') };
                        });
                        setErrors((prev) => ({ ...prev, type: '' }));
                      }}
                    >
                      {v === 'Tailor-Made' && <i className="fa-regular fa-pen-to-square"></i>}
                      {v === 'Honeymoon' && <i className="fas fa-heart"></i>}
                      {v === 'Family' && <i className="fa-solid fa-people-roof"></i>}
                      {v === 'Group' && <i className="fa-solid fa-users"></i>}
                      {v === 'MICE' && <i className="fa-solid fa-people-group"></i>}
                      {v}
                    </button>
                  );
                })}
              </div>
              <p className="plan-err">{errors.type}</p>
            </div>

            <div className="plan-section">
              <label className="plan-lbl" htmlFor="fullName" data-i18n="fullName1">Full Name <b className="plan-req">*</b></label>
              <input
                className={`plan-field ${errors.name ? 'bad' : ''}`}
                id="fullName"
                type="text"
                placeholder="e.g. John Doe"
                value={state.name}
                onChange={(e) => setState({ ...state, name: e.target.value })}
              />
              <p className="plan-err">{errors.name}</p>

              <label className="plan-lbl" htmlFor="email" data-i18n="email1">Email Address <b className="plan-req">*</b></label>
              <input
                className={`plan-field ${errors.email ? 'bad' : ''}`}
                id="email"
                type="email"
                placeholder="e.g. john@example.com"
                value={state.email}
                onChange={(e) => setState({ ...state, email: e.target.value })}
              />
              <p className="plan-err">{errors.email}</p>

              <label className="plan-lbl" data-i18n="phone1">Phone / WhatsApp <span className="plan-req">*</span></label>
              <div className="plan-phone-row">
                <select
                  className="plan-field plan-cc"
                  value={state.country}
                  onChange={(e) => setState({ ...state, country: e.target.value })}
                >
                  <option value="+94">🇱🇰 +94 - Sri Lanka</option>
                  <option value="+1">🇺🇸 +1 - USA / Canada</option>
                  <option value="+44">🇬🇧 +44 - United Kingdom</option>
                  <option value="+61">🇦🇺 +61 - Australia</option>
                  <option value="+91">🇮🇳 +91 - India</option>
                </select>
                <input
                  type="tel"
                  className={`plan-field ${errors.phone ? 'bad' : ''}`}
                  placeholder="77 123 4567"
                  value={state.phone}
                  onChange={(e) => setState({ ...state, phone: e.target.value })}
                />
              </div>
              <p className="plan-err">{errors.phone}</p>
            </div>

            <div className="plan-btn-row">
              <button type="button" className="plan-btn plan-primary" onClick={handleNext}>Continue</button>
            </div>
          </div>
        </section>

        {/* STEP 2 */}
        <section className={`plan-step ${step === 2 ? 'active' : ''}`} data-step="2">
          <div className="plan-card">
            <div className="plan-card-header">
              <h2 className="plan-title" data-i18n="select_dest1">Select Destinations</h2>
              <p className="plan-sub" data-i18n="dest_sub1">Where would you like to travel? Select all the destinations you wish to visit in Sri Lanka.</p>
            </div>

            <div className="plan-dest-grid">
              {DESTINATIONS.map((d) => {
                const sel = state.dests.includes(d.name);
                return (
                  <button
                    key={d.name}
                    type="button"
                    className={`plan-dest-card ${sel ? 'sel' : ''}`}
                    onClick={() => toggleDest(d.name)}
                  >
                    <i className="fa-solid fa-location-dot dest-icon"></i>
                    <span className="dest-name">{d.name}</span>
                    <span className="plan-check"><i className="fa-solid fa-check"></i></span>
                  </button>
                );
              })}
            </div>
            <p className="plan-err">{errors.dest}</p>

            <div className="plan-btn-row">
              <button type="button" className="plan-btn plan-btn-back" onClick={handleBack}>Back</button>
              <button type="button" className="plan-btn plan-primary" onClick={handleNext}>Continue</button>
            </div>
          </div>
        </section>

        {/* STEP 3 */}
        <section className={`plan-step ${step === 3 ? 'active' : ''}`} data-step="3">
          <div className="plan-card">
            <div className="plan-card-header">
              <h2 className="plan-title" data-i18n="td1">Travel &amp; Budget</h2>
              <p className="plan-sub" data-i18n="td_sub">Tap a date field to open the calendar and pick your dates.</p>
            </div>

            <div className="plan-section">
              <label className="plan-lbl">Travel Dates</label>

              <div style={{ marginBottom: '12px' }}>
                <label className="plan-lbl" htmlFor="arrivalDateInput">
                  Departure / Arrival Date <span className="plan-req">*</span>
                </label>
                <div
                  id="arrivalDateInput"
                  role="button"
                  tabIndex={0}
                  onClick={() => openDateModal('start')}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') openDateModal('start');
                  }}
                  className={`plan-field ${errors.dates ? 'bad' : ''}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    userSelect: 'none'
                  }}
                >
                  <span style={{ opacity: state.start ? 1 : 0.65 }}>
                    {state.start ? fmt(state.start) : 'Departure / Arrival Date *'}
                  </span>
                  <i className="fa-solid fa-chevron-down" style={{ opacity: 0.7 }}></i>
                </div>
              </div>

              <div>
                <label className="plan-lbl" htmlFor="returnDateInput">
                  Return Date <span className="plan-req">*</span>
                </label>
                <div
                  id="returnDateInput"
                  role="button"
                  tabIndex={0}
                  onClick={() => openDateModal('end')}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') openDateModal('end');
                  }}
                  className={`plan-field ${errors.dates ? 'bad' : ''}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    userSelect: 'none'
                  }}
                >
                  <span style={{ opacity: state.end ? 1 : 0.65 }}>
                    {state.end ? fmt(state.end) : 'Return Date *'}
                  </span>
                  <i className="fa-solid fa-chevron-down" style={{ opacity: 0.7 }}></i>
                </div>
              </div>

              <p className="plan-err">{errors.dates}</p>
            </div>

            <div className="plan-section">
              <label className="plan-lbl" htmlFor="adults">Number of Adults</label>
              <select className="plan-field" value={state.adults} onChange={(e) => setState({ ...state, adults: Number(e.target.value) })}>
                {[...Array(12)].map((_, i) => <option key={i + 1} value={i + 1}>{i + 1}</option>)}
              </select>

              <label className="plan-lbl" htmlFor="children">Number of Children</label>
              <select className="plan-field" value={state.children} onChange={(e) => setState({ ...state, children: Number(e.target.value) })}>
                {[...Array(9)].map((_, i) => <option key={i} value={i}>{i}</option>)}
              </select>
            </div>

            <div className="plan-btn-row">
              <button type="button" className="plan-btn plan-btn-back" onClick={handleBack}>Back</button>
              <button type="button" className="plan-btn plan-primary" onClick={handleNext}>Continue</button>
            </div>
          </div>
        </section>

        {/* STEP 4 */}
        <section className={`plan-step ${step === 4 ? 'active' : ''}`} data-step="4">
          <div className="plan-card">
            <div className="plan-card-header">
              <h2 className="plan-title" data-i18n="budget_details">Budget Details</h2>
              <p className="plan-sub" data-i18n="budget_sub">Set your approximate spending limit and choose your desired accommodation style tier.</p>
            </div>

            <div className="plan-section">
              <h3 className="plan-card-title" data-i18n="estimated_budget">Estimated Budget</h3>
              <p className="plan-budget-val">${state.budget} <small>per person</small></p>
              <input type="range" min="500" max="8000" step="100" value={state.budget} onChange={(e) => setState({ ...state, budget: Number(e.target.value) })} />
              <div className="plan-range-labels">
                <span data-i18n="under_500">Under $500</span>
                <span data-i18n="approximate_budget">Approximate Budget</span>
                <span data-i18n="above_8000">Above $8000</span>
              </div>
            </div>

            <hr className="plan-hr" />

            <div className="plan-section">
              <h3 className="plan-card-title" data-i18n="budget_tier">Budget Tier</h3>
              <div className="plan-radios">
                {['Mid-Range', 'Luxury', 'Boutique'].map((tier) => (
                  <label key={tier}>
                    <input type="radio" name="tier" value={tier} checked={state.tier === tier} onChange={() => setState({ ...state, tier })} />
                    <i></i>{tier}
                  </label>
                ))}
              </div>
            </div>

            <div className="plan-btn-row">
              <button type="button" className="plan-btn plan-btn-back" onClick={handleBack}>Back</button>
              <button type="button" className="plan-btn plan-primary" onClick={handleNext}>Continue</button>
            </div>
          </div>
        </section>

        {/* STEP 5 */}
        <section className={`plan-step ${step === 5 ? 'active' : ''}`} data-step="5">
          <div className="plan-card">
            <div className="plan-card-header">
              <h2 className="plan-title" data-i18n="your_preferences">Your Preferences</h2>
              <p className="plan-sub" data-i18n="preferences_sub">Customize your stay types, favorite travel activities, and add any special requirements.</p>
            </div>

            <div className="plan-section">
              <h3 className="plan_card">Accommodation Type</h3>
              <div className="plan-chips">
                {['Hotels', 'Resorts', 'Villas', 'Camping'].map((v) => (
                  <button key={v} type="button" className={`plan-chip ${state.stays.includes(v) ? 'sel' : ''}`} onClick={() => toggleChip('stays', v)}>{v}</button>
                ))}
              </div>
            </div>

            <div className="plan-section">
              <h3 className="plan-card-title" data-i18n="activities">Activities</h3>
              <div className="plan-chips">
                {[
                  { v: 'Cultural Tours', icon: 'landmark' },
                  { v: 'Wildlife Safari', icon: 'paw' },
                  { v: 'Hiking', icon: 'person-hiking' },
                  { v: 'Beach & Surf', icon: 'umbrella-beach' },
                  { v: 'Culinary Experiences', icon: 'utensils' },
                  { v: 'Tea Trails', icon: 'mug-hot' }
                ].map((act) => (
                  <button key={act.v} type="button" className={`plan-chip plan-pill ${state.acts.includes(act.v) ? 'sel' : ''}`} onClick={() => toggleChip('acts', act.v)}>
                    <i className={`fa-solid fa-${act.icon}`}></i>{act.v}
                  </button>
                ))}
              </div>
            </div>

            <div className="plan-section">
              <h3 className="plan-card-title" data-i18n="special_requests">Special Requests</h3>
              <textarea className="plan-field" rows="4" placeholder="Mention dietary preferences, accessibility needs..." value={state.requests} onChange={(e) => setState({ ...state, requests: e.target.value })}></textarea>
            </div>

            <div className="plan-btn-row">
              <button type="button" className="plan-btn plan-btn-back" onClick={handleBack}>Back</button>
              <button type="button" className="plan-btn plan-primary" onClick={handleNext}>Next</button>
            </div>
          </div>
        </section>

        {/* STEP 6 */}
        <section className={`plan-step ${step === 6 ? 'active' : ''}`} data-step="6">
          {sixMode === 'summary' && (
            <div className="plan-card plan-center">
              <h2 className="plan-title big" data-i18n="almost_done">Almost Done!</h2>
              <p className="plan-sub mb-14" data-i18n="review_summary">Review your travel plan summary before running our smart AI prediction engine.</p>
              <div className="plan-summary">
                <div><b>Planning</b><span>{state.type}</span></div>
                <div><b>Destinations</b><span>{state.dests.join(', ')}</span></div>
                <div><b>Dates</b><span>{fmt(state.start)} – {fmt(state.end)}</span></div>
                <div><b>Group</b><span>{state.adults} adult{state.adults > 1 ? 's' : ''}{state.children ? `, ${state.children} child${state.children > 1 ? 'ren' : ''}` : ''}</span></div>
                <div><b>Budget</b><span>${state.budget} · {state.tier}</span></div>
                <div><b>Stay</b><span>{state.stays.join(', ') || 'Any'}</span></div>
                <div><b>Activities</b><span>{state.acts.join(', ') || 'Any'}</span></div>
              </div>
              <div className="plan-btn-row">
                <button type="button" className="plan-btn plan-btn-back" onClick={handleBack}>Back</button>
                <button type="button" className="plan-btn plan-primary" onClick={runPrediction}>Get My Trip Prediction</button>
              </div>
            </div>
          )}

          {sixMode === 'loading' && (
            <div className="plan-card plan-center">
              <div className="plan-spinner"></div>
              <h2 className="plan-title big" data-i18n="analysing_trip">Analysing your trip…</h2>
              <p className="plan-note" data-i18n="ai_model_checking">Checking trek effort, Poya/Vesak/national events, road closures, route delays, weather, and budget.</p>
            </div>
          )}

          {sixMode === 'result' && prediction && (
            <div>
              <h2 className="plan-title big" data-i18n="your_trip_prediction">Your Trip Prediction</h2>
              <p className="plan-src">{prediction.source === 'smart-engine' ? 'Effort-, event- & time-aware schedule' : 'Live prediction'}</p>

              <div className="plan-card plan-score-card">
                <div className="plan-ring" style={{ '--p': Math.round(prediction.fit_score) }}>
                  <div><b>{Math.round(prediction.fit_score)}</b><small>Trip Fit</small></div>
                </div>
                <div className="plan-score-info">
                  <h3>{prediction.fit_score >= 80 ? 'Excellent match' : 'Good match'}</h3>
                  <p data-i18n="plan_fit_note">Evaluated for trek effort, special event road closures, travel delays, season, and budget.</p>
                </div>
              </div>

              <div className="plan-stats">
                <div className="plan-stat"><small data-i18n="predicted_cost">Predicted cost</small><b>${Math.round(prediction.predicted_cost_usd_per_person).toLocaleString()}</b><span>per person</span></div>
                <div className="plan-stat"><small data-i18n="group_total">Group total</small><b>${Math.round(prediction.total_cost_usd).toLocaleString()}</b><span>all travellers</span></div>
                <div className="plan-stat"><small data-i18n="best_season">Best season</small><b>{prediction.best_season}</b><span>{prediction.weather}</span></div>
                <div className="plan-stat"><small data-i18n="road_travel">Road travel</small><b>{prediction.travel_hours} h</b><span>between stops</span></div>
              </div>

              {prediction.eventAlerts?.length > 0 && (
                <div className="plan-card" style={{ borderLeft: '4px solid #f59e0b' }}>
                  <h3 className="plan-card-title">Special Events, Road Closures &amp; Route Delay Alerts</h3>
                  <ul className="plan-itin">
                    {prediction.eventAlerts.map((al, i) => (
                      <li key={i}>
                        <b>{al.title}</b>
                        <p><b>Roads &amp; crowds:</b> {al.roadClosure}</p>
                        <p><b>Route restriction:</b> {al.routeIssue}</p>
                        <p><b>Delay / Late notice:</b> {al.delayNote}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="plan-card">
                <h3 className="plan-card-title">About your trip</h3>
                <p className="plan-desc">{prediction.summary}</p>
                {prediction.overflow?.length > 0 && (
                  <p className="plan-err" style={{ marginTop: '8px' }}>
                    Unscheduled stops for this duration: <b>{prediction.overflow.join(', ')}</b>. Recommended trip length: <b>{prediction.recommendedDays} days</b>.
                  </p>
                )}
              </div>

              <div className="plan-card">
                <h3 className="plan-card-title">Pacing &amp; travel notes</h3>
                <ul className="plan-itin">
                  {prediction.notes.map((n, i) => (
                    <li key={i}><p>{n}</p></li>
                  ))}
                </ul>
              </div>

              <div className="plan-card">
                <h3 className="plan-card-title">Recommended stays</h3>
                {prediction.hotels.map((h, i) => (
                  <div key={i} className="plan-hotel">
                    <div><b>{h.name}</b><small>{h.location}</small></div>
                    <span className="hp">${h.price_per_night_usd} / night</span>
                  </div>
                ))}
              </div>

              <div className="plan-card">
                <h3 className="plan-card-title">Intelligent day-by-day itinerary</h3>
                <ol className="plan-itin">
                  {prediction.itinerary.map((d, i) => (
                    <li key={i}>
                      <b>{d.day} · {d.title}</b>
                      <div style={{ fontSize: '0.85em', opacity: 0.85 }}>{d.pacing} — {d.note}</div>
                      <p>{d.details}</p>
                    </li>
                  ))}
                </ol>
              </div>

              <button type="button" className="plan-btn plan-orange" onClick={handleSubmit}>Submit Quote Request &amp; Save</button>
              <button type="button" className="plan-btn plan-ghost" onClick={() => goTo(1)}>Edit My Plan</button>
            </div>
          )}

          {sixMode === 'done' && (
            <div className="plan-card plan-center plan-done">
              <div className="plan-tick"><i className="fa-solid fa-check"></i></div>
              <h2 className="plan-title big">Thank You!</h2>
              <p className="plan-note">Your quote request and prediction have been saved successfully to Supabase. Our travel team will contact you within 24 hours.</p>
              <Link className="plan-btn plan-primary plan-link" to="/">Back to Home</Link>
            </div>
          )}
        </section>
      </div>

      {/* Modal Calendar Dialog (Appears on Date Click) */}
      {pickerTarget && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setPickerTarget(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            zIndex: 9999
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '340px',
              background: '#ffffff',
              color: '#1e293b',
              borderRadius: '4px',
              overflow: 'hidden',
              boxShadow: '0 18px 40px rgba(0,0,0,0.35)'
            }}
          >
            {/* Header Banner */}
            <div style={{ background: '#37628b', color: '#ffffff', padding: '16px 20px' }}>
              <div style={{ fontSize: '0.85rem', opacity: 0.85 }}>{activePickerDate.getFullYear()}</div>
              <div style={{ fontSize: '1.75rem', fontWeight: 700, lineHeight: 1.2, marginTop: '2px' }}>
                {SHORT_DAYS[activePickerDate.getDay()]} {activePickerDate.getDate()} {MONTHS[activePickerDate.getMonth()].slice(0, 3)}
              </div>
            </div>

            {/* Calendar Body */}
            <div style={{ padding: '14px 16px 10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <button
                  type="button"
                  onClick={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1))}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '6px 10px', color: '#334155', fontSize: '1rem' }}
                >
                  <i className="fa-solid fa-chevron-left"></i>
                </button>
                <span style={{ fontWeight: 700, fontSize: '0.98rem', color: '#0f172a' }}>
                  {MONTHS[viewDate.getMonth()]} {viewDate.getFullYear()}
                </span>
                <button
                  type="button"
                  onClick={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1))}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '6px 10px', color: '#334155', fontSize: '1rem' }}
                >
                  <i className="fa-solid fa-chevron-right"></i>
                </button>
              </div>

              {/* Weekday Headers */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(7, 1fr)',
                  textAlign: 'center',
                  fontSize: '0.82rem',
                  color: '#64748b',
                  marginBottom: '6px'
                }}
              >
                <span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span>
              </div>

              {/* Days Grid (Monday-first) */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(7, 1fr)',
                  rowGap: '4px',
                  textAlign: 'center'
                }}
              >
                {(() => {
                  const firstMonOffset = (new Date(viewDate.getFullYear(), viewDate.getMonth(), 1).getDay() + 6) % 7;
                  const daysInMonth = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 0).getDate();
                  const cells = [];

                  for (let e = 0; e < firstMonOffset; e++) {
                    cells.push(<span key={`sp-${e}`} style={{ height: '36px' }}></span>);
                  }

                  for (let n = 1; n <= daysInMonth; n++) {
                    const d = new Date(viewDate.getFullYear(), viewDate.getMonth(), n);
                    const isPast = d < today;
                    const isTooFar =
                      pickerTarget === 'end' &&
                      state.start &&
                      Math.round((d - state.start) / 86400000) > 21;
                    const isBeforeStart =
                      pickerTarget === 'end' &&
                      state.start &&
                      d.getTime() <= state.start.getTime();
                    const disabled = isPast || isTooFar || isBeforeStart;

                    const isSelected =
                      tempDate &&
                      d.getFullYear() === tempDate.getFullYear() &&
                      d.getMonth() === tempDate.getMonth() &&
                      d.getDate() === tempDate.getDate();

                    const ev = SPECIAL_EVENTS[toDateKey(d)];

                    cells.push(
                      <button
                        key={n}
                        type="button"
                        disabled={disabled}
                        title={ev ? `${ev.name} (${toDateKey(d)})` : toDateKey(d)}
                        onClick={() => setTempDate(d)}
                        style={{
                          height: '36px',
                          width: '36px',
                          margin: '0 auto',
                          borderRadius: '50%',
                          border: ev && !isSelected ? '1.5px solid #f59e0b' : 'none',
                          background: isSelected ? '#37628b' : 'transparent',
                          color: disabled ? '#cbd5e1' : isSelected ? '#ffffff' : '#1e293b',
                          fontWeight: isSelected || ev ? 600 : 400,
                          fontSize: '0.9rem',
                          cursor: disabled ? 'not-allowed' : 'pointer'
                        }}
                      >
                        {n}
                      </button>
                    );
                  }

                  return cells;
                })()}
              </div>

              {/* Footer Actions: Clear, Cancel, Set */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: '18px',
                  marginTop: '14px',
                  paddingTop: '6px'
                }}
              >
                <button
                  type="button"
                  onClick={clearDateModal}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#37628b',
                    fontWeight: 700,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    padding: '6px 4px'
                  }}
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={() => setPickerTarget(null)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#37628b',
                    fontWeight: 700,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    padding: '6px 4px'
                  }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={confirmDateModal}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#37628b',
                    fontWeight: 700,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    padding: '6px 4px'
                  }}
                >
                  Set
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edge-to-Edge Footer */}
      <footer
        className="app-footer"
        style={{
          marginBottom: 0,
          paddingBottom: '20px',
          width: 'calc(100% + 32px)',
          marginLeft: '-16px',
          marginRight: '-16px',
          boxSizing: 'border-box',
          marginTop: '40px'
        }}
      >
        <div className="fotter-brand-section">
          <div className="footer-logo">
            <i className="fa-solid fa-umbrella-beach logo-icon-gold"></i>
            <div className="logo-text">
              <h2>LANKA STAY</h2>
              <small>YOUR JOURNEY, OUR CARE</small>
            </div>
          </div>
          <p className="footer-about-text">
            <strong>LANKA Stay</strong><span data-i18n="fd1"> - operated by LankaGo (Pvt) Ltd and incorporated under companies Act No. 7 0f 2026 (company Registration no. PV00345889) - is your trusted Sri Lanka travel partner, dedicated to crafting tailor-made journeys, authentic experiences, cultural immersion, and exceptional comfort.</span>
          </p>

          <p className="footer-about-text"><span data-i18n="fd2">
            We bring your travel dreams to life through expertly curated itineraries, genuine local insights, and personalized service every step of the way - <em>Because your journey our care.</em>
          </span></p>

          <div className="footer-social-icons">
            <a href="#"><i className="fa-brands fa-linkedin-in"></i></a>
            <a href="#"><i className="fa-brands fa-facebook-f"></i></a>
            <a href="#"><i className="fa-brands fa-instagram"></i></a>
            <a href="#"><i className="fa-brands fa-youtube"></i></a>
            <a href="#"><i className="fa-brands fa-pinterest-p"></i></a>
            <a href="#"><i className="fa-brands fa-x-twitter"></i></a>
            <a href="#"><i className="fa-brands fa-tiktok"></i></a>
          </div>

          <div className="footer-partner-badge">
            <span className="badge-tag">PARTNERED ON SOCIAL MEDIA</span>
            <div className="partner-box-content">
              <div className="partner-logo-title">Pick Me</div>
              <div className="partner-sub">Official Travel Media Partner</div>
            </div>
          </div>
        </div>

        <hr className="footer-divider" />

        <div className="footer-block">
          <h3 className="footer-heading"><span data-i18n="lh">QUICK LINKS</span></h3>
          <ul className="footer-nav-list">
            <li><a href="#"><span data-i18n="l1">Home</span></a></li>
            <li><a href="#"><span data-i18n="l2">Travel Testimonials</span></a></li>
            <li><a href="#"><span data-i18n="l3">Tour Package</span></a></li>
            <li><a href="#"><span data-i18n="l4">Day Tours</span></a></li>
            <li><a href="#"><span data-i18n="l5">Destinations</span></a></li>
            <li><a href="#"><span data-i18n="l6">Tailor Made Tours</span></a></li>
            <li><a href="#"><span data-i18n="l7">MICE &amp; Corporate Travel</span></a></li>
            <li><a href="#"><span data-i18n="l8">Blog</span></a></li>
            <li><a href="#"><span data-i18n="l9">Careers</span></a></li>
            <li><a href="#"><span data-i18n="l10">Our Partners</span></a></li>
            <li><a href="#"><span data-i18n="l11">pay-fee-PVT-Ltd</span></a></li>
            <li><a href="#"><span data-i18n="l12">Faq</span></a></li>
            <li><a href="#"><span data-i18n="l13">About Us</span></a></li>
            <li><a href="#"><span data-i18n="l14">Contact Us</span></a></li>
            <li><a href="#"><span data-i18n="l15">Rate Us</span></a></li>
          </ul>
        </div>

        <hr className="footer-divider" />

        <div className="footer-block">
          <h3 className="footer-heading"><span data-i18n="destinations">DESTINATIONS</span></h3>
          <ul className="footer-nav-list">
            <li><a href="#"><span data-i18n="sigiriya">Sigiriya</span></a></li>
            <li><a href="#"><span data-i18n="kandy">Kandy</span></a></li>
            <li><a href="#"><span data-i18n="ella">Ella</span></a></li>
            <li><a href="#"><span data-i18n="nuwara_eliya">Nuwara Eliya</span></a></li>
            <li><a href="#"><span data-i18n="mirissa">Mirissa</span></a></li>
            <li><a href="#"><span data-i18n="galle">Galle</span></a></li>
            <li><a href="#"><span data-i18n="yala_national_park">Yala National Park</span></a></li>
            <li><a href="#"><span data-i18n="colombo">Colombo</span></a></li>
            <li><a href="#"><span data-i18n="arugam_bay">Arugam Bay</span></a></li>
          </ul>
        </div>

        <div className="footer-block">
          <h3 className="footer-heading">BROWSE SRI LANKA TOURS</h3>
          <div className="footer-tags-wrapper">
            <a href="#" className="tour-chip">Wildlife Safaris</a>
            <a href="#" className="tour-chip">Honeymoon Packages</a>
            <a href="#" className="tour-chip">Luxury Packages</a>
            <a href="#" className="tour-chip">Family Trips</a>
            <a href="#" className="tour-chip">Ayurveda &amp; Wellness</a>
            <a href="#" className="tour-chip">Cultural Tours</a>
            <a href="#" className="tour-chip">Heritage &amp; History</a>
            <a href="#" className="tour-chip">Beach holidays</a>
            <a href="#" className="tour-chip">Adventure Tours</a>
            <a href="#" className="tour-chip">Nature &amp; Hills</a>
            <a href="#" className="tour-chip">Private Transfers</a>
            <a href="#" className="tour-chip">Scenic Train Journeys</a>
            <a href="#" className="tour-chip">7 Days in Sri Lanka</a>
            <a href="#" className="tour-chip">10 Days in Sri Lanka</a>
            <a href="#" className="tour-chip">12 Days in Sri Lanka</a>
            <a href="#" className="tour-chip">14 Days in Sri Lanka</a>
          </div>
        </div>

        <hr className="footer-divider" />

        <div className="footer-block">
          <h3 className="footer-heading">OUR OFFICE</h3>
          <ul className="footer-contact-list">
          <ul className="footer-contact-list">
           <li style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
            <i className="fa-solid fa-phone" style={{ marginTop: '3px', flexShrink: 0 }}></i>
             <span>Hotline: +94 85 345 3454</span>
           </li>
            <li style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
             <i className="fa-solid fa-phone-volume" style={{ marginTop: '3px', flexShrink: 0 }}></i>
              <span>General: +94 11 478 6784</span>
           </li>
            <li style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
             <i className="fa-brands fa-whatsapp" style={{ marginTop: '3px', flexShrink: 0 }}></i>
              <span>Chat On WhatsApp</span>
           </li>
            <li style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
             <i className="fa-solid fa-envelope" style={{ marginTop: '3px', flexShrink: 0 }}></i>
              <span>info@lankastay.com</span>
           </li>
            <li style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
             <i className="fa-solid fa-location-dot" style={{ marginTop: '3px', flexShrink: 0 }}></i>
              <span>Lanka Stay (Pvt) Ltd, No. 105/A1, Western Province, Sri Lanka</span>
              </li>
              </ul>
            </ul>
           </div>

        <div className="footer-newsletter-card">
          <h3 className="newsletter-sub">Subscribe to receive travel tips and exclusive offers.</h3>
          <form className="newsletter-form" onSubmit={handleSubscribeSubmit}>
            <input
              type="text"
              placeholder="Your Name"
              value={subscriberName}
              onChange={(e) => setSubscriberName(e.target.value)}
              required
            />
            <input
              type="email"
              placeholder="Your Email"
              value={subscriberEmail}
              onChange={(e) => setSubscriberEmail(e.target.value)}
              required
            />
            <button type="submit" disabled={subscribing}>
              {subscribing ? 'Subscribing...' : 'Subscribe Now'}
            </button>
          </form>
        </div>

        <div className="footer-legal">
          <p>&copy; 2026 <strong>Lanka Stay (Pvt) Ltd</strong>. All rights reserved.</p>
          <div className="footer-legal-links">
            <a href="#">Privacy Policy</a> &bull;
            <a href="#">Terms and Conditions</a> &bull;
            <a href="#">Cookie Policy</a> &bull;
            <a href="#">Sitemap</a>
          </div>
        </div>
      </footer>
      <br></br>
      <br></br>
      <br></br>
    </main>
  );
}
