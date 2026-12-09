import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { supabase } from '../SupabaseClient';
import { assetUrl } from '../utils/assetUrl';
import { recordActivity } from '../utils/activityLogger';
import emailjs from '@emailjs/browser';
import { sendLankaStayEmail } from '../utils/sendEmail';

const DEFAULT_ORIGIN = { lat: 6.9271, lon: 79.8612, label: 'Colombo' };

const placesData = {
  sigiriya: {
    title: "Sigiriya",
    subtitle: "Ancient rock fortress & royal history",
    image: assetUrl("https://media.istockphoto.com/id/2259231724/photo/aerial-photograph-of-lion-rock-in-sigiriya-sri-lanka.jpg?s=612x612&w=0&k=20&c=KLyJhhudu1RJU5sEeMnVQyozYLdQbTxD2_jyD0jKSDY="),
    rating: "4.8 (2.5k reviews)",
    bestTime: "1 Day",
    entryFeeText: "LKR 3,000",
    distance: "8 km",
    coords: { lat: 7.957, lon: 80.7603 },
    about: "Sigiriya Rock Fortress, also known as Lion Rock, is one of Sri Lanka's most iconic historical and cultural landmarks. Located in the Matale District, Sigiriya is an ancient rock fortress surrounded by beautiful gardens, water features and breathtaking natural scenery. Built during the reign of King Kashyapa in the 5th century, Sigiriya is famous for its remarkable architecture, ancient frescoes, landscaped gardens and impressive lion-shaped entrance. It is also recognized as a UNESCO World Heritage Site.",
    highlights: ["Lion Rock Summit & Gateway", "Ancient Water Gardens", "World-Famous Frescoes", "Mirror Wall"],
    thingsToDo: ["Climb the Rock Fortress", "Explore the Museum", "Village Tour & Bullock Cart Ride", "Pidurangala Rock Sunrise Hike"],
    mapQuery: "Sigiriya Rock Fortress Sri Lanka",
    gallery: [
      assetUrl("https://media.istockphoto.com/id/2192157796/photo/sri-lankan-elephant-sigiriya-rock-on-the-background-sri-lanka.jpg?s=612x612&w=0&k=20&c=64IFkqwHAMtbn84NdEoBLvcBwpXvMUoCjUINhsAHGXI="),
      assetUrl("https://media.istockphoto.com/id/1146786448/photo/aerial-view-from-above-of-sigiriya-or-the-lion-rock-an-ancient-fortress-and-a-palace-with.jpg?s=612x612&w=0&k=20&c=KiwLmEYVBKNqKfycjBH414u4b6O3IrrE6_C-IKkKAOI="),
      assetUrl("https://media.istockphoto.com/id/2288009991/photo/sigiriya-rock-sri-lanka-ruins-of-ancient-rock-fortress-and-palace.jpg?s=612x612&w=0&k=20&c=Z5v1nEjJacKAgHYzN-rwo2CD8AYQSFKWzuhOv8vIT4g="),
      assetUrl("https://media.istockphoto.com/id/2287265759/photo/the-apsaras-of-sigiriya-sri-lanka.jpg?s=612x612&w=0&k=20&c=wFazwaSHW8BFTp63oDkswg_wXGh4mrd1ucFzthk_7aE="),
      assetUrl("https://media.istockphoto.com/id/2171272643/photo/aerial-view-of-sigiriya-lions-rock-sigiriya-or-sinhagiri-lion-rock-ancient-rock-fortress-near.jpg?s=612x612&w=0&k=20&c=5iRk2jFiISWUHg_mPP4AeN-tLkiD4_7QzjIwRRWSqlU="),
      assetUrl("https://media.istockphoto.com/id/2288010022/photo/woman-in-sigiriya-sri-lanka-on-top-of-lions-rock.jpg?s=612x612&w=0&k=20&c=zhTxuaNfw8koI8NYvkseY-18WivDy17XFAulTcCuE-g="),
      assetUrl("https://media.istockphoto.com/id/2208296252/photo/ruins-at-the-top-of-sigiriya-rock-kings-baths-world-heritage-site.jpg?s=612x612&w=0&k=20&c=zEVS_LqHFTiuhiynFyvSekyZAyM-vE_bYoPsX9FT3Nc="),
      assetUrl("https://media.istockphoto.com/id/1189439300/photo/the-world-heritage-site-sgiriya-or-lion-rock-panorama.jpg?s=612x612&w=0&k=20&c=_Ql7ywkjknIXWuKa4UAZqAG4CLxwbp8Y2r4dYPOLE_M="),
      assetUrl("https://media.istockphoto.com/id/1341534132/photo/lions-paw-rock-at-lion-rock.jpg?s=612x612&w=0&k=20&c=qN6uR9AxefTTv5zBzN0YYoA4EJPECTYp4LDDslWhdf0="),
      assetUrl("https://media.istockphoto.com/id/2261610600/photo/tourist-taking-selfie-on-pidurangala-rock-with-sigiriya-rock-in-background-in-sri-lanka.jpg?s=612x612&w=0&k=20&c=LjSP9_PZoDqZsgL1PJ-5X6uBPWz13xpBJrDd3ZA_fiQ="),
      assetUrl("https://media.istockphoto.com/id/2294140776/photo/water-gardens-in-sigiriya.jpg?s=612x612&w=0&k=20&c=VeKGmVwiaxHkr8GzKdJhc6GkP4TwHb7vgzAoj_wV4yw="),
      assetUrl("https://media.istockphoto.com/id/1492229422/photo/aerial-view-of-sigiriya-rock.jpg?s=612x612&w=0&k=20&c=uim6CDB06TT0GktrKhdpN8ZkMZwim1DrKhqyjkm1dpI=")
    ]
  },
  galle: {
    title: "Galle",
    subtitle: "Historic Dutch Fort & coastal charm",
    image: assetUrl("https://media.istockphoto.com/id/1135097488/photo/lighthouse-on-sunset.jpg?s=612x612&w=0&k=20&c=g5g3xSSS-3DVkjXc0dBlJ_pKwNXJbR1pbiqLwpyOEI4="),
    rating: "4.9 (3.1k reviews)",
    bestTime: "1-2 Days",
    entryFeeText: "Free Entry",
    distance: "2 km",
    coords: { lat: 6.0329, lon: 80.2168 },
    about: "Galle is one of Sri Lanka's most beautiful coastal destinations, famous for its rich colonial history, charming architecture, golden beaches and breathtaking ocean view. Located on the southern coast of Sri Lanka, Galle is home to the world-famous Galle Fort, a UNESCO World Heritage site. The city beautifully combines Portuguese, Dutch and British architectural influences with modern cafes, boutique shops and traditional Sri Lankan culture. Visitors can explore historic streets, enjoy peaceful beach experiences, watch spectacular sunsets and discover the beauty of Sri Lanka's southern coastline.",
    highlights: ["17th Century Dutch Fort Walls", "Galle Lighthouse", "Maritime Archeology Museum", "Boutique Cafes & Shops"],
    thingsToDo: ["Walk along the Ramparts", "Visit Galle Lighthouse", "Explore Dutch Reformed Church", "Sunset Watching at Flag Rock"],
    mapQuery: "Galle Fort Sri Lanka",
    gallery: [
      assetUrl("https://media.istockphoto.com/id/2208975461/photo/lighthouse-in-galle-fort.jpg?s=612x612&w=0&k=20&c=hkgH5txOaYILSZ7ZcB_k6EJErfJsiLIASPsYOY94YG0="),
      assetUrl("https://media.istockphoto.com/id/1087388190/photo/galle-forte-sri-lanka.jpg?s=612x612&w=0&k=20&c=Wf27EqjWMCXNSIolppM6DbCjIdhYQxXecK4rPApv6ug="),
      assetUrl("https://media.istockphoto.com/id/2242965659/photo/woman-traveler-in-dress-in-front-of-famous-landmark-of-sri-lanka-country-taking-photo-on.jpg?s=612x612&w=0&k=20&c=pxsp4CTiTrsGlsR3AAYMT5pSEy3og2ZpHXFZYXegR4s="),
      assetUrl("https://media.istockphoto.com/id/2101589078/photo/the-stilt-fishermen-at-work-sri-lanka-asia.jpg?s=612x612&w=0&k=20&c=EdvreInI5zg4AIKoHmogRLHjQ387MbP69UKJEPwfzME="),
      assetUrl("https://media.istockphoto.com/id/2225041952/photo/traditional-street-scene-architecture-galle-fort-galle-sri-lanka.jpg?s=612x612&w=0&k=20&c=yra0wFmGl96V3hFCbEwpuGfDEnZKuGzqOHNfGs5QIIc="),
      assetUrl("https://media.istockphoto.com/id/1480338777/photo/galle-sri-lanka.jpg?s=612x612&w=0&k=20&c=3BuQPBWt2o7v58ieM8s7Dh1mr4kujLaOwzi-9oC926s="),
      assetUrl("https://media.istockphoto.com/id/2225369343/photo/illuminated-lighthouse-at-galle-fort-during-a-stunning-twilight-sri-lanka-d.jpg?s=612x612&w=0&k=20&c=QsdFupfv2wcJZCmTGRUdAAjn0Rsk6_tFah6upaX1RWE="),
      assetUrl("https://media.istockphoto.com/id/2208642989/photo/a-small-red-tuk-tuk-drives-through-the-ancient-gates-of-the-fort-in-galle-sri-lanka.jpg?s=612x612&w=0&k=20&c=Xb1mFwg8PRIZBnvMsdviDXDIrdz9oeSYelpKZ1F-ZMM="),
      assetUrl("https://media.istockphoto.com/id/2286382764/photo/multiracial-boy-sitting-on-cannon-at-galle-fort-sri-lanka-bright-day.jpg?s=612x612&w=0&k=20&c=GRX2dTo-bBVpBKQQ2KK-X0w0USRG4FS01DikRijIocI="),
      assetUrl("https://media.istockphoto.com/id/2280003824/photo/galle-fort-clock-tower-and-historic-ramparts-in-sri-lanka.jpg?s=612x612&w=0&k=20&c=l3gKKMc7-_YlPuKo8g94i_woW8B49KZcIoF7yMRAYEc="),
      assetUrl("https://media.istockphoto.com/id/2277558993/photo/the-stilt-fishermen-at-work-sri-lanka-asia.jpg?s=612x612&w=0&k=20&c=nKs_kddCArNvaqK-Mlp_Zr7qtJwNI3etdf8_yqhK7tg="),
      assetUrl("https://media.istockphoto.com/id/2269061282/photo/close-up-of-vibrant-blue-and-black-traditional-sri-lankan-wooden-masks-with-pipes-and-natural.jpg?s=612x612&w=0&k=20&c=92lQ7bAdzq4KcYVDoWOpfhUhltzAban7__c-fDOUGVA=")
    ]
  },
  ella: {
    title: "Ella",
    subtitle: "Misty mountains, tea estates & Nine Arch Bridge",
    image: assetUrl("/images/ellao.avif"),
    rating: "4.9 (4.2k reviews)",
    bestTime: "2-3 Days",
    entryFeeText: "Free Entry",
    distance: "3 km",
    coords: { lat: 6.8667, lon: 81.0466 },
    about: "Ella is one of Sri Lanka's most beautiful hill-country destinations, famous for its misty mountains, lush green tea plantations, breathtaking waterfalls and scenic railway landscape. Located in the Badulla District of Uva province, Ella is a paradise for nature lovers, adventure seekers and travellers looking for a peaceful escape. The destination is especially popular for the iconic Nine Arch Bridge, Little Adam's Peak and spectacular views across Ella Gap. Whether you enjoy hiking through mountain trails, exploring hidden waterfalls, experiencing scenic train journeys or relaxing in the cool mountain atmosphere, Ella offers an unforgettable travel experience.",
    highlights: ["Nine Arch Bridge", "Little Adam's Peak", "Ravana Falls & Caves", "Lush Tea Plantations"],
    thingsToDo: ["Hike Little Adam's Peak", "Photograph Nine Arch Bridge", "Bathe in Ravana Waterfalls", "Scenic Train Ride to Ella"],
    mapQuery: "Ella Nine Arch Bridge Sri Lanka",
    gallery: [
      assetUrl("https://media.istockphoto.com/id/1147768975/photo/woman-taking-the-train-ride-in-sri-lanka-tea-plantations.jpg?s=612x612&w=0&k=20&c=w5CHpMpeL7r-q8zRpYL4w0CvwUByz4ZPRfLWim9P4jM="),
      assetUrl("https://media.istockphoto.com/id/1793214711/photo/views-nine-arches-bridge-in-sri-lanka.jpg?s=612x612&w=0&k=20&c=0Sg0ON3MhQpgIFljkUt55bBaDh0SaUe69DiYfak-OjY="),
      assetUrl("https://media.istockphoto.com/id/1131237444/photo/ella-is-a-beautiful-small-town-on-the-southern-edge-of-sri-lanka.jpg?s=612x612&w=0&k=20&c=PczJ79X36BCutMVWczI8YJd-jsG9s8RD7Q7KRqWYhdo="),
      assetUrl("https://media.istockphoto.com/id/2183672794/photo/man-and-woman-hiking-in-ella-sri-lanka.jpg?s=612x612&w=0&k=20&c=lBi6iXzhXHj6pZngjdhayI2fR7FdT_aNk8C1S3wLc_U="),
      assetUrl("https://media.istockphoto.com/id/2183673749/photo/woman-sitting-on-the-nine-arch-bridge-in-sri-lanka.jpg?s=612x612&w=0&k=20&c=vAcjeG3Tu17vAx6Hpcy0zTbhl3dLZBWxROOClIMfPNE="),
      assetUrl("https://media.istockphoto.com/id/1341556375/photo/tea-plantations-in-sri-lanka.jpg?s=612x612&w=0&k=20&c=NAqkLeuV13MTgcm8VhtODE316eX41lr7cp6lxpDYaD0="),
      assetUrl("https://media.istockphoto.com/id/2170593156/photo/cheerful-man-and-woman-on-tea-plantation.jpg?s=612x612&w=0&k=20&c=z-u7hjQKK1HOi_RW11VMqjw2bWQqB-_6iUltwXToa6g="),
      assetUrl("https://media.istockphoto.com/id/2183695496/photo/man-and-woman-bonding-while-hiking-in-sri-lanka.jpg?s=612x612&w=0&k=20&c=6TkET72w3FkbbQiY9uYXwy5en_2X6egabQDLysmR428="),
      assetUrl("https://media.istockphoto.com/id/2234738927/photo/aerial-view-of-temple-in-tropical-rainforest.jpg?s=612x612&w=0&k=20&c=7YSzqpMEo8bER7YudYfOLP4cHCrmpgM7Jd6eNlQ24I4="),
      assetUrl("https://media.istockphoto.com/id/2287480052/photo/woman-travelling-by-train-while-riding-on-the-famous-ella-kandy-journey-in-sri-lanka.jpg?s=612x612&w=0&k=20&c=tLQBIxak7yn3Zw6qptuE0cEqbmjYLsuwXvJwewM63To="),
      assetUrl("https://media.istockphoto.com/id/2287265625/photo/ella-sri-lanka.jpg?s=612x612&w=0&k=20&c=nJaeBGpGT-yYedwfT-8QxyPBA60tklacEofvmpUhrgU="),
      assetUrl("https://media.istockphoto.com/id/2290622979/photo/majestic-buddha-statue-overlooking-lush-hills-in-sri-lanka.jpg?s=612x612&w=0&k=20&c=5w4adcJge7K0-Rp6j237cvC63CqFfGpeZfwpELI3zh0=")
    ]
  },
  kandy: {
    title: "Kandy",
    subtitle: "Cultural capital & Temple of the Sacred Tooth Relic",
    image: assetUrl("https://media.istockphoto.com/id/2263940790/photo/sri-lanka-kandy-temple-of-the-tooth-night-view-of-illuminated-octagonal-tower.jpg?s=612x612&w=0&k=20&c=WcOKs9Tj5JYSKlq5G-VCuxJaVfxpINejwsBDVoqg3zA="),
    rating: "4.7 (2.8k reviews)",
    bestTime: "1-2 Days",
    entryFeeText: "LKR 2,000",
    distance: "1 km",
    coords: { lat: 7.2906, lon: 80.6337 },
    about: "Kandy is one of Sri Lanka's most beautiful and culturally significant destinations, famous for its ancient Buddhist heritage, royal history, scenic mountain landscapes and traditional Kandyan culture. Located in the Central province, Kandy was the last capital of the ancient Sinhala kings before British rule in 1815. The city is home to the sacred Temple of the Tooth Relic, a UNESCO World Heritage site, and the beautiful Kandy Lake. Surrounded by green hills and a peaceful natural environment, Kandy offers a wonderful combination of historical gardens and unforgettable cultural experiences.",
    highlights: ["Temple of the Sacred Tooth Relic", "Kandy Lake Scenic Walk", "Royal Botanical Gardens Peradeniya", "Traditional Cultural Dance Show"],
    thingsToDo: ["Visit Temple of the Tooth", "Stroll around Kandy Lake", "Explore Peradeniya Botanical Gardens", "Shop at Kandy City Center"],
    mapQuery: "Temple of the Sacred Tooth Relic Kandy Sri Lanka",
    gallery: [
      assetUrl("https://media.istockphoto.com/id/2303736175/photo/temple-of-the-sacred-tooth-relic-in-kandy-sri-lanka-displaying-white-buddhist-architecture-a.jpg?s=612x612&w=0&k=20&c=hLJEKS9d5d6t2MspfEhbpDNAsZ7ddTQdK_folnGvcyo="),
      assetUrl("https://media.istockphoto.com/id/502631824/photo/temple-of-the-tooth-kandy-sri-lanka.jpg?s=612x612&w=0&k=20&c=2ltjIh94gedLEJ0rgu8djEXhrfatIcVBZCH6WVr3z0k="),
      assetUrl("https://media.istockphoto.com/id/514229790/photo/daily-hustle-and-bustle-on-the-street-in-the-kandy.jpg?s=612x612&w=0&k=20&c=zmxLWkgIeleGj1BDDXbKenCj_nnwewWii5nzXV1eK9o="),
      assetUrl("https://www.andbeyond.com/wp-content/uploads/sites/5/kandy-3.jpg"),
      assetUrl("https://media.istockphoto.com/id/1225406137/photo/young-prayer-woman-with-sri-lankan-sari-is-praying-in-front-of-sri-dalada-maligwa-temple.jpg?s=612x612&w=0&k=20&c=ygmaVMtL8nH095bTXlPNIPuQloqlR1KcO-JT8XBk2bg="),
      assetUrl("https://media.istockphoto.com/id/1474551695/photo/a-majestic-tusker-nadungamuwe-raja-in-esala-perahera-sri-lanka.jpg?s=612x612&w=0&k=20&c=wDppkxZt69HxmcGZ_EJgzvHXyigVonZl94vC6dOd7qc="),
      assetUrl("https://th.bing.com/th/id/R.8917a777357dde5aed49aa53d6d6dd04?rik=35WKb7CufuuLDw&pid=ImgRaw&r=0"),
      assetUrl("https://tse4.mm.bing.net/th/id/OIP.3X_kI-DlMjob2PBa39SQLAHaFq?r=0&w=600&h=459&rs=1&pid=ImgDetMain&o=7&rm=3"),
      assetUrl("https://esalaperahera.com/wp-content/uploads/2026/04/Kandy-MPH-03.webp"),
      assetUrl("https://media.istockphoto.com/id/519705262/photo/masks-and-dalada-maligawa-kandy-temple-view-sri-lanka.jpg?s=612x612&w=0&k=20&c=KS3He_ahRRdHPCVsK6qqdfxZhwsyvst-g1CYhbp0u3g="),
      assetUrl("https://media.istockphoto.com/id/615402792/photo/kandyan-dancers-during-the-show-kandy-sri-lanka.jpg?s=612x612&w=0&k=20&c=CA6CLi8z3gC8s2UlSarqSH4svXm-rOV4dnLy3ooddG0="),
      assetUrl("https://media.istockphoto.com/id/1474551695/photo/a-majestic-tusker-nadungamuwe-raja-in-esala-perahera-sri-lanka.jpg?s=612x612&w=0&k=20&c=wDppkxZt69HxmcGZ_EJgzvHXyigVonZl94vC6dOd7qc=")
    ]
  },
  nuwara_eliya: {
    title: "Nuwara Eliya",
    subtitle: "Little England, cool climate & rolling tea gardens",
    image: assetUrl("https://media.istockphoto.com/id/638406536/photo/sri-lanka-nuwara-eliya-colonial-british-post-office.jpg?s=612x612&w=0&k=20&c=rgeqEa1RzPfTLqaRx1wtb8zZJGMYbf2vZUQjO7gXJiM="),
    rating: "4.8 (2.1k reviews)",
    bestTime: "2 Days",
    entryFeeText: "LKR 1,500",
    distance: "2 km",
    coords: { lat: 6.9497, lon: 80.7891 },
    about: "Nuwara Eliya, famously known as Little England, is one of Sri Lanka's most beautiful hill-country destinations. It is famous for its cool climate, green tea plantations, misty mountains, colourful flower gardens and charming colonial architecture. Located in the Central province, Nuwara Eliya offers a peaceful escape from busy city life. Visitors can enjoy scenic landscapes, explore beautiful waterfalls, experience traditional tea production and discover the unique charm of Sri Lanka's highlands. With its refreshing mountain atmosphere and breathtaking natural beauty, Nuwara Eliya is a perfect destination for nature lovers, couples, families and adventure seekers.",
    highlights: ["Horton Plains & World's End", "Gregory Lake Activities", "Pedro Tea Factory", "Victoria Park"],
    thingsToDo: ["Hike Horton Plains", "Boating at Gregory Lake", "Tea Factory Tour & Tasting", "Stroll through Victoria Park"],
    mapQuery: "Nuwara Eliya Sri Lanka",
    gallery: [
      assetUrl("https://media.istockphoto.com/id/1922221338/photo/train-and-tea-plantation-in-sri-lanka-nuwara-eliya-ella-or-kandy-country-rail-travel-and.jpg?s=612x612&w=0&k=20&c=rm75auE2sL6vTqaaxPXLFFonAJ9qrS9Jz8X7GL-Mt_M="),
      assetUrl("https://media.istockphoto.com/id/2162674194/photo/woman-exploring-on-tea-plantation-in-sri-lanka.jpg?s=612x612&w=0&k=20&c=doZ_Xncxbk33XG8auI4E7XBl6yuhhZeMFCgoZyPh7bM="),
      assetUrl("https://media.istockphoto.com/id/2207252844/photo/water-splashing-out-of-decorative-fountain-in-beautifully-manucured-garden.jpg?s=612x612&w=0&k=20&c=n9cAGkXVqOFapKu61KiQr52VKFUDUVgrd87FDonJvGQ="),
      assetUrl("https://media.istockphoto.com/id/183771806/photo/tamil-tea-pickers-sri-lanka.jpg?s=612x612&w=0&k=20&c=gCgggspoc2egSmDMGkssKJQDzy_LzIM4yI5ptR3VG-E="),
      assetUrl("https://media.istockphoto.com/id/855195676/photo/post-office-building-in-nuwara-eliya-sri-lanka.jpg?s=612x612&w=0&k=20&c=UcHxUVGadb1SWLMPy9yIH0UxOThWZL1_lGNAdEmK2MY="),
      assetUrl("https://media.istockphoto.com/id/2296067852/photo/tea-estate-in-the-mountainous-province-view-from-above.jpg?s=612x612&w=0&k=20&c=3G_I45D9Txhvi-mLmRuTqiqgGXDbcgTG92EByryyIHo="),
      assetUrl("https://media.istockphoto.com/id/2247667764/photo/woman-in-white-dress-overlooking-tea-fields-and-lake-gregory-sri-lanka.jpg?s=612x612&w=0&k=20&c=k_z6i9XWrGktXsiiUEwza0y2ToxGrNzPyfcQTCR1Pb0="),
      assetUrl("https://media.istockphoto.com/id/2199025409/photo/woman-selling-vegetables-near-nuwara-eliya.jpg?s=612x612&w=0&k=20&c=GFm3ylsOTSeH6uCM7KMrh-0QMbVb7Tkrp4x2KJQ7O2Y="),
      assetUrl("https://media.istockphoto.com/id/2301486599/photo/nuwara-eliya-houses-and-roads-across-green-highland-slopes.jpg?s=612x612&w=0&k=20&c=hJdmEVfsjTGrPivF6wE-5h__scFEo372WVIQEBZJSZ0="),
      assetUrl("https://media.istockphoto.com/id/2277641793/photo/tamil-women-plucking-tea-leaves-on-plantation-ceylon.jpg?s=612x612&w=0&k=20&c=c537r2QbIwdXg4L5diWTjIq_yZjUpT66vAgwfTRoIZo="),
      assetUrl("https://media.istockphoto.com/id/2258472069/photo/ramboda-falls-cascading-over-rocky-cliff-in-the-central-highlands-of-sri-lanka.jpg?s=612x612&w=0&k=20&c=fx2cWlNGFfEdgUZjHqpUlcg9Ur9UH52Bs9qFqcbfuys="),
      assetUrl("https://media.istockphoto.com/id/2281187282/photo/wide-angle-view-of-the-historic-chimney-pool-waterfall-and-stone-structure-surrounded-by.jpg?s=612x612&w=0&k=20&c=Q3rCmD-LGMNW6JmyKXwbat-ryoSjMRUkZ-6LaSk-bKo=")
    ]
  },
  mirissa: {
    title: "Mirissa",
    subtitle: "Golden beaches, surfing & whale watching",
    image: assetUrl("https://media.istockphoto.com/id/2219283080/photo/aerial-view-lush-sri-lanka-parrot-rock-island-with-palm-trees-red-soil-rocky-coastline.jpg?s=612x612&w=0&k=20&c=OMwsWQzoEbHMjJa9Np8F_gk2KGQzkSSK5MnTVfB2968="),
    rating: "4.8 (2.9k reviews)",
    bestTime: "2 Days",
    entryFeeText: "Free Entry",
    distance: "1 km",
    coords: { lat: 5.948, lon: 80.4716 },
    about: "Mirissa is one of Sri Lanka's most beautiful tropical beach destinations, famous for its golden sandy beaches, turquoise ocean waters, coconut palm landscapes and exciting whale-watching experiences. Located along the southern coast of Sri Lanka, Mirissa is a perfect destination for beach lovers, couples, adventure seekers and nature enthusiasts. Visitors can enjoy relaxing beach days, explore hidden coastal spots and experience the incredible marine life of the Indian Ocean. With its beautiful sunsets, fresh seafood restaurants and relaxing tropical atmosphere, Mirissa offers an unforgettable coastal holiday experience.",
    highlights: ["Coconut Tree Hill", "Secret Beach", "Whale Watching Hub", "Mirissa Crescent Beach"],
    thingsToDo: ["Go Whale Watching Boat Tour", "Photograph Coconut Tree Hill", "Surfing at Mirissa Beach", "Relax at Beachside Cafes"],
    mapQuery: "Mirissa Beach Sri Lanka",
    gallery: [
      assetUrl("https://media.istockphoto.com/id/2158988664/photo/aerial-view-of-famous-beach-of-the-south-coast-of-sri-lanka-area-near-the-town-of-weligama.jpg?s=612x612&w=0&k=20&c=pCZvRB9-HaJ6EQlGyo24xtpPjBJqPF4nhgJn-1ntEno="),
      assetUrl("https://media.istockphoto.com/id/1919171075/photo/aerial-drone-view-of-sri-lanka-small-island-parrot-rock-mirissa-beach.jpg?s=612x612&w=0&k=20&c=YNOil4LtaAKe0CcUEudFI2qnxiYQ6sLjtaI3oJaVDJk="),
      assetUrl("https://media.istockphoto.com/id/2162681925/photo/woman-looking-at-ocean-standing-among-palm-trees-grove.jpg?s=612x612&w=0&k=20&c=HVn3hXBylZ_zIGw7dA99I2pEUOCOIbmdWZOE4r9iu6A="),
      assetUrl("https://media.istockphoto.com/id/2252349263/photo/fishing-boats-in-the-port-of-mirissa-on-sri-lanka-asia.jpg?s=612x612&w=0&k=20&c=Q_-Kct86cV0LBC4FiVlcEqi-ePj07SXcQi-FTZZYyA0="),
      assetUrl("https://media.istockphoto.com/id/2251853710/photo/baby-sea-turtles-crawling-on-sandy-beach-in-mirissa-sri-lanka.jpg?s=612x612&w=0&k=20&c=mC3d2Ql4wlAH3rO7GsHSgrn6dF7goHUm6lrJCpUyW4E="),
      assetUrl("https://media.istockphoto.com/id/2265421870/photo/buddhist-shrine-on-a-rock-formation-surrounded-by-tropical-vegetation-on-sri-lankas-southern.jpg?s=612x612&w=0&k=20&c=Z6n7-zxIM-S3qMt5Jx0yVicKTaAYnRUTCXRJ9hgxFOQ="),
      assetUrl("https://media.istockphoto.com/id/2265924540/photo/scenic-ocean-view-from-mirissa-with-tropical-coastline-and-beautiful-sky-sri-lanka.jpg?s=612x612&w=0&k=20&c=_c55XfOwOc6WhhhbvE9j8inOpAqKxuJcixkLARxBx5I="),
      assetUrl("https://media.istockphoto.com/id/696049428/photo/red-mullet-and-snappers.jpg?s=612x612&w=0&k=20&c=75eh-8XVCsCn8onNlHMYwHM5wASDtmq4SmV5n86AR_o="),
      assetUrl("https://media.istockphoto.com/id/1466796980/photo/whale-tales-in-blue-sea-water.jpg?s=612x612&w=0&k=20&c=7KnvaCmSlDigngteKdXYeKYw-l7j6X_Vo262Rtsa-4c="),
      assetUrl("https://media.istockphoto.com/id/2239302920/photo/drone-angle-view-of-paradise-sri-lankas-lush-palms-and-endless-ocean-horizon.jpg?s=612x612&w=0&k=20&c=DGzuS1qCP4pzV4EdX3UBMp6GzGWgriJj6NGbTaqf8uY="),
      assetUrl("https://media.istockphoto.com/id/2181231031/photo/marine-port-in-mirissa-bay-in-sri-lanka-with-colorful-boats-and-ships-on-the-blue-sea.jpg?s=612x612&w=0&k=20&c=SA1qQQZD4oXyXKbYcx3zvFjOspnHfmnzlDXdzWzxdew="),
      assetUrl("https://media.istockphoto.com/id/2263917546/photo/before-sunrise-at-galle-beach-sri-lanka.jpg?s=612x612&w=0&k=20&c=e46u6GTCHvTVxv4A2__BF3LDdc6z5dlHGP-WKGvNr2o=")
    ]
  },
  yala_national_park: {
    title: "Yala National Park",
    subtitle: "Premier wildlife safari & leopard sanctuary",
    image: assetUrl("/images/yalao.jpg"),
    rating: "4.9 (3.4k reviews)",
    bestTime: "1 Day",
    entryFeeText: "LKR 6,000",
    distance: "15 km",
    coords: { lat: 6.3698, lon: 81.5206 },
    about: "Yala National Park is one of Sri Lanka's most famous wildlife destinations, offering an unforgettable safari experience through natural forests, grasslands, lagoons and coastal landscapes. Located in the southeastern part of Sri Lanka, it is renowned for having a high density of leopards and rich biodiversity. It is also home to elephants, sloth bears, crocodiles, spotted deer, wild buffalo and hundreds of bird species. Visitors can explore the wilderness through exciting jeep safaris, observe wild animals in their natural habitats and enjoy the breathtaking beauty of Sri Lanka's untouched landscapes. Yala is an ideal destination for wildlife lovers, photographers, nature enthusiasts and adventure seekers.",
    highlights: ["High Leopard Density", "Wild Asian Elephants", "Block 1 Safari Zone", "Diverse Bird Species"],
    thingsToDo: ["Jeep Safari Game Drive", "Wildlife Photography", "Bird Watching", "Camping near Park Border"],
    mapQuery: "Yala National Park Sri Lanka",
    gallery: [
      assetUrl("https://media.istockphoto.com/id/2287954393/photo/safari-jeep-driving-at-sunrise-hour-in-yala-national-park-jungle-bush-lands.jpg?s=612x612&w=0&k=20&c=gZa0tVlUtPZ5Ouu1cjj4sDMmR8z9Ewp6KPo4qx8qyWM="),
      assetUrl("https://media.istockphoto.com/id/1266076291/photo/happy-young-woman-on-luxury-safari-looking-at-will-elephant-walking-in-the-jungle.jpg?s=612x612&w=0&k=20&c=Yd6EIBrpGc04GYA15ymynHtv7s333HjST_tVvxfwN0o="),
      assetUrl("https://media.istockphoto.com/id/1150626798/photo/elephant-encounter-on-road-while-on-safari-in-yala-national-park.jpg?s=612x612&w=0&k=20&c=u7Q6m4TKDNxEOd1hjxLMKYW06lVvJ_IBgcB9L-BjxD4="),
      assetUrl("https://media.istockphoto.com/id/1441354008/photo/wild-indian-leopard-from-forest.jpg?s=612x612&w=0&k=20&c=JIQABsP6n5knrt-Q-CeBf8A0yOHonmn5uFvcgr_CFHM="),
      assetUrl("https://media.istockphoto.com/id/1688593566/photo/the-indian-leopard.jpg?s=612x612&w=0&k=20&c=KNtAfTMsZWdVtlmfNmV2arztyuixKmFk7m5MyEAe-FA="),
      assetUrl("https://media.istockphoto.com/id/2286886250/photo/sri-lankan-leopard-resting-on-a-dirt-road-during-a-safari.jpg?s=612x612&w=0&k=20&c=62UyBL7FzCwPfFdlGIQJqqfTKFAb5i9WO156zgJdMR8="),
      assetUrl("https://media.istockphoto.com/id/1180097558/photo/cuban-crocodile-crocodylus-rhombifer.jpg?s=612x612&w=0&k=20&c=nW3GFhEN9dWLmnAwwOWP3JeYgXbKh-qmn4p6bFLX5_M="),
      assetUrl("https://media.istockphoto.com/id/1425117342/photo/indian-leopard-on-a-tree.jpg?s=612x612&w=0&k=20&c=pA-RCpiWNtVj_fYE79Kmpz181I1rHLRPqaFfd4wqX2U="),
      assetUrl("https://media.istockphoto.com/id/2287246605/photo/indian-pond-heron-catches-a-frog-on-a-muddy-wetland-shoreline-a-successful-hunting-moment.jpg?s=612x612&w=0&k=20&c=QuB8iHPboNPuS8FLNjpPNoSUJXP2hhWQzaeSJs_3iOw="),
      assetUrl("https://media.istockphoto.com/id/2210980399/photo/yala-national-park-birds.jpg?s=612x612&w=0&k=20&c=GIr99EoiNRXfJ_MOpCdSDJ4kope71KzQ2TGs0hR-JlU="),
      assetUrl("https://media.istockphoto.com/id/2257612502/photo/sloth-bear.jpg?s=612x612&w=0&k=20&c=W9yaZA9iC7J2mb5mFLTYyCJrNeZTBfnxHVj-swREyAY="),
      assetUrl("https://media.istockphoto.com/id/526297482/photo/indian-peacock-in-ranthambhore-national-park-rajasthan-india.jpg?s=612x612&w=0&k=20&c=abJS-9uL1cNACwjE_ylVvBlzbsQXRQcR_2zOnFUW3yo=")
    ]
  },
  colombo: {
    title: "Colombo",
    subtitle: "Vibrant commercial capital & oceanfront skyline",
    image: assetUrl("https://media.istockphoto.com/id/2263169984/photo/the-iconic-lotus-tower-a-striking-architectural-landmark-in-colombo.jpg?s=612x612&w=0&k=20&c=xUfC4gUg1gNSKzkQ7MuksloFvvPFm21DseiH0HzbXro="),
    rating: "4.6 (1.9k reviews)",
    bestTime: "1-2 Days",
    entryFeeText: "Free Entry",
    distance: "0 km",
    coords: { lat: 6.9271, lon: 79.8612 },
    about: "Colombo is Sri Lanka's vibrant commercial capital, famous for its modern skyline, historic colonial architecture, colorful markets, beautiful religious landmarks and exciting city lifestyle. Located on the western coast of Sri Lanka, Colombo offers a unique combination of traditional Sri Lankan culture and modern urban experiences. Visitors can explore ancient temples, discover busy shopping streets, enjoy delicious local street food, visit museums and relax along the beautiful Indian Ocean coastline. From the iconic Lotus Tower to the peaceful surroundings of Beira Lake and the lively atmosphere of Galle Face Green, Colombo offers something for every traveller.",
    highlights: ["Galle Face Green Sunset", "Pettah Floating Market & Bazaars", "Lotus Tower Skyline", "Gangaramaya Temple"],
    thingsToDo: ["Street Food Tour at Galle Face", "Shopping in Pettah", "Visit Gangaramaya Temple", "Stroll Independence Square"],
    mapQuery: "Colombo Sri Lanka",
    gallery: [
      assetUrl("https://media.istockphoto.com/id/2150515282/photo/lotus-tower-colombo-sri-lanka.jpg?s=612x612&w=0&k=20&c=6vjhhOkfdEk94dj8L6OLL2FwcLwnvcbAtii50Ti-pwc="),
      assetUrl("https://media.istockphoto.com/id/1824646870/photo/jami-ul-alfar-mosque-in-colombo-sri-lanka.jpg?s=612x612&w=0&k=20&c=Jq_o9AASdj4f9TUYGd88VbGmRF0n2W8fO5_6gIjI3nM="),
      assetUrl("https://media.istockphoto.com/id/471107172/photo/seema-malaka-temple-in-colombo-sri-lanka.jpg?s=612x612&w=0&k=20&c=mBl_NgiZL2Xk9eWqC4tUr5Th5whTCZcCg3YVgqwerO0="),
      assetUrl("https://media.istockphoto.com/id/2158776297/photo/colombo-city-sri-lanka-ceylon-island-jami-ul-alfar-mosque-and-busy-street-market.jpg?s=612x612&w=0&k=20&c=xyvscB-dovyHPYbScU36r6iFrRtjzsRRnbOTLTILaok="),
      assetUrl("https://media.istockphoto.com/id/2213600129/photo/colombo-sri-lanka-gangaramaya-temple.jpg?s=612x612&w=0&k=20&c=eRqHoLNZcvSQkPIXQtbs4qB2rRtgrkDg6FsrqqJYbKI="),
      assetUrl("https://media.istockphoto.com/id/2245799722/photo/train-tracks-leading-to-lotus-tower-at-sunset-colombo-sri-lanka.jpg?s=612x612&w=0&k=20&c=UA56YLjm8rhzT4yIBuC4QhQD5HijlKPI56ja83KrgtA="),
      assetUrl("https://media.istockphoto.com/id/1212793903/photo/cargo-ship-transit-in-colombo-port.jpg?s=612x612&w=0&k=20&c=H_3mxVnMW5Xx12xNlbpADayQdS4IylQTwbcOfJYi9NM="),
      assetUrl("https://media.istockphoto.com/id/522148349/photo/colombo-skyline.jpg?s=612x612&w=0&k=20&c=yZptq7SuDj_nOxkVd4i7ieaJvSwPgrDHsFu6ph6Z1_8="),
      assetUrl("https://media.istockphoto.com/id/168262720/photo/buddha-statue-under-big-tree.jpg?s=612x612&w=0&k=20&c=glKq2-wq8-54vZ5N5FbzgNe3PgfXpnbxjD9sQ61aUfU="),
      assetUrl("https://media.istockphoto.com/id/2186992410/photo/st-james-the-great-church-in-colombo.jpg?s=612x612&w=0&k=20&c=mCrAD0_5XXXuIiNr-qWD5P-VRnaZmgt0pngM_JHFpgQ="),
      assetUrl("https://media.istockphoto.com/id/2284128292/photo/colombo-city-skyline-with-modern-buildings-and-urban-landscape-sri-lanka.jpg?s=612x612&w=0&k=20&c=4EPldo9MF0hSyGGP-qtE3iHq5pD2UgOYGYQMIDrtvjU="),
      assetUrl("https://media.istockphoto.com/id/2261842144/photo/view-of-the-colombo-city-skyline-with-modern-architecture-buildings.jpg?s=612x612&w=0&k=20&c=0ARGSE-iPcJA2xDCcf6L5xbHVgz1Tn8ALwTVvc2wM70=")
    ]
  },
  arugam_bay: {
    title: "Arugam Bay",
    subtitle: "World-renowned surf point & laid-back east coast",
    image: assetUrl("https://media.istockphoto.com/id/1352227900/photo/tropical-beach-in-sri-lanka-with-boats-from-above.jpg?s=612x612&w=0&k=20&c=XkgwoCnftLeJ0JbR6wer9HJ83GdF3EXwmJSdjh-hX5s="),
    rating: "4.8 (2.2k reviews)",
    bestTime: "2-3 Days",
    entryFeeText: "Free Entry",
    distance: "3 km",
    coords: { lat: 6.8404, lon: 81.8361 },
    about: "Arugam Bay is one of Sri Lanka's most popular beach and surfing destinations, famous for its beautiful golden beaches, world-class surf breakers, tropical landscapes and relaxed coastal atmosphere. Located on the southeastern coast of Sri Lanka, Arugam Bay attracts surfers and international travellers from around the world. Its warm ocean waters, palm-lined beaches and exciting outdoor activities make it a perfect destination for beach lovers, adventure seekers and nature enthusiasts. Beyond surfing, visitors can explore hidden coastal viewpoints, enjoy lagoon boat safaris, discover nearby wildlife reserves and experience the peaceful beauty of Sri Lanka's eastern coastline.",
    highlights: ["Main Point Surf Break", "Pottuvil Lagoon Safari", "Elephant Rock Viewpoint", "Vibrant Beach Culture"],
    thingsToDo: ["Surfing Lessons & Sessions", "Lagoon Boat Safari", "Sunset at Elephant Rock", "Beach Parties & Dining"],
    mapQuery: "Arugam Bay Sri Lanka",
    gallery: [
      assetUrl("https://media.istockphoto.com/id/157719727/photo/arugam-bay-sri-lanka.jpg?s=612x612&w=0&k=20&c=32QyzdN_VMKwesqI1Wo2wFdwLJ66FWUECA_ZKvwMaGs="),
      assetUrl("https://media.istockphoto.com/id/1131547061/photo/aerial-surfers-hikkaduwa-sri-lanka.jpg?s=612x612&w=0&k=20&c=yHODuCIPYW_bshQgxdsqTEtHmnlvh-BjDumsxllHuEc="),
      assetUrl("https://media.istockphoto.com/id/2297516102/photo/beautiful-sandy-beach-and-sea-surf-with-waves-sri-lanka.jpg?s=612x612&w=0&k=20&c=ZoN7ll5-38KNPFpR-D_MJ47elcs9bK1Fdr6YMb6hgMA="),
      assetUrl("https://media.istockphoto.com/id/2279163163/photo/sandy-beach-in-sri-lanka-360-panorama-vr.jpg?s=612x612&w=0&k=20&c=pdrr42zlRO40n7wqTezJKArkI8_ArKEOuUcDwjVEtNU="),
      assetUrl("https://media.istockphoto.com/id/186813991/photo/palm-tree-sunrise.jpg?s=612x612&w=0&k=20&c=xAFj39JCHD_TgCu0qnhuxX3YO65lAigoqlpUElEZ8tU="),
      assetUrl("https://media.istockphoto.com/id/157719760/photo/arugam-bay-sri-lanka.jpg?s=612x612&w=0&k=20&c=npYDremA_ASFka3l-qGOecNFWA2txZV5lyY5SElkOxY="),
      assetUrl("https://media.istockphoto.com/id/1352227920/photo/tropical-beach-in-sri-lanka-with-boats-from-above.jpg?s=612x612&w=0&k=20&c=-9KJgeHaCXnKREsxoeslp77Ni52tJKV8UASwUdazYaY="),
      assetUrl("https://media.istockphoto.com/id/157719012/photo/arugam-bay-sri-lanka.jpg?s=612x612&w=0&k=20&c=PdmOw0dFs7_9WbKkA8dbx9gZ1O1wG6PwpiyEVI-pBWY="),
      assetUrl("https://media.istockphoto.com/id/1131346555/photo/surfers-hikkaduwa-sri-lanka.jpg?s=612x612&w=0&k=20&c=yGXoJQVL7hFAI4hZG2weJHd8tScWKGkmm9nBjwRZq38="),
      assetUrl("https://media.istockphoto.com/id/1131551216/photo/aerial-surfers-hikkaduwa-sri-lanka.jpg?s=612x612&w=0&k=20&c=kNvksjupr9ePL582IgCqzY-moPjnVD5zQQKO4gjDTmU="),
      assetUrl("https://media.istockphoto.com/id/1131353472/photo/surfers-hikkaduwa-sri-lanka.jpg?s=612x612&w=0&k=20&c=c2KgIB2B0LacKqLU-i133bAKEUxucjYVcIJDfdNVnWE="),
      assetUrl("https://media.istockphoto.com/id/1318133747/photo/sunset-surfing.jpg?s=612x612&w=0&k=20&c=WGr_aZdjSSnLyB_qOW8Vzlk_QCrO4Bn3gg1h0pNR_eE=")
    ]
  }
};

