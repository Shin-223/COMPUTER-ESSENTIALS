import { listProducts } from '../app/api/products'

export async function fetchProducts() {
  return listProducts()
}

export async function fetchProductsBySkus(skus) {
  const all = await listProducts()
  const set = new Set(skus)
  return all.filter((p) => set.has(p.sku))
}
