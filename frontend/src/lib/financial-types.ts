export type OperationType = 'income' | 'outcome'
export type Category = 'suppliers' | 'sales' | 'operational' | 'administrative' | 'others'
export type BusinessType = 'B2B' | 'B2C'

export interface FinancialMovement {
  create_date: string // ISO date
  amount: number
  operation_type: OperationType
  category: Category
  business_type: BusinessType
}

export interface KPIMetrics {
  totalIncome: number
  totalOutcome: number
  profit: number
  profitPercent: number
}

export interface MonthlyDataPoint {
  month: string
  income: number
  outcome: number
  profitPercent: number
}

const operationTypes = new Set<OperationType>(['income', 'outcome'])
const categories = new Set<Category>([
  'suppliers',
  'sales',
  'operational',
  'administrative',
  'others',
])
const businessTypes = new Set<BusinessType>(['B2B', 'B2C'])

function isIsoDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false
  }

  const parsed = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value
}

function isFinancialMovement(value: unknown): value is FinancialMovement {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const movement = value as Record<string, unknown>
  return (
    isIsoDate(movement.create_date) &&
    typeof movement.amount === 'number' &&
    Number.isFinite(movement.amount) &&
    movement.amount > 0 &&
    operationTypes.has(movement.operation_type as OperationType) &&
    categories.has(movement.category as Category) &&
    businessTypes.has(movement.business_type as BusinessType)
  )
}

export function parseFinancialMovements(value: unknown): FinancialMovement[] {
  if (!Array.isArray(value) || !value.every(isFinancialMovement)) {
    throw new Error('API returned an invalid financial movement response.')
  }

  return value
}
