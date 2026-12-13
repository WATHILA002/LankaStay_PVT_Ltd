import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import emailjs from '@emailjs/browser';
import { fetchLiveWeather } from '../utils/weatherApi';
import GalleryCarousel from '../components/GalleryCarousel';
import { supabase } from '../SupabaseClient';
import { assetUrl } from '../utils/assetUrl';
import { sendLankaStayEmail } from '../utils/sendEmail';
import ChristmasCountdown from '../components/ChristmasCountdown';

const SPONSORS = [
  { code: 'PM', name: 'PICK ME', hub: 'Sri Lanka(LK)' },
  { code: 'U', name: 'UBER EATS', hub: 'Sri Lanka(LK)' },
  { code: 'DA', name: 'Dialog Axiata', hub: 'Sri Lanka(LK)' },
  { code: 'CG', name: 'Cinnamon Grand', hub: 'Sri Lanka(Lk)' },
  { code: 'DT', name: 'Dilmah Tea', hub: 'Sri Lanka(LK)' },
  { code: 'PS', name: 'Plam Stay', hub: 'Sri Lanka(LK)' },
  { code: 'UC', name: 'Urban Cab', hub: 'Sri Lanka(LK)' },
  { code: 'B', name: 'Booking.Com', hub: 'UK' },
];

const SITE_SEARCH_ITEMS = [
  // Places (matching /place?place=... routes)
  { title: 'Kandy', category: 'Place Detail', route: '/place?place=kandy' },
  { title: 'Colombo', category: 'Place Detail', route: '/place?place=colombo' },
  { title: 'Yala', category: 'Place Detail', route: '/place?place=yala_national_park' },
  { title: 'Mirissa', category: 'Place Detail', route: '/place?place=mirissa' },
  { title: 'Ella', category: 'Place Detail', route: '/place?place=ella' },
  { title: 'Sigiriya', category: 'Place Detail', route: '/place?place=sigiriya' },
  { title: 'Galle', category: 'Place Detail', route: '/place?place=galle' },
  { title: 'Nuwara Eliya', category: 'Place Detail', route: '/place?place=nuwara_eliya' },
  { title: 'Arugambay', category: 'Place Detail', route: '/place?place=arugambay' },

  // Core Pages
  { title: 'Hotels', category: 'Page', route: '/hotels' },
  { title: 'Planner', category: 'Page', route: '/planner' },
  { title: 'Map', category: 'Page', route: '/map' },
  { title: 'Explore', category: 'Page', route: '/explore' },
  { title: 'Profile', category: 'Page', route: '/profile' },
  { title: 'Saved', category: 'Page', route: '/saved' },
  { title: 'place detail', category: 'Page', route: '/place?place=kandy' },
  { title: 'Hotel detail', category: 'Page', route: '/hotel-detail?id=101' },

  // Hotels
  { title: 'Water Garden Sigiriya', category: 'Hotel', route: '/hotel-detail?id=101' },
  { title: 'Uga Bay Pasikuda', category: 'Hotel', route: '/hotel-detail?id=102' },
  { title: 'Avani Bentota Resort', category: 'Hotel', route: '/hotel-detail?id=103' },
  { title: 'Argyle Luxury Hatton', category: 'Hotel', route: '/hotel-detail?id=104' },
  { title: 'Aliya Resort and Spa Sigiriya', category: 'Hotel', route: '/hotel-detail?id=105' },
  { title: 'Jetwing Lighthouse Galle', category: 'Hotel', route: '/hotel-detail?id=106' },
  { title: '98 Acres Resort & Spa Ella', category: 'Hotel', route: '/hotel-detail?id=107' },
  { title: 'Cinnamon Wild Yala', category: 'Hotel', route: '/hotel-detail?id=108' },
  { title: 'Theva Residency Kandy', category: 'Hotel', route: '/hotel-detail?id=109' },
  { title: 'Heritance Negombo', category: 'Hotel', route: '/hotel-detail?id=110' },
];

