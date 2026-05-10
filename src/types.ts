/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface SaleRecord {
  orderNumber: string;
  product: string;
  price: number;
  date: string;
  paymentMethod: string;
}

export interface DashboardStats {
  totalRevenue: number;
  totalOrders: number;
  avgOrderValue: number;
  uniqueProducts: number;
}
