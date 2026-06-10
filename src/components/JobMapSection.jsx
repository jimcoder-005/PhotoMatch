import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet'

export function createClientMarkerIcon(imageUrl) {
  return L.divIcon({
    className: 'job-avatar-marker',
    html: `
      <div style="position: relative; width: 56px; height: 72px; display: flex; align-items: flex-start; justify-content: center;">
        <div style="width: 48px; height: 48px; border-radius: 9999px; overflow: hidden; border: 3px solid #fffdf9; box-shadow: 0 10px 24px rgba(43, 36, 31, 0.25); background: #e8dfd1;">
          <img src="${imageUrl}" alt="Client profile" style="width: 100%; height: 100%; object-fit: cover; display: block;" />
        </div>
        <div style="position: absolute; bottom: 0; left: 50%; width: 18px; height: 18px; background: #5a6a4f; border: 3px solid #fffdf9; border-radius: 9999px; transform: translateX(-50%);"></div>
      </div>
    `,
    iconSize: [56, 72],
    iconAnchor: [28, 66],
    popupAnchor: [0, -56],
  })
}

function JobMapSection({ jobs, onMoreDetails, onEnlargeMap }) {
  if (!jobs.length) {
    return null
  }

  const center = [
    jobs.reduce((total, job) => total + job.latitude, 0) / jobs.length,
    jobs.reduce((total, job) => total + job.longitude, 0) / jobs.length,
  ]

  return (
    <section id="jobs-map" className="mt-14 rounded-[2.4rem] border border-[color:var(--color-stroke)] bg-white/78 p-6 shadow-[0_20px_60px_rgba(73,56,37,0.08)] sm:p-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.26em] text-gold">Find Photography Requests Near You</p>
          <h2 className="mt-4 font-display text-5xl leading-none text-ink">Find Photography Requests Near You</h2>
          <p className="mt-4 text-base leading-8 text-soft-ink">
            Explore client requests on the map and enlarge it to see nearby opportunities.
          </p>
        </div>

        <button
          type="button"
          onClick={onEnlargeMap}
          className="rounded-full bg-olive px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#46523f]"
        >
          Enlarge Map
        </button>
      </div>

      <div className="mt-8 h-[22rem] overflow-hidden rounded-[2rem] border border-[color:var(--color-stroke)] sm:h-[28rem]">
        <MapContainer center={center} zoom={11} scrollWheelZoom className="h-full w-full">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {jobs.map((job) => (
            <Marker
              key={job.id}
              position={[job.latitude, job.longitude]}
              icon={createClientMarkerIcon(job.clientImageUrl)}
            >
              <Popup>
                <div className="min-w-52">
                  <div className="flex items-center gap-3">
                    <img
                      src={job.clientImageUrl}
                      alt={job.clientName}
                      className="h-11 w-11 rounded-full object-cover"
                    />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold">Client Request</p>
                      <p className="mt-1 font-semibold text-ink">{job.clientName}</p>
                    </div>
                  </div>
                  <p className="mt-3 font-semibold text-ink">{job.title}</p>
                  <p className="mt-1 text-sm text-soft-ink">{job.locationName}</p>
                  <p className="mt-2 text-sm font-semibold text-ink">S${job.budgetMin} - S${job.budgetMax}</p>
                  <button
                    type="button"
                    onClick={() => onMoreDetails(job)}
                    className="mt-3 rounded-full bg-olive px-4 py-2 text-xs font-semibold text-white"
                  >
                    Learn More
                  </button>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </section>
  )
}

export default JobMapSection
