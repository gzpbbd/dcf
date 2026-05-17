import type { DcfInputs, DcfResult, YearlyRow } from '@/types/dcf'

/**
 * DCF 自由现金流折现计算
 *
 * 高增长阶段 (年 1..x):
 *   FCF_t = FCF_0 * (1 + y)^t
 *   PV_t  = FCF_t / (1 + r)^t
 *
 * 终值 (Gordon Growth Model，基于第 x 年末):
 *   TV    = FCF_x * (1 + z) / (r - z)
 *   PV_TV = TV / (1 + r)^x
 *
 * 折现总值 = Σ PV_t + PV_TV
 */
export function calculateDCF(inputs: DcfInputs): DcfResult {
  const { initialFCF, growthYears, growthRate, perpetualGrowthRate, discountRate } = inputs

  const r = discountRate / 100
  const g = growthRate / 100
  const z = perpetualGrowthRate / 100

  const rows: YearlyRow[] = []
  let explicitPeriodPV = 0
  let lastFCF = initialFCF

  for (let t = 1; t <= growthYears; t++) {
    const fcf = initialFCF * Math.pow(1 + g, t)
    const discountFactor = 1 / Math.pow(1 + r, t)
    const presentValue = fcf * discountFactor

    rows.push({ year: t, fcf, discountFactor, presentValue })
    explicitPeriodPV += presentValue
    lastFCF = fcf
  }

  // 终值：基于最后一年现金流，用永续增长率推算
  const terminalValue = r !== z ? lastFCF * (1 + z) / (r - z) : 0
  const terminalValuePV = terminalValue / Math.pow(1 + r, growthYears)
  const totalPV = explicitPeriodPV + terminalValuePV

  return {
    rows,
    terminalValue,
    terminalValuePV,
    explicitPeriodPV,
    totalPV,
  }
}

export function formatCurrency(value: number): string {
  if (Math.abs(value) >= 1e8) {
    return (value / 1e8).toFixed(2) + ' 亿'
  }
  if (Math.abs(value) >= 1e4) {
    return (value / 1e4).toFixed(2) + ' 万'
  }
  return value.toFixed(2)
}

export function formatNumber(value: number, decimals = 2): string {
  return value.toLocaleString('zh-CN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}
