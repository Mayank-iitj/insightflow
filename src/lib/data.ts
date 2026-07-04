// Synthetic data generators for InsightFlow AI platform

export interface DataPoint {
  timestamp: string;
  value: number;
  label?: string;
}

export interface KPIData {
  id: string;
  title: string;
  value: string;
  change: number;
  unit: string;
  color: string;
  trend: number[];
}

export interface Alert {
  id: string;
  title: string;
  description: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  timestamp: string;
  dataset: string;
  acknowledged: boolean;
}

export interface Anomaly {
  id: string;
  metric: string;
  value: number;
  expected: number;
  deviation: number;
  severity: string;
  timestamp: string;
}

export interface Recommendation {
  id: string;
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  roi: string;
  savings: string;
  confidence: number;
  category: string;
  actions: string[];
}

export interface ForecastData {
  timestamp: string;
  actual?: number;
  predicted: number;
  lower: number;
  upper: number;
}

export interface BenchmarkResult {
  operation: string;
  cpuTime: number;
  gpuTime: number;
  speedup: number;
  rows: number;
}

// Time series generator
export function generateTimeSeries(
  days: number,
  baseValue: number,
  volatility: number = 0.1,
  trend: number = 0
): DataPoint[] {
  const points: DataPoint[] = [];
  const now = new Date();
  let value = baseValue;

  for (let i = days; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    value = value * (1 + trend / 365) + (Math.random() - 0.5) * volatility * baseValue;
    value = Math.max(0, value);
    points.push({
      timestamp: date.toISOString().split('T')[0],
      value: Math.round(value * 100) / 100,
    });
  }
  return points;
}

// Hourly time series
export function generateHourlySeries(
  hours: number,
  baseValue: number,
  volatility: number = 0.15
): DataPoint[] {
  const points: DataPoint[] = [];
  const now = new Date();
  let value = baseValue;

  for (let i = hours; i >= 0; i--) {
    const date = new Date(now);
    date.setHours(date.getHours() - i);
    // Simulate daily patterns
    const hourOfDay = date.getHours();
    const dailyFactor = 0.7 + 0.6 * Math.sin((hourOfDay - 6) * Math.PI / 12);
    value = baseValue * dailyFactor + (Math.random() - 0.5) * volatility * baseValue;
    value = Math.max(0, value);
    points.push({
      timestamp: date.toISOString(),
      value: Math.round(value * 100) / 100,
    });
  }
  return points;
}

// KPI data
export function generateKPIs(): KPIData[] {
  return [
    {
      id: 'records',
      title: 'Records Processed',
      value: '847.3M',
      change: 12.4,
      unit: 'rows',
      color: '#3b82f6',
      trend: [65, 72, 68, 80, 85, 79, 88, 92, 87, 95, 90, 100],
    },
    {
      id: 'gpu-util',
      title: 'GPU Utilization',
      value: '94.7%',
      change: 3.2,
      unit: '%',
      color: '#76b900',
      trend: [78, 82, 88, 84, 91, 89, 94, 92, 95, 93, 96, 95],
    },
    {
      id: 'anomalies',
      title: 'Anomalies Detected',
      value: '2,847',
      change: -8.3,
      unit: 'events',
      color: '#f97316',
      trend: [45, 52, 48, 58, 42, 38, 50, 44, 40, 35, 32, 28],
    },
    {
      id: 'insights',
      title: 'AI Insights Generated',
      value: '12,489',
      change: 28.7,
      unit: 'insights',
      color: '#6366f1',
      trend: [30, 35, 40, 45, 52, 60, 68, 75, 80, 88, 95, 100],
    },
    {
      id: 'speedup',
      title: 'GPU Speedup Factor',
      value: '47.3x',
      change: 5.1,
      unit: 'faster',
      color: '#06b6d4',
      trend: [30, 33, 36, 38, 40, 42, 43, 44, 45, 46, 47, 47],
    },
    {
      id: 'cost-savings',
      title: 'Cost Savings (MTD)',
      value: '$284,920',
      change: 18.9,
      unit: 'USD',
      color: '#a855f7',
      trend: [55, 60, 65, 68, 72, 75, 78, 80, 84, 88, 92, 100],
    },
  ];
}

