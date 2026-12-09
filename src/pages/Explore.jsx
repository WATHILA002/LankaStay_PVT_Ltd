import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../SupabaseClient';
import { assetUrl } from '../utils/assetUrl';
import emailjs from '@emailjs/browser';
import { sendLankaStayEmail } from '../utils/sendEmail';


const destinationsData = [
  { id: 1, name: "Sigiriya", category: "cultural", rating: "4.8", desc: "Ancient rock fortress & royal history", img: assetUrl("https://media.istockphoto.com/id/2166513931/photo/sigiriya-or-sinhagiri-lion-rock-ancient-rock-fortress-near-dambulla-in-sri-lanka-historical.jpg?s=612x612&w=0&k=20&c=sUtODprG7UlHoMYcUQHnYCiDWRJiTU6jQzVzenIGDqM="), link: "/place?place=sigiriya" },
  { id: 2, name: "Mirissa", category: "beaches", rating: "4.6", desc: "Whale watching & palm beaches", img: assetUrl("https://media.istockphoto.com/id/2158988664/photo/aerial-view-of-famous-beach-of-the-south-coast-of-sri-lanka-area-near-the-town-of-weligama.jpg?s=612x612&w=0&k=20&c=pCZvRB9-HaJ6EQlGyo24xtpPjBJqPF4nhgJn-1ntEno="), link: "/place?place=mirissa" },
  { id: 3, name: "Galle Fort", category: "cultural", rating: "4.5", desc: "Colonial charm & ocean views", img: assetUrl("https://media.istockphoto.com/id/1087388190/photo/galle-forte-sri-lanka.jpg?s=612x612&w=0&k=20&c=Wf27EqjWMCXNSIolppM6DbCjIdhYQxXecK4rPApv6ug="), link: "/place?place=galle" },
  { id: 4, name: "Ella Nine Arch", category: "mountains", rating: "4.7", desc: "Hike, scenic train & tea hills", img: assetUrl("https://media.istockphoto.com/id/2276217232/photo/demodara-nine-arch-bridge-in-ella-sri-lanka-with-blue-train-crossing-tropical-jungle-viaduct.jpg?s=612x612&w=0&k=20&c=GVST6Cjj6eBNu-7blnEc_GGxvC5CLkD0ZvjutNcfg00="), link: "/place?place=ella" },
  { id: 5, name: "Yala National Park", category: "nature", rating: "4.9", desc: "Leopard safaris & wilderness", img: assetUrl("https://media.istockphoto.com/id/1266076291/photo/happy-young-woman-on-luxury-safari-looking-at-will-elephant-walking-in-the-jungle.jpg?s=612x612&w=0&k=20&c=Yd6EIBrpGc04GYA15ymynHtv7s333HjST_tVvxfwN0o="), link: "/place?place=yala_national_park" },
  { id: 6, name: "Arugam Bay", category: "beaches", rating: "4.6", desc: "surfing & clean sea", img: assetUrl("https://media.istockphoto.com/id/1352227900/photo/tropical-beach-in-sri-lanka-with-boats-from-above.jpg?s=612x612&w=0&k=20&c=XkgwoCnftLeJ0JbR6wer9HJ83GdF3EXwmJSdjh-hX5s="), link: "/place?place=arugam_bay" },
  { id: 7, name: "Colombo", category: "cultural", rating: "5.0", desc: "Enjoy your Street Night", img: assetUrl("https://media.istockphoto.com/id/2284128292/photo/colombo-city-skyline-with-modern-buildings-and-urban-landscape-sri-lanka.jpg?s=612x612&w=0&k=20&c=4EPldo9MF0hSyGGP-qtE3iHq5pD2UgOYGYQMIDrtvjU="), link: "/place?place=colombo" },
  { id: 8, name: "Nuwara Eliya", category: "nature", rating: "5.0", desc: "Come and experince Litttle England", img: assetUrl("https://media.istockphoto.com/id/1142582737/photo/residential-houses.jpg?s=612x612&w=0&k=20&c=prYIALMTLS3c5jdwMZZL1xGmvBcudfRD8JE4mTdEvGA="), link: "/place?place=nuwara_eliya" },
  { id: 9, name: "Kandy", category: "cultural", rating: "4.9", desc: "hill city & royal history", img: assetUrl("https://media.istockphoto.com/id/502631824/photo/temple-of-the-tooth-kandy-sri-lanka.jpg?s=612x612&w=0&k=20&c=2ltjIh94gedLEJ0rgu8djEXhrfatIcVBZCH6WVr3z0k="), link: "/place?place=kandy" }
];

