// Справочники для единиц измерения, статусов и названий фильтров интерфейса.
export const UNITS = [
  { value: 'PCS', label: 'шт' },
  { value: 'KG', label: 'кг' },
  { value: 'G', label: 'г' },
  { value: 'L', label: 'л' },
  { value: 'ML', label: 'мл' },
  { value: 'PACK', label: 'уп' },
]

export function unitLabel(value) {
  return UNITS.find((unit) => unit.value === value)?.label ?? value
}

export const STATUS_LABELS = {
  EXPIRED: 'Просрочено',
  EXPIRING_SOON: 'Скоро истекает',
  FRESH: 'Свежий',
}

export function daysText(daysLeft) {
  if (daysLeft < 0) {
    return `просрочено на ${-daysLeft} дн.`
  }
  if (daysLeft === 0) {
    return 'сегодня последний день'
  }
  return `${daysLeft} дн.`
}

export const MODE_LABELS = {
  all: 'всё содержимое',
  expiring: 'просрочено и скоро истекает',
  expired: 'только просроченное',
}
