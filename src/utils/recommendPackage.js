export function recommendPackage({ eventType, budget, hoursNeeded }) {
  const numericBudget = Number(budget) || 0
  const numericHours = Number(hoursNeeded) || 0

  if (eventType === 'Wedding') {
    if (numericBudget >= 4500 || numericHours >= 8) {
      return 'Premium'
    }

    if (numericBudget >= 2200 || numericHours >= 5) {
      return 'Classic'
    }

    return 'Essential'
  }

  if (eventType === 'ROM' || eventType === 'Event') {
    if (numericBudget >= 3800 || numericHours >= 8) {
      return 'Premium'
    }

    if (numericBudget >= 1800 || numericHours >= 4) {
      return 'Classic'
    }

    return 'Essential'
  }

  if (numericBudget >= 3000 || numericHours >= 6) {
    return 'Premium'
  }

  if (numericBudget >= 1500 || numericHours >= 3) {
    return 'Classic'
  }

  return 'Essential'
}
