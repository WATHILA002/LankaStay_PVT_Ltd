import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../SupabaseClient';
import { getOsrmTravelMatrix, formatDriveTime, formatRoadKm } from '../utils/osrmMatrix';
import emailjs from '@emailjs/browser';
import { sendLankaStayEmail } from '../utils/sendEmail';

const USD_TO_LKR = 300;
const CURRENCY_STORAGE_KEY = 'lankaStayCurrency';

function readInitialCurrency() {
  try {
    if (typeof window !== 'undefined') {
      if (window.__LANKA_STAY_CURRENCY__ === 'USD' || window.__LANKA_STAY_CURRENCY__ === 'LKR') {
        return window.__LANKA_STAY_CURRENCY__;
      }
      const saved = window.localStorage.getItem(CURRENCY_STORAGE_KEY);
      if (saved === 'USD' || saved === 'LKR') {
        return saved;
      }
    }
  } catch (_) {}
  return 'LKR';
}

function formatTripMoney(usdAmount, currency = 'LKR') {
  const num = Number(usdAmount);
  if (Number.isNaN(num)) return currency === 'LKR' ? 'LKR 0' : '$0';
  if (currency === 'LKR') {
    return `LKR ${Math.round(num * USD_TO_LKR).toLocaleString('en-LK')}`;
  }
  return `$${Math.round(num).toLocaleString()}`;
}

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
];

const DEST_COORDS = {
  "Adam's Peak (Sri Pada)": { lat: 6.8096, lng: 80.4994 },
  'Anuradhapura': { lat: 8.3114, lng: 80.4037 },
  'Sigiriya': { lat: 7.9570, lng: 80.7603 },
  'Ella': { lat: 6.8667, lng: 81.0466 },
  'Nuwara Eliya': { lat: 6.9497, lng: 80.7891 },
  'Colombo': { lat: 6.9271, lng: 79.8612 },
  'Galle': { lat: 6.0535, lng: 80.2210 },
  'Kandy': { lat: 7.2906, lng: 80.6337 },
  'Yala': { lat: 6.3667, lng: 81.5167 },
};

// Destination-specific hotel pricing multipliers and curated stay names
const DEST_HOTEL_PROFILES = {
  "Adam's Peak (Sri Pada)": {
    factor: 0.82,
    names: {
      'Mid-Range': 'Maskeliya Mountain View Inn',
      'Boutique': 'Castlereagh Reservoir Eco Retreat',
      'Luxury': 'Ceylon Tea Trails Norwood Bungalow'
    }
  },
  'Anuradhapura': {
    factor: 0.88,
    names: {
      'Mid-Range': 'Nuwarawewa Heritage Resort',
      'Boutique': 'Ulagalla Village Courtyard',
      'Luxury': 'Uga Ulagalla Resort'
    }
  },
  'Sigiriya': {
    factor: 1.12,
    names: {
      'Mid-Range': 'Sigiriya Rock Side Villa',
      'Boutique': 'Aliya Cultural Boutique Lodge',
      'Luxury': 'Water Garden Sigiriya'
    }
  },
  'Ella': {
    factor: 1.18,
    names: {
      'Mid-Range': 'Ella Gap Panorama Stay',
      'Boutique': '98 Acres Hilltop Chalet',
      'Luxury': 'Nine Skies Luxury Estate'
    }
  },
  'Nuwara Eliya': {
    factor: 1.15,
    names: {
      'Mid-Range': 'Gregory Lake Heritage Hotel',
      'Boutique': 'The Hill Club Colonial Stay',
      'Luxury': 'The Grand Hotel Nuwara Eliya'
    }
  },
  'Colombo': {
    factor: 1.08,
    names: {
      'Mid-Range': 'Colombo 03 City Residence',
      'Boutique': 'Tintagel Colombo Heritage Suite',
      'Luxury': 'Shangri-La / Galle Face Oceanfront'
    }
  },
  'Galle': {
    factor: 1.24,
    names: {
      'Mid-Range': 'Galle Fort Courtyard Inn',
      'Boutique': 'Fort Bazaar Boutique Hotel',
      'Luxury': 'Amangalla Galle Fort'
    }
  },
  'Kandy': {
    factor: 0.98,
    names: {
      'Mid-Range': 'Kandy Lake View Hotel',
      'Boutique': 'Theva Residency Hilltop',
      'Luxury': 'Kings Pavilion Luxury Retreat'
    }
  },
  'Yala': {
    factor: 1.32,
    names: {
      'Mid-Range': 'Tissamaharama Safari Lodge',
      'Boutique': 'Cinnamon Wild Yala Chalet',
      'Luxury': 'Wild Coast Tented Lodge'
    }
  },
};

