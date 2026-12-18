export function formatDateWib(isoDate: string): string {
    const date = new Date(isoDate)
    if (Number.isNaN(date.getTime())) return isoDate
    return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Jakarta' }).format(date)
}