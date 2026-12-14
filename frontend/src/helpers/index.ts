export const currency = (value: number | string) => {
    const valueNamber = typeof value === 'number' ? value : Number(value.replace(/\D/g, ''))

    return new Intl.NumberFormat("pt-BR", {
        style: 'currency', currency: 'BRL'
    }).format(valueNamber)
}