const ACTIVITY_SPOTS_BY_DEST = {
  "Adam's Peak (Sri Pada)": {
    'Hiking': [
      { name: 'Sri Pada Summit Trail (Nallathanniya)', lat: 6.8096, lng: 80.4994, ticketUsd: 0, ticketNote: 'Free pilgrimage climb (torch/gear extra)' },
      { name: 'Horton Plains & World’s End Trail', lat: 6.8096, lng: 80.8023, ticketUsd: 42, ticketNote: 'Park entry US$42/foreign adult (local LKR 100)' }
    ],
    'Tea Trails': [
      { name: 'Dunkeld & Castlereagh Tea Estates', lat: 6.8615, lng: 80.5628, ticketUsd: 12, ticketNote: 'Estate walk & tasting US$12' }
    ]
  },
  'Anuradhapura': {
    'Cultural Tours': [
      { name: 'Anuradhapura Sacred City & Ruwanwelisaya', lat: 8.3516, lng: 80.3964, ticketUsd: 30, ticketNote: 'UNESCO ticket US$30 (local LKR 120)' },
      { name: 'Mihintale Rock Sanctuary', lat: 8.3502, lng: 80.5067, ticketUsd: 4, ticketNote: 'Entry US$3.30–$4' }
    ],
    'Wildlife Safari': [
      { name: 'Wilpattu National Park', lat: 8.4586, lng: 80.0258, ticketUsd: 42, ticketNote: 'Park entry US$42 (safari jeep extra)' }
    ]
  },
  'Sigiriya': {
    'Cultural Tours': [
      { name: 'Sigiriya Lion Rock Fortress', lat: 7.9570, lng: 80.7603, ticketUsd: 35, ticketNote: 'Official ticket US$35 (SAARC US$18 / local LKR 120)' },
      { name: 'Dambulla Royal Cave Temple', lat: 7.8567, lng: 80.6492, ticketUsd: 7, ticketNote: 'Entry US$6.60–$7' }
    ],
    'Hiking': [
      { name: 'Pidurangala Rock Sunrise Hike', lat: 7.9689, lng: 80.7621, ticketUsd: 4, ticketNote: 'Entry US$3.30–$4' }
    ],
    'Wildlife Safari': [
      { name: 'Minneriya National Park Elephant Safari', lat: 8.0347, lng: 80.8447, ticketUsd: 40, ticketNote: 'Park permit US$40 (safari jeep extra)' }
    ],
    'Culinary Experiences': [
      { name: 'Hiriwadunna Village & Traditional Lunch', lat: 7.9922, lng: 80.7136, ticketUsd: 20, ticketNote: 'Village tour & meal US$20' }
    ]
  },
  'Ella': {
    'Hiking': [
      { name: 'Little Adam’s Peak & Nine Arch Bridge', lat: 6.8685, lng: 81.0593, ticketUsd: 0, ticketNote: 'Free trail & bridge walk' },
      { name: 'Ella Rock Trail', lat: 6.8576, lng: 81.0419, ticketUsd: 0, ticketNote: 'Free scenic hike (guide optional)' }
    ],
    'Tea Trails': [
      { name: 'Halpewatte Tea Factory & Tasting', lat: 6.8768, lng: 81.0512, ticketUsd: 12, ticketNote: 'Factory tour & tasting US$12' }
    ],
    'Culinary Experiences': [
      { name: 'Ella Spice & Traditional Curry Cooking Class', lat: 6.8661, lng: 81.0482, ticketUsd: 28, ticketNote: 'Cooking class US$25–$30' }
    ]
  },
  'Nuwara Eliya': {
    'Tea Trails': [
      { name: 'Pedro Tea Estate & Lover’s Leap', lat: 6.9606, lng: 80.7955, ticketUsd: 12, ticketNote: 'Estate & factory tour US$12' }
    ],
    'Hiking': [
      { name: 'Horton Plains & World’s End', lat: 6.8096, lng: 80.8023, ticketUsd: 42, ticketNote: 'Park entry US$42/foreign adult (local LKR 100)' }
    ],
    'Cultural Tours': [
      { name: 'Seetha Amman Temple & Hakgala Gardens', lat: 6.9248, lng: 80.8211, ticketUsd: 12, ticketNote: 'Botanic garden US$10–$12' }
    ]
  },
  'Colombo': {
    'Cultural Tours': [
      { name: 'Gangaramaya Temple & Colombo Fort Heritage', lat: 6.9167, lng: 79.8562, ticketUsd: 6, ticketNote: 'Temple & museum US$5–$6' },
      { name: 'Colombo Lotus Tower', lat: 6.9275, lng: 79.8583, ticketUsd: 20, ticketNote: 'Foreign adult US$20 (local LKR 500)' }
    ],
    'Culinary Experiences': [
      { name: 'Pettah & Colombo 07 Street Food / Cooking Session', lat: 6.9355, lng: 79.8501, ticketUsd: 30, ticketNote: 'Food/cooking experience US$25–$35' }
    ],
    'Beach & Surf': [
      { name: 'Mount Lavinia Beach', lat: 6.8301, lng: 79.8637, ticketUsd: 0, ticketNote: 'Public beach access (surf/water sports extra)' }
    ]
  },
  'Galle': {
    'Cultural Tours': [
      { name: 'Galle Dutch Fort & Lighthouse Ramparts', lat: 6.0287, lng: 80.2170, ticketUsd: 0, ticketNote: 'Free fort walk; museums US$3–$6' }
    ],
    'Beach & Surf': [
      { name: 'Unawatuna & Weligama Surf Bay', lat: 5.9735, lng: 80.4294, ticketUsd: 25, ticketNote: 'Beginner surf lesson US$25–$40' }
    ],
    'Culinary Experiences': [
      { name: 'Galle & Mirissa Coastal Spice Cooking Class', lat: 5.9485, lng: 80.4716, ticketUsd: 30, ticketNote: 'Cooking class US$25–$35' }
    ]
  },
  'Kandy': {
    'Cultural Tours': [
      { name: 'Temple of the Sacred Tooth Relic & Kandyan Dance', lat: 7.2936, lng: 80.6413, ticketUsd: 15, ticketNote: 'Temple LKR 3,000 (US$9) + dance US$6' },
      { name: 'Royal Botanic Gardens Peradeniya', lat: 7.2714, lng: 80.5961, ticketUsd: 11, ticketNote: 'Foreign adult LKR 3,540 (US$11; local LKR 200)' }
    ],
    'Hiking': [
      { name: 'Udawattakele Forest & Ambuluwawa Tower', lat: 7.2836, lng: 80.5633, ticketUsd: 9, ticketNote: 'Ambuluwawa LKR 2,750 (US$9; local LKR 150)' }
    ],
    'Tea Trails': [
      { name: 'Hantana Tea Museum & Hill Trails', lat: 7.2529, lng: 80.6254, ticketUsd: 10, ticketNote: 'Tea museum & tasting US$10' }
    ]
  },
  'Yala': {
    'Wildlife Safari': [
      { name: 'Yala National Park (Palatupana Gate)', lat: 6.3667, lng: 81.5167, ticketUsd: 43, ticketNote: 'Park entry US$42–$45 (safari jeep extra)' },
      { name: 'Bundala National Park Bird & Lagoon Safari', lat: 6.2015, lng: 81.2094, ticketUsd: 25, ticketNote: 'Park permit US$25 (safari jeep extra)' }
    ],
    'Beach & Surf': [
      { name: 'Kirinda & Arugam Bay Coastal Break', lat: 6.8404, lng: 81.8369, ticketUsd: 25, ticketNote: 'Surf session/board rental US$20–$30' }
    ],
    'Cultural Tours': [
      { name: 'Sithulpawwa Ancient Rock Monastery', lat: 6.4258, lng: 81.4647, ticketUsd: 5, ticketNote: 'Site entry US$3–$6' }
    ]
  }
};

