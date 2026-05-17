<template>
  <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">

    <div class="grid grid-cols-1 lg:grid-cols-5 gap-6">

      <!-- ── 左侧：输入面板 ── -->
      <div class="lg:col-span-2">
        <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-4">

          <!-- 移动端 2列 / 桌面端 1列 -->
          <div class="grid grid-cols-2 lg:grid-cols-1 gap-3">

            <!-- 首期自由现金流：移动端占满2列 -->
            <div class="col-span-2 lg:col-span-1">
              <label class="block text-xs font-medium text-slate-600 mb-1">
                首期自由现金流<span class="text-slate-400 font-normal ml-1">元</span>
              </label>
              <input
                v-model.number="inputs.initialFCF"
                type="number"
                step="any"
                class="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900 bg-slate-50 focus:outline-none focus:border-indigo-400 focus:bg-white transition-all"
              />
            </div>

            <!-- 高增长年数 -->
            <div>
              <label class="block text-xs font-medium text-slate-600 mb-1">
                高增长年数<span class="text-slate-400 font-normal ml-1">年</span>
              </label>
              <input
                v-model.number="inputs.growthYears"
                type="number"
                min="1"
                max="50"
                step="1"
                class="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900 bg-slate-50 focus:outline-none focus:border-indigo-400 focus:bg-white transition-all"
              />
            </div>

            <!-- 高增长阶段增长率 -->
            <div>
              <label class="block text-xs font-medium text-slate-600 mb-1">
                高增长增长率<span class="text-slate-400 font-normal ml-1">%/年</span>
              </label>
              <div class="relative">
                <input
                  v-model.number="inputs.growthRate"
                  type="number"
                  step="0.01"
                  class="w-full border border-slate-300 rounded-lg px-3 pr-7 py-2 text-sm text-slate-900 bg-slate-50 focus:outline-none focus:border-indigo-400 focus:bg-white transition-all"
                />
                <span class="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs">%</span>
              </div>
            </div>

            <!-- 永续增长率 -->
            <div>
              <label class="block text-xs font-medium text-slate-600 mb-1">
                永续增长率<span class="text-slate-400 font-normal ml-1">%/年</span>
              </label>
              <div class="relative">
                <input
                  v-model.number="inputs.perpetualGrowthRate"
                  type="number"
                  step="0.01"
                  class="w-full border border-slate-300 rounded-lg px-3 pr-7 py-2 text-sm text-slate-900 bg-slate-50 focus:outline-none focus:border-indigo-400 focus:bg-white transition-all"
                />
                <span class="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs">%</span>
              </div>
            </div>

            <!-- 折现率 -->
            <div>
              <label class="block text-xs font-medium text-slate-600 mb-1">
                折现率 WACC<span class="text-slate-400 font-normal ml-1">%</span>
              </label>
              <div class="relative">
                <input
                  v-model.number="inputs.discountRate"
                  type="number"
                  step="0.01"
                  class="w-full border border-slate-300 rounded-lg px-3 pr-7 py-2 text-sm text-slate-900 bg-slate-50 focus:outline-none focus:border-indigo-400 focus:bg-white transition-all"
                />
                <span class="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs">%</span>
              </div>
            </div>

          </div>

          <!-- 错误提示 -->
          <p v-if="validationError" class="mt-3 text-xs text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
            {{ validationError }}
          </p>

          <!-- 操作按钮 -->
          <div class="flex gap-2 mt-3">
            <button
              type="button"
              @click="recalculate"
              class="flex-1 py-2 rounded-lg text-white text-sm font-semibold transition-all"
              style="background: linear-gradient(90deg, #4f46e5 0%, #3b82f6 100%)"
            >
              计算
            </button>
            <button
              type="button"
              @click="handleReset"
              class="flex-1 py-2 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 transition-all text-sm"
            >
              重置默认值
            </button>
          </div>
        </div>
      </div>

      <!-- ── 右侧：结果面板 ── -->
      <div class="lg:col-span-3 space-y-4">

        <template v-if="result">
          <!-- 总值高亮 -->
          <div class="rounded-2xl p-6 text-white shadow-lg" style="background: linear-gradient(135deg, #4f46e5 0%, #6366f1 50%, #3b82f6 100%)">
            <p class="text-sm opacity-75 mb-1 tracking-wide">自由现金流折现总值</p>
            <p class="text-3xl sm:text-4xl font-bold tracking-tight">
              {{ formatNumber(result.totalPV) }}
            </p>
            <p class="text-sm opacity-60 mt-1">{{ formatCurrency(result.totalPV) }}</p>
          </div>

          <!-- 拆分汇总 -->
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <!-- 高增长阶段现值 — 绿色 -->
            <div class="bg-emerald-50 border border-emerald-100 rounded-xl p-4">
              <p class="text-xs text-emerald-600 mb-1 font-medium">高增长阶段现值</p>
              <p class="text-base font-bold text-emerald-800">{{ formatCurrency(result.explicitPeriodPV) }}</p>
              <p class="text-xs text-emerald-500 mt-0.5">占比 {{ pct(result.explicitPeriodPV, result.totalPV) }}%</p>
            </div>
            <!-- 终值折现后 — 琥珀色 -->
            <div class="bg-amber-50 border border-amber-100 rounded-xl p-4">
              <p class="text-xs text-amber-600 mb-1 font-medium">终值（折现后）</p>
              <p class="text-base font-bold text-amber-800">{{ formatCurrency(result.terminalValuePV) }}</p>
              <p class="text-xs text-amber-500 mt-0.5">占比 {{ pct(result.terminalValuePV, result.totalPV) }}%</p>
            </div>
          </div>

          <!-- 逐年明细表 -->
          <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div class="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
              <div class="flex items-center gap-2">
                <div class="w-1 h-4 bg-indigo-400 rounded-full"></div>
                <h2 class="text-sm font-semibold text-slate-700">逐年明细</h2>
              </div>
              <span class="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">共 {{ result.rows.length }} 年</span>
            </div>
            <div class="overflow-x-auto">
              <table class="w-full text-sm">
                <thead>
                  <tr class="bg-indigo-50 text-xs text-indigo-600 tracking-wide">
                    <th class="px-4 py-3 text-right font-semibold">年份</th>
                    <th class="px-4 py-3 text-right font-semibold">自由现金流</th>
                    <th class="px-4 py-3 text-right font-semibold hidden sm:table-cell">折现系数</th>
                    <th class="px-4 py-3 text-right font-semibold">现值</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="(row, i) in result.rows"
                    :key="row.year"
                    class="border-t border-slate-50 transition-colors"
                    :class="i % 2 === 0 ? 'bg-white hover:bg-indigo-50/30' : 'bg-slate-50/50 hover:bg-indigo-50/30'"
                  >
                    <td class="px-4 py-3 text-right text-slate-500 text-xs">第 {{ row.year }} 年</td>
                    <td class="px-4 py-3 text-right font-mono text-slate-700">
                      {{ formatNumber(row.fcf) }}
                    </td>
                    <td class="px-4 py-3 text-right text-slate-400 hidden sm:table-cell">
                      {{ row.discountFactor.toFixed(4) }}
                    </td>
                    <td class="px-4 py-3 text-right font-mono font-semibold text-indigo-600">
                      {{ formatNumber(row.presentValue) }}
                    </td>
                  </tr>
                  <!-- 终值行 -->
                  <tr class="border-t border-amber-100 bg-amber-50/70 hover:bg-amber-50 transition-colors">
                    <td class="px-4 py-3 text-right text-amber-700 font-semibold text-xs">终值</td>
                    <td class="px-4 py-3 text-right font-mono text-amber-700">
                      {{ formatNumber(result.terminalValue) }}
                    </td>
                    <td class="px-4 py-3 text-right text-amber-500 hidden sm:table-cell">
                      {{ (1 / Math.pow(1 + inputs.discountRate / 100, inputs.growthYears)).toFixed(4) }}
                    </td>
                    <td class="px-4 py-3 text-right font-mono font-bold text-amber-700">
                      {{ formatNumber(result.terminalValuePV) }}
                    </td>
                  </tr>
                </tbody>
                <tfoot>
                  <tr class="text-white" style="background: linear-gradient(90deg, #4f46e5 0%, #3b82f6 100%)">
                    <td class="px-4 py-3 text-right font-semibold text-sm" colspan="3">折现总值</td>
                    <td class="px-4 py-3 text-right font-mono font-bold text-base">
                      {{ formatNumber(result.totalPV) }}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </template>

        <!-- 错误占位 -->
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
    <div class="mt-8 bg-indigo-950/5 rounded-2xl border border-indigo-100 p-5">
      <div class="flex items-center gap-2 mb-3">
        <div class="w-1 h-4 bg-indigo-400 rounded-full"></div>
        <h3 class="text-sm font-semibold text-indigo-900">计算公式说明</h3>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-indigo-700 leading-relaxed">
        <div class="bg-white/60 rounded-xl p-3 border border-indigo-50">
          <p class="font-semibold text-indigo-800 mb-1.5">高增长阶段（第 1~x 年）</p>
          <p class="text-indigo-600">FCF<sub>t</sub> = FCF<sub>0</sub> × (1+g)ᵗ</p>
          <p class="text-indigo-600">PV<sub>t</sub> = FCF<sub>t</sub> ÷ (1+r)ᵗ</p>
        </div>
        <div class="bg-white/60 rounded-xl p-3 border border-indigo-50">
          <p class="font-semibold text-indigo-800 mb-1.5">终值（Gordon 增长模型）</p>
          <p class="text-indigo-600">TV = FCF<sub>x</sub> × (1+z) ÷ (r−z)</p>
          <p class="text-indigo-600">PV<sub>TV</sub> = TV ÷ (1+r)ˣ</p>
        </div>
        <div class="bg-white/60 rounded-xl p-3 border border-indigo-50">
          <p class="font-semibold text-indigo-800 mb-1.5">折现总值</p>
          <p class="text-indigo-600">DCF = Σ PV<sub>t</sub> + PV<sub>TV</sub></p>
          <p class="mt-1 text-indigo-400">g=高增长率，z=永续增长率，r=折现率</p>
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

watch(() => ({ ...inputs }), recalculate, { immediate: true })

function handleReset() {
  Object.assign(inputs, DEFAULT_INPUTS)
}

function pct(part: number, total: number): string {
  if (!total) return '0'
  return ((part / total) * 100).toFixed(1)
}
</script>
