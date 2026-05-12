"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth";
import { Header } from "@/components/Header";
import { Cart } from "@/components/Cart";
import dynamic from "next/dynamic";

const ReactECharts = dynamic(() => import("echarts-for-react"), { ssr: false });

export default function AdminPage() {
  const router = useRouter();
  const { user, isLoggedIn } = useAuthStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (!isLoggedIn || !user?.isAdmin) {
      router.replace("/");
    }
  }, [isLoggedIn, user, router]);

  if (!mounted) return null;
  if (!isLoggedIn || !user?.isAdmin) return null;

  return (
    <main className="min-h-screen bg-neutral-50">
      <Header />
      <Cart />

      <div className="pt-28 pb-16 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-10">
            <div>
              <p className="text-neutral-400 text-sm uppercase tracking-widest mb-1">
                Dashboard
              </p>
              <h1 className="text-3xl font-semibold text-neutral-900 tracking-tight">
                数据大屏
              </h1>
            </div>
            <div className="flex items-center gap-3 px-4 py-2 bg-green-50 border border-green-100 rounded-full">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
              </span>
              <span className="text-green-700 text-sm font-medium">实时监控中</span>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <StatCard
              label="当前在线"
              value={visitorCount}
              unit="人"
              color="green"
            />
            <StatCard
              label="今日访问"
              value={todayVisits}
              unit="次"
              color="blue"
            />
            <StatCard
              label="平均停留"
              value={avgDwell}
              unit="分钟"
              color="purple"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <ChartCard title="实时在线人数（近24小时）">
              {mounted && (
                <ReactECharts option={onlineChartOption} style={{ height: 320 }} />
              )}
            </ChartCard>
            <ChartCard title="商品点击热力图">
              {mounted && (
                <ReactECharts option={heatmapOption} style={{ height: 320 }} />
              )}
            </ChartCard>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <ChartCard title="用户停留时间分布">
              {mounted && (
                <ReactECharts option={dwellOption} style={{ height: 320 }} />
              )}
            </ChartCard>
            <ChartCard title="各时段访问趋势">
              {mounted && (
                <ReactECharts option={hourlyOption} style={{ height: 320 }} />
              )}
            </ChartCard>
          </div>
        </div>
      </div>
    </main>
  );
}

function StatCard({
  label,
  value,
  unit,
  color,
}: {
  label: string;
  value: number;
  unit: string;
  color: "green" | "blue" | "purple";
}) {
  const colors = {
    green: "bg-green-50 border-green-100 text-green-600",
    blue: "bg-blue-50 border-blue-100 text-blue-600",
    purple: "bg-purple-50 border-purple-100 text-purple-600",
  };

  const textColors = {
    green: "text-green-700",
    blue: "text-blue-700",
    purple: "text-purple-700",
  };

  return (
    <div className={`rounded-2xl border p-6 ${colors[color]}`}>
      <p className="text-sm opacity-70">{label}</p>
      <p className={`text-4xl font-semibold mt-2 tracking-tight ${textColors[color]}`}>
        {value}
        <span className="text-lg font-normal ml-1 opacity-60">{unit}</span>
      </p>
    </div>
  );
}

function ChartCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-2xl border border-neutral-100 p-6">
      <h3 className="text-sm font-medium text-neutral-600 mb-4">{title}</h3>
      {children}
    </div>
  );
}

// ----- mock data & chart options -----

const visitorCount = Math.floor(Math.random() * 40) + 10;
const todayVisits = Math.floor(Math.random() * 800) + 200;
const avgDwell = (Math.random() * 5 + 2).toFixed(1) as unknown as number;

const hours = [
  "00:00", "02:00", "04:00", "06:00", "08:00",
  "10:00", "12:00", "14:00", "16:00", "18:00", "20:00", "22:00",
];

const onlineData = [3, 2, 1, 2, 8, 18, 25, 32, 28, 22, 15, 8];

