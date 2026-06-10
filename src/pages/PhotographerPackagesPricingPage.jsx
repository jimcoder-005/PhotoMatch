import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import usePageTitle from '../hooks/usePageTitle'

const categoryOptions = [
  'Wedding',
  'Portrait',
  'Event',
  'Graduation',
  'Family',
  'Product',
  'Food',
  'Fashion',
  'Corporate',
  'Travel',
  'Lifestyle',
  'Maternity',
  'Newborn',
  'Real Estate',
]

const packageTemplates = [
  {
    id: 'portrait-session',
    label: 'Portrait Session Package',
    values: {
      packageName: 'Portrait Session',
      description: 'A polished portrait session for individuals, couples, or personal branding clients.',
      category: 'Portrait',
      packagePrice: '350',
      depositRequired: true,
      depositAmount: '30%',
      shootDuration: '2 hours',
      numberOfPhotographers: '1',
      numberOfLocations: '1',
      editedPhotos: '40',
      rawPhotosIncluded: false,
      onlineGalleryIncluded: true,
      photoAlbumIncluded: false,
      videoHighlightIncluded: false,
      deliveryTimeframe: '7 days',
      isVisible: true,
      isRecommended: false,
    },
  },
  {
    id: 'wedding-basic',
    label: 'Wedding Basic Package',
    values: {
      packageName: 'Wedding Basic',
      description: 'Essential ceremony coverage with the key moments documented beautifully.',
      category: 'Wedding',
      packagePrice: '900',
      depositRequired: true,
      depositAmount: '20%',
      shootDuration: '4 hours',
      numberOfPhotographers: '1',
      numberOfLocations: '2',
      editedPhotos: '120',
      rawPhotosIncluded: false,
      onlineGalleryIncluded: true,
      photoAlbumIncluded: false,
      videoHighlightIncluded: false,
      deliveryTimeframe: '14 days',
      isVisible: true,
      isRecommended: false,
    },
  },
  {
    id: 'wedding-premium',
    label: 'Wedding Premium Package',
    values: {
      packageName: 'Wedding Premium',
      description: 'Full-day wedding storytelling with a premium gallery and keepsake options.',
      category: 'Wedding',
      packagePrice: '1800',
      depositRequired: true,
      depositAmount: '25%',
      shootDuration: 'Full day',
      numberOfPhotographers: '2',
      numberOfLocations: '3',
      editedPhotos: '250',
      rawPhotosIncluded: false,
      onlineGalleryIncluded: true,
      photoAlbumIncluded: true,
      videoHighlightIncluded: true,
      deliveryTimeframe: '30 days',
      isVisible: true,
      isRecommended: true,
    },
  },
  {
    id: 'event-coverage',
    label: 'Event Coverage Package',
    values: {
      packageName: 'Event Coverage',
      description: 'Flexible coverage for launches, social events, and milestone celebrations.',
      category: 'Event',
      packagePrice: '600',
      depositRequired: false,
      depositAmount: '',
      shootDuration: '4 hours',
      numberOfPhotographers: '1',
      numberOfLocations: '1',
      editedPhotos: '100',
      rawPhotosIncluded: false,
      onlineGalleryIncluded: true,
      photoAlbumIncluded: false,
      videoHighlightIncluded: false,
      deliveryTimeframe: '10 days',
      isVisible: true,
      isRecommended: false,
    },
  },
  {
    id: 'product-photography',
    label: 'Product Photography Package',
    values: {
      packageName: 'Product Photography',
      description: 'Clean product visuals for ecommerce, campaigns, and social launches.',
      category: 'Product',
      packagePrice: '450',
      depositRequired: true,
      depositAmount: '50%',
      shootDuration: '3 hours',
      numberOfPhotographers: '1',
      numberOfLocations: '1',
      editedPhotos: '35',
      rawPhotosIncluded: false,
      onlineGalleryIncluded: true,
      photoAlbumIncluded: false,
      videoHighlightIncluded: false,
      deliveryTimeframe: '7 days',
      isVisible: true,
      isRecommended: false,
    },
  },
]