// Alerts
export function generateAlerts(): Alert[] {
  const alerts: Alert[] = [
    {
      id: 'a1',
      title: 'Critical: Hospital ICU Capacity Threshold Exceeded',
      description: 'ICU bed utilization at 94.2% — 3 facilities require immediate resource allocation',
      severity: 'critical',
      timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
      dataset: 'Healthcare',
      acknowledged: false,
    },
    {
      id: 'a2',
      title: 'Revenue Anomaly: Retail Stores Cluster 7',
      description: 'Revenue dropped 34% below expected baseline across 12 stores — potential supply issue',
      severity: 'high',
      timestamp: new Date(Date.now() - 18 * 60 * 1000).toISOString(),
      dataset: 'Retail',
      acknowledged: false,
    },
    {
      id: 'a3',
      title: 'Supply Chain Disruption Detected',
      description: 'AI model predicts 72% probability of delivery delays affecting 847 SKUs next week',
      severity: 'high',
      timestamp: new Date(Date.now() - 42 * 60 * 1000).toISOString(),
      dataset: 'Supply Chain',
      acknowledged: false,
    },
    {
      id: 'a4',
      title: 'Energy Consumption Spike — Zone 4',
      description: 'Power draw 28% above norm — possible equipment malfunction or unauthorized usage',
      severity: 'medium',
      timestamp: new Date(Date.now() - 1.2 * 60 * 60 * 1000).toISOString(),
      dataset: 'Energy',
      acknowledged: false,
    },
    {
      id: 'a5',
      title: 'Air Quality Index Degradation',
      description: 'PM2.5 levels exceeded safe thresholds in 8 monitoring stations — alert sent to city admin',
      severity: 'medium',
      timestamp: new Date(Date.now() - 2.5 * 60 * 60 * 1000).toISOString(),
      dataset: 'Environmental',
      acknowledged: true,
    },
    {
      id: 'a6',
      title: 'Predictive Maintenance Alert — Machine Line 3',
      description: 'Vibration sensor anomaly suggests bearing failure within 72 hours',
      severity: 'high',
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
      dataset: 'Manufacturing',
      acknowledged: false,
    },
    {
      id: 'a7',
      title: 'GPU Thermal Throttle Warning',
      description: 'Worker node gpu-node-04 operating at 87°C — check cooling system',
      severity: 'low',
      timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
      dataset: 'Infrastructure',
      acknowledged: true,
    },
    {
      id: 'a8',
      title: 'Fraud Pattern Detected — Financial Cluster',
      description: 'Isolation Forest flagged 234 transactions matching known fraud signatures with 96.4% confidence',
      severity: 'critical',
      timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
      dataset: 'Financial',
      acknowledged: false,
    },
  ];
  return alerts;
}

// Anomalies
export function generateAnomalies(): Anomaly[] {
  return [
    { id: '1', metric: 'ICU Bed Occupancy', value: 94.2, expected: 72.0, deviation: 30.8, severity: 'critical', timestamp: new Date(Date.now() - 300000).toISOString() },
    { id: '2', metric: 'Store Revenue — Cluster 7', value: 42300, expected: 64000, deviation: -33.9, severity: 'high', timestamp: new Date(Date.now() - 1080000).toISOString() },
    { id: '3', metric: 'Delivery Lead Time', value: 8.4, expected: 5.1, deviation: 64.7, severity: 'high', timestamp: new Date(Date.now() - 2520000).toISOString() },
    { id: '4', metric: 'Power Consumption — Zone 4', value: 284.7, expected: 222.0, deviation: 28.2, severity: 'medium', timestamp: new Date(Date.now() - 4320000).toISOString() },
    { id: '5', metric: 'PM2.5 Air Quality Index', value: 187.3, expected: 45.0, deviation: 316.2, severity: 'high', timestamp: new Date(Date.now() - 9000000).toISOString() },
    { id: '6', metric: 'Machine Vibration — Line 3', value: 4.82, expected: 1.20, deviation: 301.7, severity: 'high', timestamp: new Date(Date.now() - 14400000).toISOString() },
  ];
}

