const statusOptions = ['New', 'Contacted', 'Confirmed', 'Completed', 'Cancelled']

function EnquiryTable({ enquiries, onStatusChange, updatingId }) {
  return (
    <div className="overflow-hidden rounded-[2rem] border border-[color:var(--color-stroke)] bg-white shadow-[0_20px_60px_rgba(73,56,37,0.08)]">
      <div className="overflow-x-auto">
        <table className="min-w-full text-left">
          <thead className="bg-sand/80 text-xs uppercase tracking-[0.25em] text-soft-ink">
            <tr>
              <th className="px-5 py-4">Client</th>
              <th className="px-5 py-4">Event</th>
              <th className="px-5 py-4">Recommendation</th>
              <th className="px-5 py-4">Date</th>
              <th className="px-5 py-4">Status</th>
            </tr>
          </thead>
          <tbody>
            {enquiries.map((enquiry) => (
              <tr key={enquiry.id} className="border-t border-[color:var(--color-stroke)] align-top">
                <td className="px-5 py-5">
                  <p className="font-semibold text-ink">{enquiry.name}</p>
                  <p className="mt-1 text-sm text-soft-ink">{enquiry.email}</p>
                  <p className="mt-1 text-sm text-soft-ink">{enquiry.phone}</p>
                </td>
                <td className="px-5 py-5 text-sm leading-7 text-soft-ink">
                  <p>{enquiry.event_type}</p>
                  <p>{enquiry.location}</p>
                  <p>{enquiry.hours_needed} hours</p>
                </td>
                <td className="px-5 py-5">
                  <span className="rounded-full bg-sand px-4 py-2 text-sm font-semibold text-ink">
                    {enquiry.recommended_package}
                  </span>
                </td>
                <td className="px-5 py-5 text-sm text-soft-ink">{enquiry.event_date}</td>
                <td className="px-5 py-5">
                  <select
                    value={enquiry.status}
                    onChange={(event) => onStatusChange(enquiry.id, event.target.value)}
                    disabled={updatingId === enquiry.id}
                    className="w-full rounded-full border border-[color:var(--color-stroke)] bg-white px-4 py-2 text-sm text-ink outline-none"
                  >
                    {statusOptions.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default EnquiryTable
