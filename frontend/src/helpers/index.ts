export const currencyFormat = (value: number | string) => {
    const valueNamber = typeof value === 'number' ? value : Number(value.replace(/\D/g, ''))

    return new Intl.NumberFormat("pt-BR", {
        style: 'currency', currency: 'BRL'
    }).format(valueNamber)
}

type DateType = 'datetimefull' | 'datetime' | 'date' | 'time' | 'timefull'
type DateConfig = 'numeric' | 'short' | 'long'

export const dateFormat = (value: string | null, type: DateType = 'date', config: DateConfig = 'numeric') => {
    const date = value ? new Date(value) : new Date()

    const options: Intl.DateTimeFormatOptions = {
        year: type !== 'time' ? config === 'short' ? "2-digit" : 'numeric' : undefined,
        month: type !== 'time' ? config : undefined,
        day: type !== 'time' ? "numeric" : undefined,
        hour: type !== 'date' ? "numeric" : undefined,
        minute: type !== 'date' ? "numeric" : undefined,
        second: type == 'timefull' || type == 'datetimefull' ? "numeric" : undefined,
    };

    return new Intl.DateTimeFormat('pt-BR', { ...options }).format(date)
}