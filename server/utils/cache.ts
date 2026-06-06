export class Cache<T> {
  private data: T | null = null
  private timestamp = 0

  constructor(private ttlMs: number) {}

  get(): T | null {
    if (this.data && Date.now() - this.timestamp < this.ttlMs) {
      return this.data
    }
    return null
  }

  set(value: T): void {
    this.data = value
    this.timestamp = Date.now()
  }
}
