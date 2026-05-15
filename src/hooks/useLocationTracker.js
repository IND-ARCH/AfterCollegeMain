import { useCallback, useState } from "react";

function generateNearbyEvents(lat, lng, city) {
  const templates = [
    { title: `${city} Tech Summit`, type: "tech", category: "tech", subCategory: "Hackathon", tags: ["React", "AI", "Cloud"], desc: "The biggest tech meetup with workshops and networking." },
    { title: "Cultural Vibes Fest", type: "cultural", category: "cultural", subCategory: "Dance", tags: ["Dance", "Music", "Art"], desc: "Celebrate local culture with performances, food stalls, and art." },
    { title: "Hackathon Nexus", type: "tech", category: "tech", subCategory: "Programming", tags: ["Hackathon", "OpenSource", "24hr"], desc: "24-hour hackathon with amazing prizes and mentors." },
    { title: `${city} Music Night`, type: "cultural", category: "cultural", subCategory: "Music", tags: ["Live", "Indie", "Fusion"], desc: "An electric night of live performances from local bands." },
    { title: "ML & Data Summit", type: "tech", category: "tech", subCategory: "AI / ML", tags: ["ML", "Python", "Data"], desc: "Explore machine learning frontiers with industry experts." },
    { title: "Robotics Expo", type: "tech", category: "tech", subCategory: "Robotics", tags: ["Robots", "IoT", "Hardware"], desc: "Explore AI demos, maker projects, and robotics." },
  ];

  return templates.map((t, i) => ({
    id: i + 100, ...t,
    host: `${city} Events`, hostEmail: `host${i}@aftercollege.in`,
    date: new Date(Date.now() + (i + 1) * 7 * 86400000).toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
    price: [0, 99, 149, 249, 299, 399][i % 6],
    registered: Math.floor(50 + Math.random() * 400),
    capacity: [150, 500, 300, 800, 250, 1000][i % 6],
    crowd: ["low", "medium", "high", "medium", "low", "high"][i % 6],
    lat: lat + (Math.random() - 0.5) * 0.05, lng: lng + (Math.random() - 0.5) * 0.05,
    distance: (0.3 + Math.random() * 4.7).toFixed(1),
    images: [], description: t.desc,
  }));
}


export default function useLocationTracker() {
  const [location, setLocation] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [nearbyEvents, setNearbyEvents] = useState([]);
  const [city, setCity] = useState(null);
  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) { setError("Geolocation not supported."); return; }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const { latitude, longitude } = pos.coords;
      setLocation({ lat: latitude, lng: longitude });
      setLoading(false);
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`);
        const data = await res.json();
        const c = data.address?.city || data.address?.town || data.address?.state || "Your City";
        setCity(c);
        setNearbyEvents(generateNearbyEvents(latitude, longitude, c));
      } catch { setCity("Your City"); setNearbyEvents(generateNearbyEvents(latitude, longitude, "Your City")); }
    }, (err) => {

      setLoading(false);
      if (err.code === 1) setError("Location access denied.");
      else if (err.code === 2) setError("Location unavailable.");
      else setError("Location request timed out.");
    }, { timeout: 10000, enableHighAccuracy: true });
  }, []);
  return { location, error, loading, city, nearbyEvents, requestLocation };
}
