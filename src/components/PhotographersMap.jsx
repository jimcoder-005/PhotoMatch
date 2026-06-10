import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet'
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'

const creatorMarkerIcon = new L.Icon({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
})

function PhotographersMap({ creators }) {
  const mapCreators = creators.filter(
    (creator) => Number.isFinite(creator.lat) && Number.isFinite(creator.lng),
  )

  if (mapCreators.length === 0) {
    return null
  }

  const center = [
    mapCreators.reduce((total, creator) => total + creator.lat, 0) / mapCreators.length,
    mapCreators.reduce((total, creator) => total + creator.lng, 0) / mapCreators.length,
  ]

  return (
    <section className="mt-8 overflow-hidden rounded-[2.3rem] border border-[color:var(--color-stroke)] bg-white/75 shadow-[0_20px_60px_rgba(73,56,37,0.08)]">
      <div className="border-b border-[color:var(--color-stroke)] px-6 py-5 sm:px-8">
        <h2 className="font-display text-4xl leading-none text-ink">Top Matches On The Map</h2>
        <p className="mt-3 text-sm leading-7 text-soft-ink sm:text-base">
          Explore where your top matched photographers and videographers are based before sending an enquiry.
        </p>
      </div>

      <div className="h-[22rem] w-full sm:h-[28rem]">
        <MapContainer center={center} zoom={10} scrollWheelZoom className="h-full w-full">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {mapCreators.map((creator) => (
            <Marker
              key={creator.id}
              position={[creator.lat, creator.lng]}
              icon={creatorMarkerIcon}
            >
              <Popup>
                <div className="min-w-44">
                  <p className="font-semibold text-ink">{creator.name}</p>
                  <p className="mt-1 text-sm text-soft-ink">{creator.location}</p>
                  <p className="mt-2 text-sm text-soft-ink">{creator.serviceType}</p>
                  <p className="mt-2 text-sm font-semibold text-ink">
                    Starting from S$ {creator.startingPrice.toLocaleString()}
                  </p>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </section>
  )
}

export default PhotographersMap
