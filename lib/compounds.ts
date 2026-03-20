export interface Compound {
  name: string
  color: string
  category: string
  description: string
  defaultDose: number
  defaultUnit: string
  frequency: string
}

export const COMPOUNDS: Compound[] = [
  {
    name: 'BPC-157',
    color: '#4F9CF9',
    category: 'Healing',
    description: 'Body Protection Compound — tendon, gut & tissue repair',
    defaultDose: 250,
    defaultUnit: 'mcg',
    frequency: 'Daily',
  },
  {
    name: 'TB-500',
    color: '#0EC4A4',
    category: 'Healing',
    description: 'Thymosin Beta-4 — muscle recovery & angiogenesis',
    defaultDose: 2.5,
    defaultUnit: 'mg',
    frequency: '2x/week',
  },
  {
    name: 'Ipamorelin',
    color: '#25C26E',
    category: 'GH Secretagogue',
    description: 'Selective GH secretagogue — minimal side effects',
    defaultDose: 200,
    defaultUnit: 'mcg',
    frequency: 'Daily',
  },
  {
    name: 'CJC-1295',
    color: '#F5A524',
    category: 'GH Secretagogue',
    description: 'GHRH analogue — extended GH pulse with DAC',
    defaultDose: 1,
    defaultUnit: 'mg',
    frequency: 'Weekly',
  },
  {
    name: 'AOD-9604',
    color: '#E85D75',
    category: 'Fat Loss',
    description: 'Anti-Obesity Drug fragment — lipolysis without IGF-1 effects',
    defaultDose: 300,
    defaultUnit: 'mcg',
    frequency: 'Daily',
  },
  {
    name: 'MK-677',
    color: '#A78BFA',
    category: 'GH Secretagogue',
    description: 'Ibutamoren — oral GH secretagogue, deep sleep & appetite',
    defaultDose: 25,
    defaultUnit: 'mg',
    frequency: 'Daily',
  },
  {
    name: 'Selank',
    color: '#38BDF8',
    category: 'Nootropic',
    description: 'Anxiolytic heptapeptide — calm focus without sedation',
    defaultDose: 250,
    defaultUnit: 'mcg',
    frequency: 'Daily',
  },
  {
    name: 'Semax',
    color: '#FB923C',
    category: 'Nootropic',
    description: 'ACTH analogue — BDNF boost, memory & cognition',
    defaultDose: 300,
    defaultUnit: 'mcg',
    frequency: 'Daily',
  },
  {
    name: 'GHK-Cu',
    color: '#2DD4BF',
    category: 'Anti-aging',
    description: 'Copper peptide — collagen synthesis & wound healing',
    defaultDose: 2,
    defaultUnit: 'mg',
    frequency: '3x/week',
  },
  {
    name: 'KPV',
    color: '#FBBF24',
    category: 'Anti-inflammatory',
    description: 'MSH tripeptide — gut inflammation & immune modulation',
    defaultDose: 500,
    defaultUnit: 'mcg',
    frequency: 'Daily',
  },
  {
    name: 'MOTS-C',
    color: '#F87171',
    category: 'Metabolic',
    description: 'Mitochondrial peptide — insulin sensitivity & exercise capacity',
    defaultDose: 10,
    defaultUnit: 'mg',
    frequency: '3x/week',
  },
  {
    name: 'Epithalon',
    color: '#C084FC',
    category: 'Anti-aging',
    description: 'Telomerase activator — longevity tetrapeptide',
    defaultDose: 10,
    defaultUnit: 'mg',
    frequency: 'Daily',
  },
  {
    name: 'DSIP',
    color: '#4ADE80',
    category: 'Sleep',
    description: 'Delta Sleep-Inducing Peptide — sleep quality & cortisol',
    defaultDose: 100,
    defaultUnit: 'mcg',
    frequency: 'Daily',
  },
  {
    name: 'Kisspeptin-10',
    color: '#F472B6',
    category: 'Hormonal',
    description: 'GnRH pulse stimulator — LH/FSH & testosterone support',
    defaultDose: 1,
    defaultUnit: 'mg',
    frequency: '3x/week',
  },
  {
    name: 'Thymosin α1',
    color: '#22D3EE',
    category: 'Immune',
    description: 'Immune modulator — T-cell maturation & viral defense',
    defaultDose: 1.6,
    defaultUnit: 'mg',
    frequency: '2x/week',
  },
  {
    name: 'Semaglutide',
    color: '#F43F5E',
    category: 'Metabolic',
    description: 'GLP-1 receptor agonist — glucose control & weight loss',
    defaultDose: 0.5,
    defaultUnit: 'mg',
    frequency: 'Weekly',
  },
]

export const COMPOUND_MAP = Object.fromEntries(COMPOUNDS.map(c => [c.name, c]))

export const CATEGORIES = [...new Set(COMPOUNDS.map(c => c.category))]

export const UNITS = ['mcg', 'mg', 'IU', 'ml'] as const
export type Unit = typeof UNITS[number]

export const TIME_SLOTS = ['Morning', 'Afternoon', 'Evening', 'Bedtime'] as const
export type TimeSlot = typeof TIME_SLOTS[number]

export const DAYS_SHORT = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] as const
export const DAYS_FULL  = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const
