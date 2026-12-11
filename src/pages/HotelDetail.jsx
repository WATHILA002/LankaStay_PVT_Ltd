import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { supabase } from '../SupabaseClient';
import { assetUrl } from '../utils/assetUrl';
import emailjs from '@emailjs/browser';
import { sendLankaStayEmail } from '../utils/sendEmail';

const USD_RATE = 1 / 300; 

function getSavedCurrency() {
  const saved = (localStorage.getItem('lankastay_currency') || 'LKR').toUpperCase();
  return saved === 'USD' ? 'USD' : 'LKR';
}

function formatPriceByCurrency(lkrAmount, currency) {
  const amount = Number(lkrAmount || 0);
  if (currency === 'USD') {
    const usd = amount * USD_RATE;
    return `$${usd.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  }
  return `LKR ${amount.toLocaleString()}`;
}

const hotelsData = [
  {
    id: 101,
    name: "Water Garden Sigiriya",
    region: "Cultural",
    price: 28000,
    score: 94,
    images: [
      assetUrl("/images/water-garden-sigiriya.jpg"),
      assetUrl("https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800"),
      assetUrl("https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800"),
      assetUrl("https://images.unsplash.com/photo-1540541338287-41700207dee6?w=800")
    ],
    plainEnglish: "Near Sigiriya Rock, Optimal Dry Season.",
    description: "Experience luxury amidst ancient history. Water Garden Sigiriya offers private villas, stunning views of the Sigiriya rock fortress, and world-class hospitality."
  },
  {
    id: 102,
    name: "Uga Bay Pasikuda",
    region: "East Coast",
    price: 32000,
    score: 89,
    images: [
      assetUrl("/images/ugabaypasikuda.webp"),
      assetUrl("https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800"),
      assetUrl("https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800"),
      assetUrl("https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800")
    ],
    plainEnglish: "East coast calm waters, perfect weather.",
    description: "A tropical beach sanctuary on the sun-drenched east coast. Enjoy golden sandy beaches, crystal-clear shallow waters, and luxury beachfront suites."
  },
  {
    id: 103,
    name: "Avani Bentota Resort",
    region: "South Coast",
    price: 22000,
    score: 62,
    images: [
      assetUrl("/images/avanib.webp"),
      assetUrl("https://images.unsplash.com/photo-1584132967334-10e028bd69f7?w=800"),
      assetUrl("https://images.unsplash.com/photo-1591088398332-8a7791972843?w=800"),
      assetUrl("https://images.unsplash.com/photo-1561501900-3701fa6a0864?w=800")
    ],
    plainEnglish: "South-West monsoon down-ranking applied.",
    description: "Designed by renowned architect Geoffrey Bawa, Avani Bentota blends Dutch colonial charm with modern beachfront luxury."
  },
  {
    id: 104,
    name: "Argyle Luxury Hatton",
    region: "Hill Country",
    price: 18500,
    score: 88,
    images: [
      assetUrl("https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800"),
      assetUrl("https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=800"),
      assetUrl("https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800"),
      assetUrl("https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800")
    ],
    plainEnglish: "Cool tea plantation views, 30 min road access.",
    description: "Nestled in the misty hills of Hatton, Argyle Luxury offers panoramic tea garden views, crisp mountain air, and cozy fireplaces."
  },
  {
    id: 105,
    name: "Aliya Resort and Spa Sigiriya",
    region: "Cultural Triangle",
    price: 29500,
    score: 91,
    images: [
      assetUrl("https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800"),
      assetUrl("https://images.unsplash.com/photo-1540541338287-41700207dee6?w=800"),
      assetUrl("https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800"),
      assetUrl("https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800")
    ],
    plainEnglish: "Direct Lion Rock views, easy 15 min drive to Sigiriya.",
    description: "Overlooking the iconic Sigiriya Rock Fortress, Aliya Resort and Spa blends eco-luxury wooden chalets, an infinity pool facing the jungle canopy, and authentic Ayurvedic wellness treatments."
  },
  {
    id: 106,
    name: "Jetwing Lighthouse Galle",
    region: "South Coast",
    price: 34000,
    score: 92,
    images: [
      assetUrl("https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800"),
      assetUrl("https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800"),
      assetUrl("https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800"),
      assetUrl("https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800")
    ],
    plainEnglish: "Oceanfront heritage luxury, 10 min from Galle Dutch Fort.",
    description: "Designed by Geoffrey Bawa along a rocky coastal headland in Galle, Jetwing Lighthouse offers sweeping Indian Ocean views, two outdoor pools, and refined coastal Sri Lankan dining."
  },
  {
    id: 107,
    name: "98 Acres Resort & Spa Ella",
    region: "Hill Country",
    price: 36500,
    score: 94,
    images: [
      assetUrl("https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800"),
      assetUrl("https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800"),
      assetUrl("https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800"),
      assetUrl("https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800")
    ],
    plainEnglish: "Scenic Ella Gap views, walking distance to Little Adam's Peak.",
    description: "Set on a scenic tea estate in Ella, 98 Acres Resort & Spa features thatched-roof luxury chalets crafted from natural materials with panoramic views of Ella Rock and misty mountain valleys."
  },
  {
    id: 108,
    name: "Cinnamon Wild Yala",
    region: "Deep South",
    price: 31000,
    score: 90,
    images: [
      assetUrl("https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800"),
      assetUrl("https://images.unsplash.com/photo-1540541338287-41700207dee6?w=800"),
      assetUrl("https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800"),
      assetUrl("https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800")
    ],
    plainEnglish: "Bordering Yala National Park, 5 min to safari jeep gates.",
    description: "Located right beside Yala National Park and the southern coastline, Cinnamon Wild Yala offers rustic jungle and beach chalets, rooftop sundowners, and early-morning leopard safari access."
  },
  {
    id: 109,
    name: "Theva Residency Kandy",
    region: "Central Highlands",
    price: 22500,
    score: 89,
    images: [
      assetUrl("https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800"),
      assetUrl("https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800"),
      assetUrl("https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800"),
      assetUrl("https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800")
    ],
    plainEnglish: "Hillside views over Kandy, 15 min drive to Temple of the Tooth.",
    description: "Perched on the slopes of the Hantana Mountain Range, Theva Residency is a contemporary boutique retreat offering serene mountain views, infinity pool lounging, and fusion cuisine."
  },
  {
    id: 110,
    name: "Heritance Negombo",
    region: "West Coast",
    price: 26000,
    score: 88,
    images: [
      assetUrl("https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800"),
      assetUrl("https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800"),
      assetUrl("https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800"),
      assetUrl("https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800")
    ],
    plainEnglish: "Beachfront comfort, 20 min direct transfer from Bandaranaike Airport.",
    description: "Stretching along the golden sands of Negombo Beach, Heritance Negombo combines contemporary beachfront rooms, sunset ocean dining, and quick access to Colombo and the international airport."
  }
];

const monthsList = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const countryCodes = [
  { name: "Sri Lanka", code: "+94", flag: "🇱🇰" },
  { name: "United States", code: "+1", flag: "🇺🇸" },
  { name: "United Kingdom", code: "+44", flag: "🇬🇧" },
  { name: "Australia", code: "+61", flag: "🇦🇺" },
  { name: "India", code: "+91", flag: "🇮🇳" },
  { name: "Germany", code: "+49", flag: "🇩🇪" },
  { name: "France", code: "+33", flag: "🇫🇷" },
  { name: "Canada", code: "+1", flag: "🇨🇦" }
];

// Sri Lanka Monsoon-Aware Suitability Evaluator by Region & Month (0 = Jan .. 11 = Dec)
function getMonsoonAssessment(region, monthIndex) {
  if (region === "South Coast") {
    if (monthIndex >= 4 && monthIndex <= 8) {
      return {
        status: "South-West Monsoon Active",
        tone: "warning",
        score: 62,
        note: "Heavy coastal showers & rough seas expected (May–Sep). Monsoon down-ranking applied."
      };
    }
    if (monthIndex === 9 || monthIndex === 10) {
      return {
        status: "Inter-Monsoon Transition",
        tone: "moderate",
        score: 78,
        note: "Occasional afternoon showers; sunny mornings along the southern beaches."
      };
    }
    return {
      status: "Optimal Dry Season",
      tone: "optimal",
      score: 95,
      note: "Calm turquoise seas, clear skies, and ideal beach weather (Dec–Apr)."
    };
  }

  if (region === "East Coast") {
    if (monthIndex >= 9 || monthIndex === 0) {
      return {
        status: "North-East Monsoon Active",
        tone: "warning",
        score: 60,
        note: "Seasonal rains and rough surf on the East Coast (Oct–Jan). Monsoon down-ranking applied."
      };
    }
    if (monthIndex >= 3 && monthIndex <= 8) {
      return {
        status: "Peak East Coast Season",
        tone: "optimal",
        score: 96,
        note: "Calm shallow waters, bright sunshine, and prime Pasikuda weather (Apr–Sep)."
      };
    }
    return {
      status: "Pleasant Shoulder Season",
      tone: "moderate",
      score: 82,
      note: "Warm days with light coastal breezes as the season shifts."
    };
  }

  if (region === "Hill Country") {
    if (monthIndex >= 4 && monthIndex <= 7) {
      return {
        status: "Misty Monsoon Drizzle",
        tone: "moderate",
        score: 74,
        note: "Lush green tea estates with frequent afternoon mist and cool rain."
      };
    }
    if (monthIndex === 9 || monthIndex === 10) {
      return {
        status: "Inter-Monsoon Rain",
        tone: "warning",
        score: 65,
        note: "Higher afternoon rainfall across central highlands; pack rain gear."
      };
    }
    return {
      status: "Crisp & Clear Highland Weather",
      tone: "optimal",
      score: 92,
      note: "Cool mountain air, clear panoramic tea views, and sunny mornings."
    };
  }

  // Cultural Triangle (Sigiriya / Dambulla)
  if (monthIndex >= 9 && monthIndex <= 11) {
    return {
      status: "North-East Monsoon Showers",
      tone: "moderate",
      score: 72,
      note: "Afternoon tropical showers possible; early morning rock climbs recommended."
    };
  }
  return {
    status: "Optimal Dry Season",
    tone: "optimal",
    score: 94,
    note: "Dry weather and clear visibility—ideal for Sigiriya & cultural excursions."
  };
}

function toIsoDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseIsoDate(iso) {
  if (!iso) return null;
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

// Overlap rule: newCheckIn < existingCheckOut AND newCheckOut > existingCheckIn
function hasDateOverlap(newStart, newEnd, existingStart, existingEnd) {
  return newStart < existingEnd && newEnd > existingStart;
}

export default function HotelDetail() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const hotelId = parseInt(searchParams.get('id') || '101', 10);
  const hotel = hotelsData.find(h => h.id === hotelId) || hotelsData[0];

  const [currency, setCurrency] = useState(getSavedCurrency);

  useEffect(() => {
    const syncCurrency = (e) => {
      const nextCurr = e?.detail || getSavedCurrency();
      setCurrency(nextCurr === 'USD' ? 'USD' : 'LKR');
    };

    window.addEventListener('currencyChange', syncCurrency);
    window.addEventListener('storage', syncCurrency);

    return () => {
      window.removeEventListener('currencyChange', syncCurrency);
      window.removeEventListener('storage', syncCurrency);
    };
  }, []);

  const [activeImage, setActiveImage] = useState(hotel.images[0]);

  // Monsoon Month Selector State (0 = Jan .. 11 = Dec)
  const [selectedMonth, setSelectedMonth] = useState(() => new Date().getMonth());

  // Calendar & Double-Booking Prevention State
  const todayStr = useMemo(() => toIsoDate(new Date()), []);
  const [viewMonth, setViewMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [bookedRanges, setBookedRanges] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [bookingStatusMsg, setBookingStatusMsg] = useState(null);
  const [submittingBooking, setSubmittingBooking] = useState(false);

  // Newsletter states
  const [subscriberName, setSubscriberName] = useState('');
  const [subscriberEmail, setSubscriberEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  const discountRate = 0.20;
  const discountedRate = hotel.price * (1 - discountRate);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    countryCode: '+94',
    phoneNum: '',
    checkIn: '',
    checkOut: '',
    guests: '2'
  });

  const monsoonInfo = useMemo(
    () => getMonsoonAssessment(hotel.region, selectedMonth),
    [hotel.region, selectedMonth]
  );

  // Load existing bookings for this hotel from Supabase
  const loadHotelBookings = async () => {
    setLoadingBookings(true);
    try {
      const { data, error } = await supabase
        .from('hotel_bookings')
        .select('id, check_in, check_out')
        .eq('hotel_id', hotel.id);

      if (!error && Array.isArray(data)) {
        setBookedRanges(data);
      }
    } catch (err) {
      console.warn('Could not load hotel bookings:', err);
    } finally {
      setLoadingBookings(false);
    }
  };

  useEffect(() => {
    setActiveImage(hotel.images[0]);
    setFormData(prev => ({ ...prev, checkIn: '', checkOut: '' }));
    setBookingStatusMsg(null);
    loadHotelBookings();
  }, [hotel.id]);

  // Handle changing the Monsoon Month dropdown
  const handleMonsoonMonthChange = (e) => {
    const newMonthIdx = parseInt(e.target.value, 10);
    setSelectedMonth(newMonthIdx);
    const now = new Date();
    const targetYear = newMonthIdx < now.getMonth() ? now.getFullYear() + 1 : now.getFullYear();
    setViewMonth(new Date(targetYear, newMonthIdx, 1));
  };

  // Build set of all locked nights (check_in <= day < check_out)
  const bookedDateSet = useMemo(() => {
    const locked = new Set();
    bookedRanges.forEach((b) => {
      if (!b.check_in || !b.check_out) return;
      const start = parseIsoDate(b.check_in);
      const end = parseIsoDate(b.check_out);
      if (!start || !end) return;
      const cursor = new Date(start);
      while (cursor < end) {
        locked.add(toIsoDate(cursor));
        cursor.setDate(cursor.getDate() + 1);
      }
    });
    return locked;
  }, [bookedRanges]);

  // Check if any booked night falls inside [startIso, endIso)
  const rangeCrossesBookedDate = (startIso, endIso) => {
    const start = parseIsoDate(startIso);
    const end = parseIsoDate(endIso);
    if (!start || !end) return false;
    const cursor = new Date(start);
    while (cursor < end) {
      if (bookedDateSet.has(toIsoDate(cursor))) {
        return true;
      }
      cursor.setDate(cursor.getDate() + 1);
    }
    return false;
  };

  // Handle clicking a date cell on the calendar
  const handleCalendarSelect = (dayIso) => {
    setBookingStatusMsg(null);
    if (dayIso < todayStr || bookedDateSet.has(dayIso)) return;

    const pickedDate = parseIsoDate(dayIso);
    if (pickedDate) {
      setSelectedMonth(pickedDate.getMonth());
    }

    if (!formData.checkIn || (formData.checkIn && formData.checkOut)) {
      setFormData(prev => ({ ...prev, checkIn: dayIso, checkOut: '' }));
      return;
    }

    if (dayIso <= formData.checkIn) {
      setFormData(prev => ({ ...prev, checkIn: dayIso, checkOut: '' }));
      return;
    }

    if (rangeCrossesBookedDate(formData.checkIn, dayIso)) {
      setBookingStatusMsg({
        type: 'error',
        text: 'One or more dates in that range are already booked. Please choose open dates.'
      });
      return;
    }

    setFormData(prev => ({ ...prev, checkOut: dayIso }));
  };

  // Calendar grid for current month
  const calendarDays = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const startOffset = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const cells = [];

    for (let i = 0; i < startOffset; i++) {
      cells.push({ type: 'empty', key: `blank-${i}` });
    }

    for (let day = 1; day <= totalDays; day++) {
      const iso = toIsoDate(new Date(year, month, day));
      const isPast = iso < todayStr;
      const isBooked = bookedDateSet.has(iso);
      const isCheckIn = formData.checkIn === iso;
      const isCheckOut = formData.checkOut === iso;
      const isBetween =
        formData.checkIn &&
        formData.checkOut &&
        iso > formData.checkIn &&
        iso < formData.checkOut;

      cells.push({
        type: 'day',
        key: iso,
        day,
        iso,
        isPast,
        isBooked,
        isCheckIn,
        isCheckOut,
        isBetween,
        disabled: isPast || isBooked
      });
    }

    return cells;
  }, [viewMonth, todayStr, bookedDateSet, formData.checkIn, formData.checkOut]);

  const nightsCount = useMemo(() => {
    if (!formData.checkIn || !formData.checkOut) return 0;
    const start = parseIsoDate(formData.checkIn);
    const end = parseIsoDate(formData.checkOut);
    if (!start || !end || end <= start) return 0;
    return Math.round((end - start) / (1000 * 60 * 60 * 24));
  }, [formData.checkIn, formData.checkOut]);

  const totalBookingAmount = (nightsCount > 0 ? nightsCount : 1) * discountedRate;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setBookingStatusMsg(null);

    if (name === 'checkIn') {
      if (value && value < todayStr) {
        setBookingStatusMsg({ type: 'error', text: 'Check-in date cannot be in the past.' });
        return;
      }
      if (value && bookedDateSet.has(value)) {
        setBookingStatusMsg({ type: 'error', text: `${value} is already booked and locked.` });
        return;
      }
      const parsed = parseIsoDate(value);
      if (parsed) {
        setSelectedMonth(parsed.getMonth());
        setViewMonth(new Date(parsed.getFullYear(), parsed.getMonth(), 1));
      }
      if (formData.checkOut && value && rangeCrossesBookedDate(value, formData.checkOut)) {
        setFormData(prev => ({ ...prev, checkIn: value, checkOut: '' }));
        return;
      }
    }

    if (name === 'checkOut' && formData.checkIn && value) {
      if (value <= formData.checkIn) {
        setBookingStatusMsg({ type: 'error', text: 'Check-out date must be after check-in date.' });
        return;
      }
      if (rangeCrossesBookedDate(formData.checkIn, value)) {
        setBookingStatusMsg({
          type: 'error',
          text: 'Selected range overlaps an existing booking. Please pick different dates.'
        });
        return;
      }
    }

    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setBookingStatusMsg(null);

    if (!formData.fullName || !formData.email || !formData.phoneNum || !formData.checkIn || !formData.checkOut) {
      setBookingStatusMsg({ type: 'error', text: 'Please fill in all required fields and select dates.' });
      return;
    }

    if (formData.checkOut <= formData.checkIn) {
      setBookingStatusMsg({ type: 'error', text: 'Check-out date must be after check-in date.' });
      return;
    }

    setSubmittingBooking(true);
    try {
      // 1. Re-check latest bookings in Supabase right before inserting to prevent double booking
      const { data: latestBookings, error: checkError } = await supabase
        .from('hotel_bookings')
        .select('check_in, check_out')
        .eq('hotel_id', hotel.id);

      if (checkError) throw checkError;

      setBookedRanges(latestBookings || []);

      const isOverlapping = (latestBookings || []).some((b) =>
        hasDateOverlap(formData.checkIn, formData.checkOut, b.check_in, b.check_out)
      );

      if (isOverlapping) {
        setFormData(prev => ({ ...prev, checkIn: '', checkOut: '' }));
        setBookingStatusMsg({
          type: 'error',
          text: 'Double-booking blocked: those dates were just booked. Calendar updated—please choose available dates.'
        });
        return;
      }

      // 2. Insert confirmed booking into Supabase
      const fullPhoneNumber = `${formData.countryCode} ${formData.phoneNum}`;
      const { error: insertError } = await supabase
        .from('hotel_bookings')
        .insert([
          {
            hotel_id: hotel.id,
            hotel_name: hotel.name,
            full_name: formData.fullName.trim(),
            email: formData.email.trim().toLowerCase(),
            phone: fullPhoneNumber,
            check_in: formData.checkIn,
            check_out: formData.checkOut,
            guests: parseInt(formData.guests, 10),
            total_price: totalBookingAmount
          }
        ]);

      if (insertError) throw insertError;

      // 3. Refresh locked dates on calendar
      await loadHotelBookings();

      setBookingStatusMsg({
        type: 'success',
        text: `Booking confirmed for ${hotel.name} (${formData.checkIn} to ${formData.checkOut})! Those dates are now locked on the calendar.`
      });

      setFormData({
        fullName: '',
        email: '',
        countryCode: '+94',
        phoneNum: '',
        checkIn: '',
        checkOut: '',
        guests: '2'
      });
    } catch (err) {
      console.error('Booking error:', err?.message || err);
      setBookingStatusMsg({
        type: 'error',
        text: 'Failed to complete booking. Please check your connection or database permissions.'
      });
    } finally {
      setSubmittingBooking(false);
    }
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

  const monthTitle = viewMonth.toLocaleString('en-US', { month: 'long', year: 'numeric' });

  const monsoonPalette = {
    optimal: {
      bg: '#e2f6ed',
      border: '#1d6b4f',
      text: '#09412c',
      badgeBg: '#1d6b4f'
    },
    moderate: {
      bg: '#fef3c7',
      border: '#d97706',
      text: '#92400e',
      badgeBg: '#d97706'
    },
    warning: {
      bg: '#fee2e2',
      border: '#dc2626',
      text: '#991b1b',
      badgeBg: '#dc2626'
    }
  }[monsoonInfo.tone];

  return (
    <main className="screen">
      <style>{`
        .hotel-cal-grid {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 6px;
        }
        .hotel-cal-cell {
          height: 38px !important;
          min-height: 38px !important;
          padding: 0 !important;
          border: 1px solid #cbd5e1 !important;
          border-radius: 8px !important;
          background: #ffffff !important;
          color: #0f172a !important;
          font-size: 13px !important;
          font-weight: 600 !important;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .hotel-cal-cell:hover:not(:disabled) {
          background: #ecfdf5 !important;
          border-color: #1d6b4f !important;
        }
        .hotel-cal-cell.is-booked {
          background: #fee2e2 !important;
          border-color: #fca5a5 !important;
          color: #991b1b !important;
          text-decoration: line-through;
          cursor: not-allowed;
        }
        .hotel-cal-cell.is-past {
          background: #f1f5f9 !important;
          border-color: #e2e8f0 !important;
          color: #94a3b8 !important;
          cursor: not-allowed;
        }
        .hotel-cal-cell.is-between {
          background: #d1fae5 !important;
          border-color: #34d399 !important;
          color: #065f46 !important;
        }
        .hotel-cal-cell.is-selected {
          background: #09412c !important;
          border-color: #09412c !important;
          color: #ffffff !important;
        }
        .cal-nav-btn {
          font-size: 11px !important;
          padding: 4px 10px !important;
          min-height: unset !important;
          height: auto !important;
          width: auto !important;
          line-height: 1.2 !important;
          border-radius: 6px !important;
          background: #f97316 !important;
          color: #ffffff !important;
          border: 1px solid #ea580c !important;
          font-weight: 600 !important;
          cursor: pointer;
        }
        .cal-nav-btn:hover {
          background: #ea580c !important;
        }
      `}</style>

      <header className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <Link to="/hotels"><i className="fa-solid fa-arrow-left"></i></Link>
          <h2>Hotel Details &amp; Booking</h2>
        </div>
        <Link to="/saved" title="Saved Places" style={{ color: 'inherit', fontSize: '1.2rem' }}>
          <i className="fa-solid fa-bookmark"></i>
        </Link>
      </header>

      <section style={{ padding: '16px' }}>
        <div style={{ borderRadius: '0px', overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', background: '#fff' }}>
          
          {/* Large Main Photo */}
          <div style={{ position: 'relative', height: '260px', width: '100%' }}>
            <img src={activeImage} alt={hotel.name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '12px' }} />
            <span
              style={{
                position: 'absolute',
                top: '12px',
                left: '12px',
                background: monsoonPalette.badgeBg,
                color: '#fff',
                padding: '6px 12px',
                borderRadius: '0px',
                fontSize: '12px',
                fontWeight: 'bold'
              }}
            >
              Seasonal Fit Score: {monsoonInfo.score}/100
            </span>
          </div>

          {/* 3-4 Small Thumbnail Gallery */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', padding: '10px', background: '#f1f3f5' }}>
            {hotel.images.map((imgUrl, idx) => (
              <img
                key={idx}
                src={imgUrl}
                alt={`Thumb ${idx}`}
                onClick={() => setActiveImage(imgUrl)}
                style={{
                  height: '60px',
                  width: '100%',
                  objectFit: 'cover',
                  cursor: 'pointer',
                  borderRadius: '12px',
                  border: activeImage === imgUrl ? '3px solid #1d6b4f' : '1px solid #ddd'
                }}
              />
            ))}
          </div>

          <div style={{ padding: '20px' }}>
            <h1 style={{ margin: '0 0 8px 0', fontSize: '22px', fontWeight: '700' }}>{hotel.name}</h1>
            <p style={{ margin: '0 0 12px 0', color: '#555', fontSize: '14px' }}>{hotel.description}</p>
            <p style={{ margin: '0 0 16px 0', color: '#1d6b4f', fontSize: '13px', fontWeight: '600' }}>
              <i className="fa-solid fa-circle-info"></i> {hotel.plainEnglish}
            </p>

            {/* Monsoon-Aware Travel Month Selector (colored by prediction result) */}
            <div
              style={{
                background: monsoonPalette.bg,
                border: `1px solid ${monsoonPalette.border}`,
                borderLeft: `4px solid ${monsoonPalette.border}`,
                borderRadius: '10px',
                padding: '14px',
                marginBottom: '18px'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '8px' }}>
                <label
                  htmlFor="monsoon-month-select"
                  style={{ fontSize: '13px', fontWeight: '700', color: monsoonPalette.text, display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  <i className="fa-solid fa-cloud-sun-rain" style={{ color: monsoonPalette.border }}></i>
                  Monsoon-Aware Travel Month ({hotel.region})
                </label>

                <select
                  id="monsoon-month-select"
                  value={selectedMonth}
                  onChange={handleMonsoonMonthChange}
                  style={{
                    padding: '6px 10px',
                    borderRadius: '8px',
                    border: `1px solid ${monsoonPalette.border}`,
                    background: '#ffffff',
                    fontSize: '13px',
                    fontWeight: '600',
                    color: '#0f172a',
                    cursor: 'pointer'
                  }}
                >
                  {monthsList.map((mName, idx) => (
                    <option key={mName} value={idx}>
                      {mName}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ fontSize: '13px', fontWeight: '700', color: monsoonPalette.text, marginBottom: '4px' }}>
                {monthsList[selectedMonth]} Outlook: {monsoonInfo.status} (Fit Score: {monsoonInfo.score}/100)
              </div>
              <p style={{ margin: 0, fontSize: '12px', color: monsoonPalette.text, lineHeight: 1.45 }}>
                {monsoonInfo.note}
              </p>
            </div>

            {/* Rates Section */}
            <div style={{ background: '#f8f9fa', padding: '15px', borderRadius: '0px', borderLeft: '4px solid #1d6b4f', marginBottom: '20px' }}>
              <h3 style={{ margin: '0 0 8px 0', fontSize: '16px' }}>Special Rates</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                <span style={{ textDecoration: 'line-through', color: '#888', fontSize: '14px' }}>
                  {formatPriceByCurrency(hotel.price, currency)}
                </span>
                <b style={{ color: '#1d6b4f', fontSize: '18px' }}>
                  {formatPriceByCurrency(discountedRate, currency)} <span style={{ fontSize: '12px', fontWeight: 'normal' }}>/ night</span>
                </b>
                <span style={{ background: '#e2f6ed', color: '#1d6b4f', padding: '2px 8px', borderRadius: '0px', fontSize: '12px', fontWeight: 'bold' }}>
                  20% OFF Applied
                </span>
              </div>
            </div>

            {/* Navigation Button Back to Hotels */}
            <div style={{ marginBottom: '20px' }}>
              <button
                type="button"
                onClick={() => navigate('/hotels')}
                style={{
                  background: '#f44336',
                  color: 'white',
                  border: '1px solid #f44336',
                  padding: '10px 16px',
                  borderRadius: '12px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <i className="fa-solid fa-arrow-left"></i> Browse Other Hotels
              </button>
            </div>

            {/* Availability Calendar & Double-Booking Prevention */}
            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px', marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
                <h3 style={{ margin: 0, fontSize: '16px', color: '#0f172a' }}>
                  Room Availability Calendar
                </h3>
                <span style={{ fontSize: '12px', color: '#475569' }}>
                  {loadingBookings ? 'Updating booked dates...' : `${bookedRanges.length} active booking(s)`}
                </span>
              </div>

              <p style={{ margin: '0 0 10px 0', fontSize: '12px', color: '#475569' }}>
                Already-booked dates are locked in red so double bookings cannot happen. Tap a check-in date, then a check-out date.
              </p>

              {/* Calendar Legend */}
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', fontSize: '12px', marginBottom: '10px' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                  <span style={{ width: '12px', height: '12px', background: '#09412c', borderRadius: '3px', display: 'inline-block' }}></span> Selected
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                  <span style={{ width: '12px', height: '12px', background: '#fee2e2', border: '1px solid #fca5a5', borderRadius: '3px', display: 'inline-block' }}></span> Already Booked (Locked)
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                  <span style={{ width: '12px', height: '12px', background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '3px', display: 'inline-block' }}></span> Available
                </span>
              </div>

              {/* Month Navigation */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <button
                  type="button"
                  className="cal-nav-btn"
                  onClick={() => {
                    const prev = new Date(viewMonth.getFullYear(), viewMonth.getMonth() - 1, 1);
                    setViewMonth(prev);
                    setSelectedMonth(prev.getMonth());
                  }}
                >
                  &lsaquo; Prev
                </button>
                <strong style={{ fontSize: '14px', color: '#0f172a' }}>{monthTitle}</strong>
                <button
                  type="button"
                  className="cal-nav-btn"
                  onClick={() => {
                    const next = new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1);
                    setViewMonth(next);
                    setSelectedMonth(next.getMonth());
                  }}
                >
                  Next &rsaquo;
                </button>
              </div>

              {/* Days of Week */}
              <div className="hotel-cal-grid" style={{ marginBottom: '4px' }}>
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                  <div key={d} style={{ textAlign: 'center', fontSize: '11px', fontWeight: 700, color: '#64748b' }}>
                    {d}
                  </div>
                ))}
              </div>

              {/* Calendar Date Cells */}
              <div className="hotel-cal-grid">
                {calendarDays.map((cell) => {
                  if (cell.type === 'empty') {
                    return <div key={cell.key}></div>;
                  }

                  const cls = ['hotel-cal-cell'];
                  if (cell.isBooked) cls.push('is-booked');
                  else if (cell.isPast) cls.push('is-past');
                  if (cell.isBetween) cls.push('is-between');
                  if (cell.isCheckIn || cell.isCheckOut) cls.push('is-selected');

                  return (
                    <button
                      key={cell.key}
                      type="button"
                      disabled={cell.disabled}
                      title={cell.isBooked ? `${cell.iso} — Already booked` : cell.iso}
                      onClick={() => handleCalendarSelect(cell.iso)}
                      className={cls.join(' ')}
                    >
                      {cell.day}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Always Visible Guest Detail Form / Booking Filler */}
            <form onSubmit={handleBookingSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <h3 style={{ margin: '0 0 4px 0', fontSize: '18px', borderBottom: '2px solid #eee', paddingBottom: '8px' }}>
                Guest Details &amp; Checkout
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '13px', fontWeight: '600' }}>Full Name</label>
                <input
                  type="text"
                  name="fullName"
                  placeholder="Enter your full name"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                  style={{ padding: '10px', borderRadius: '12px', border: '1px solid #ccc', fontSize: '14px' }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '13px', fontWeight: '600' }}>Email Address</label>
                <input
                  type="email"
                  name="email"
                  placeholder="name@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  style={{ padding: '10px', borderRadius: '12px', border: '1px solid #ccc', fontSize: '14px' }}
                />
              </div>

              {/* Country Flag & Phone Number Section */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '13px', fontWeight: '600' }}>Phone Number</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <select
                    name="countryCode"
                    value={formData.countryCode}
                    onChange={handleChange}
                    style={{ padding: '10px', borderRadius: '12px', border: '1px solid #ccc', fontSize: '14px', background: '#fff', width: '120px' }}
                  >
                    {countryCodes.map((c, idx) => (
                      <option key={idx} value={c.code}>
                        {c.flag} {c.code}
                      </option>
                    ))}
                  </select>
                  <input
                    type="tel"
                    name="phoneNum"
                    placeholder="7X XXX XXXX"
                    value={formData.phoneNum}
                    onChange={handleChange}
                    required
                    style={{ flex: 1, padding: '10px', borderRadius: '12px', border: '1px solid #ccc', fontSize: '14px' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '13px', fontWeight: '600' }}>Check-in Date</label>
                  <input
                    type="date"
                    name="checkIn"
                    min={todayStr}
                    value={formData.checkIn}
                    onChange={handleChange}
                    required
                    style={{ padding: '10px', borderRadius: '12px', border: '1px solid #ccc', fontSize: '14px' }}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '13px', fontWeight: '600' }}>Check-out Date</label>
                  <input
                    type="date"
                    name="checkOut"
                    min={formData.checkIn || todayStr}
                    value={formData.checkOut}
                    onChange={handleChange}
                    required
                    style={{ padding: '10px', borderRadius: '12px', border: '1px solid #ccc', fontSize: '14px' }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '13px', fontWeight: '600' }}>Guests</label>
                <select
                  name="guests"
                  value={formData.guests}
                  onChange={handleChange}
                  style={{ padding: '10px', borderRadius: '12px', border: '1px solid #ccc', fontSize: '14px', background: '#fff' }}
                >
                  <option value="1">1 Guest</option>
                  <option value="2">2 Guests</option>
                  <option value="3">3 Guests</option>
                  <option value="4">4+ Guests</option>
                </select>
              </div>

              {nightsCount > 0 && (
                <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: '10px', padding: '10px 12px', fontSize: '13px', color: '#065f46' }}>
                  <strong>{nightsCount}</strong> night{nightsCount > 1 ? 's' : ''} selected · Total: <strong>{formatPriceByCurrency(totalBookingAmount, currency)}</strong>
                </div>
              )}

              {bookingStatusMsg && (
                <div
                  style={{
                    padding: '10px 12px',
                    borderRadius: '10px',
                    fontSize: '13px',
                    fontWeight: 600,
                    background: bookingStatusMsg.type === 'success' ? '#dcfce7' : '#fee2e2',
                    color: bookingStatusMsg.type === 'success' ? '#166534' : '#991b1b',
                    border: `1px solid ${bookingStatusMsg.type === 'success' ? '#86efac' : '#fca5a5'}`
                  }}
                >
                  {bookingStatusMsg.text}
                </div>
              )}

              <button
                type="submit"
                disabled={submittingBooking}
                style={{
                  background: '#09412c',
                  color: '#fff',
                  border: 'none',
                  padding: '14px',
                  borderRadius: '12px',
                  fontSize: '16px',
                  fontWeight: 'bold',
                  cursor: submittingBooking ? 'not-allowed' : 'pointer',
                  marginTop: '10px'
                }}
              >
                {submittingBooking ? 'Checking Availability & Saving...' : 'Confirm & Book Now'}
              </button>
            </form>

          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="app-footer" style={{ marginBottom: 0, paddingBottom: '20px' }}>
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