// Recommendations
export function generateRecommendations(): Recommendation[] {
  return [
    {
      id: 'r1',
      title: 'Redistribute ICU Staff Across 3 Facilities',
      description: 'AI analysis identifies capacity imbalance — shift 12 nurses from St. Mary\'s (61% capacity) to City General (94%). Reduces risk score from 8.7 to 3.2.',
      impact: 'high',
      roi: '340%',
      savings: '$142,000/month',
      confidence: 94.2,
      category: 'Healthcare',
      actions: ['Transfer 12 nursing staff', 'Activate 8 reserve beds', 'Alert logistics team'],
    },
    {
      id: 'r2',
      title: 'Emergency Stock Replenishment — 847 SKUs',
      description: 'Predictive model forecasts stockouts in 72 hours for high-velocity items. Expedite orders from 3 suppliers to prevent $2.4M in lost revenue.',
      impact: 'high',
      roi: '520%',
      savings: '$2,400,000',
      confidence: 87.6,
      category: 'Retail',
      actions: ['Place emergency PO with Supplier A', 'Activate safety stock', 'Notify store managers'],
    },
    {
      id: 'r3',
      title: 'Dynamic Routing Optimization — Zone 7-12',
      description: 'Clustering analysis identified 34% route inefficiency. Optimized routes reduce delivery time by 2.1 hours avg and cut fuel costs by $47k/month.',
      impact: 'medium',
      roi: '280%',
      savings: '$47,000/month',
      confidence: 91.3,
      category: 'Logistics',
      actions: ['Update routing algorithm', 'Notify 84 drivers', 'Monitor KPIs for 48h'],
    },
    {
      id: 'r4',
      title: 'Predictive Maintenance — Manufacturing Line 3',
      description: 'LSTM model detects bearing degradation signature. Schedule maintenance within 48h to prevent catastrophic failure estimated at $840k replacement cost.',
      impact: 'high',
      roi: '1,200%',
      savings: '$840,000',
      confidence: 96.8,
      category: 'Manufacturing',
      actions: ['Schedule maintenance crew', 'Order replacement bearing', 'Adjust production schedule'],
    },
    {
      id: 'r5',
      title: 'Peak Load Shifting — Energy Grid Sector 4',
      description: 'Time-series forecast shows 22% cost reduction opportunity by shifting 34% of flexible loads to off-peak hours (2AM-6AM). Annual savings: $284k.',
      impact: 'medium',
      roi: '190%',
      savings: '$284,000/year',
      confidence: 82.4,
      category: 'Energy',
      actions: ['Configure smart schedulers', 'Alert facility managers', 'Submit grid request'],
    },
  ];
}

// GPU Benchmark data
export function generateBenchmarkData(): BenchmarkResult[] {
  return [
    { operation: 'DataFrame Join (500M rows)', cpuTime: 284.7, gpuTime: 4.8, speedup: 59.3, rows: 500000000 },
    { operation: 'GroupBy Aggregation (1B rows)', cpuTime: 412.3, gpuTime: 7.2, speedup: 57.3, rows: 1000000000 },
    { operation: 'Feature Engineering (200M rows)', cpuTime: 156.8, gpuTime: 3.1, speedup: 50.6, rows: 200000000 },
    { operation: 'XGBoost Training (50M samples)', cpuTime: 340.2, gpuTime: 8.4, speedup: 40.5, rows: 50000000 },
    { operation: 'Isolation Forest (100M rows)', cpuTime: 512.6, gpuTime: 9.8, speedup: 52.3, rows: 100000000 },
    { operation: 'Time-series Decomposition', cpuTime: 89.4, gpuTime: 2.1, speedup: 42.6, rows: 10000000 },
    { operation: 'K-Means Clustering (250M pts)', cpuTime: 445.2, gpuTime: 11.2, speedup: 39.7, rows: 250000000 },
    { operation: 'Spark ETL Pipeline (2B rows)', cpuTime: 1820.0, gpuTime: 38.4, speedup: 47.4, rows: 2000000000 },
  ];
}

