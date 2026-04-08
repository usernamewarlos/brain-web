import { NodeCategory } from './types'

// Desaturated palette — muted colors that look premium on dark backgrounds
export const CATEGORY_COLORS: Record<NodeCategory, string> = {
  core: '#8B8B8B',
  identity: '#C46A6A',
  project: '#4DA882',
  tech: '#5A8FBF',
  value: '#8B7BBF',
  goal: '#C9A84E',
  career: '#B8845E',
  people: '#BF6B8A',
  lifestyle: '#5BA89E',
  music: '#A85EBF',
  location: '#6AAE6A',
  experience: '#C4B85A',
  food: '#BF8055',
}

export const CATEGORY_LABELS: Record<NodeCategory, string> = {
  core: 'Core',
  identity: 'Identity',
  project: 'Project',
  tech: 'Tech',
  value: 'Value',
  goal: 'Goal',
  career: 'Career',
  people: 'People',
  lifestyle: 'Lifestyle',
  music: 'Music',
  location: 'Location',
  experience: 'Experience',
  food: 'Food',
}
