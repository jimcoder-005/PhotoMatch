function JobFilters({
  searchValue,
  onSearchChange,
  typeValue,
  onTypeChange,
  budgetValue,
  onBudgetChange,
  statusValue,
  onStatusChange,
  dateValue,
  onDateChange,
  typeOptions,
  budgetOptions,
  statusOptions,
}) {
  return (
    <section className="mt-10 rounded-[2.3rem] border border-[color:var(--color-stroke)] bg-white/72 p-6 shadow-[0_20px_60px_rgba(73,56,37,0.08)] sm:p-8">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <FilterField label="Search">
          <input
            type="text"
            value={searchValue}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search by title, type, or location"
            className={inputClassName}
          />
        </FilterField>

        <FilterField label="Photography Type">
          <select value={typeValue} onChange={(event) => onTypeChange(event.target.value)} className={inputClassName}>
            {typeOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </FilterField>

        <FilterField label="Budget Range">
          <select value={budgetValue} onChange={(event) => onBudgetChange(event.target.value)} className={inputClassName}>
            {budgetOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </FilterField>

        <FilterField label="Status">
          <select value={statusValue} onChange={(event) => onStatusChange(event.target.value)} className={inputClassName}>
            {statusOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </FilterField>

        <FilterField label="Shoot Date">
          <input type="date" value={dateValue} onChange={(event) => onDateChange(event.target.value)} className={inputClassName} />
        </FilterField>
      </div>
    </section>
  )
}

function FilterField({ label, children }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-soft-ink">{label}</span>
      {children}
    </label>
  )
}

const inputClassName =
  'w-full rounded-full border border-[color:var(--color-stroke)] bg-[#fffdf9] px-4 py-3 text-sm text-ink outline-none transition focus:border-gold'

export default JobFilters
