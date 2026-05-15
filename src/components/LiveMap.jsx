import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

delete L.Icon.Default.prototype._getIconUrl

L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

function ChangeMapView({ center }) {
    const map = useMap()
    map.setView(center, 14)
    return null
}

export default function LiveMap({ location, nearbyEvents, city, S }) {
    if (!location) {
        return (
            <div
                style={{
                    height: 420,
                    borderRadius: 18,
                    background: S.surf,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: `2px dashed ${S.border}`,
                    gap: 16,
                }}
            >
                <div
                    className="nunito"
                    style={{
                        fontSize: 20,
                        fontWeight: 800,
                        color: S.text,
                    }}
                >
                    Enable Location
                </div>

                <div
                    style={{
                        color: S.muted,
                        fontSize: 14,
                        textAlign: 'center',
                        maxWidth: 280,
                    }}
                >
                    Allow location access to discover events near you on a real map!
                </div>
            </div>
        )
    }

    const position = [location.lat, location.lng]

    const userIcon = L.divIcon({
        className: '',
        html: `
      <div
        style="
          width:20px;
          height:20px;
          background:${S.rose};
          border:3px solid white;
          border-radius:50%;
          box-shadow:0 0 12px ${S.rose};
        "
      />
    `,
        iconSize: [20, 20],
        iconAnchor: [10, 10],
    })

    const createEventIcon = (type) =>
        L.divIcon({
            className: '',
            html: `
        <div
          style="
            width:36px;
            height:36px;
            border-radius:50%;
            background:${type === 'tech' ? '#7C3AED' : '#FF6B00'};
            border:2px solid white;
            box-shadow:0 4px 12px rgba(0,0,0,0.25);
          "
        />
      `,
            iconSize: [36, 36],
            iconAnchor: [18, 18],
        })

    return (
        <MapContainer
            center={position}
            zoom={14}
            scrollWheelZoom={false}
            style={{
                height: 420,
                borderRadius: 18,
                overflow: 'hidden',
                border: `2px solid ${S.border}`,
                boxShadow: `0 8px 32px ${S.violet}22`,
            }}
        >
            <ChangeMapView center={position} />

            <TileLayer
                attribution='&copy; OpenStreetMap contributors'
                url={
                    S.isDark
                        ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
                        : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
                }
            />

            {/* User Location */}
            <Marker position={position} icon={userIcon}>
                <Popup>You are here</Popup>
            </Marker>

            {/* Nearby Events */}
            {nearbyEvents?.map((ev, idx) => (
                <Marker
                    key={idx}
                    position={[ev.lat, ev.lng]}
                    icon={createEventIcon(ev.type)}
                >
                    <Popup>
                        <div
                            style={{
                                fontFamily: 'Space Grotesk, sans-serif',
                                padding: 4,
                                minWidth: 180,
                            }}
                        >
                            <strong>{ev.title}</strong>

                            <div
                                style={{
                                    fontSize: 12,
                                    color: '#666',
                                    marginTop: 4,
                                }}
                            >
                                {ev.date} · {ev.distance}km away
                            </div>

                            <div
                                style={{
                                    fontSize: 12,
                                    fontWeight: 700,
                                    marginTop: 6,
                                    color:
                                        ev.type === 'tech'
                                            ? '#7C3AED'
                                            : '#FF6B00',
                                }}
                            >
                                {ev.price === 0
                                    ? 'FREE'
                                    : `₹${ev.price}`}
                            </div>
                        </div>
                    </Popup>
                </Marker>
            ))}
        </MapContainer>
    )
}