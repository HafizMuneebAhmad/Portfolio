export const agents = [
  { name: 'Reasoning Agent', short: 'Reasoning', hue: '#00f0ff', angle: .18 },
  { name: 'RAG Agent', short: 'RAG', hue: '#9d82ff', angle: 1.43 },
  { name: 'Tool Router', short: 'Tools', hue: '#00f0ff', angle: 2.69 },
  { name: 'Memory Node', short: 'Memory', hue: '#9d82ff', angle: 3.95 },
  { name: 'Evaluator Node', short: 'Evaluator', hue: '#00f0ff', angle: 5.2 }
] as const

export const topology = {
  radius: 1.57,
  ringHeight: .65,
  deckWidth: 2.46,
  layers: 4,
  spacing: .295
}
