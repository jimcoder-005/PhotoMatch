import { useEffect, useState } from 'react'
import EnquiryTable from '../components/EnquiryTable'
import SectionHeading from '../components/SectionHeading'
import usePageTitle from '../hooks/usePageTitle'
import { fetchBookingEnquiries, updateEnquiryStatus } from '../lib/enquiries'
import { hasSupabaseCredentials } from '../lib/supabase'

function AdminPage() {
  usePageTitle('Admin Dashboard | PhotoMatch')
  const [enquiries, setEnquiries] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)

  useEffect(() => {
    async function loadEnquiries() {
      if (!hasSupabaseCredentials) {
        setLoading(false)
        return
      }

      try {
        const data = await fetchBookingEnquiries()
        setEnquiries(data)
      } catch (loadError) {
        setError(loadError.message || 'Unable to load enquiries.')
      } finally {
        setLoading(false)
      }
    }

    loadEnquiries()
  }, [])

  async function handleStatusChange(id, status) {
    setUpdatingId(id)
    setError('')

    try {
      const updatedEnquiry = await updateEnquiryStatus(id, status)
      setEnquiries((current) =>
        current.map((enquiry) => (enquiry.id === id ? updatedEnquiry : enquiry)),
      )
    } catch (updateError) {
      setError(updateError.message || 'Unable to update the enquiry status.')
    } finally {
      setUpdatingId(null)
    }
  }

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#fffaf4_0%,#f3eadf_100%)]">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
        <SectionHeading
          eyebrow="Admin Dashboard"
          title="A simple enquiry board backed by Supabase."
          description="This page lists booking enquiries and lets you move each one through a small set of status updates."
        />

        {!hasSupabaseCredentials ? (
          <div className="mt-10 rounded-[2rem] border border-[#d7c1a0] bg-[#fff5e8] p-6 text-sm leading-7 text-[#7a5530]">
            Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> to
            connect the dashboard to your <code>booking_enquiries</code> table.
          </div>
        ) : null}

        {error ? (
          <div className="mt-10 rounded-[2rem] border border-[#d7b2a2] bg-[#fff0eb] p-6 text-sm leading-7 text-[#8a4d36]">
            {error}
          </div>
        ) : null}

        {loading ? (
          <div className="mt-10 rounded-[2rem] border border-[color:var(--color-stroke)] bg-white/80 p-6 text-soft-ink shadow-[0_20px_60px_rgba(73,56,37,0.08)]">
            Loading enquiries...
          </div>
        ) : null}

        {!loading && hasSupabaseCredentials && enquiries.length === 0 ? (
          <div className="mt-10 rounded-[2rem] border border-[color:var(--color-stroke)] bg-white/80 p-6 text-soft-ink shadow-[0_20px_60px_rgba(73,56,37,0.08)]">
            No enquiries yet. Submit one through Smart Match to see it here.
          </div>
        ) : null}

        {!loading && enquiries.length > 0 ? (
          <div className="mt-10">
            <EnquiryTable
              enquiries={enquiries}
              onStatusChange={handleStatusChange}
              updatingId={updatingId}
            />
          </div>
        ) : null}
      </div>
    </div>
  )
}

export default AdminPage