const onlineChartOption = {
  tooltip: { trigger: "axis" as const },
  grid: { left: 20, right: 20, top: 10, bottom: 10 },
  xAxis: {
    type: "category" as const,
    data: hours,
    axisLine: { lineStyle: { color: "#e5e5e5" } },
    axisLabel: { color: "#a3a3a3", fontSize: 10 },
    axisTick: { show: false },
  },
  yAxis: {
    type: "value" as const,
    splitLine: { lineStyle: { color: "#f5f5f5" } },
    axisLabel: { color: "#a3a3a3", fontSize: 10 },
    axisLine: { show: false },
    axisTick: { show: false },
  },
  series: [
    {
      data: onlineData,
      type: "line",
      smooth: true,
      symbol: "none",
      lineStyle: { color: "#171717", width: 2 },
      areaStyle: {
        color: {
          type: "linear",
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: "rgba(23,23,23,0.08)" },
            { offset: 1, color: "rgba(23,23,23,0)" },
          ],
        },
      },
    },
  ],
};

const productNames = ["SonicWave Pro", "AirBuds Elite", "StudioMax X", "SportBuds Pro"];
const clickData = [245, 187, 132, 98];

const heatmapOption = {
  tooltip: { trigger: "axis" as const },
  grid: { left: 20, right: 40, top: 10, bottom: 10 },
  xAxis: {
    type: "category" as const,
    data: productNames,
    axisLine: { lineStyle: { color: "#e5e5e5" } },
    axisLabel: { color: "#a3a3a3", fontSize: 10, rotate: 15 },
    axisTick: { show: false },
  },
  yAxis: {
    type: "value" as const,
    splitLine: { lineStyle: { color: "#f5f5f5" } },
    axisLabel: { color: "#a3a3a3", fontSize: 10 },
    axisLine: { show: false },
    axisTick: { show: false },
  },
  series: [
    {
      data: clickData,
      type: "bar",
      barWidth: 36,
      itemStyle: {
        borderRadius: [8, 8, 0, 0],
        color: (params: { dataIndex: number }) => {
          const shades = ["#404040", "#525252", "#737373", "#a3a3a3"];
          return shades[params.dataIndex] || "#737373";
        },
      },
      label: {
        show: true,
        position: "top",
        color: "#737373",
        fontSize: 11,
        fontWeight: 500,
      },
    },
  ],
};

const dwellRanges = ["<1分钟", "1-3分钟", "3-5分钟", "5-10分钟", ">10分钟"];
const dwellData = [
  { value: 120, name: "<1分钟" },
  { value: 245, name: "1-3分钟" },
  { value: 310, name: "3-5分钟" },
  { value: 180, name: "5-10分钟" },
  { value: 65, name: ">10分钟" },
];

const colors = ["#f5f5f5", "#d4d4d4", "#a3a3a3", "#737373", "#404040"];

const dwellOption = {
  tooltip: { trigger: "item" as const },
  legend: {
    bottom: 0,
    textStyle: { color: "#737373", fontSize: 10 },
  },
  series: [
    {
      type: "pie",
      radius: ["55%", "80%"],
      center: ["50%", "45%"],
      avoidLabelOverlap: false,
      padAngle: 2,
      itemStyle: { borderRadius: 6, borderColor: "#fff", borderWidth: 3 },
      label: { show: false },
      emphasis: {
        label: { show: true, fontSize: 14, fontWeight: "500" },
      },
      data: dwellData.map((d, i) => ({
        ...d,
        itemStyle: { color: colors[i] },
      })),
    },
  ],
};

const hourlyData = [
  { hour: "8:00", value: 12 },
  { hour: "10:00", value: 28 },
  { hour: "12:00", value: 45 },
  { hour: "14:00", value: 38 },
  { hour: "16:00", value: 52 },
  { hour: "18:00", value: 34 },
  { hour: "20:00", value: 22 },
  { hour: "22:00", value: 8 },
];

const hourlyOption = {
  tooltip: { trigger: "axis" as const },
  grid: { left: 20, right: 20, top: 10, bottom: 10 },
  xAxis: {
    type: "category" as const,
    data: hourlyData.map((d) => d.hour),
    axisLine: { lineStyle: { color: "#e5e5e5" } },
    axisLabel: { color: "#a3a3a3", fontSize: 10 },
    axisTick: { show: false },
  },
  yAxis: {
    type: "value" as const,
    splitLine: { lineStyle: { color: "#f5f5f5" } },
    axisLabel: { color: "#a3a3a3", fontSize: 10 },
    axisLine: { show: false },
    axisTick: { show: false },
  },
  series: [
    {
      data: hourlyData.map((d) => d.value),
      type: "bar",
      barWidth: 20,
      itemStyle: {
        borderRadius: [4, 4, 0, 0],
        color: "#a3a3a3",
      },
    },
  ],
};
