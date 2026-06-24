<template>
  <div class="card-section">
    <h2>净值与持仓成本趋势</h2>
    <div class="chart-container">
      <canvas ref="chartCanvas"></canvas>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue'
import { Chart, registerables } from 'chart.js'
import type { CalcResult } from '../../types/index.js'

let chartRegistered = false
if (!chartRegistered) {
  Chart.register(...registerables)
  chartRegistered = true
}

const props = defineProps<{
  calc: CalcResult
}>()

const chartCanvas = ref<HTMLCanvasElement | null>(null)
let chartInstance: Chart | null = null

function renderChart(): void {
  if (!chartCanvas.value || !props.calc) return
  const { navData, costData } = props.calc
  if (!navData.length) return

  if (chartInstance) {
    chartInstance.destroy()
  }

  const labels = [...new Set(navData.map(p => p.x))]

  chartInstance = new Chart(chartCanvas.value, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: '交易净值',
          data: labels.map(l => {
            const point = navData.find(p => p.x === l)
            return point ? point.y : null
          }),
          borderColor: '#4a90d9',
          backgroundColor: '#4a90d9',
          borderWidth: 2,
          pointRadius: 3,
          fill: false,
          tension: 0
        },
        {
          label: '持仓成本',
          data: labels.map(l => {
            const point = costData.find(p => p.x === l)
            return point ? point.y : null
          }),
          borderColor: '#e74c3c',
          borderWidth: 2,
          borderDash: [6, 5],
          pointRadius: 0,
          fill: false,
          tension: 0
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: 'index',
        intersect: false
      },
      plugins: {
        legend: {
          position: 'top',
          align: 'end'
        },
        tooltip: {
          callbacks: {
            label: (ctx) => `${ctx.dataset.label}: ${ctx.parsed.y?.toFixed(4) || '--'}`
          }
        }
      },
      scales: {
        x: {
          ticks: {
            maxTicksLimit: 10,
            callback: function (this: any, val: any) {
              const label = this.getLabelForValue(val)
              return label ? label.slice(5) : ''
            }
          }
        },
        y: {
          ticks: {
            callback: (val) => (val as number).toFixed(4)
          }
        }
      }
    }
  })
}

watch(() => props.calc, () => renderChart(), { deep: true })
onMounted(() => renderChart())
onUnmounted(() => {
  if (chartInstance) {
    chartInstance.destroy()
    chartInstance = null
  }
})
</script>

<style scoped>
.chart-container {
  position: relative;
  height: var(--chart-height, 320px);
}
</style>
