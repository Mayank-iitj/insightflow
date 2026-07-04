# InsightFlow AI

InsightFlow AI is a next-generation GPU-accelerated analytics platform that transforms raw data into actionable insights in real-time. Built for enterprise scale, it leverages NVIDIA RAPIDS and cuDF to process massive datasets 50x faster than traditional CPU-based pipelines.

## Features

- **GPU-Accelerated ETL**: Ingest and process gigabytes of data in seconds using Apache Spark and RAPIDS.
- **AI-Powered Insights**: Get automated anomaly detection, forecasting, and natural language query generation using Gemini.
- **Interactive Dashboards**: Visualize complex data streams with responsive, dynamic charts and telemetry.
- **Real-Time Alerting**: Configure AI-driven rules to detect critical events instantly.
- **Predictive Analytics**: Run complex machine learning models directly on the GPU for instant predictions.

## Tech Stack

- **Frontend**: Next.js 16 (App Router), React 19, Tailwind CSS v4, ECharts, Framer Motion
- **Backend**: Node.js, Next.js API Routes, Prisma
- **AI & Compute**: NVIDIA RAPIDS (cuDF, cuML), Apache Spark, Groq, Gemini
- **Deployment**: Docker, Kubernetes, Vercel

## Getting Started

1. Clone the repository
2. Install dependencies: `npm install`
3. Run the development server: `npm run dev`
4. Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Architecture

InsightFlow utilizes a modern decoupled architecture where the Next.js frontend interacts with a high-performance GPU backend for heavy computations. The platform is designed for zero-latency interactions even on datasets exceeding 1 billion rows.

## Hackathon

Built with ❤️ for the AI/Data Hackathon.
