// Story data dates are relative to now, so "Last played 2 days ago" stays true whenever the stories run
export const daysAgo = (days: number) => {
  const date = new Date()
  date.setDate(date.getDate() - days)
  return date.toISOString()
}