// Forecast data
export function generateForecastData(days: number): ForecastData[] {
  const data: ForecastData[] = [];
  const now = new Date();
  let baseValue = 85000;
  
  // Historical (last 30 days)
  for (let i = 30; i >= 1; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    baseValue = baseValue * (1 + (Math.random() - 0.48) * 0.08);
    const noise = (Math.random() - 0.5) * 5000;
    data.push({
      timestamp: date.toISOString().split('T')[0],
      actual: Math.max(0, baseValue + noise),
      predicted: Math.max(0, baseValue + noise * 0.7),
      lower: Math.max(0, baseValue - 8000),
      upper: baseValue + 8000,
    });
  }
  
  // Forecast (future)
  for (let i = 1; i <= days; i++) {
    const date = new Date(now);
    date.setDate(date.getDate() + i);
    baseValue = baseValue * (1 + 0.003 + (Math.random() - 0.5) * 0.04);
    const uncertainty = i * 1200; // Grows with forecast horizon
    data.push({
      timestamp: date.toISOString().split('T')[0],
      predicted: Math.max(0, baseValue),
      lower: Math.max(0, baseValue - uncertainty),
      upper: baseValue + uncertainty,
    });
  }
  
  return data;
}

// Scatter data for analytics
export function generateScatterData(n: number = 200) {
  return Array.from({ length: n }, () => ({
    x: Math.random() * 100,
    y: Math.random() * 100,
    z: Math.random() * 50,
    category: ['Healthcare', 'Retail', 'Logistics', 'Energy', 'Financial'][Math.floor(Math.random() * 5)],
  }));
}

// Heatmap data
export function generateHeatmapData() {
  const hours = Array.from({ length: 24 }, (_, i) => `${i}:00`);
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  
  return days.flatMap((day, di) =>
    hours.map((hour, hi) => {
      const peakFactor = (hi >= 8 && hi <= 18) ? 2 : 0.5;
      const weekendFactor = (di >= 5) ? 0.4 : 1;
      return [hi, di, Math.round(Math.random() * 100 * peakFactor * weekendFactor)];
    })
  );
}

// Category breakdown for pie/donut
export function generateCategoryData() {
  return [
    { name: 'Healthcare', value: 28.4, color: '#3b82f6' },
    { name: 'Retail', value: 22.1, color: '#6366f1' },
    { name: 'Supply Chain', value: 18.7, color: '#06b6d4' },
    { name: 'Energy', value: 14.3, color: '#76b900' },
    { name: 'Financial', value: 10.2, color: '#a855f7' },
    { name: 'Environmental', value: 6.3, color: '#f97316' },
  ];
}

// Pipeline stages
export const PIPELINE_STAGES = [
  { id: 'source', label: 'Data Sources', icon: 'Database', status: 'done', duration: 0.2, detail: 'CSV, APIs, IoT, ERP' },
  { id: 'gcs', label: 'Cloud Storage', icon: 'Cloud', status: 'done', duration: 1.4, detail: 'Google Cloud Storage' },
  { id: 'spark', label: 'Apache Spark', icon: 'Zap', status: 'done', duration: 12.8, detail: 'Distributed ETL' },
  { id: 'rapids', label: 'Spark RAPIDS', icon: 'Cpu', status: 'done', duration: 0.28, detail: 'GPU Accelerated' },
  { id: 'cudf', label: 'cuDF Processing', icon: 'Layers', status: 'done', duration: 0.09, detail: 'NVIDIA RAPIDS cuDF' },
  { id: 'bigquery', label: 'BigQuery', icon: 'BarChart2', status: 'running', duration: null, detail: 'Data Warehouse' },
  { id: 'ml', label: 'ML Pipeline', icon: 'Brain', status: 'pending', duration: null, detail: 'XGBoost, LSTM, Prophet' },
  { id: 'gemini', label: 'Gemini Agent', icon: 'Sparkles', status: 'pending', duration: null, detail: 'AI Insights' },
  { id: 'dashboard', label: 'Dashboard', icon: 'LayoutDashboard', status: 'pending', duration: null, detail: 'Real-time Updates' },
];

