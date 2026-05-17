<template>
  <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">

    <!-- Page Title -->
    <div class="mb-8">
      <h1 class="text-2xl sm:text-3xl font-bold text-gray-900">DCF 自由折现现金流计算</h1>
      <p class="mt-1 text-sm text-gray-500">
        基于自由现金流增长模型，计算企业内在价值的折现总值
      </p>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-5 gap-6">

      <!-- ── 左侧：输入面板 ── -->
      <div class="lg:col-span-2">
        <div class="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h2 class="text-base font-semibold text-gray-800 mb-5">输入参数</h2>

          <div class="space-y-5">

            <!-- 首期自由现金流 -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                首期自由现金流
                <span class="text-gray-400 font-normal">（元）</span>
              </label>
              <input
                v-model.number="inputs.initialFCF"
                type="number"
                step="any"
                class="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow bg-white"
              />
              <p v-if="inputs.initialFCF" class="mt-1 text-xs text-gray-400">
                {{ formatCurrency(inputs.initialFCF) }}
              </p>
            </div>

            <!-- 高增长年数 -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                高增长阶段年数
                <span class="text-gray-400 font-normal">（年）</span>
              </label>
              <input
                v-model.number="inputs.growthYears"
                type="number"
                min="1"
                max="50"
                step="1"
                class="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow bg-white"
              />
            </div>

            <!-- 高增长阶段增长率 -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                高增长阶段增长率
                <span class="text-gray-400 font-normal">（%/年）</span>
              </label>
              <div class="relative">
                <input
                  v-model.number="inputs.growthRate"
                  type="number"
                  step="0.01"
                  class="w-full border border-gray-300 rounded-xl px-3 pr-8 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow bg-white"
                />
                <span class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">%</span>
              </div>
            </div>

            <!-- 永续增长率 -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                永续增长率
                <span class="text-gray-400 font-normal">（%/年）</span>
              </label>
              <div class="relative">
                <input
                  v-model.number="inputs.perpetualGrowthRate"
                  type="number"
                  step="0.01"
                  class="w-full border border-gray-300 rounded-xl px-3 pr-8 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow bg-white"
                />
                <span class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">%</span>
              </div>
              <p class="mt-1 text-xs text-gray-400">通常取 GDP 增速或通胀率，需低于折现率</p>
            </div>

            <!-- 折现率 -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                折现率（WACC）
                <span class="text-gray-400 font-normal">（%）</span>
              </label>
              <div class="relative">
                <input
                  v-model.number="inputs.discountRate"
                  type="number"
                  step="0.01"
                  class="w-full border border-gray-300 rounded-xl px-3 pr-8 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow bg-white"
                />
                <span class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">%</span>
              </div>
            </div>

            <!-- 错误提示 -->
            <p v-if="validationError" class="text-sm text-red-500 bg-red-50 rounded-lg px-3 py-2">
              {{ validationError }}
            </p>

            <!-- 重置按钮 -->
            <button
              type="button"
              @click="handleReset"
              class="w-full py-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors text-sm"
            >
              重置为默认值
            </button>
          </div>
        </div>
      </div>

      <!-- ── 右侧：结果面板 ── -->
      <div class="lg:col-span-3 space-y-5">

        <template v-if="result">
          <!-- 总值高亮 -->
          <div class="bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl p-6 text-white shadow-md">
            <p class="text-sm opacity-80 mb-1">自由现金流折现总值</p>
            <p class="text-3xl sm:text-4xl font-bold tracking-tight">
              ¥ {{ formatNumber(result.totalPV) }}
            </p>
            <p class="text-sm opacity-70 mt-1">{{ formatCurrency(result.totalPV) }}</p>
          </div>

          <!-- 拆分汇总 -->
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div class="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
              <p class="text-xs text-gray-500 mb-1">高增长阶段现值</p>
              <p class="text-base font-semibold text-gray-800">{{ formatCurrency(result.explicitPeriodPV) }}</p>
              <p class="text-xs text-gray-400 mt-0.5">{{ pct(result.explicitPeriodPV, result.totalPV) }}%</p>
            </div>
            <div class="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
              <p class="text-xs text-gray-500 mb-1">终值（折现后）</p>
              <p class="text-base font-semibold text-gray-800">{{ formatCurrency(result.terminalValuePV) }}</p>
              <p class="text-xs text-gray-400 mt-0.5">{{ pct(result.terminalValuePV, result.totalPV) }}%</p>
            </div>
            <div class="bg-white rounded-xl border border-gray-200 p-4 shadow-sm col-span-2 sm:col-span-1">
              <p class="text-xs text-gray-500 mb-1">终值（未折现）</p>
              <p class="text-base font-semibold text-gray-800">{{ formatCurrency(result.terminalValue) }}</p>
              <p class="text-xs text-gray-400 mt-0.5">第 {{ inputs.growthYears }} 年末</p>
            </div>
          </div>

          <!-- 逐年明细表 -->
          <div class="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div class="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <h2 class="text-sm font-semibold text-gray-800">逐年明细</h2>
              <span class="text-xs text-gray-400">共 {{ result.rows.length }} 年</span>
            </div>
            <div class="overflow-x-auto">
              <table class="w-full text-sm">
                <thead>
                  <tr class="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                    <th class="px-4 py-3 text-right font-medium">年份</th>
                    <th class="px-4 py-3 text-right font-medium">自由现金流</th>
                    <th class="px-4 py-3 text-right font-medium hidden sm:table-cell">折现系数</th>
                    <th class="px-4 py-3 text-right font-medium">现值</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-50">
                  <tr
                    v-for="row in result.rows"
                    :key="row.year"
                    class="hover:bg-blue-50/40 transition-colors"
                  >
                    <td class="px-4 py-3 text-right text-gray-600">第 {{ row.year }} 年</td>
                    <td class="px-4 py-3 text-right font-mono text-gray-800">
                      {{ formatNumber(row.fcf) }}
                    </td>
                    <td class="px-4 py-3 text-right text-gray-500 hidden sm:table-cell">
                      {{ row.discountFactor.toFixed(4) }}
                    </td>
                    <td class="px-4 py-3 text-right font-mono font-medium text-blue-700">
                      {{ formatNumber(row.presentValue) }}
                    </td>
                  </tr>
                  <!-- 终值行 -->
                  <tr class="bg-amber-50 hover:bg-amber-100/60 transition-colors">
                    <td class="px-4 py-3 text-right text-amber-700 font-medium">终值</td>
                    <td class="px-4 py-3 text-right font-mono text-amber-800">
                      {{ formatNumber(result.terminalValue) }}
                    </td>
                    <td class="px-4 py-3 text-right text-amber-600 hidden sm:table-cell">
                      {{ (1 / Math.pow(1 + inputs.discountRate / 100, inputs.growthYears)).toFixed(4) }}
                    </td>
                    <td class="px-4 py-3 text-right font-mono font-semibold text-amber-700">
                      {{ formatNumber(result.terminalValuePV) }}
                    </td>
                  </tr>
                </tbody>
                <tfoot>
                  <tr class="bg-blue-600 text-white">
                    <td class="px-4 py-3 text-right font-semibold" colspan="3">折现总值</td>
                    <td class="px-4 py-3 text-right font-mono font-bold text-lg">
                      {{ formatNumber(result.totalPV) }}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </template>

        <!-- 错误占位（输入有误时） -->
        <template v-else-if="validationError">
          <div class="bg-white rounded-2xl border border-dashed border-red-200 p-12 flex flex-col items-center justify-center text-center min-h-64">
            <div class="w-14 h-14 bg-red-50 rounded-full flex items-center justify-center mb-4">
              <svg class="w-7 h-7 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
              </svg>
            </div>
            <p class="text-red-500 font-medium text-sm">{{ validationError }}</p>
          </div>
        </template>

      </div>
    </div>

    <!-- ── 底部：公式说明 ── -->
    <div class="mt-8 bg-blue-50 rounded-2xl border border-blue-100 p-5">
      <h3 class="text-sm font-semibold text-blue-800 mb-3">计算公式说明</h3>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-blue-700 leading-relaxed">
        <div>
          <p class="font-medium mb-1">高增长阶段（第 1~x 年）</p>
          <p>FCF<sub>t</sub> = FCF<sub>0</sub> × (1+g)ᵗ</p>
          <p>PV<sub>t</sub> = FCF<sub>t</sub> ÷ (1+r)ᵗ</p>
        </div>
        <div>
          <p class="font-medium mb-1">终值（Gordon 增长模型）</p>
          <p>TV = FCF<sub>x</sub> × (1+z) ÷ (r−z)</p>
          <p>PV<sub>TV</sub> = TV ÷ (1+r)ˣ</p>
        </div>
        <div>
          <p class="font-medium mb-1">折现总值</p>
          <p>DCF = Σ PV<sub>t</sub> + PV<sub>TV</sub></p>
          <p class="mt-1 text-blue-500">其中 g=高增长率，z=永续增长率，r=折现率</p>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch } from 'vue'