function PhotographerPackagesPricingPage() {
  usePageTitle('Packages & Pricing | PhotoMatch')
  const { currentUser, updatePhotographerPackages } = useAuth()
  const [packages, setPackages] = useState(currentUser?.photographerPackages || [])
  const [isEditorOpen, setIsEditorOpen] = useState(false)
  const [editingPackageId, setEditingPackageId] = useState('')
  const [form, setForm] = useState(createEmptyPackageForm())
  const [validationErrors, setValidationErrors] = useState({})
  const [saveMessage, setSaveMessage] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    setPackages((currentUser?.photographerPackages || []).map(normalizePackagePricing))
  }, [currentUser?.photographerPackages])

  if (!currentUser) {
    return (
      <AccessMessage
        title="Log in to manage packages"
        description="Create or access your photographer account to manage service packages and pricing."
        primaryHref="/login?redirect=%2Fphotographer%2Fpackages-pricing"
        primaryLabel="Log In"
        secondaryHref="/signup?redirect=%2Fphotographer%2Fpackages-pricing"
        secondaryLabel="Create Photographer Account"
      />
    )
  }

  if (currentUser.role !== 'photographer') {
    return (
      <AccessMessage
        title="This page is for photographer accounts"
        description="Client accounts should continue in the client dashboard instead."
        primaryHref="/dashboard"
        primaryLabel="Go to Client Dashboard"
      />
    )
  }

  const sortedPackages = [...packages].sort((first, second) => (first.displayOrder || 0) - (second.displayOrder || 0))
  const previewPackages = sortedPackages.filter((item) => item.isVisible)
  const previewPackage = form.packageName || form.description ? form : previewPackages[0] || null

  function openNewPackage() {
    setEditingPackageId('')
    setForm(createEmptyPackageForm(getNextDisplayOrder(packages)))
    setValidationErrors({})
    setSaveMessage('')
    setIsEditorOpen(true)
  }

  function openEditPackage(packageItem) {
    setEditingPackageId(packageItem.id)
    setForm(createFormFromPackage(packageItem))
    setValidationErrors({})
    setSaveMessage('')
    setIsEditorOpen(true)
  }

  function closeEditor() {
    setIsEditorOpen(false)
    setEditingPackageId('')
    setForm(createEmptyPackageForm(getNextDisplayOrder(packages)))
    setValidationErrors({})
  }

  function updateField(name, value) {
    setForm((current) => ({
      ...current,
      [name]: value,
    }))
    setSaveMessage('')
    setValidationErrors((current) => ({
      ...current,
      [name]: '',
    }))
  }

  function applyTemplate(templateId) {
    const template = packageTemplates.find((item) => item.id === templateId)

    if (!template) {
      return
    }

    setForm((current) => ({
      ...createEmptyPackageForm(current.displayOrder || getNextDisplayOrder(packages)),
      ...template.values,
      displayOrder: current.displayOrder || getNextDisplayOrder(packages),
    }))
  }

  function movePackage(packageId, direction) {
    const ordered = [...sortedPackages]
    const currentIndex = ordered.findIndex((item) => item.id === packageId)
    const targetIndex = currentIndex + direction

    if (currentIndex === -1 || targetIndex < 0 || targetIndex >= ordered.length) {
      return
    }

    const nextPackages = [...ordered]
    const [movedPackage] = nextPackages.splice(currentIndex, 1)
    nextPackages.splice(targetIndex, 0, movedPackage)

    const reorderedPackages = nextPackages.map((item, index) => ({
      ...item,
      displayOrder: index + 1,
      updatedAt: new Date().toISOString(),
    }))

    setPackages(reorderedPackages)
    updatePhotographerPackages(reorderedPackages)
  }

  function deletePackage(packageId) {
    const nextPackages = packages.filter((item) => item.id !== packageId)
      .map((item, index) => ({
        ...item,
        displayOrder: index + 1,
      }))
    setPackages(nextPackages)
    updatePhotographerPackages(nextPackages)
    setSaveMessage('Package deleted successfully.')

    if (editingPackageId === packageId) {
      closeEditor()
    }
  }

  function duplicatePackage(packageItem) {
    const duplicatedPackage = {
      ...normalizePackagePricing(packageItem),
      id: `package-${Date.now()}`,
      packageName: `${packageItem.packageName} Copy`,
      displayOrder: packages.length + 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    const nextPackages = [...packages, duplicatedPackage]
    setPackages(nextPackages)
    updatePhotographerPackages(nextPackages)
    setSaveMessage('Package duplicated successfully.')
  }

  function handleSavePackage() {
    const nextErrors = validatePackageForm(form)
    setValidationErrors(nextErrors)

    if (Object.values(nextErrors).some(Boolean)) {
      setSaveMessage('Please complete the required package fields.')
      return
    }

    setIsSaving(true)

    const normalizedPackage = {
      id: editingPackageId || `package-${Date.now()}`,
      photographerId: currentUser.id,
      packageName: form.packageName.trim(),
      description: form.description.trim(),
      category: form.category,
      packagePrice: toNumberOrBlank(form.packagePrice),
      depositRequired: Boolean(form.depositRequired),
      depositAmount: form.depositAmount.trim(),
      shootDuration: form.shootDuration.trim(),
      numberOfPhotographers: form.numberOfPhotographers.trim(),
      numberOfLocations: form.numberOfLocations.trim(),
      editedPhotos: form.editedPhotos.trim(),
      rawPhotosIncluded: Boolean(form.rawPhotosIncluded),
      onlineGalleryIncluded: Boolean(form.onlineGalleryIncluded),
      photoAlbumIncluded: Boolean(form.photoAlbumIncluded),
      videoHighlightIncluded: Boolean(form.videoHighlightIncluded),
      deliveryTimeframe: form.deliveryTimeframe.trim(),
      isVisible: Boolean(form.isVisible),
      isRecommended: Boolean(form.isRecommended),
      displayOrder: Number(form.displayOrder) || getNextDisplayOrder(packages),
      createdAt: editingPackageId
        ? packages.find((item) => item.id === editingPackageId)?.createdAt || new Date().toISOString()
        : new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    const nextPackages = editingPackageId
      ? packages.map((item) => (item.id === editingPackageId ? normalizedPackage : item))
      : [...packages, normalizedPackage]

    const orderedPackages = [...nextPackages]
      .sort((first, second) => (first.displayOrder || 0) - (second.displayOrder || 0))
      .map((item, index) => ({
        ...item,
        displayOrder: index + 1,
      }))

    setPackages(orderedPackages)
    updatePhotographerPackages(orderedPackages)
    setSaveMessage('Package saved successfully')
    setIsSaving(false)
    setEditingPackageId(normalizedPackage.id)
    setForm(createFormFromPackage(orderedPackages.find((item) => item.id === normalizedPackage.id)))
    setIsEditorOpen(false)
  }

  return (
    <>
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[#6366f1]">Photographer packages</p>
            <h1 className="mt-5 font-display text-6xl leading-none text-ink sm:text-7xl">Packages & Pricing</h1>
            <p className="mt-5 max-w-3xl text-lg leading-8 text-soft-ink">
              Create service packages so clients can understand your pricing before requesting a quote.
            </p>
          </div>

          <button
            type="button"
            onClick={openNewPackage}
            className="rounded-full bg-[#4f46e5] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#4338ca]"
          >
            + Add Package
          </button>
        </div>

        <div className="mt-10 grid gap-8 xl:grid-cols-[1.15fr_0.85fr]">
          <div>
            {saveMessage ? (
              <div className="mb-5 rounded-[1.6rem] border border-[#cfd5ff] bg-[#eef0ff] px-5 py-4 text-sm font-semibold text-[#4f46e5]">
                {saveMessage}
              </div>
            ) : null}

            {sortedPackages.length ? (
              <div className="space-y-5">
                {sortedPackages.map((packageItem, index) => (
                  <section
                    key={packageItem.id}
                    className="rounded-[2.1rem] border border-[color:var(--color-stroke)] bg-white/78 p-6 shadow-[0_20px_60px_rgba(43,36,31,0.08)]"
                  >
                    <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <StatusBadge label={packageItem.isVisible ? 'Visible' : 'Hidden'} tone={packageItem.isVisible ? 'blue' : 'sand'} />
                          {packageItem.isRecommended ? <StatusBadge label="Recommended" tone="purple" /> : null}
                          <StatusBadge label={packageItem.category || 'Not provided'} tone="white" />
                        </div>
                        <h2 className="mt-4 font-display text-4xl leading-none text-ink">{packageItem.packageName}</h2>
                        <p className="mt-3 text-sm leading-7 text-soft-ink">{packageItem.description || 'No package description added yet.'}</p>
                      </div>

                      <div className="shrink-0 md:pl-6">
                        <p className="text-xs uppercase tracking-[0.22em] text-[#6366f1]">Price</p>
                        <p className="mt-2 font-display text-4xl leading-none text-ink">{formatPrice(packageItem)}</p>
                      </div>
                    </div>

                    <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 border-t border-[color:var(--color-stroke)] pt-5 text-sm leading-7 text-soft-ink">
                      <p><span className="font-semibold text-ink">Duration:</span> {packageItem.shootDuration || 'Not provided'}</p>
                      <p><span className="font-semibold text-ink">Photographers:</span> {packageItem.numberOfPhotographers || 'Not provided'}</p>
                      <p><span className="font-semibold text-ink">Edited photos:</span> {packageItem.editedPhotos || 'Not provided'}</p>
                      <p className="basis-full"><span className="font-semibold text-ink">Deliver format:</span> {buildDeliverablesSummary(packageItem)}</p>
                    </div>

                    <div className="mt-6 flex flex-wrap gap-3 border-t border-[color:var(--color-stroke)] pt-5">
                      <button
                        type="button"
                        onClick={() => movePackage(packageItem.id, -1)}
                        disabled={index === 0}
                        className="rounded-full border border-[color:var(--color-stroke)] bg-white px-4 py-2 text-sm font-semibold text-ink transition hover:bg-sand disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        ↑ Move Up
                      </button>
                      <button
                        type="button"
                        onClick={() => movePackage(packageItem.id, 1)}
                        disabled={index === sortedPackages.length - 1}
                        className="rounded-full border border-[color:var(--color-stroke)] bg-white px-4 py-2 text-sm font-semibold text-ink transition hover:bg-sand disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        ↓ Move Down
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditPackage(packageItem)}
                        className="rounded-full border border-[color:var(--color-stroke)] bg-white px-4 py-2 text-sm font-semibold text-ink transition hover:bg-sand"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => duplicatePackage(packageItem)}
                        className="rounded-full border border-[color:var(--color-stroke)] bg-white px-4 py-2 text-sm font-semibold text-ink transition hover:bg-sand"
                      >
                        Duplicate
                      </button>
                      <button
                        type="button"
                        onClick={() => deletePackage(packageItem.id)}
                        className="rounded-full border border-[#e7c8c8] bg-[#fff7f7] px-4 py-2 text-sm font-semibold text-[#a34d4d] transition hover:bg-[#fff0f0]"
                      >
                        Delete
                      </button>
                    </div>
                  </section>
                ))}
              </div>
            ) : (
              <section className="rounded-[2.3rem] border border-[color:var(--color-stroke)] bg-white/78 px-6 py-12 text-center shadow-[0_20px_60px_rgba(43,36,31,0.08)]">
                <h2 className="font-display text-4xl leading-none text-ink">No packages yet</h2>
                <p className="mt-4 text-base leading-8 text-soft-ink">
                  You haven’t created any packages yet. Add your first package to help clients understand your services and pricing.
                </p>
                <button
                  type="button"
                  onClick={openNewPackage}
                  className="mt-8 rounded-full bg-[#4f46e5] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#4338ca]"
                >
                  Add First Package
                </button>
              </section>
            )}
          </div>

          <div className="space-y-6 xl:sticky xl:top-28 xl:self-start">
            <SettingsPreviewCard
              title="Public Preview"
              description="Clients will see these package cards when they browse your public photographer profile."
            >
              <div className="space-y-4">
                {previewPackages.length ? (
                  previewPackages.map((packageItem) => (
                    <PackagePreviewCard key={packageItem.id} packageItem={packageItem} />
                  ))
                ) : previewPackage ? (
                  <PackagePreviewCard packageItem={previewPackage} />
                ) : (
                  <div className="rounded-[1.8rem] border border-[color:var(--color-stroke)] bg-[#fffdf9] px-5 py-8 text-center text-sm leading-7 text-soft-ink">
                    Your public package preview will appear here once you start building one.
                  </div>
                )}
              </div>
            </SettingsPreviewCard>
          </div>
        </div>
      </div>

      {isEditorOpen ? (
        <div className="fixed inset-0 z-[140] bg-black/30 backdrop-blur-sm">
          <div className="absolute inset-y-0 right-0 w-full max-w-3xl overflow-y-auto border-l border-[color:var(--color-stroke)] bg-[#fffaf4] p-6 shadow-[-20px_0_60px_rgba(43,36,31,0.15)] sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[#6366f1]">
                  {editingPackageId ? 'Edit Package' : 'Add Package'}
                </p>
                <h2 className="mt-4 font-display text-5xl leading-none text-ink">
                  {editingPackageId ? form.packageName || 'Update package' : 'Create a package'}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeEditor}
                className="rounded-full border border-[color:var(--color-stroke)] bg-white px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-sand"
              >
                Cancel
              </button>
            </div>

            <div className="mt-8 space-y-6">
              <EditorCard
                title="Use Template"
                description="Start from a template, then customise the package details below."
              >
                <div className="flex flex-wrap gap-3">
                  {packageTemplates.map((template) => (
                    <button
                      key={template.id}
                      type="button"
                      onClick={() => applyTemplate(template.id)}
                      className="rounded-full border border-[color:var(--color-stroke)] bg-white px-4 py-2 text-sm font-semibold text-ink transition hover:bg-[#f7f8ff]"
                    >
                      {template.label}
                    </button>
                  ))}
                </div>
              </EditorCard>

              <EditorCard title="Basic Package Info" description="Set the client-facing title, summary, and package category.">
                <div className="grid gap-5 md:grid-cols-2">
                  <FormField label="Package name" error={validationErrors.packageName}>
                    <input
                      type="text"
                      value={form.packageName}
                      onChange={(event) => updateField('packageName', event.target.value)}
                      placeholder="Essential"
                      className={inputClassName(validationErrors.packageName)}
                    />
                  </FormField>
                  <FormField label="Photography category">
                    <select
                      value={form.category}
                      onChange={(event) => updateField('category', event.target.value)}
                      className={selectClassName}
                    >
                      {categoryOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </FormField>
                </div>
                <FormField label="Package description">
                  <textarea
                    value={form.description}
                    onChange={(event) => updateField('description', event.target.value)}
                    placeholder="Describe what this package is best suited for."
                    rows={4}
                    className={textareaClassName()}
                  />
                </FormField>
              </EditorCard>

              <EditorCard title="Pricing" description="Set one clear package price. Clients can request a custom quote if they need something outside this package.">
                <div className="grid gap-5 md:grid-cols-1">
                  <FormField label="Package price" error={validationErrors.packagePrice}>
                    <input
                      type="text"
                      value={form.packagePrice}
                      onChange={(event) => updateField('packagePrice', event.target.value)}
                      placeholder="S$500"
                      className={inputClassName(validationErrors.packagePrice)}
                    />
                  </FormField>
                </div>
                <div className="mt-5 grid gap-4 md:grid-cols-1">
                  <ToggleChip label="Deposit required to confirm booking" checked={form.depositRequired} onChange={(checked) => updateField('depositRequired', checked)} />
                </div>
                {form.depositRequired ? (
                  <div className="mt-5">
                    <FormField label="Deposit amount or %" error={validationErrors.depositAmount}>
                      <input
                        type="text"
                        value={form.depositAmount}
                        onChange={(event) => updateField('depositAmount', event.target.value)}
                        placeholder="S$100 or 30%"
                        className={inputClassName(validationErrors.depositAmount)}
                      />
                    </FormField>
                  </div>
                ) : null}
              </EditorCard>

              <EditorCard title="Shoot Details" description="Set the coverage scope so clients can compare packages quickly.">
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
                  <FormField label="Shoot duration" error={validationErrors.shootDuration}>
                    <input
                      type="text"
                      value={form.shootDuration}
                      onChange={(event) => updateField('shootDuration', event.target.value)}
                      placeholder="4 hours"
                      className={inputClassName(validationErrors.shootDuration)}
                    />
                  </FormField>
                  <FormField label="Number of photographers">
                    <input
                      type="text"
                      value={form.numberOfPhotographers}
                      onChange={(event) => updateField('numberOfPhotographers', event.target.value)}
                      placeholder="1"
                      className={inputClassName()}
                    />
                  </FormField>
                  <FormField label="Number of locations">
                    <input
                      type="text"
                      value={form.numberOfLocations}
                      onChange={(event) => updateField('numberOfLocations', event.target.value)}
                      placeholder="2"
                      className={inputClassName()}
                    />
                  </FormField>
                </div>
              </EditorCard>

              <EditorCard title="Deliverables" description="Describe exactly what the client receives after the shoot.">
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                  <FormField label="Number of edited photos" error={validationErrors.editedPhotos}>
                    <input
                      type="text"
                      value={form.editedPhotos}
                      onChange={(event) => updateField('editedPhotos', event.target.value)}
                      placeholder="80"
                      className={inputClassName(validationErrors.editedPhotos)}
                    />
                  </FormField>
                  <FormField label="Delivery timeframe" error={validationErrors.deliveryTimeframe}>
                    <input
                      type="text"
                      value={form.deliveryTimeframe}
                      onChange={(event) => updateField('deliveryTimeframe', event.target.value)}
                      placeholder="14 days"
                      className={inputClassName(validationErrors.deliveryTimeframe)}
                    />
                  </FormField>
                </div>
                <div className="mt-5">
                  <p className="text-sm font-semibold text-ink">Deliver format</p>
                  <p className="mt-2 text-xs leading-6 text-soft-ink">Choose the formats clients will receive after the shoot.</p>
                </div>
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  <ToggleChip label="Raw photos included" checked={form.rawPhotosIncluded} onChange={(checked) => updateField('rawPhotosIncluded', checked)} />
                  <ToggleChip label="Online gallery included" checked={form.onlineGalleryIncluded} onChange={(checked) => updateField('onlineGalleryIncluded', checked)} />
                  <ToggleChip label="Photo album included" checked={form.photoAlbumIncluded} onChange={(checked) => updateField('photoAlbumIncluded', checked)} />
                  <ToggleChip label="Video highlight included" checked={form.videoHighlightIncluded} onChange={(checked) => updateField('videoHighlightIncluded', checked)} />
                </div>
              </EditorCard>

              <EditorCard title="Visibility" description="Control whether this package is visible publicly and how it is ordered.">
                <div className="grid gap-5 md:grid-cols-3">
                  <ToggleChip label="Show this package on public profile" checked={form.isVisible} onChange={(checked) => updateField('isVisible', checked)} />
                  <ToggleChip label="Mark as recommended" checked={form.isRecommended} onChange={(checked) => updateField('isRecommended', checked)} />
                  <FormField label="Package display order">
                    <input
                      type="number"
                      min="1"
                      value={form.displayOrder}
                      onChange={(event) => updateField('displayOrder', event.target.value)}
                      className={inputClassName()}
                    />
                  </FormField>
                </div>
              </EditorCard>

              <div className="flex flex-wrap justify-end gap-3">
                {editingPackageId ? (
                  <button
                    type="button"
                    onClick={() => deletePackage(editingPackageId)}
                    className="rounded-full border border-[#e7c8c8] bg-[#fff7f7] px-5 py-3 text-sm font-semibold text-[#a34d4d]"
                  >
                    Delete Package
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={closeEditor}
                  className="rounded-full border border-[color:var(--color-stroke)] bg-white px-5 py-3 text-sm font-semibold text-ink transition hover:bg-sand"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSavePackage}
                  disabled={isSaving}
                  className="rounded-full bg-[#4f46e5] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#4338ca] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSaving ? 'Saving...' : 'Save Package'}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  )
}

function createEmptyPackageForm(displayOrder = 1) {
  return {
    packageName: '',
    description: '',
    category: categoryOptions[0],
    packagePrice: '',
    depositRequired: false,
    depositAmount: '',
    shootDuration: '',
    numberOfPhotographers: '1',
    numberOfLocations: '1',
    editedPhotos: '',
    rawPhotosIncluded: false,
    onlineGalleryIncluded: true,
    photoAlbumIncluded: false,
    videoHighlightIncluded: false,
    deliveryTimeframe: '',
    isVisible: true,
    isRecommended: false,
    displayOrder,
  }
}

function createFormFromPackage(packageItem) {
  const normalizedPackage = normalizePackagePricing(packageItem)

  return {
    packageName: normalizedPackage.packageName || '',
    description: normalizedPackage.description || '',
    category: normalizedPackage.category || categoryOptions[0],
    packagePrice: normalizedPackage.packagePrice === '' ? '' : String(normalizedPackage.packagePrice),
    depositRequired: Boolean(normalizedPackage.depositRequired),
    depositAmount: normalizedPackage.depositAmount || '',
    shootDuration: normalizedPackage.shootDuration || '',
    numberOfPhotographers: normalizedPackage.numberOfPhotographers || '1',
    numberOfLocations: normalizedPackage.numberOfLocations || '1',
    editedPhotos: normalizedPackage.editedPhotos || '',
    rawPhotosIncluded: Boolean(normalizedPackage.rawPhotosIncluded),
    onlineGalleryIncluded: Boolean(normalizedPackage.onlineGalleryIncluded),
    photoAlbumIncluded: Boolean(normalizedPackage.photoAlbumIncluded),
    videoHighlightIncluded: Boolean(normalizedPackage.videoHighlightIncluded),
    deliveryTimeframe: normalizedPackage.deliveryTimeframe || '',
    isVisible: normalizedPackage.isVisible !== false,
    isRecommended: Boolean(normalizedPackage.isRecommended),
    displayOrder: normalizedPackage.displayOrder || 1,
  }
}

function validatePackageForm(form) {
  return {
    packageName: form.packageName.trim() ? '' : 'Package name is required.',
    packagePrice: normalizeCurrencyInput(form.packagePrice) ? '' : 'Package price is required.',
    depositAmount: !form.depositRequired || form.depositAmount.trim() ? '' : 'Deposit amount is required when deposit is selected.',
    shootDuration: form.shootDuration.trim() ? '' : 'Shoot duration is required.',
    editedPhotos: form.editedPhotos.trim() ? '' : 'Number of edited photos is required.',
    deliveryTimeframe: form.deliveryTimeframe.trim() ? '' : 'Delivery timeframe is required.',
  }
}

function getNextDisplayOrder(packages) {
  return packages.length + 1
}

function toNumberOrBlank(value) {
  const parsedValue = Number(normalizeCurrencyInput(value))
  return Number.isFinite(parsedValue) && parsedValue > 0 ? parsedValue : ''
}

function formatPrice(packageItem) {
  const packagePrice = normalizePackagePricing(packageItem).packagePrice

  if (Number(packagePrice) > 0) {
    return `S$ ${Number(packagePrice).toLocaleString()}`
  }

  return 'Not provided'
}

function normalizeCurrencyInput(value) {
  if (value === null || value === undefined) {
    return ''
  }

  return String(value).replace(/[^0-9.]/g, '').trim()
}

function normalizePackagePricing(packageItem) {
  if (!packageItem) {
    return packageItem
  }

  const packagePrice = packageItem.packagePrice ?? packageItem.fixedPrice ?? packageItem.minPrice ?? ''

  return {
    ...packageItem,
    packagePrice,
  }
}

function buildDeliverablesSummary(packageItem) {
  const deliverables = []

  if (packageItem.editedPhotos) {
    deliverables.push(`${packageItem.editedPhotos} edited photos`)
  }

  if (packageItem.onlineGalleryIncluded) {
    deliverables.push('Online gallery')
  }

  if (packageItem.photoAlbumIncluded) {
    deliverables.push('Photo album')
  }

  if (packageItem.videoHighlightIncluded) {
    deliverables.push('Video highlight')
  }

  if (packageItem.rawPhotosIncluded) {
    deliverables.push('Raw photos')
  }

  return deliverables.length ? deliverables.join(', ') : 'Not provided'
}

function StatusBadge({ label, tone }) {
  const toneClassName =
    tone === 'blue'
      ? 'border-[#cfd5ff] bg-[#eef0ff] text-[#4f46e5]'
      : tone === 'purple'
        ? 'border-[#ded1ff] bg-[#f4efff] text-[#6d4ce3]'
        : tone === 'sand'
          ? 'border-[color:var(--color-stroke)] bg-[#f8f1e6] text-soft-ink'
          : 'border-[color:var(--color-stroke)] bg-white text-ink'

  return (
    <span className={`rounded-full border px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] ${toneClassName}`}>
      {label}
    </span>
  )
}

function SettingsPreviewCard({ title, description, children }) {
  return (
    <section className="rounded-[2.3rem] border border-[color:var(--color-stroke)] bg-white/80 p-6 shadow-[0_22px_60px_rgba(43,36,31,0.08)] sm:p-8">
      <p className="text-sm font-semibold uppercase tracking-[0.28em] text-[#6366f1]">{title}</p>
      <p className="mt-4 text-sm leading-7 text-soft-ink">{description}</p>
      <div className="mt-6">{children}</div>
    </section>
  )
}

function PackagePreviewCard({ packageItem }) {
  return (
    <article className="rounded-[1.9rem] border border-[color:var(--color-stroke)] bg-[#fffdf9] p-5 shadow-[0_12px_30px_rgba(79,70,229,0.06)]">
      <div className="flex items-start justify-between gap-4">
        <div>
          {packageItem.isRecommended ? <StatusBadge label="Recommended" tone="purple" /> : null}
          <h3 className="mt-3 font-display text-3xl leading-none text-ink">{packageItem.packageName || 'Package name'}</h3>
          <p className="mt-3 text-sm text-soft-ink">Price: {formatPrice(packageItem)}</p>
        </div>
      </div>

      <ul className="mt-5 space-y-2 text-sm leading-7 text-soft-ink">
        <li>Duration: {packageItem.shootDuration || 'Not provided'}</li>
        <li>Edited photos: {packageItem.editedPhotos || 'Not provided'}</li>
        <li>Deliverables: {buildDeliverablesSummary(packageItem)}</li>
      </ul>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <button type="button" className="rounded-full bg-[#4f46e5] px-4 py-3 text-sm font-semibold text-white">
          Select Package
        </button>
        <button type="button" className="rounded-full border border-[color:var(--color-stroke)] bg-white px-4 py-3 text-sm font-semibold text-ink">
          Message
        </button>
      </div>
    </article>
  )
}

function EditorCard({ title, description, children }) {
  return (
    <section className="rounded-[2rem] border border-[color:var(--color-stroke)] bg-white/80 p-6 shadow-[0_16px_40px_rgba(43,36,31,0.06)]">
      <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[#6366f1]">{title}</p>
      <p className="mt-3 text-sm leading-7 text-soft-ink">{description}</p>
      <div className="mt-5 space-y-5">{children}</div>
    </section>
  )
}

function FormField({ label, helper, error, children }) {
  return (
    <label className="block">
      <span className="mb-3 block text-sm font-semibold text-soft-ink">{label}</span>
      {children}
      {helper ? <span className="mt-2 block text-xs leading-6 text-soft-ink">{helper}</span> : null}
      {error ? <span className="mt-2 block text-sm font-medium text-[#c05656]">{error}</span> : null}
    </label>
  )
}

function ToggleChip({ label, checked, onChange }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`rounded-[1.5rem] border px-4 py-4 text-left text-sm font-semibold transition ${
        checked
          ? 'border-[#6366f1] bg-[#eef0ff] text-[#4f46e5]'
          : 'border-[color:var(--color-stroke)] bg-[#fffdf9] text-ink'
      }`}
    >
      {label}
    </button>
  )
}

function inputClassName(hasError = false) {
  return `w-full rounded-full border bg-[#fffdf9] px-5 py-3 text-sm text-ink outline-none transition ${
    hasError ? 'border-[#c05656]' : 'border-[color:var(--color-stroke)] focus:border-[#6366f1]'
  }`
}

const selectClassName =
  'w-full rounded-full border border-[color:var(--color-stroke)] bg-[#fffdf9] px-5 py-3 text-sm text-ink outline-none transition focus:border-[#6366f1]'

function textareaClassName(hasError = false) {
  return `w-full rounded-[1.6rem] border bg-[#fffdf9] px-5 py-4 text-sm leading-7 text-ink outline-none transition ${
    hasError ? 'border-[#c05656]' : 'border-[color:var(--color-stroke)] focus:border-[#6366f1]'
  }`
}

function AccessMessage({ title, description, primaryHref, primaryLabel, secondaryHref, secondaryLabel }) {
  return (
    <div className="mx-auto max-w-4xl px-6 py-16 lg:px-10">
      <div className="rounded-[2.3rem] border border-[color:var(--color-stroke)] bg-white/78 p-8 text-center shadow-[0_20px_60px_rgba(73,56,37,0.08)] sm:p-10">
        <h1 className="font-display text-5xl leading-none text-ink">{title}</h1>
        <p className="mt-5 text-base leading-8 text-soft-ink">{description}</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to={primaryHref} className="rounded-full bg-[#4f46e5] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#4338ca]">{primaryLabel}</Link>
          {secondaryHref ? <Link to={secondaryHref} className="rounded-full border border-[color:var(--color-stroke)] bg-white px-6 py-3 text-sm font-semibold text-ink transition hover:bg-sand">{secondaryLabel}</Link> : null}
        </div>
      </div>
    </div>
  )
}

export default PhotographerPackagesPricingPage