function buildCategorySpecialNote(style, who, typeLabel) {
  const combined = `${style || ''} ${who || ''} ${typeLabel || ''}`.toLowerCase();
  const isHoneymoon = combined.includes('honeymoon');
  const isGroup = combined.includes('group') || combined.includes('family') || combined.includes('mice');

  if (isHoneymoon && isGroup) {
    return {
      title: 'Special Note for Honeymoon & Group Travel',
      howToEnjoy:
        'Keep private romantic moments (sunset viewpoints, secluded beach walks, or couple spa sessions) booked in advance while scheduling relaxed shared lunches, group transfers, and flexible free pockets so couples and group members never feel rushed.',
      tip: 'Pick unhurried morning start times and reserve quiet dining tables ahead of peak hours.'
    };
  }
  if (isHoneymoon) {
    return {
      title: 'Special Note for Honeymooners',
      howToEnjoy:
        'Focus on unhurried pacing, golden-hour viewpoints, private transfers, boutique or garden/ocean stays, and slower evenings rather than packing too many stops into one day.',
      tip: 'Prioritize sunrise/sunset spots and book private experiences where possible for extra privacy.'
    };
  }
  if (isGroup) {
    return {
      title: 'Special Note for Group Travellers',
      howToEnjoy:
        'Coordinate group-friendly vehicles, central meeting points, and flexible activity choices so everyone can enjoy together without waiting around—splitting optional hikes or longer walks while keeping shared meals and scenic stops together.',
      tip: 'Add extra buffer time for group headcounts, ticket queues, and photo stops.'
    };
  }
  return null;
}