import { calculateDCF, formatCurrency, formatNumber } from '@/utils/dcf'
import type { DcfInputs, DcfResult } from '@/types/dcf'

const DEFAULT_INPUTS: DcfInputs = {
  initialFCF: 1,
  growthYears: 5,
  growthRate: 20,
  perpetualGrowthRate: 2,
  discountRate: 10,
}

const inputs = reactive<DcfInputs>({ ...DEFAULT_INPUTS })

const result = ref<DcfResult | null>(null)
const validationError = ref('')

function validate(): string {
  const { initialFCF, growthYears, growthRate, perpetualGrowthRate, discountRate } = inputs
  if (initialFCF === null || initialFCF === undefined || isNaN(Number(initialFCF))) return '请输入首期自由现金流'
  if (!growthYears || growthYears < 1 || growthYears > 50) return '高增长年数须在 1~50 年之间'
  if (growthRate === null || growthRate === undefined || isNaN(Number(growthRate))) return '请输入高增长阶段增长率'
  if (perpetualGrowthRate === null || perpetualGrowthRate === undefined || isNaN(Number(perpetualGrowthRate))) return '请输入永续增长率'
  if (!discountRate || isNaN(Number(discountRate)) || discountRate <= 0) return '请输入有效的折现率（须大于 0）'
  if (perpetualGrowthRate >= discountRate) return '永续增长率须小于折现率，否则终值无意义'
  return ''
}

function recalculate() {
  const err = validate()
  if (err) {
    validationError.value = err
    result.value = null
    return
  }
  validationError.value = ''
  result.value = calculateDCF(inputs)
}

// 监听所有输入，自动触发计算
watch(() => ({ ...inputs }), recalculate, { immediate: true })

function handleReset() {
  Object.assign(inputs, DEFAULT_INPUTS)
}

function pct(part: number, total: number): string {
  if (!total) return '0'
  return ((part / total) * 100).toFixed(1)
}
</script>