function formatOsrmDuration(seconds) {
  const totalMinutes = Math.round(seconds / 60);
  if (totalMinutes < 60) {
    return `${totalMinutes} mins`;
  }
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return mins > 0 ? `${hours} hr ${mins} mins` : `${hours} hr`;
}

async function fetchOsrmTravelTime(origin, destinationCoords) {
  if (!destinationCoords) return null;
  const url = `https://router.project-osrm.org/route/v1/driving/${origin.lon},${origin.lat};${destinationCoords.lon},${destinationCoords.lat}?overview=false`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`OSRM request failed (${response.status})`);
  }
  const data = await response.json();
  const route = data?.routes?.[0];
  if (!route || typeof route.duration !== 'number') {
    return null;
  }
  return {
    durationText: formatOsrmDuration(route.duration),
    distanceKm: (route.distance / 1000).toFixed(1),
    fromLabel: origin.label || 'Current Location',
  };
}

export default function PlaceDetail() {
  const [searchParams] = useSearchParams();
  const [selectedImage, setSelectedImage] = useState(null);
  const [subscriberName, setSubscriberName] = useState('');
  const [subscriberEmail, setSubscriberEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);
  const [osrmTravelTime, setOsrmTravelTime] = useState('Calculating...');

  const placeKey = (searchParams.get("place") || "sigiriya").toLowerCase().replace(/\s+/g, "_");
  const place = placesData[placeKey] || placesData.sigiriya;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    const screenEl = document.querySelector('.screen');
    if (screenEl) {
      screenEl.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    let active = true;
    setOsrmTravelTime('Calculating...');

    const loadOsrmTravelTime = async (origin) => {
      try {
        const result = await fetchOsrmTravelTime(origin, place.coords);
        if (!active) return;
        if (result) {
          setOsrmTravelTime(`${result.durationText} (${result.distanceKm} km from ${result.fromLabel})`);
        } else {
          setOsrmTravelTime('Unavailable');
        }
      } catch {
        if (active) {
          setOsrmTravelTime('Unavailable');
        }
      }
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          loadOsrmTravelTime({
            lat: pos.coords.latitude,
            lon: pos.coords.longitude,
            label: 'Your Location',
          });
        },
        () => {
          loadOsrmTravelTime(DEFAULT_ORIGIN);
        },
        { timeout: 5000 }
      );
    } else {
      loadOsrmTravelTime(DEFAULT_ORIGIN);
    }

    return () => {
      active = false;
    };
  }, [placeKey, place.coords]);

  useEffect(() => {
    scrollToTop();
    recordActivity({
      action: 'Viewed Place',
      item: place.title,
      placeKey,
    });
  }, [placeKey, place.title]);

  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.mapQuery)}`;
  const embedMapUrl = `https://maps.google.com/maps?q=${encodeURIComponent(place.mapQuery)}&t=&z=13&ie=UTF8&iwloc=&output=embed`;

  const allOtherDestinations = Object.entries(placesData)
    .filter(([key]) => key !== placeKey)
    .map(([key, data]) => ({
      key,
      title: data.title,
      image: data.image,
      subtitle: data.subtitle
    }));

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
    <main className="screen place-detail-box-page">
      {/* Force sharp rectangular box corners and crystal-clear image without any blur/haze */}
      <style>{`
        .place-detail-box-page,
        .place-detail-box-page .loc-hero,
        .place-detail-box-page .loc-hero-overlay,
        .place-detail-box-page .loc-stats-bar,
        .place-detail-box-page .loc-section {
          border-radius: 0px !important;
          border-top-left-radius: 0px !important;
          border-top-right-radius: 0px !important;
          border-bottom-left-radius: 0px !important;
          border-bottom-right-radius: 0px !important;
        }
        .place-detail-box-page .loc-hero {
          filter: none !important;
          backdrop-filter: none !important;
          -webkit-backdrop-filter: none !important;
        }
        .place-detail-box-page .loc-hero::before,
        .place-detail-box-page .loc-hero::after {
          display: none !important;
          filter: none !important;
          backdrop-filter: none !important;
        }
        .place-detail-box-page .loc-hero-overlay {
          backdrop-filter: none !important;
          -webkit-backdrop-filter: none !important;
          filter: none !important;
          background: linear-gradient(to top, rgba(0, 0, 0, 0.72) 0%, rgba(0, 0, 0, 0.1) 50%, rgba(0, 0, 0, 0) 100%) !important;
        }
      `}</style>

      {/* Hero Header - Sharp rectangular box & crystal clear image */}
      <header
        className="loc-hero"
        style={{
          backgroundImage: `url('${place.image}')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          width: '100%',
          margin: 0
        }}
      >
        <div className="loc-hero-overlay" style={{ width: '100%' }}>
          <nav className="loc-top-nav">
            <Link to={-1} className="loc-icon-btn"><i className="fa-solid fa-arrow-left"></i></Link>
            <button className="loc-icon-btn" onClick={(e) => e.currentTarget.classList.toggle('saved')}><i className="fa-regular fa-heart"></i></button>
          </nav>
          <div className="loc-hero-content">
            <div className="loc-rating-badge"><i className="fa-solid fa-star"></i> <span>{place.rating}</span></div>
            <h1 className="loc-title-text">{place.title}</h1>
            <p className="loc-subtitle-text">{place.subtitle}</p>
          </div>
        </div>
      </header>

      <div className="loc-container" style={{ borderRadius: '0px' }}>
        <div className="loc-stats-bar">
          <div className="loc-stat-item"><i className="fa-regular fa-clock"></i><span>Best Time</span><strong>{place.bestTime}</strong></div>
          <div className="loc-stat-item"><i className="fa-solid fa-ticket"></i><span>Entry Fee</span><strong>{place.entryFeeText}</strong></div>
          <div className="loc-stat-item"><i className="fa-solid fa-location-dot"></i><span>From City</span><strong>{place.distance}</strong></div>
        </div>

        {/* 1. Destination Overview Card */}
        <section className="loc-section" style={{ background: '#fff', padding: '20px', marginBottom: '20px', boxShadow: '0 4px 12px rgba(0,0,0,0.04)' }}>
          <h2 className="loc-section-title" style={{ fontSize: '1.2rem', marginBottom: '10px' }}>Destination Overview</h2>
          <p style={{ fontSize: '13px', lineHeight: 1.6, color: '#4b5563' }}>{place.about}</p>
        </section>

        {/* Plan My Trip Button */}
        <div style={{ margin: '20px 0', textAlign: 'center' }}>
          <Link
            to={`/planner?destination=${placeKey}`}
            className="ai-action-btn"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '100%',
              padding: '14px',
              borderRadius: '0px',
              fontSize: '1rem',
              fontWeight: '600',
              textDecoration: 'none',
              background: '#0f172a',
              color: '#ffffff',
              boxShadow: '0 4px 14px rgba(0,0,0,0.1)'
            }}
          >
            <i className="fa-solid fa-route" style={{ marginRight: '8px' }}></i> Plan My Trip to {place.title}
          </Link>
        </div>

        {/* 2. Key Highlight Card */}
        <section className="loc-section" style={{ background: '#fff', padding: '20px', marginBottom: '20px', boxShadow: '0 4px 12px rgba(0,0,0,0.04)' }}>
          <h2 className="loc-section-title" style={{ fontSize: '1.2rem', marginBottom: '12px' }}>Key Highlights</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '10px' }}>
            {place.highlights.map((highlight, idx) => (
              <div key={idx} style={{ background: '#f8fafc', padding: '12px', borderRadius: '0px', border: '1px solid #e2e8f0', fontSize: '0.85rem', fontWeight: '500', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <i className="fa-solid fa-check-circle" style={{ color: '#D4AF37' }}></i>
                <span>{highlight}</span>
              </div>
            ))}
          </div>
        </section>

        {/* 6. Quick Information Card */}
        <section className="loc-section" style={{ background: '#fff', padding: '20px', marginBottom: '20px', boxShadow: '0 4px 12px rgba(0,0,0,0.04)' }}>
          <h2 className="loc-section-title" style={{ fontSize: '1.2rem', marginBottom: '12px' }}>Quick Information</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '0.85rem' }}>
            <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '0px' }}>
              <span style={{ color: '#64748b', display: 'block', fontSize: '0.75rem' }}>Recommended Duration</span>
              <strong style={{ color: '#0f172a' }}>{place.bestTime}</strong>
            </div>
            <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '0px' }}>
              <span style={{ color: '#64748b', display: 'block', fontSize: '0.75rem' }}>Approx. Entry Fee</span>
              <strong style={{ color: '#0f172a' }}>{place.entryFeeText}</strong>
            </div>
            <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '0px' }}>
              <span style={{ color: '#64748b', display: 'block', fontSize: '0.75rem' }}>Rating &amp; Reviews</span>
              <strong style={{ color: '#0f172a' }}>{place.rating}</strong>
            </div>
            <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '0px' }}>
              <span style={{ color: '#64748b', display: 'block', fontSize: '0.75rem' }}>Distance from Hub</span>
              <strong style={{ color: '#0f172a' }}>{place.distance}</strong>
            </div>
            <div style={{ gridColumn: '1 / -1', background: '#f8fafc', padding: '12px', borderRadius: '0px' }}>
              <span style={{ color: '#64748b', display: 'block', fontSize: '0.75rem' }}>OSRM Road Travel Time</span>
              <strong style={{ color: '#0f172a' }}>{osrmTravelTime}</strong>
            </div>
          </div>
        </section>

        {/* 3. Photo Gallery Card (10 Photos with Clickable Lightbox) */}
        <section className="loc-section" style={{ background: '#fff', padding: '20px', marginBottom: '20px', boxShadow: '0 4px 12px rgba(0,0,0,0.04)' }}>
          <h2 className="loc-section-title" style={{ fontSize: '1.2rem', marginBottom: '4px' }}>Photo Gallery</h2>
          <p style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '12px' }}>Click any photo to view full size</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }} className="gallery-grid">
            {place.gallery.map((photoUrl, idx) => (
              <div
                key={idx}
                onClick={() => setSelectedImage(photoUrl)}
                style={{
                  borderRadius: '0px',
                  overflow: 'hidden',
                  height: '110px',
                  cursor: 'pointer',
                  border: '1px solid #e2e8f0',
                  position: 'relative'
                }}
              >
                <img
                  src={photoUrl}
                  alt={`${place.title} ${idx + 1}`}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '0px' }}
                />
              </div>
            ))}
          </div>
        </section>

        {/* Lightbox Modal for Photo Zoom */}
        {selectedImage && (
          <div
            onClick={() => setSelectedImage(null)}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              width: '100vw',
              height: '100vh',
              background: 'rgba(0, 0, 0, 0.85)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 9999,
              padding: '20px'
            }}
          >
            <div style={{ position: 'relative', maxWidth: '90%', maxHeight: '90%' }} onClick={(e) => e.stopPropagation()}>
              <span
                onClick={() => setSelectedImage(null)}
                style={{
                  position: 'absolute',
                  top: '-40px',
                  right: '0',
                  color: '#fff',
                  fontSize: '2rem',
                  cursor: 'pointer',
                  fontWeight: 'bold'
                }}
              >
                &times;
              </span>
              <img
                src={selectedImage}
                alt="Enlarged View"
                style={{ width: '100%', maxHeight: '80vh', objectFit: 'contain', borderRadius: '0px', boxShadow: '0 8px 24px rgba(0,0,0,0.5)' }}
              />
            </div>
          </div>
        )}

        {/* 4. Top Things to Do Card */}
        <section className="loc-section" style={{ background: '#fff', padding: '20px', marginBottom: '20px', boxShadow: '0 4px 12px rgba(0,0,0,0.04)' }}>
          <h2 className="loc-section-title" style={{ fontSize: '1.2rem', marginBottom: '12px' }}>Top Things to Do</h2>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {place.thingsToDo.map((thing, idx) => (
              <li key={idx} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem', color: '#334155', background: '#f8fafc', padding: '10px 14px', borderRadius: '0px' }}>
                <i className="fa-solid fa-compass" style={{ color: '#0f172a' }}></i>
                <span>{thing}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* 5. Location Card (Live Embedded Map & Directions Link) */}
        <section className="loc-section" style={{ background: '#fff', padding: '20px', marginBottom: '20px', boxShadow: '0 4px 12px rgba(0,0,0,0.04)' }}>
          <h2 className="loc-section-title" style={{ fontSize: '1.2rem', marginBottom: '12px' }}>Location &amp; Map</h2>
          <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '12px' }}>View the interactive map below or click the button to open Google Maps for turn-by-turn directions.</p>

          <div style={{ width: '100%', height: '220px', borderRadius: '0px', overflow: 'hidden', border: '1px solid #e2e8f0', marginBottom: '12px' }}>
            <iframe
              title={`${place.title} Map`}
              src={embedMapUrl}
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            ></iframe>
          </div>

          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', background: '#0f172a', color: '#fff', padding: '12px', borderRadius: '0px', textDecoration: 'none', fontSize: '0.9rem', fontWeight: '600' }}
          >
            <i className="fa-solid fa-map-location-dot" style={{ color: '#D4AF37' }}></i> Open in Google Maps
          </a>
        </section>

        {/* 7. Other Destinations Card (Shows ALL other destinations) */}
        <section className="loc-section" style={{ background: '#fff', padding: '20px', marginBottom: '30px', boxShadow: '0 4px 12px rgba(0,0,0,0.04)' }}>
          <h2 className="loc-section-title" style={{ fontSize: '1.2rem', marginBottom: '12px' }}>Other Destinations</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
            {allOtherDestinations.map((dest) => (
              <Link
                key={dest.key}
                to={`/place-detail?place=${dest.key}`}
                onClick={scrollToTop}
                style={{ textDecoration: 'none', background: '#f8fafc', borderRadius: '0px', overflow: 'hidden', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column' }}
              >
                <img src={dest.image} alt={dest.title} style={{ width: '100%', height: '95px', objectFit: 'cover', borderRadius: '0px' }} />
                <div style={{ padding: '10px' }}>
                  <div style={{ fontSize: '0.92rem', fontWeight: '600', color: '#0f172a', marginBottom: '3px' }}>{dest.title}</div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b', display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {dest.subtitle}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>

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