// Sample dataset configs
export const SAMPLE_DATASETS = [
  {
    id: 'healthcare',
    name: 'Hospital Resource Analytics',
    description: 'Patient flow, bed utilization, staff allocation across 24 hospitals',
    rows: '4.2M',
    columns: 47,
    size: '2.8 GB',
    tags: ['Healthcare', 'Operations', 'Resource Planning'],
    color: '#3b82f6',
    icon: '🏥',
    recommended: true,
    type: 'CSV',
  },
  {
    id: 'retail',
    name: 'Retail Sales Intelligence',
    description: 'Transactions, inventory, customer behavior across 1,200 stores',
    rows: '28.7M',
    columns: 63,
    size: '14.2 GB',
    tags: ['Retail', 'Sales', 'Customer Analytics'],
    color: '#6366f1',
    icon: '🛍️',
    recommended: false,
    type: 'Parquet',
  },
  {
    id: 'supply-chain',
    name: 'Supply Chain Optimization',
    description: 'Shipments, delays, supplier performance, demand forecasting',
    rows: '12.4M',
    columns: 52,
    size: '7.6 GB',
    tags: ['Logistics', 'Supply Chain', 'Forecasting'],
    color: '#06b6d4',
    icon: '🚢',
    recommended: false,
    type: 'JSON',
  },
  {
    id: 'energy',
    name: 'Smart Grid Energy Analytics',
    description: 'Power consumption, generation, grid stability across 8,400 sensors',
    rows: '847M',
    columns: 28,
    size: '412 GB',
    tags: ['Energy', 'IoT', 'Time Series'],
    color: '#76b900',
    icon: '⚡',
    recommended: false,
    type: 'CSV',
  },
  {
    id: 'environmental',
    name: 'Environmental Monitoring',
    description: 'Air quality, weather, pollution sensors from 2,400 stations',
    rows: '124M',
    columns: 34,
    size: '68 GB',
    tags: ['Environment', 'IoT', 'Geospatial'],
    color: '#f97316',
    icon: '🌍',
    recommended: false,
    type: 'Avro',
  },
];

// AI Insights
export const AI_INSIGHTS = [
  {
    id: 'i1',
    category: 'Anomaly Detection',
    title: 'Unusual Revenue Pattern in Southeast Region',
    summary: 'Revenue in the Southeast cluster declined 34% compared to same-day last week. Root cause analysis points to a supply disruption affecting 3 distribution centers. Immediate intervention recommended.',
    severity: 'high',
    confidence: 92.4,
    timestamp: new Date(Date.now() - 8 * 60 * 1000).toISOString(),
    sqlQuery: `SELECT store_id, SUM(revenue) as total_revenue, 
  LAG(SUM(revenue), 7) OVER (PARTITION BY store_id ORDER BY date) as last_week,
  ((SUM(revenue) - LAG(SUM(revenue), 7) OVER (PARTITION BY store_id ORDER BY date)) / 
   LAG(SUM(revenue), 7) OVER (PARTITION BY store_id ORDER BY date)) * 100 as pct_change
FROM retail.daily_sales 
WHERE region = 'southeast' AND date >= CURRENT_DATE - 14
GROUP BY store_id, date
HAVING pct_change < -30
ORDER BY pct_change ASC`,
  },
  {
    id: 'i2',
    category: 'Forecasting',
    title: '30-Day Revenue Forecast: +18.4% Growth Projected',
    summary: 'Prophet + LSTM ensemble model forecasts 18.4% revenue growth over the next 30 days, driven by seasonal demand acceleration and recent promotional campaign effects. Confidence interval: [14.2%, 22.7%].',
    severity: 'info',
    confidence: 87.6,
    timestamp: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
    sqlQuery: `SELECT date, predicted_revenue, lower_bound, upper_bound, model_confidence
FROM ml.revenue_forecast
WHERE forecast_date BETWEEN CURRENT_DATE AND CURRENT_DATE + 30
ORDER BY date`,
  },
  {
    id: 'i3',
    category: 'Risk Assessment',
    title: 'Supply Chain Risk: High Probability of Disruption',
    summary: '3 critical suppliers show payment delay patterns historically preceding delivery failures. Combined exposure: $4.2M in pending orders. Recommend immediate supplier diversification for SKUs in risk category.',
    severity: 'critical',
    confidence: 78.3,
    timestamp: new Date(Date.now() - 52 * 60 * 1000).toISOString(),
    sqlQuery: `SELECT supplier_id, supplier_name, pending_value, risk_score, historical_failure_rate
FROM supply_chain.supplier_risk_scores
WHERE risk_score > 0.7
ORDER BY pending_value DESC`,
  },
];

// Helpers
export function formatTimeAgo(iso: string): string {
  const seconds = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

export function formatNumber(n: number): string {
  if (n >= 1e9) return (n / 1e9).toFixed(1) + 'B';
  if (n >= 1e6) return (n / 1e6).toFixed(1) + 'M';
  if (n >= 1e3) return (n / 1e3).toFixed(1) + 'K';
  return n.toString();
}
