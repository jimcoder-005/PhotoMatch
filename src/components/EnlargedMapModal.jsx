import { useEffect } from 'react'
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet'
import { createClientMarkerIcon } from './JobMapSection'

function EnlargedMapModal({ jobs, onMoreDetails, onClose }) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow

    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [])

  if (!jobs.length) {
    return null
  }

  const center = getCenter(jobs)

  return (
    <div className="fixed inset-0 z-[90] bg-[#f7f1e8]" onClick={onClose}>
      <div className="absolute inset-0" onClick={(event) => event.stopPropagation()}>
        <MapContainer center={center} zoom={11} scrollWheelZoom className="h-screen w-screen" style={{ height: '100vh', width: '100vw' }}>
          <MapResizer />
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
                <div className="min-w-56">
                  <div className="flex items-center gap-3">
                    <img
                      src={job.clientImageUrl}
                      alt={job.clientName}
                      className="h-12 w-12 rounded-full object-cover"
                    />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold">Client Request</p>
                      <p className="mt-1 font-semibold text-ink">{job.clientName}</p>
                    </div>
                  </div>
                  <p className="mt-3 font-semibold text-ink">{job.title}</p>
                  <p className="mt-1 text-sm text-soft-ink">{job.locationName}</p>
                  <p className="mt-2 text-sm text-soft-ink">{job.summary}</p>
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

        <div className="pointer-events-none absolute inset-x-0 top-0 p-4 sm:p-6">
          <div className="pointer-events-auto mx-auto flex max-w-6xl flex-col gap-4 rounded-[2rem] border border-[color:var(--color-stroke)] bg-[#fffdf9]/95 p-5 shadow-[0_30px_80px_rgba(43,36,31,0.2)] backdrop-blur sm:flex-row sm:items-start sm:justify-between sm:p-6">
            <div className="pr-10">
              <h2 className="font-display text-3xl text-ink sm:text-4xl">Photography Requests Map</h2>
              <p className="mt-2 text-sm text-soft-ink">
                Approximate areas only. Exact addresses stay private until an offer is accepted.
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full border border-[color:var(--color-stroke)] bg-white text-lg text-ink sm:static"
              aria-label="Close enlarged map"
            >
              ×
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function MapResizer() {
  const map = useMap()

  useEffect(() => {
    const timer = window.setTimeout(() => {
      map.invalidateSize()
    }, 0)

    return () => window.clearTimeout(timer)
  }, [map])

  return null
}

function getCenter(jobs) {
  return [
    jobs.reduce((total, job) => total + job.latitude, 0) / jobs.length,
    jobs.reduce((total, job) => total + job.longitude, 0) / jobs.length,
  ]
}

export default EnlargedMapModal
