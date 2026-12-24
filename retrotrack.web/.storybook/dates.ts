// Story data dates are relative to today, so an overdue chore stays overdue whenever the stories run
export const daysFromNow = (days: number) => {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date.toISOString()
}