export default function Explore() {
  const navigate = useNavigate();
  const [currentCategory, setCurrentCategory] = useState('all');
  const [savedItems, setSavedItems] = useState({});
  const [userId, setUserId] = useState(null);
  const [subscriberName, setSubscriberName] = useState('');
  const [subscriberEmail, setSubscriberEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  useEffect(() => {
    fetchSavedItems();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      fetchSavedItems();
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchSavedItems = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setUserId(null);
        setSavedItems({});
        return;
      }

      setUserId(user.id);
      const { data, error } = await supabase
        .from('saved_destinations')
        .select('destination_id')
        .eq('user_id', user.id);

      if (error) throw error;

      const savedMap = {};
      (data || []).forEach(item => {
        savedMap[item.destination_id] = true;
      });
      setSavedItems(savedMap);
    } catch (err) {
      console.error('Error fetching saved items:', err.message);
    }
  };

  const filteredDestinations = currentCategory === 'all'
    ? destinationsData
    : destinationsData.filter(d => d.category === currentCategory);

  const toggleHeart = async (dest, e) => {
    e.stopPropagation();

    const { data: { user } } = await supabase.auth.getUser();
    const activeUserId = user?.id || userId;
    if (!activeUserId) {
      alert('Please sign in on your Profile page first to save places.');
      return;
    }

    const isCurrentlySaved = !!savedItems[dest.id];
    setSavedItems(prev => ({ ...prev, [dest.id]: !isCurrentlySaved }));

    try {
      if (isCurrentlySaved) {
        const { error } = await supabase
          .from('saved_destinations')
          .delete()
          .match({ destination_id: dest.id, user_id: activeUserId });

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('saved_destinations')
          .insert([
            {
              user_id: activeUserId,
              destination_id: dest.id,
              name: dest.name,
              category: dest.category,
              rating: dest.rating,
              desc: dest.desc,
              img: dest.img,
              link: dest.link
            }
          ]);

        if (error) throw error;
      }
    } catch (err) {
      console.error('Error updating saved state in database:', err.message);
      setSavedItems(prev => ({ ...prev, [dest.id]: isCurrentlySaved }));
      alert('Failed to update saved status. Please check Supabase RLS policies.');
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

  return (
    <main className="screen">
      <header className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <Link to="/"><i className="fa-solid fa-arrow-left"></i></Link>
          <h2 data-i18n="explore_sl">Explore Sri Lanka</h2>
        </div>
        <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
          <Link to="/saved" title="View Saved Destinations" style={{ color: 'inherit', fontSize: '1.2rem' }}>
            <i className="fa-solid fa-bookmark"></i>
          </Link>
          <a href="#search" onClick={(e) => e.preventDefault()}><i className="fa-solid fa-magnifying-glass"></i></a>
        </div>
      </header>

      <div className="chips" id="exploreFilterChips">
        {['all', 'beaches', 'mountains', 'cultural', 'nature'].map((cat) => (
          <button
            key={cat}
            className={`chip ${currentCategory === cat ? 'active' : ''}`}
            onClick={() => setCurrentCategory(cat)}
            style={{ borderRadius: '20px' }}
          >
            {cat.charAt(0).toUpperCase() + cat.slice(1)}
          </button>
        ))}
      </div>

      <section className="list" id="exploreList">
        {filteredDestinations.length === 0 ? (
          <p className="empty">No destinations found for this category.</p>
        ) : (
          filteredDestinations.map((d) => (
            <article
              key={d.id}
              className="dest-card"
              onClick={() => navigate(d.link)}
              style={{ borderRadius: '12px', cursor: 'pointer' }}
            >
              <img src={d.img} alt={d.name} style={{ borderRadius: '0px' }} />
              <button
                type="button"
                className={`heart ${savedItems[d.id] ? 'saved' : ''}`}
                onClick={(e) => toggleHeart(d, e)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}
              >
                <i className={`${savedItems[d.id] ? 'fa-solid' : 'fa-regular'} fa-heart`}></i>
              </button>
              <span className="rating"><i className="fa-solid fa-star"></i> {d.rating}</span>
              <div className="info">
                <i className="fa-solid fa-location-dot"></i>
                <div>
                  <h3>{d.name}</h3>
                  <p>{d.desc}</p>
                </div>
              </div>
              <Link to={d.link} className="arrow" onClick={(e) => e.stopPropagation()}>
                <i className="fa-solid fa-arrow-right"></i>
              </Link>
            </article>
          ))
        )}
      </section>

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