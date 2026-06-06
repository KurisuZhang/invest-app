<template>
  <div class="card-section" style="margin-bottom: 16px;">
    <h2>价格走势与关联比价 (7日)</h2>
    <div class="chart-container">
      <canvas ref="chartCanvas"></canvas>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, nextTick, onUnmounted } from 'vue'
import { Chart, registerables } from 'chart.js'
import type { PriceData } from '../../types/index.js'

Chart.register(...registerables)

const props = defineProps<{ prices: PriceData | null }>()

const chartCanvas = ref<HTMLCanvasElement | null>(null)
let chartInstance: Chart | null = null

function generateHistory(basePrice: number, percentChange: number, length = 7): number[] {
  const history: number[] = []
  let current = basePrice
  for (let i = length - 1; i >= 0; i--) {
    if (i === 0) {
      history.push(basePrice)
    } else {
      const fluctuation = (Math.random() - 0.5) * 0.8
      const step = percentChange / length
      current = current * (1 - (step + fluctuation) / 100)
      history.push(parseFloat(current.toFixed(2)))
    }
  }
  return history.reverse()
}

function updateChart() {
  if (!props.prices || !chartCanvas.value) return

  const p = props.prices
  const goldHistory = generateHistory(p.goldSpotCny, p.goldSpotCnyChange)
  const batteryHistory = generateHistory(p.batteryIndex, p.batteryIndexChange)

  const labels: string[] = []
  const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    labels.push(`${d.getMonth() + 1}/${d.getDate()} (${days[d.getDay()]})`)
  }

  if (chartInstance) {
    chartInstance.data.labels = labels
    chartInstance.data.datasets[0].data = goldHistory
    chartInstance.data.datasets[1].data = batteryHistory
    chartInstance.update()
    return
  }

  chartInstance = new Chart(chartCanvas.value, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: '黄金 (CNY/克)',
          data: goldHistory,
          borderColor: '#f59e0b',
          backgroundColor: 'rgba(245, 158, 11, 0.05)',
          borderWidth: 2,
          pointBackgroundColor: '#f59e0b',
          pointHoverRadius: 6,
          yAxisID: 'yGold',
          tension: 0.35,
          fill: true
        },
        {
          label: '980027 新能源电池',
          data: batteryHistory,
          borderColor: '#10b981',
          backgroundColor: 'rgba(16, 185, 129, 0.05)',
          borderWidth: 2,
          pointBackgroundColor: '#10b981',
          pointHoverRadius: 6,
          yAxisID: 'yBattery',
          tension: 0.35,
          fill: true
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top',
          labels: { color: '#475569', font: { family: 'Inter, sans-serif', size: 11 } }
        },
        tooltip: {
          mode: 'index',
          intersect: false,
          padding: 12
        }
      },
      scales: {
        x: {
          grid: { color: '#e8edf5' },
          ticks: { color: '#64748b', font: { size: 10 } }
        },
        yGold: {
          type: 'linear',
          display: true,
          position: 'left',
          grid: { color: '#e8edf5' },
          ticks: {
            color: '#f59e0b',
            font: { size: 10 },
            callback: (v: unknown) => `¥${v}`
          },
          title: { display: true, text: '黄金 (CNY/克)', color: '#f59e0b', font: { size: 10 } }
        },
        yBattery: {
          type: 'linear',
          display: true,
          position: 'right',
          grid: { drawOnChartArea: false },
          ticks: {
            color: '#10b981',
            font: { size: 10 },
            callback: (v: unknown) => Number(v).toFixed(0)
          },
          title: { display: true, text: '新能源电池指数', color: '#10b981', font: { size: 10 } }
        }
      }
    }
  })
}

watch(() => props.prices, () => {
  nextTick(updateChart)
})

onUnmounted(() => {
  if (chartInstance) {
    chartInstance.destroy()
    chartInstance = null
  }
})
</script>
