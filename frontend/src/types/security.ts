export interface Security {
  id: string
  code: string
  name: string
  type: 'fund' | 'stock' | 'etf'  // 源代码使用 'etf'，保持一致
}
