export interface DcfInputs {
  initialFCF: number       // 首期自由现金流
  growthYears: number      // 高增长年数 x
  growthRate: number       // 高增长阶段年增长率 y (%)
  perpetualGrowthRate: number // 永续增长率 z (%)
  discountRate: number     // 折现率 r (%)
}

export interface YearlyRow {
  year: number
  fcf: number              // 当年自由现金流
  discountFactor: number   // 折现系数
  presentValue: number     // 现值
}

export interface DcfResult {
  rows: YearlyRow[]
  terminalValue: number            // 终值 (未折现)
  terminalValuePV: number          // 终值现值
  explicitPeriodPV: number         // 高增长阶段现值合计
  totalPV: number                  // 自由现金流折现总值
}