// Multi-day activity breakdown so multi-day stops never repeat or leave empty trailing days
const DAY_PLANS_BY_DEST = {
  "Adam's Peak (Sri Pada)": [
    'Arrive in Nallathanniya, gear check, and early dinner before an 8:00 PM rest.',
    '2:00 AM sacred sunrise climb (5,500+ steps) to the summit, followed by afternoon recovery & tea estate views.',
    'Gentle lakeside walk around Castlereagh Reservoir and scenic transfer onward.'
  ],
  'Anuradhapura': [
    'Explore the Sacred City core: Jaya Sri Maha Bodhi, Ruwanwelisaya Stupa, and Jetavanaramaya.',
    'Morning cycling tour of Abhayagiri Monastery, Twin Ponds (Kuttam Pokuna), and Mihintale rock temples.',
    'Visit Isurumuniya rock carvings and enjoy a quiet lakeside village lunch.'
  ],
  'Sigiriya': [
    'Early 7:00 AM climb up Sigiriya Lion Rock Fortress before midday heat, followed by the water gardens.',
    'Sunrise hike up Pidurangala Rock for panoramic views, afternoon Hiriwadunna village & catamaran tour.',
    'Half-day Minneriya or Kaudulla elephant gathering jeep safari in the afternoon.'
  ],
  'Ella': [
    'Walk across the iconic Nine Arch Bridge to catch the morning train, then hike Little Adam’s Peak for sunset.',
    'Scenic Ella–Nanu Oya hill-country train segment, Halpewatte Tea Factory tasting, and Ravana Falls.',
    'Morning trek to Ella Rock with valley views and a relaxed evening cooking class in Ella town.'
  ],
  'Nuwara Eliya': [
    'Stroll around Gregory Lake, Victoria Park, and the historic Tudor-style Post Office.',
    'Guided Ceylon tea plantation & factory tour at Pedro or Damro, followed by Lover’s Leap waterfall.',
    'Early morning cloud-forest trek at Horton Plains National Park & World’s End.'
  ],
  'Colombo': [
    'Colombo Fort heritage walk, Red Mosque (Jami Ul-Alfar), Pettah markets, and sunset at Galle Face Green.',
    'National Museum, Independence Square, Gangaramaya Temple, and modern dining at Port City / Colombo 07.',
    'Boutique shopping at Barefoot & Paradise Road with a coastal seafood dinner.'
  ],
  'Galle': [
    'Guided sunset walk along the UNESCO Galle Fort ramparts, Lighthouse, and Dutch Hospital precinct.',
    'Morning snorkeling or turtle hatchery visit in Unawatuna / Dalawella, plus afternoon stilt fishermen coast.',
    'Koggala Lake cinnamon island boat safari and relaxed beach afternoon.'
  ],
  'Kandy': [
    'Evening Puja ceremony at the Temple of the Sacred Tooth Relic (Sri Dalada Maligawa) and Kandy Lake walk.',
    'Morning stroll through Royal Botanical Gardens Peradeniya, Bahirawakanda viewpoint, and Kandyan cultural dance.',
    'Udawattakele Forest Reserve bird walk and local artisan gem & woodcarving workshops.'
  ],
  'Yala': [
    'Check into your safari camp and take a late-afternoon Block 1 jeep safari for elephants and sloth bears.',
    '5:30 AM dawn leopard-tracking jeep safari in Yala National Park, followed by poolside rest.',
    'Visit Sithulpawwa ancient rock monastery and coastal lagoons for birdwatching.'
  ]
};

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
  const [currency, setCurrency] = useState(readInitialCurrency);

  useEffect(() => {
    const syncFromNavbar = (nextVal) => {
      if (nextVal === 'USD' || nextVal === 'LKR') {
        setCurrency(nextVal);
      } else {
        setCurrency(readInitialCurrency());
      }
    };

    const handleStorage = (e) => {
      if (!e || e.key === CURRENCY_STORAGE_KEY || e.key === null) {
        syncFromNavbar(e?.newValue);
      }
    };

    const handleCurrencyEvent = (e) => {
      syncFromNavbar(e?.detail?.currency || e?.detail);
    };

    const handleDocClick = (e) => {
      const btn = e.target?.closest?.('.sys-curr-btn');
      if (btn) {
        const label = (btn.textContent || '').trim().toUpperCase();
        if (label === 'USD' || label === 'LKR') {
          syncFromNavbar(label);
        } else {
          setTimeout(() => syncFromNavbar(), 0);
        }
      }
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener('currencyChange', handleCurrencyEvent);
    window.addEventListener('lankastay:currency', handleCurrencyEvent);
    document.addEventListener('click', handleDocClick);

    const interval = setInterval(() => {
      const btn = document.querySelector('.sys-curr-btn');
      const btnText = (btn?.textContent || '').trim().toUpperCase();
      if (btnText === 'USD' || btnText === 'LKR') {
        setCurrency((prev) => (prev !== btnText ? btnText : prev));
      } else {
        const latest = readInitialCurrency();
        setCurrency((prev) => (prev !== latest ? latest : prev));
      }
    }, 300);

    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('currencyChange', handleCurrencyEvent);
      window.removeEventListener('lankastay:currency', handleCurrencyEvent);
      document.removeEventListener('click', handleDocClick);
      clearInterval(interval);
    };
  }, []);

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

  // Dynamic hotel nightly price per selected known destination (skips 'others')
  const computeHotelsForDests = (dests, tier, month, stays) => {
    const knownDests = dests.filter((d) => d !== 'others' && DEST_HOTEL_PROFILES[d]);
    const tierBase = { 'Mid-Range': 85, 'Luxury': 220, 'Boutique': 140 }[tier] || 100;
    const stayBonus = stays.includes('Villas')
      ? 1.15
      : stays.includes('Resorts')
      ? 1.1
      : stays.includes('Camping')
      ? 0.85
      : 1.0;

    return knownDests.slice(0, 6).map((d, idx) => {
      const profile = DEST_HOTEL_PROFILES[d];
      const isGoodSeason = !GOOD[d] || GOOD[d].includes(month);
      const seasonMult = isGoodSeason ? 1.12 : 0.92;
      const nightly = Math.round(tierBase * 1.35 * profile.factor * seasonMult * stayBonus + idx * 4);
      const stayLabel = stays.length ? ` (${stays[0]})` : '';
      return {
        name: `${profile.names[tier] || `${tier} stay in ${d}`}${stayLabel}`,
        location: d,
        price_per_night_usd: nightly
      };
    });
  };

  // Intelligent day-by-day itinerary: distributes all days meaningfully across chosen destinations without empty trailing days
  const buildSmartItinerary = (dests, daysCount, hasHikingAct, legMap = {}) => {
    const safeDays = Math.max(1, Number(daysCount) || 1);
    const destCount = dests.length;

    const enriched = dests.map((name) => {
      const base = DEST_META[name] || { durationHours: 3.0, effort: 'low' };
      const isPeak =
        name.toLowerCase().includes("adam's peak") || name.toLowerCase().includes('sri pada');
      const extra = !isPeak && hasHikingAct && base.effort === 'low' ? 1.0 : 0;
      return {
        name,
        durationHours: isPeak ? 8.5 : base.durationHours + extra,
        effort: isPeak ? 'high' : base.effort
      };
    });

    const dayBuckets = Array.from({ length: safeDays }, (_, idx) => {
      const dateObj = state.start
        ? new Date(state.start.getFullYear(), state.start.getMonth(), state.start.getDate() + idx)
        : null;
      const dayEvent = dateObj ? SPECIAL_EVENTS[toDateKey(dateObj)] : null;
      return {
        dayNumber: idx + 1,
        dateLabel: dateObj ? fmt(dateObj) : `Day ${idx + 1}`,
        dayEvent,
        entries: [],
        usedHours: 0,
        hasHeavy: false,
        pacingLabel: 'Balanced day'
      };
    });

    const overflowItems = [];

    if (safeDays >= destCount) {
      const weights = enriched.map((e) => (e.effort === 'high' ? 2.2 : e.effort === 'medium' ? 1.4 : 1.0));
      const totalWeight = weights.reduce((a, b) => a + b, 0);
      const alloc = weights.map((w) => Math.max(1, Math.floor((w / totalWeight) * safeDays)));

      let assigned = alloc.reduce((a, b) => a + b, 0);
      while (assigned > safeDays) {
        let maxIdx = 0;
        for (let i = 1; i < alloc.length; i++) {
          if (alloc[i] > alloc[maxIdx]) maxIdx = i;
        }
        if (alloc[maxIdx] > 1) {
          alloc[maxIdx] -= 1;
          assigned -= 1;
        } else {
          break;
        }
      }
      while (assigned < safeDays) {
        let bestIdx = 0;
        let bestScore = -1;
        for (let i = 0; i < enriched.length; i++) {
          const ratio = weights[i] / alloc[i];
          if (ratio > bestScore) {
            bestScore = ratio;
            bestIdx = i;
          }
        }
        alloc[bestIdx] += 1;
        assigned += 1;
      }

      let cursor = 0;
      enriched.forEach((item, idx) => {
        const span = alloc[idx];
        for (let s = 0; s < span && cursor < safeDays; s++, cursor++) {
          const bucket = dayBuckets[cursor];
          const isClimbDay = item.effort === 'high' && (span === 1 || s === 1);
          const isPostClimbRecovery = item.effort === 'high' && span >= 3 && s === 2;
          const hrs = isClimbDay
            ? item.durationHours
            : isPostClimbRecovery
            ? 2.5
            : Number(Math.max(3.0, item.durationHours - s * 0.4).toFixed(1));

          bucket.entries.push({ item, subDayIndex: s, totalSubDays: span, isClimbDay, isPostClimbRecovery });
          bucket.usedHours = Number((bucket.usedHours + hrs).toFixed(1));
          if (isClimbDay) {
            bucket.hasHeavy = true;
            bucket.pacingLabel = 'Heavy Trek Day';
          } else if (isPostClimbRecovery) {
            bucket.pacingLabel = 'Post-Trek Recovery & Scenic Leisure';
          } else if (s === 0 && idx > 0) {
            bucket.pacingLabel = 'Transfer & Arrival Exploration';
          } else if (s === 0) {
            bucket.pacingLabel = 'Arrival & Signature Highlights';
          } else {
            bucket.pacingLabel = 'Deep-Dive & Local Immersion';
          }
        }
      });
    } else {
      let dayIdx = 0;
      enriched.forEach((item) => {
        if (dayIdx >= safeDays) {
          overflowItems.push(item);
          return;
        }

        const currentBucket = dayBuckets[dayIdx];
        const maxHrs = currentBucket.hasHeavy || item.effort === 'high' ? 9.0 : 8.5;
        const canFit =
          currentBucket.entries.length === 0 ||
          (!currentBucket.hasHeavy &&
            item.effort !== 'high' &&
            currentBucket.usedHours + item.durationHours <= maxHrs);

        if (canFit) {
          currentBucket.entries.push({
            item,
            subDayIndex: 0,
            totalSubDays: 1,
            isClimbDay: item.effort === 'high',
            isPostClimbRecovery: false
          });
          currentBucket.usedHours = Number((currentBucket.usedHours + item.durationHours).toFixed(1));
          if (item.effort === 'high') {
            currentBucket.hasHeavy = true;
            currentBucket.pacingLabel = 'Heavy Trek Day';
          } else if (currentBucket.entries.length > 1) {
            currentBucket.pacingLabel = 'Multi-Stop Route Day';
          } else {
            currentBucket.pacingLabel = 'Focused Sightseeing Day';
          }
        } else {
          dayIdx += 1;
          if (dayIdx < safeDays) {
            const nextBucket = dayBuckets[dayIdx];
            nextBucket.entries.push({
              item,
              subDayIndex: 0,
              totalSubDays: 1,
              isClimbDay: item.effort === 'high',
              isPostClimbRecovery: false
            });
            nextBucket.usedHours = Number((nextBucket.usedHours + item.durationHours).toFixed(1));
            nextBucket.hasHeavy = item.effort === 'high';
            nextBucket.pacingLabel = item.effort === 'high' ? 'Heavy Trek Day' : 'Focused Sightseeing Day';
          } else {
            overflowItems.push(item);
          }
        }
      });
    }

    const itinerary = dayBuckets.map((b) => {
      const uniqueNames = [...new Set(b.entries.map((e) => e.item.name))];
      const eventTag = b.dayEvent ? ` · Event: ${b.dayEvent.name}` : '';
      const eventNote = b.dayEvent
        ? ` [Road & Delay Alert: ${b.dayEvent.roadAlert} ${b.dayEvent.delayNote}]`
        : '';

      const detailParts = b.entries.map((entry) => {
        const { item, subDayIndex, totalSubDays } = entry;
        const multiPlans = DAY_PLANS_BY_DEST[item.name];
        const activityText =
          multiPlans && multiPlans[subDayIndex]
            ? multiPlans[subDayIndex]
            : BLURB[item.name] || `Explore the highlights and local culture of ${item.name}.`;

        const showRoadTransfer = subDayIndex === 0 && legMap[item.name];
        const roadLeg = showRoadTransfer
          ? ` [OSRM Road Transfer from ${legMap[item.name].from}: ${legMap[item.name].driveText}${
              legMap[item.name].kmText ? ` · ${legMap[item.name].kmText}` : ''
            }]`
          : '';

        const dayFocus =
          totalSubDays > 1 ? ` (Focus ${subDayIndex + 1} of ${totalSubDays} in ${item.name})` : '';

        return `${item.name}${dayFocus}: ${activityText}${roadLeg}`;
      });

      const firstEntry = b.entries[0];
      const smartInsight = b.dayEvent
        ? `Depart 45–60 min early due to ${b.dayEvent.name} traffic.`
        : firstEntry?.isClimbDay
        ? 'Start by 2:00 AM for sunrise; keep afternoon free for muscle recovery.'
        : firstEntry?.isPostClimbRecovery
        ? 'Low-impact scenic pace after your climb; hydrate and avoid long drives.'
        : firstEntry && firstEntry.subDayIndex === 0 && legMap[firstEntry.item.name]
        ? 'Leave after breakfast (8:00 AM) to beat inter-city highway traffic and arrive by lunch.'
        : 'Start outdoor landmarks before 8:30 AM for cooler weather and fewer crowds.';

      return {
        day: `Day ${b.dayNumber} (${b.dateLabel})`,
        title: `${uniqueNames.join(' + ')} (${b.usedHours}h est.)${eventTag}`,
        pacing: b.pacingLabel,
        note: smartInsight,
        details: detailParts.join(' ') + eventNote
      };
    });

    const recommendedDays = Math.max(
      safeDays,
      safeDays + (overflowItems.length > 0 ? Math.ceil(overflowItems.length / 2) : 0)
    );

    return { itinerary, overflowItems, recommendedDays };
  };

  const runPrediction = async () => {
    setSixMode('loading');

    const nights = nightsBetween();
    const daysCount = Math.max(1, nights);
    const hasHikingAct = state.acts.includes('Hiking');
    const activeEvents = getEventsInRange(state.start, state.end);
    const month = state.start ? state.start.getMonth() + 1 : 1;

    const hasOthers = state.dests.includes('others');
    const knownDests = state.dests.filter((d) => d !== 'others' && DEST_COORDS[d]);
    const onlyOthersSelected = hasOthers && knownDests.length === 0;

    // Fetch real OSRM road driving matrix across known selected destinations only
    const coords = knownDests.map((d) => DEST_COORDS[d]).filter(Boolean);
    const osrmMatrix = coords.length >= 2 ? await getOsrmTravelMatrix(coords) : null;

    let totalRoadSeconds = 0;
    let totalRoadMeters = 0;
    const legMap = {};

    for (let i = 0; i < knownDests.length - 1; i++) {
      const durSec = osrmMatrix?.durations?.[i]?.[i + 1];
      const distM = osrmMatrix?.distances?.[i]?.[i + 1];
      if (typeof durSec === 'number' && !Number.isNaN(durSec)) {
        totalRoadSeconds += durSec;
        if (typeof distM === 'number' && !Number.isNaN(distM)) {
          totalRoadMeters += distM;
        }
        legMap[knownDests[i + 1]] = {
          from: knownDests[i],
          driveText: formatDriveTime(durSec),
          kmText: formatRoadKm(distM)
        };
      }
    }

    const hotels = computeHotelsForDests(knownDests, state.tier, month, state.stays);
    const avgHotelNightly = hotels.length
      ? hotels.reduce((sum, h) => sum + h.price_per_night_usd, 0) / hotels.length
      : onlyOthersSelected
      ? 0
      : 100;

    // Cost per person reflects selected known destinations, activities, and road distance
    const roadTransportPp = totalRoadMeters > 0 ? Math.round((totalRoadMeters / 1000) * 0.22) : knownDests.length * 35;
    const pp = onlyOthersSelected
      ? Math.max(50, Math.round(state.acts.length * 25 + nights * 20))
      : Math.round(nights * (avgHotelNightly * 0.65) + roadTransportPp + state.acts.length * 25);
    const total = pp * state.adults + pp * 0.6 * state.children;

    const { itinerary, overflowItems, recommendedDays } = buildSmartItinerary(
      knownDests,
      daysCount,
      hasHikingAct,
      legMap
    );

    let score = state.budget >= pp ? Math.min(92, 72 + (state.budget / pp - 1) * 30) : 72 * (state.budget / pp);
    const notes = [];
    const eventAlerts = [];
    const wet = [];

    knownDests.forEach((d) => {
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
        "Adam's Peak (Sri Pada) takes 8.5 hrs round-trip with heavy stair effort—we dedicate a climb day and balance adjacent days."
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
    if (hasOthers && knownDests.length > 0) {
      notes.push(
        'For your "Other" selection, we have not suggested specific places or stays—please visit the Lanka Stay website, search, and choose what you like to do.'
      );
    } else if (onlyOthersSelected) {
      notes.push(
        'You selected only "Other", so we have not suggested specific places or stays. Please visit the Lanka Stay website, search, and find what you like to do.'
      );
    }

    const categorySpecialNote = buildCategorySpecialNote(state.style, state.who, state.type);

    const activitySuggestions = [];
    if (state.acts.length > 0 && knownDests.length > 0) {
      for (const destName of knownDests) {
        const originCoord = DEST_COORDS[destName];
        const destActs = ACTIVITY_SPOTS_BY_DEST[destName] || {};
        for (const actName of state.acts) {
          const spots = destActs[actName] || [];
          for (const spot of spots) {
            let roadTimeText = 'Nearby';
            let roadKmText = '';
            if (originCoord && typeof spot.lat === 'number' && typeof spot.lng === 'number') {
              const mat = await getOsrmTravelMatrix([originCoord, { lat: spot.lat, lng: spot.lng }]);
              const dSec = mat?.durations?.[0]?.[1];
              const dM = mat?.distances?.[0]?.[1];
              if (typeof dSec === 'number' && !Number.isNaN(dSec)) {
                roadTimeText = formatDriveTime(dSec);
              }
              if (typeof dM === 'number' && !Number.isNaN(dM)) {
                roadKmText = formatRoadKm(dM);
              }
            }
            activitySuggestions.push({
              activity: actName,
              fromPlace: destName,
              placeName: spot.name,
              roadTimeText,
              roadKmText,
              ticketUsd: spot.ticketUsd,
              ticketNote: spot.ticketNote
            });
          }
        }
      }
    }

    const hops = Math.max(0, knownDests.length - 1);
    const travelHours =
      hops === 0
        ? 0
        : totalRoadSeconds > 0
        ? Math.round((totalRoadSeconds / 3600) * 10) / 10
        : Math.round(hops * 2.8 * 10) / 10;

    score = Math.max(20, Math.min(96, Math.round(score - hops * 1.5)));

    const otherGuideText = onlyOthersSelected
      ? 'You chose "Other" without specific listed places—visit Lanka Stay, search, and pick the spots that match what you like to do.'
      : hasOthers
      ? 'For "Other", no specific places or stays are suggested—head to Lanka Stay, search, and find what you like to do to pair with your selected places.'
      : '';

    const summaryText = onlyOthersSelected
      ? `A ${daysCount}-day / ${nights}-night ${(state.type || 'Tailor-Made')} trip for ${state.adults} adult${state.adults > 1 ? 's' : ''}${state.children ? ` and ${state.children} child${state.children > 1 ? 'ren' : ''}` : ''} with custom "Other" preferences. Visit Lanka Stay to search and pick what you like to do.`
      : `A ${daysCount}-day / ${nights}-night ${(state.type || 'Tailor-Made')} trip for ${state.adults} adult${state.adults > 1 ? 's' : ''}${state.children ? ` and ${state.children} child${state.children > 1 ? 'ren' : ''}` : ''}, covering ${knownDests.join(', ')}${hasOthers ? ' plus Other' : ''}.`;

    setPrediction({
      fit_score: score,
      predicted_cost_usd_per_person: pp,
      cost_low: pp * 0.88,
      cost_high: pp * 1.12,
      total_cost_usd: total,
      best_season: wet.length ? 'Dec – Mar' : 'Your dates',
      weather: wet.length ? 'Some wet weather likely' : 'Mostly favourable',
      travel_hours: travelHours,
      total_road_km: totalRoadMeters > 0 ? Math.round(totalRoadMeters / 1000) : null,
      hasOthers,
      onlyOthersSelected,
      otherGuideText,
      categorySpecialNote,
      activitySuggestions,
      eventAlerts,
      summary: summaryText,
      hotels,
      itinerary,
      overflow: overflowItems.map((o) => o.name),
      recommendedDays,
      notes: notes.length ? notes : ['Your plan looks well balanced for the season, route pacing, and budget.'],
      source: 'smart-engine'
    });
    setSixMode('result');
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
        await sendLankaStayEmail({
          subject: 'New LankaStay Subscriber',
          name: subscriberName.trim(),
          email: subscriberEmail.trim(),
          message: `Name: ${subscriberName.trim()}\nEmail: ${subscriberEmail.trim()}`,
          extraDetails: {
            Subscriber_Name: subscriberName.trim(),
            Subscriber_Email: subscriberEmail.trim(),
          },
        });

        // 2. Try sending confirmation email via EmailJS (safely wrapped so it won't crash if placeholders are not set)
        try {
          await emailjs.send(
            'service_jl827et',
            'template_u1w4yiw',
            {
              to_name: subscriberName.trim(),
              to_email: subscriberEmail.trim(),
              message: 'Thank you for subscribing to Lanka Stay! We will continue to send you new offers, updates and inform new features. If you want to unsubscribe feel free to do so.',
            },
            '1Hy2nkCY20Wl7pFFF'
          );
          alert('Successfully subscribed and confirmation email sent!');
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
              <button
                type="button"
                className={`plan-dest-card ${state.dests.includes('others') ? 'sel' : ''}`}
                onClick={() => toggleDest('others')}
              >
                <i className="fa-solid fa-compass dest-icon"></i>
                <span className="dest-name">Other</span>
                <span className="plan-check"><i className="fa-solid fa-check"></i></span>
              </button>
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
              <p className="plan-budget-val">{formatTripMoney(state.budget, currency)} <small>per person</small></p>
              <input type="range" min="500" max="8000" step="100" value={state.budget} onChange={(e) => setState({ ...state, budget: Number(e.target.value) })} />
              <div className="plan-range-labels">
                <span data-i18n="under_500">Under {formatTripMoney(500, currency)}</span>
                <span data-i18n="approximate_budget">Approximate Budget</span>
                <span data-i18n="above_8000">Above {formatTripMoney(8000, currency)}</span>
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
                <div><b>Budget</b><span>{formatTripMoney(state.budget, currency)} · {state.tier}</span></div>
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
              <p className="plan-note" data-i18n="ai_model_checking">Checking trek effort, OSRM road travel times, Poya/Vesak/national events, destination hotel rates, and budget.</p>
            </div>
          )}

          {sixMode === 'result' && prediction && (
            <div>
              <h2 className="plan-title big" data-i18n="your_trip_prediction">Your Trip Prediction</h2>
              <p className="plan-src">{prediction.source === 'smart-engine' ? 'Effort-, OSRM- & event-aware schedule' : 'Live prediction'}</p>

              <div className="plan-card plan-score-card">
                <div className="plan-ring" style={{ '--p': Math.round(prediction.fit_score) }}>
                  <div><b>{Math.round(prediction.fit_score)}</b><small>Trip Fit</small></div>
                </div>
                <div className="plan-score-info">
                  <h3>{prediction.fit_score >= 80 ? 'Excellent match' : 'Good match'}</h3>
                  <p data-i18n="plan_fit_note">Evaluated for trek effort, OSRM road distances, special event road closures, season, and destination pricing.</p>
                </div>
              </div>

              <div className="plan-stats">
                <div className="plan-stat"><small data-i18n="predicted_cost">Predicted cost</small><b>{formatTripMoney(prediction.predicted_cost_usd_per_person, currency)}</b><span>per person</span></div>
                <div className="plan-stat"><small data-i18n="group_total">Group total</small><b>{formatTripMoney(prediction.total_cost_usd, currency)}</b><span>all travellers</span></div>
                <div className="plan-stat"><small data-i18n="best_season">Best season</small><b>{prediction.best_season}</b><span>{prediction.weather}</span></div>
                <div className="plan-stat">
                  <small data-i18n="road_travel">Road travel</small>
                  <b>{prediction.travel_hours} h</b>
                  <span>{prediction.total_road_km ? `${prediction.total_road_km} km via OSRM` : 'between stops'}</span>
                </div>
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
                {prediction.hasOthers && (
                  <p className="plan-desc" style={{ marginTop: '8px' }}>
                    {prediction.otherGuideText}{' '}
                    <Link to="/explore">Search &amp; explore on Lanka Stay</Link>
                  </p>
                )}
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

              {prediction.categorySpecialNote && (
                <div className="plan-card" style={{ borderLeft: '4px solid #0d9488' }}>
                  <h3 className="plan-card-title">{prediction.categorySpecialNote.title}</h3>
                  <p className="plan-desc"><b>How to enjoy:</b> {prediction.categorySpecialNote.howToEnjoy}</p>
                  <p className="plan-desc" style={{ marginTop: '6px' }}><b>Special note:</b> {prediction.categorySpecialNote.tip}</p>
                </div>
              )}

              {prediction.activitySuggestions?.length > 0 && (
                <div className="plan-card">
                  <h3 className="plan-card-title">Selected Activities — Nearest Places, Tickets &amp; Real Road Times</h3>
                  <ul className="plan-itin">
                    {prediction.activitySuggestions.map((item, i) => (
                      <li key={i}>
                        <b>{item.activity} · {item.placeName}</b>
                        <div style={{ fontSize: '0.85em', opacity: 0.9 }}>
                          Near <b>{item.fromPlace}</b> · Road time: <b>{item.roadTimeText}</b>
                          {item.roadKmText ? ` (${item.roadKmText})` : ''} · Ticket: <b>{item.ticketUsd > 0 ? formatTripMoney(item.ticketUsd, currency) : 'Free'}</b>
                        </div>
                        <p>{item.ticketNote}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {prediction.hotels.length > 0 && (
                <div className="plan-card">
                  <h3 className="plan-card-title">Recommended stays</h3>
                  {prediction.hotels.map((h, i) => (
                    <div key={i} className="plan-hotel">
                      <div><b>{h.name}</b><small>{h.location}</small></div>
                      <span className="hp">{formatTripMoney(h.price_per_night_usd, currency)} / night</span>
                    </div>
                  ))}
                </div>
              )}

              {prediction.itinerary.length > 0 && (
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
              )}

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