// Hero background photos that auto-change every 3 seconds
const HERO_BG_IMAGES = [
  assetUrl('https://media.istockphoto.com/id/2263169984/photo/the-iconic-lotus-tower-a-striking-architectural-landmark-in-colombo.webp?a=1&b=1&s=612x612&w=0&k=20&c=3FXOUJXS849qTQuT9eiG-B8Q0rA8CNajJjvGee06MVk='),
  assetUrl('https://media.istockphoto.com/id/2255375250/photo/sigiriya-rock-from-above-central-province-sri-lanka.jpg?s=612x612&w=0&k=20&c=6M-Y9Ukj-5t6FzVtWzqis-lBI9U7Ma0_5Uvc4e_8cds='),
  assetUrl('https://media.istockphoto.com/id/519705262/photo/masks-and-dalada-maligawa-kandy-temple-view-sri-lanka.webp?a=1&b=1&s=612x612&w=0&k=20&c=lTQg8rQNSL-auR2rbcAcKbK0fFqCRIfKCBBTNi17LLE='),
  assetUrl('https://images.unsplash.com/photo-1665849050332-8d5d7e59afb6?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D'),
  assetUrl('https://media.istockphoto.com/id/1087388190/photo/galle-forte-sri-lanka.jpg?s=612x612&w=0&k=20&c=Wf27EqjWMCXNSIolppM6DbCjIdhYQxXecK4rPApv6ug='),
];

