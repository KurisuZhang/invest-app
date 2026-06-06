<template>
  <div class="trade-form card-section">
    <h2>录入交易</h2>
    <div class="form-tabs">
      <button :class="{ active: mode === 'buy' }" @click="mode = 'buy'">买入</button>
      <button :class="{ active: mode === 'sell' }" @click="mode = 'sell'">卖出</button>
    </div>
    <div class="form-fields">
      <div class="form-group">
        <label>日期</label>
        <input type="date" v-model="form.date">
      </div>
      <template v-if="mode === 'buy'">
        <div class="form-group"><label>申请金额</label><input type="number" v-model="form.applyAmount" step="0.01"></div>
        <div class="form-group"><label>确认份额</label><input type="number" v-model="form.shares" step="0.01"></div>
        <div class="form-group"><label>确认净值</label><input type="number" v-model="form.nav" step="0.0001"></div>
      </template>
      <template v-else>
        <div class="form-group"><label>到账金额</label><input type="number" v-model="form.receivedAmount" step="0.01"></div>
        <div class="form-group"><label>卖出份额</label><input type="number" v-model="form.shares" step="0.01"></div>
        <div class="form-group"><label>确认净值</label><input type="number" v-model="form.nav" step="0.0001"></div>
      </template>
      <div class="form-group"><label>手续费</label><input type="number" v-model="form.fee" step="0.01"></div>
    </div>
    <button class="btn-primary" @click="submit" :disabled="submitting">确认{{ mode === 'buy' ? '买入' : '卖出' }}</button>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRoute } from 'vue-router'
import { useTradesStore } from '../../stores/trades.js'
import type { Trade } from '../../types/index.js'

const emit = defineEmits<{
  submitted: []
}>()

const route = useRoute()
const tradesStore = useTradesStore()

const mode = ref<'buy' | 'sell'>('buy')
const submitting = ref(false)

interface TradeForm {
  date: string
  applyAmount: string
  receivedAmount: string
  shares: string
  nav: string
  fee: number | string
}

const form = reactive<TradeForm>({
  date: new Date().toISOString().split('T')[0],
  applyAmount: '',
  receivedAmount: '',
  shares: '',
  nav: '',
  fee: 0
})

async function submit(): Promise<void> {
  if (submitting.value) return
  submitting.value = true
  try {
    const secId = route.params.id as string
    const trade: Omit<Trade, 'id'> = {
      type: mode.value,
      date: form.date,
      fee: Number(form.fee) || 0,
      shares: Number(form.shares) || 0,
      nav: Number(form.nav) || 0
    }
    if (mode.value === 'buy') {
      trade.applyAmount = Number(form.applyAmount) || 0
    } else {
      trade.receivedAmount = Number(form.receivedAmount) || 0
    }
    await tradesStore.addTrade(secId, trade)
    emit('submitted')
    Object.assign(form, { applyAmount: '', receivedAmount: '', shares: '', nav: '', fee: 0 })
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.card-section {
  background: var(--surface);
  border-radius: 8px;
  padding: 18px;
  margin-bottom: 16px;
  border: 1px solid var(--line);
}
.card-section h2 {
  font-size: 16px;
  margin-bottom: 14px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--line);
  font-weight: 850;
}
.form-tabs { display: flex; gap: 8px; margin-bottom: 12px; }
.form-tabs button {
  padding: 6px 16px; border: 1px solid var(--line); border-radius: 6px;
  background: var(--surface); cursor: pointer; font-weight: 600;
}
.form-tabs button.active { background: var(--green); color: #fff; border-color: var(--green); }
.form-fields {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 10px;
  margin-bottom: 12px;
}
.form-fields .form-group label { font-size: 11px; }
.btn-primary {
  background: var(--green);
  color: #fff;
  border: none;
  border-radius: 6px;
  padding: 8px 20px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.2s;
}
.btn-primary:hover { opacity: 0.9; }
</style>
