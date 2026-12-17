"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  TrendingUp,
  TrendingDown,
} from "lucide-react";

interface KpiCardProps {
  title: string;
  metric: string;
  trend: string;
  trendDirection: "up" | "down";
  trendGood: boolean;
  comparison: string;
  supportingText: string;
  sparklineData: number[];
  glowType?: "teal" | "cyan";
  metricColor?: string;
}

function MiniSparkline({ data, isGood }: { data: number[]; isGood: boolean }) {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const height = 28;
  const width = 80;

  const points = data
    .map((val, i) => {
      const x = (i / (data.length - 1)) * width;
      const y = height - ((val - min) / range) * height;
      return `${x},${y}`;
    })
    .join(" ");

  const color = isGood ? "#20D9B7" : "#F87171";

  return (
    <svg width={width} height={height} className="overflow-visible">
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
}

export function KpiGrid() {
  const kpis: KpiCardProps[] = [
    {
      title: "Total Active Denials",
      metric: "1,428",
      trend: "-14.2%",
      trendDirection: "down",
      trendGood: true,
      comparison: "vs last month",
      supportingText: "428 claims auto-intercepted pre-837 submission",
      sparklineData: [45, 42, 38, 35, 30, 24, 18],
      metricColor: "text-[#F3FAFF]",
    },
    {
      title: "Recoverable Revenue",
      metric: "$4,826,450",
      trend: "+$1.2M",
      trendDirection: "up",
      trendGood: true,
      comparison: "identified yield",
      supportingText: "Algorithmically ranked by expected overturn probability",
      sparklineData: [20, 24, 28, 35, 42, 48, 55],
      glowType: "teal",
      metricColor: "keyword-teal",
    },
    {
      title: "Preventable Denial Rate",
      metric: "3.4%",
      trend: "-8.4%",
      trendDirection: "down",
      trendGood: true,
      comparison: "from 11.8% baseline",
      supportingText: "Front-end eligibility & scheduling hard-stops active",
      sparklineData: [11.8, 10.5, 9.2, 7.8, 5.5, 4.1, 3.4],
      metricColor: "text-[#F3FAFF]",
    },
    {
      title: "First-Pass Acceptance",
      metric: "98.2%",
      trend: "+5.1%",
      trendDirection: "up",
      trendGood: true,
      comparison: "clearinghouse acceptance",
      supportingText: "999/277CA zero-defect transmission standard",
      sparklineData: [92, 93, 94, 95, 96, 97.5, 98.2],
      glowType: "cyan",
      metricColor: "keyword-cyan",
    },
    {
      title: "Appeals Overturn Win",
      metric: "88.4%",
      trend: "+46.4%",
      trendDirection: "up",
      trendGood: true,
      comparison: "vs manual 42% benchmark",
      supportingText: "LCD/NCD cited clinical appeal packages",
      sparklineData: [42, 50, 62, 71, 79, 84, 88.4],
      glowType: "cyan",
      metricColor: "keyword-cyan",
    },
    {
      title: "Average Days in A/R",
      metric: "34.1 Days",
      trend: "-18.3 Days",
      trendDirection: "down",
      trendGood: true,
      comparison: "vs 52.4 industry avg",
      supportingText: "Cash velocity accelerated by automated resolution",
      sparklineData: [52, 49, 46, 42, 39, 36, 34.1],
      metricColor: "text-[#F3FAFF]",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {kpis.map((kpi, idx) => (
        <motion.div
          key={kpi.title}
          initial={{ opacity: 0.96, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.35, delay: idx * 0.03, ease: [0.16, 1, 0.3, 1] }}
          whileHover={{ y: -4, transition: { duration: 0.2 } }}
          className="rounded-xl border border-[#1E293B] bg-[#0B1220] p-4 sm:p-5 flex flex-col justify-between hover:border-[#20D9B7]/50 hover:shadow-[0_10px_25px_-8px_rgba(32,217,183,0.18)] transition-all shadow-sm relative overflow-hidden"
        >
          <div>
            <div className="flex items-center justify-between text-xs text-white/90 mb-1 font-heading font-medium tracking-tight">
              <span>{kpi.title}</span>
              <MiniSparkline data={kpi.sparklineData} isGood={kpi.trendGood} />
            </div>

            <div className={`mt-2 text-2xl font-heading font-bold tracking-tight tabular-nums ${kpi.metricColor || "text-[#F3FAFF]"}`}>
              {kpi.metric}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 mt-1.5 text-xs font-mono">
              <span
                className={`font-semibold flex items-center gap-0.5 text-[11px] px-1.5 py-0.5 rounded shrink-0 ${
                  kpi.trendGood
                    ? "text-[#20D9B7] bg-[#20D9B7]/10"
                    : "text-[#F87171] bg-rose-500/10"
                }`}
              >
                {kpi.trendDirection === "up" ? (
                  <TrendingUp className="w-3 h-3" />
                ) : (
                  <TrendingDown className="w-3 h-3" />
                )}
                {kpi.trend}
              </span>
              <span className="text-[11px] text-[#94A3B8]">{kpi.comparison}</span>
            </div>
          </div>

          <p className="mt-3 pt-2.5 border-t border-[#1E293B] text-[11px] font-body text-[#A7B4C7] leading-tight">
            {kpi.supportingText}
          </p>
        </motion.div>
      ))}
    </div>
  );
}