function SnowfallEffect() {
  const [snowflakes, setSnowflakes] = useState([]);

  useEffect(() => {
    const flakes = Array.from({ length: 50 }).map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      size: Math.random() * 5 + 4, // 4px - 9px so flakes are easy to spot
      delay: -(Math.random() * 8), // negative delay starts flakes mid-fall immediately
      duration: Math.random() * 6 + 6,
      opacity: Math.random() * 0.65 + 0.35,
    }));
    setSnowflakes(flakes);
  }, []);

  return (
    <div className="snow-container" aria-hidden="true">
      {snowflakes.map((flake) => (
        <span
          key={flake.id}
          className="snowflake"
          style={{
            left: `${flake.left}%`,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            animationDelay: `${flake.delay}s`,
            animationDuration: `${flake.duration}s`,
            opacity: flake.opacity,
          }}
        />
      ))}
    </div>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const [currentIndex, setCurrentIndex] = useState(0);
  const [heroSlideIndex, setHeroSlideIndex] = useState(0);
  const [weather, setWeather] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  // Newsletter form state
  const [subscriberName, setSubscriberName] = useState('');
  const [subscriberEmail, setSubscriberEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  const infiniteSponsors = [...SPONSORS, ...SPONSORS];

  const trimmedQuery = searchQuery.trim().toLowerCase();

  const searchResults = trimmedQuery
    ? SITE_SEARCH_ITEMS.filter(
        (item) =>
          item.title.toLowerCase().includes(trimmedQuery) ||
          item.category.toLowerCase().includes(trimmedQuery)
      )
    : [];

  const goToMatchedRoute = (rawText) => {
    const q = rawText.trim().toLowerCase();
    if (!q) {
      navigate('/explore');
      return;
    }

    if (q === 'kandy') {
      navigate('/place?place=kandy');
      return;
    }
    if (q === 'hotels' || q === 'hotel') {
      navigate('/hotels');
      return;
    }
    if (q === 'planner' || q === 'trip planner') {
      navigate('/planner');
      return;
    }
    if (q === 'map') {
      navigate('/map');
      return;
    }

    const exactMatch = SITE_SEARCH_ITEMS.find((item) => item.title.toLowerCase() === q);
    if (exactMatch) {
      navigate(exactMatch.route);
      return;
    }

    if (searchResults.length > 0) {
      navigate(searchResults[0].route);
      return;
    }

    navigate(`/explore?q=${encodeURIComponent(rawText.trim())}`);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    goToMatchedRoute(searchQuery);
  };

  // Auto-change hero background every 3 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setHeroSlideIndex((prev) => (prev + 1) % HERO_BG_IMAGES.length);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  // Fetch live weather on mount
  useEffect(() => {
    fetchLiveWeather().then((data) => {
      if (data) setWeather(data);
    });
  }, []);

  // Carousel slider effect
  useEffect(() => {
    const track = document.getElementById('icfCardsTrack');
    if (!track) return;

    const getCardsPerView = () => {
      if (window.innerWidth <= 480) return 1;
      if (window.innerWidth <= 768) return 2;
      return 3;
    };

    const updateSlider = () => {
      const firstCard = track.querySelector('.icf-destination-card');
      if (!firstCard) return;
      const cardWidth = firstCard.offsetWidth;
      const gap = 14;
      const maxIndex = Math.max(0, track.children.length - getCardsPerView());

      let current = currentIndex;
      if (current > maxIndex) current = maxIndex;

      const moveAmount = current * (cardWidth + gap);
      track.style.transform = `translateX(-${moveAmount}px)`;
    };

    updateSlider();
    window.addEventListener('resize', updateSlider);
    return () => window.removeEventListener('resize', updateSlider);
  }, [currentIndex]);

  const handleNext = () => {
    const track = document.getElementById('icfCardsTrack');
    if (!track) return;
    const cardsPerView = window.innerWidth <= 480 ? 1 : window.innerWidth <= 768 ? 2 : 3;
    const maxIndex = Math.max(0, track.children.length - cardsPerView);
    setCurrentIndex((prev) => (prev < maxIndex ? prev + 1 : 0));
  };

  const handlePrev = () => {
    const track = document.getElementById('icfCardsTrack');
    if (!track) return;
    const cardsPerView = window.innerWidth <= 480 ? 1 : window.innerWidth <= 768 ? 2 : 3;
    const maxIndex = Math.max(0, track.children.length - cardsPerView);
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : maxIndex));
  };

  const toggleFaq = (button) => {
    const item = button.parentElement;
    item.classList.toggle('active');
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

  return (
    <main className="screen">
      <SnowfallEffect />

      {/* Hero Section */}
      <section
        className="hero"
        style={{
          '--hero-bg': `url(${HERO_BG_IMAGES[heroSlideIndex]})`,
        }}
      >
        {/* 3-Second Auto-Changing Background Layer */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 0,
            pointerEvents: 'none',
            overflow: 'hidden',
            borderRadius: 'inherit',
          }}
        >
          {HERO_BG_IMAGES.map((imgUrl, idx) => (
            <div
              key={`${imgUrl}-${idx}`}
              style={{
                position: 'absolute',
                inset: 0,
                backgroundImage: `url(${imgUrl})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                opacity: idx === heroSlideIndex ? 1 : 0,
                transform: idx === heroSlideIndex ? 'scale(1.03)' : 'scale(1)',
                transition: 'opacity 0.85s ease-in-out, transform 3s ease-out',
              }}
            />
          ))}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(180deg, rgba(0, 0, 0, 0.28) 0%, rgba(0, 0, 0, 0.48) 100%)',
            }}
          />
        </div>

        {/* Direct children kept intact so existing .hero CSS rules (z-index, search-pill positioning, spacing) apply normally */}
        <div className="top-bar" style={{ position: 'relative', zIndex: 1 }}>
          <i className="fa-solid fa-umbrella-beach logo-icon"></i>
          <div className="brand">
            <h1>Lanka <span>Stay</span></h1>
            <small>Season-Aware Hotel &amp; Trip Planner</small>
          </div>
        </div>

        <p className="kicker" style={{ position: 'relative', zIndex: 1 }}>SRI LANKA</p>
        <h2
          data-i18n="hero_title"
          style={{
            position: 'relative',
            zIndex: 1,
            color: '#ffffff',
            fontSize: 'clamp(1.75rem, 5.2vw, 2.75rem)',
            lineHeight: 1.18,
            textShadow: '0 2px 10px rgba(0, 0, 0, 0.45)',
          }}
        >
          Explore Sri Lanka with <span style={{ color: '#ffffff' }}>Lanka Stay</span>
        </h2>
        <p
          data-i18n="hero_sub"
          style={{
            position: 'relative',
            zIndex: 1,
            color: '#ffffff',
            textShadow: '0 1px 6px rgba(0, 0, 0, 0.45)',
          }}
        >
          Your island journey, all in one place.
        </p>

        <form
          className="search-pill"
          style={{ zIndex: 2 }}
          onSubmit={handleSearchSubmit}
        >
          <i className="fa-solid fa-location-dot"></i>
          <input
            type="text"
            name="q"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Where do you want to go?"
            data-i18n="search_placeholder"
            autoComplete="off"
          />
          <button type="submit"><i className="fa-solid fa-magnifying-glass"></i></button>
        </form>

        {trimmedQuery !== '' && (
          <div className="search-live-indicator">
            <span className="search-live-status">
              {searchResults.length > 0
                ? `${searchResults.length} match${searchResults.length === 1 ? '' : 'es'} — click or press Enter to go`
                : `Press Enter to search "${searchQuery.trim()}" in Explore`}
            </span>
            {searchResults.slice(0, 5).map((item) => (
              <button
                key={item.title}
                type="button"
                className="search-live-chip"
                onClick={() => {
                  setSearchQuery(item.title);
                  navigate(item.route);
                }}
              >
                {item.title} <small>({item.category})</small>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Main Content */}
      <section className="content">
        {/* Quick Category Shortcuts */}
        <div className="categories">
          <Link to="/hotels">
            <span className="box green"><i className="fa-solid fa-bed"></i></span>
            <span data-i18n="hotels">Hotels</span>
          </Link>
          <a href="https://pickme.lk/services/ride/" target="_blank" rel="noreferrer">
            <span className="box blue"><i className="fa-solid fa-bus"></i></span>
            <span data-i18n="transport">Transport</span>
          </a>
          <Link to="https://pickme.lk/services/food/">
            <span className="box orange"><i className="fa-solid fa-utensils"></i></span>
            <span data-i18n="foods">Foods</span>
          </Link>
          <Link to="/map">
            <span className="box purple"><i className="fas fa-map"></i></span>
            <span data-i18n="attraction">Map</span>
          </Link>
          <Link to="/planner">
            <span className="box leaf"><i className="fa-solid fa-route"></i></span>
            <span data-i18n="planner">Planner</span>
          </Link>
        </div>
        <br /><br />

        <ChristmasCountdown label="X-MAS TIME REMAINING" />
        <br /><br />

        {/* Live Weather Widget */}
        <div className="weather-compact-card">
          <div className="weather-col left">
            <i className={`${weather?.weatherIcon || 'fa-solid fa-cloud-sun'} weather-mini-icon`}></i>
            <div>
              <h4 data-i18n="weather_title">Sri Lanka Weather</h4>
              <div className="temp-row">
                <span>{weather ? `${weather.currentTemp}°C` : '--°C'}</span>
                <span>{weather ? weather.weatherDesc : 'Loading...'}</span>
              </div>
            </div>
          </div>


          <div className="weather-divider"></div>

          <div className="weather-col right">
            <div className="forecast-pills">
              <span className="pill">
                Tomorrow: <strong>{weather ? `${weather.day1Max}°C / ${weather.day1Min}°C` : '--°C / --°C'}</strong>
              </span>
              <span className="pill">
                In 2 Days: <strong>{weather ? `${weather.day2Max}°C / ${weather.day2Min}°C` : '--°C / --°C'}</strong>
              </span>
            </div>
            <button className="show-more-mini-btn" onClick={() => setModalOpen(true)} data-i18n="sm">
              Show More <i className="fa-solid fa-arrow-right" style={{ fontSize: '0.65rem', marginLeft: '2px' }}></i>
            </button>
          </div>
        </div>

        {/* Extended Weather Modal */}
        {modalOpen && (
          <div
            className="weather-modal"
            style={{ display: 'flex' }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setModalOpen(false);
            }}
          >
            <div className="modal-content">
              <span className="close-btn" onClick={() => setModalOpen(false)}>&times;</span>
              <h2>Extended Forecast &amp; Analytics</h2>
              <p style={{ fontSize: '0.9rem', opacity: 0.8, marginTop: '-10px' }}></p>

              <div className="forecast-mini-list" style={{ marginTop: '20px' }}>
                <div className="forecast-mini-item">
                  <span>{weather ? `Tomorrow (${weather.day1Name})` : 'Tomorrow'}</span>
                  <span>{weather ? `${weather.day1Text} • ${weather.day1Max}°C / ${weather.day1Min}°C` : 'Loading...'}</span>
                </div>
                <div className="forecast-mini-item">
                  <span>{weather ? `In 2 Days (${weather.day2Name})` : 'In 2 Days'}</span>
                  <span>{weather ? `${weather.day2Text} • ${weather.day2Max}°C / ${weather.day2Min}°C` : 'Loading...'}</span>
                </div>
              </div>

              <div className="chart-container">
                <div className="chart-title">Temperature Trend (°C)</div>
                <div className="bar-graph">
                  <div className="bar-col">
                    <span style={{ fontSize: '0.7rem', marginBottom: '4px' }}>
                      {weather ? `${weather.currentTemp}°` : '--°'}
                    </span>
                    <div
                      className="bar"
                      style={{ height: weather ? `${(weather.currentTemp / 40) * 100}%` : '50%' }}
                    ></div>
                    <span className="bar-label">Today</span>
                  </div>
                  <div className="bar-col">
                    <span style={{ fontSize: '0.7rem', marginBottom: '4px' }}>
                      {weather ? `${weather.day1Max}°` : '--°'}
                    </span>
                    <div
                      className="bar"
                      style={{ height: weather ? `${(weather.day1Max / 40) * 100}%` : '50%' }}
                    ></div>
                    <span className="bar-label">{weather?.day1Name || 'Wed'}</span>
                  </div>
                  <div className="bar-col">
                    <span style={{ fontSize: '0.7rem', marginBottom: '4px' }}>
                      {weather ? `${weather.day2Max}°` : '--°'}
                    </span>
                    <div
                      className="bar"
                      style={{ height: weather ? `${(weather.day2Max / 40) * 100}%` : '50%' }}
                    ></div>
                    <span className="bar-label">{weather?.day2Name || 'Thu'}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        <br />

        {/* Top Destinations Carousel Slider */}
        <div className="icf-wrapper">
          <section className="icf-destinations-section">
            <h2 data-i18n="explore_more" className="icf-section-title">Explore More</h2>
            <div className="icf-slider-wrapper">
              <button className="icf-slider-btn icf-prev-btn" onClick={handlePrev} aria-label="Previous slide">
                <i className="fa-solid fa-chevron-left"></i>
              </button>
              <div className="icf-cards-viewport">
                <div className="icf-cards-track" id="icfCardsTrack">
                  <Link to="/place?place=colombo" className="icf-destination-card" style={{ textDecoration: 'none' }}>
                    <img src={assetUrl("https://media.istockphoto.com/id/2284128292/photo/colombo-city-skyline-with-modern-buildings-and-urban-landscape-sri-lanka.jpg?s=612x612&w=0&k=20&c=4EPldo9MF0hSyGGP-qtE3iHq5pD2UgOYGYQMIDrtvjU=")} alt="Colombo" className="icf-card-img" />
                    <div className="icf-card-overlay"></div>
                    <h3 className="icf-card-title">Colombo</h3>
                  </Link>
                  <Link to="/place?place=yala_national_park" className="icf-destination-card" style={{ textDecoration: 'none' }}>
                    <img src={assetUrl("https://plus.unsplash.com/premium_photo-1661876643563-00656cbd1d41?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D")} alt="Yala" className="icf-card-img" />
                    <div className="icf-card-overlay"></div>
                    <h3 className="icf-card-title">Yala</h3>
                  </Link>
                  <Link to="/place?place=mirissa" className="icf-destination-card" style={{ textDecoration: 'none' }}>
                    <img src={assetUrl("https://media.istockphoto.com/id/2158988664/photo/aerial-view-of-famous-beach-of-the-south-coast-of-sri-lanka-area-near-the-town-of-weligama.jpg?s=612x612&w=0&k=20&c=pCZvRB9-HaJ6EQlGyo24xtpPjBJqPF4nhgJn-1ntEno=")} alt="Mirissa" className="icf-card-img" />
                    <div className="icf-card-overlay"></div>
                    <h3 className="icf-card-title">Mirissa</h3>
                  </Link>
                  <Link to="/place?place=ella" className="icf-destination-card" style={{ textDecoration: 'none' }}>
                    <img src={assetUrl("https://th.bing.com/th/id/OIP.G6x6rVhcGz5eZABZSyQwvAHaE9?w=221&h=180&c=7&r=0&o=7&dpr=1.5&pid=1.7&rm=3")} alt="Ella" className="icf-card-img" />
                    <div className="icf-card-overlay"></div>
                    <h3 className="icf-card-title">Ella</h3>
                  </Link>
                  <Link to="/place?place=sigiriya" className="icf-destination-card" style={{ textDecoration: 'none' }}>
                    <img src={assetUrl("https://media.istockphoto.com/id/2255375250/photo/sigiriya-rock-from-above-central-province-sri-lanka.jpg?s=612x612&w=0&k=20&c=6M-Y9Ukj-5t6FzVtWzqis-lBI9U7Ma0_5Uvc4e_8cds=")} alt="Sigiriya" className="icf-card-img" />
                    <div className="icf-card-overlay"></div>
                    <h3 className="icf-card-title">Sigiriya</h3>
                  </Link>
                  <Link to="/place?place=galle" className="icf-destination-card" style={{ textDecoration: 'none' }}>
                    <img src={assetUrl("https://media.istockphoto.com/id/1087388190/photo/galle-forte-sri-lanka.jpg?s=612x612&w=0&k=20&c=Wf27EqjWMCXNSIolppM6DbCjIdhYQxXecK4rPApv6ug=")} alt="Galle" className="icf-card-img" />
                    <div className="icf-card-overlay"></div>
                    <h3 className="icf-card-title">Galle</h3>
                  </Link>
                </div>
              </div>
              <button className="icf-slider-btn icf-next-btn" onClick={handleNext} aria-label="Next slide">
                <i className="fa-solid fa-chevron-right"></i>
              </button>
            </div>
          </section>
        </div>

        {/* AI Trip Fit Banner */}
        <section className="ai-fullwidth-banner">
          <div className="ai-banner-content">
            <h1 className="ai-title">Trip Fit &amp; Monsoon Engine</h1>
            <div className="ai-chip-icon">
              <i className="fa-solid fa-microchip"></i>
            </div>
            <p data-i18n="cal_c" className="ai-subtitle">
              Calculates dynamic 0-100 compatibility scores, real road driving hours (OSRM matrix), and seasonal down-ranking.
            </p>
            <Link
              to="/planner"
              className="ai-action-btn"
              style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <i className="fa-solid fa-robot" style={{ marginRight: '6px' }}></i> Calculate Trip Fit
            </Link>
          </div>
        </section>
      </section>

      {/* Gallery Section */}
      <GalleryCarousel />

      {/* Discover Sri Lanka Section */}
      <section className="dest-header-section">
        <div className="dest-intro-box">
          <h2 className="dest-main-title">
            <span data-i18n="discover_the_beauty_of" style={{ color: '#d4af37' }}>Discover The Beauty Of</span><br />
            <span data-i18n="sri_lanka" style={{ color: '#D4AF37' }}>Sri Lanka</span>
          </h2>
          <p className="dest-main-desc">
            <span data-i18n="discover_paragraph">
              Explore a land of breathtaking landscapes, golden beaches, acient wonders, and unforgettable adventures. From misty mountains to topical coastlines, every destination tells a beautiful story.
            </span>
          </p>
        </div>
        <article className="dest-detail-card">
          <h1 className="dest-name"><span data-i18n="journey_he">Journey Through Paradise</span></h1>
          <p className="dest-bio">
            <span data-i18n="journey_para">
              Discover Sri Lanka's most beautiful destinations, from peaceful beaches and green mountains to historical cites and hidden natural wonders. Every journey brings a new experince.....
            </span>
          </p>
          <div className="dest-meta-list">
            <div className="dest-meta-item">
              <div className="meta-icon-btn"><i className="fas fa-hotel"></i></div>
              <div data-i18n="dest1" className="meta-text"><span>Comfortable Hotels</span></div>
            </div>
            <div className="dest-meta-item">
              <div className="meta-icon-btn"><i className="fas fa-route"></i></div>
              <div data-i18n="dest2" className="meta-text"><span>Your Perfect Journey</span></div>
            </div>
            <div className="dest-meta-item">
              <div className="meta-icon-btn"><i className="fas fa-car"></i></div>
              <div data-i18n="dest3" className="meta-text"><span>Transportation</span></div>
            </div>
            <div className="dest-meta-item">
              <div className="meta-icon-btn"><i className="fas fa-leaf"></i></div>
              <div data-i18n="dest4" className="meta-text"><span>Nature &amp; Wildlife</span></div>
            </div>
            <div className="dest-meta-item">
              <div className="meta-icon-btn"><i className="fas fa-landmark"></i></div>
              <div data-i18n="dest5" className="meta-text"><span>Historical Places</span></div>
            </div>
            <div className="dest-meta-item">
              <div className="meta-icon-btn"><i className="fas fa-utensils"></i></div>
              <div data-i18n="dest6" className="meta-text"><span>Sri Lanka Foods</span></div>
            </div>
          </div>
          <br />
          <Link
            to="/explore"
            className="ai-action-btn"
            style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}
          >
            <i className="fa-solid fa-location-dot" style={{ marginRight: '6px' }}></i>
            <span data-i18n="dest_btn">Explore Destination</span>
          </Link>
        </article>
      </section>

      {/* Wildlife Conservation Section */}
      <section className="elephant-section">
        <article className="elephant-card">
          <div className="elephant-img-wrapper">
            <img src={assetUrl("https://media.istockphoto.com/id/1922703858/photo/minneriya-elephant-gathering.jpg?s=612x612&w=0&k=20&c=-rgiXsmlRcDEHEWqdXJxFwHBlK13KzsIoSPcDZ4YDkY=")} alt="Save Sri Lankan Elephants" />
          </div>
          <div className="elephant-content">
            <div className="elephant-tag"><span data-i18n="ele_t">Wildlife Conservation</span></div>
            <h2 className="elephant-title"><span data-i18n="ele_t2">Save Sri Lanka's Gentle Giants</span></h2>
            <p data-i18n="ele_t3" className="elephant-desc">
              Sri Lanka is home to the Asian elephant subspecies (Elephas maximus maximus). Human-elephant conflict and habitat loss severely threaten their survival. Join conservation efforts, support ethical elephant sanctuaries, and protect their natural migratory corridors.
            </p>
            <div className="elephant-footer">
              <div className="elephant-stat">
                <i className="fa-solid fa-tree"></i>
                <span data-i18n="ele_t4"><b>Udawalawe &amp; Minneriya</b> Protection Zones</span>
              </div>
              <a
                href="https://millenniumelephantfoundation.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="elephant-action-btn"
                style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <span data-i18n="ele_btn">Support Now</span>
                <i className="fa-solid fa-arrow-right"></i>
              </a>
            </div>
          </div>
        </article>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="features-container">
          <article className="feature-card">
            <div className="feature-icon-box"><i className="fas fa-heart"></i></div>
            <h3 data-i18n="ban1" className="feature-title">Customer First</h3>
            <p data-i18n="band1" className="feature-desc">
              Our travelers are at the heart of everything we do. Every journey is designed around your comfort, satisfaction, and happiness.
            </p>
          </article>
          <article className="feature-card">
            <div className="feature-icon-box"><i className="fa-solid fa-globe"></i></div>
            <h3 data-i18n="ban2" className="feature-title">Authenticity</h3>
            <p data-i18n="band2" className="feature-desc">
              We share the real essence of Sri Lanka — its people, culture, and landscapes — offering experiences that are genuine and meaningful.
            </p>
          </article>
          <article className="feature-card">
            <div className="feature-icon-box"><i className="fas fa-shield-alt"></i></div>
            <h3 data-i18n="ban3" className="feature-title">Reliability</h3>
            <p data-i18n="band3" className="feature-desc">
              We provide precise travel insights, real-time monsoon advisories, and accurate hotel rates to ensure a seamless trip experience.
            </p>
          </article>
        </div>
      </section>

      <section className="xmas-story-section" aria-label="Christmas Holiday Feature">
        <article className="xmas-story-card">
         <div className="xmas-story-media">
          <img
            src={assetUrl("https://th.bing.com/th/id/OIP.Ai8pdBbNSt7fESz_ze0VNgHaEK?w=279&h=180&c=7&r=0&o=7&dpr=1.5&pid=1.7&rm=3")}
            alt="Festive Christmas lights and tropical holiday celebration in Sri Lanka"
            className="xmas-story-img"
          />
         </div>

         <div className="xmas-story-body">
          <p className="xmas-story-meta">December 25, 18:00</p>
           <h3 className="xmas-story-title">Merry Christmas &amp; Festive Escapes</h3>
          <p className="xmas-story-desc">
            Celebrate the holiday season across Sri Lanka with cozy coastal stays, misty hill-country
            retreats, and curated festive itineraries tailored for unforgettable memories.
          </p>
         </div>
        </article>
      </section>

      {/* Video Section */}
      <section className="video-section">
        <div className="video-text">
          <h3 data-i18n="vidt" className="video-title">Discover Sri Lanka</h3>
          <p data-i18n="vidb" className="video-desc">
            Sri Lanka is a tropical island with golden beaches, misty tea hills, ancient temples and wild safaris, all within a few hours of each other.
          </p>
        </div>
        <div className="video-card">
          <video autoPlay muted loop playsInline preload="auto">
            <source src={assetUrl("/images/mainvideo.mp4")} type="video/mp4" />
          </video>
        </div>
      </section>
      <br /><br />

      {/* Blog Section */}
      <section className="blog-section" style={{ padding: '20px 16px' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '16px', color: '#1a1a1a' }} data-i18n="ts">Travel Stories &amp; Updates</h2>
        <div className="blog-cards-grid" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="blog-card" style={{ background: '#fff', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.06)' }}>
            <img src={assetUrl("https://media.istockphoto.com/id/2276217232/photo/demodara-nine-arch-bridge-in-ella-sri-lanka-with-blue-train-crossing-tropical-jungle-viaduct.jpg?s=612x612&w=0&k=20&c=GVST6Cjj6eBNu-7blnEc_GGxvC5CLkD0ZvjutNcfg00=")} alt="Blog 1" style={{ width: '100%', height: '140px', objectFit: 'cover' }} />
            <div style={{ padding: '14px' }}>
              <span style={{ fontSize: '0.75rem', color: '#666' }}>January 25, 10:00</span>
              <h3 style={{ fontSize: '1rem', fontWeight: '600', margin: '6px 0' }} data-i18n="ts1">The Bahamas Escape: Tropical Paradise</h3>
              <button className="ai-action-btn" style={{ padding: '6px 12px', fontSize: '0.8rem', marginTop: '8px' }} data-i18n="tsb">
                Read More
              </button>
            </div>
          </div>
          <div className="blog-card" style={{ background: '#fff', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.06)' }}>
            <img src={assetUrl("https://media.istockphoto.com/id/1288609237/photo/spectacular-view-of-the-lion-rock-surrounded-by-green-rich-vegetation-picture-taken-from.jpg?s=612x612&w=0&k=20&c=Rkmk3T6SxqzMPyIOcSkeTLrMlb6aHo3gaQpqCrxBeZM=")} alt="Blog 2" style={{ width: '100%', height: '140px', objectFit: 'cover' }} />
            <div style={{ padding: '14px' }}>
              <span style={{ fontSize: '0.75rem', color: '#666' }}>January 27, 12:10</span>
              <h3 style={{ fontSize: '1rem', fontWeight: '600', margin: '6px 0' }} data-i18n="ts2">Switzerland: Alpine Peaks &amp; Valleys</h3>
              <button className="ai-action-btn" style={{ padding: '6px 12px', fontSize: '0.8rem', marginTop: '8px' }} data-i18n="tsb">
                Read More
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="faq-section">
        <div className="faq-container">
          <div className="faq-header-content">
            <h2 className="faq-title" data-i18n="qh">Planning a Trip to Sri Lanka: Common Questions</h2>
            <p className="faq-desc" data-i18n="qh1">The questions travellers ask us most, answered by a local team that runs these routes every week</p>
          </div>
          <div className="faq-accordion">
            <div className="faq-item">
              <button className="faq-question" onClick={(e) => toggleFaq(e.currentTarget)}>
                <span data-i18n="q1">When is the best time to visit Sri Lanka?</span>
                <i className="fa-solid fa-plus faq-icon"></i>
              </button>
              <div className="faq-answer">
                <p data-i18n="q1a">Sri Lanka is a year-round destination! The best time depends on where you go: the South &amp; West coasts are best from December to April, while the East coast is ideal from May to September.</p>
              </div>
            </div>
            <div className="faq-item">
              <button className="faq-question" onClick={(e) => toggleFaq(e.currentTarget)}>
                <span data-i18n="q2">How many days do you need in Sri Lanka?</span>
                <i className="fa-solid fa-plus faq-icon"></i>
              </button>
              <div className="faq-answer">
                <p data-i18n="q2a">To experience the cultural triangle, hill country tea plantations, and southern beaches comfortably, 10 to 14 days is the ideal duration.</p>
              </div>
            </div>
            <div className="faq-item">
              <button className="faq-question" onClick={(e) => toggleFaq(e.currentTarget)}>
                <span data-i18n="q3">Do I need a visa to travel to Sri Lanka?</span>
                <i className="fa-solid fa-plus faq-icon"></i>
              </button>
              <div className="faq-answer">
                <p data-i18n="q3a">Yes, most travelers require an Electronic Travel Authorization (ETA) or tourist visa prior to arrival, which can easily be applied for online.</p>
              </div>
            </div>
            <div className="faq-item">
              <button className="faq-question" onClick={(e) => toggleFaq(e.currentTarget)}>
                <span data-i18n="q4">How much does a Sri Lanka tour cost?</span>
                <i className="fa-solid fa-plus faq-icon"></i>
              </button>
              <div className="faq-answer">
                <p data-i18n="q4a">Costs vary depending on your style, budget backpacker styles can be very economical, while mid-range private tours with drivers and boutique hotels range comfortably based on season.</p>
              </div>
            </div>
            <div className="faq-item">
              <button className="faq-question" onClick={(e) => toggleFaq(e.currentTarget)}>
                <span data-i18n="q5">Is Sri Lanka safe for tourists?</span>
                <i className="fa-solid fa-plus faq-icon"></i>
              </button>
              <div className="faq-answer">
                <p data-i18n="q5a">Sri Lanka is widely considered one of the safest and friendliest countries for travelers, with low violent crime rates against tourists.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
      <br />
      <br />

      {/* Sponsors Section */}
      <section className="icf-airlines-section">
        <div className="partner-text">
          <h2>OUR SPONSERS</h2>
        </div>
        <br />

        <div className="icf-ticker-container">
          <div className="icf-ticker-track" id="icfTickerTrack">
            {infiniteSponsors.map((sponsor, index) => (
              <div className="icf-airline-item" key={`${sponsor.code}-${index}`}>
                <span className="icf-airline-code">{sponsor.code}</span>
                <div className="icf-airline-info">
                  <span className="icf-airline-name">{sponsor.name}</span>
                  <span className="icf-airline-hub">{sponsor.hub}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <br />
      <br />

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
            <li><a href="#"><span data-i18n="l11">Pay-fee-PVT-Ltd</span></a></li>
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