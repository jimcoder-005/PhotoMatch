# PhotoMatch

A beginner-friendly React + Vite + Tailwind CSS project for a photographer. It includes:

- Landing page with hero, portfolio preview, services, packages, testimonials, FAQ, and CTA
- Portfolio page with Weddings, ROM, Portraits, Events, and Lifestyle categories
- Smart booking quiz with package recommendation logic
- Supabase enquiry submission to `booking_enquiries`
- Thank-you page with a WhatsApp follow-up link
- Simple admin dashboard for viewing and updating enquiry statuses

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create an environment file:

   ```bash
   cp .env.example .env
   ```

3. Add your Supabase values to `.env`:

   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

4. Start the app:

   ```bash
   npm run dev
   ```

## Suggested Supabase table

Create a table named `booking_enquiries` with columns that match the form payload:

- `id` (uuid, primary key)
- `created_at` (timestamp, default now())
- `event_type` (text)
- `event_date` (date or text)
- `location` (text)
- `budget` (numeric or integer)
- `hours_needed` (numeric or integer)
- `preferred_style` (text)
- `recommended_package` (text)
- `name` (text)
- `phone` (text)
- `email` (text)
- `message` (text)
- `status` (text)
