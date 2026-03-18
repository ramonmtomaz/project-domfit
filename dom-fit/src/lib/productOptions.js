export const PRESET_COLORS = [
  { label: 'Branco', value: '#E7E0DB' },
  { label: 'Azul', value: '#153E92' },
  { label: 'Marrom', value: '#A66743' },
  { label: 'Preto', value: '#000000' },
]

export const LIGHT_COLORS = ['#E7E0DB']

export const SIZE_OPTIONS = ['P', 'M', 'G']

export function getColorMeta(colorValue) {
  const normalized = String(colorValue || '').toLowerCase()
  return PRESET_COLORS.find(color => color.value.toLowerCase() === normalized) || null
}

export function getColorLabel(colorValue) {
  return getColorMeta(colorValue)?.label || colorValue
}
