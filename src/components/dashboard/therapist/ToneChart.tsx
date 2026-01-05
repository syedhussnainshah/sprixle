import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from "recharts";
import arrowTrendingUp from "../../../../public/images/svg/arrow-trending-up.svg";
import Image from "next/image";
import { ToneChartProps } from "@/types/dashboard";

// Extract the actual shape of each payload item
type PayloadItem = {
  name: string;
  value: number;
  color?: string;
  dataKey?: string | number;
};

// Define your custom props based on Recharts TooltipProps
type CustomTooltipProps = {
  active?: boolean;
  label?: string;
  payload?: PayloadItem[];
};

export default function ToneChart({ data, height = 300 }: ToneChartProps) {
  // Get all unique emotion keys dynamically (exclude "date")
  const emotionKeys =
    data.length > 0 ? Object.keys(data[0]).filter((k) => k !== "date") : [];

  // Define fallback colors if AI doesn't provide one
  const defaultColors = [
    "#4285F4",
    "#34A853",
    "#FBBC05",
    "#EA4335",
    "#8E44AD",
    "#00BCD4",
    "#FF9800",
    "#795548",
  ];

  // Assign consistent color per emotion
  const getColor = (emotion: string, index: number) => {
    return defaultColors[index % defaultColors.length];
  };

  // Custom tooltip component
  const CustomTooltip: React.FC<CustomTooltipProps> = ({
    active,
    payload,
    label,
  }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="text-sm font-medium text-gray-900 mb-2">{label}</p>
          {payload
            .filter((entry) => entry.value > 0)
            .map((entry, index) => (
              <div key={index} className="flex items-center space-x-2 text-xs">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: entry.color }}></div>
                <span className="capitalize text-gray-700">
                  {entry.name}: {entry.value}%
                </span>
              </div>
            ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-[#D9D9D9] p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <div className="p-2">
            <Image src={arrowTrendingUp} alt="icons" width={20} height={20} />
          </div>
          <h2 className="text-[22px] font-bold text-[#273445]">
            Overall Tone Trends
          </h2>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={height}>
        <LineChart
          data={data}
          margin={{
            top: 20,
            right: 30,
            left: 20,
            bottom: 20,
          }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#B0B5BE" />
          <XAxis
            dataKey="date"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: "#7591B0" }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: "#7591B0" }}
            domain={[0, 100]}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ paddingTop: "20px" }} iconType="circle" />

          {emotionKeys.map((emotion, index) => (
            <Line
              key={emotion}
              type="monotone"
              dataKey={emotion}
              stroke={getColor(emotion, index)}
              strokeWidth={2}
              dot={{ fill: getColor(emotion, index), strokeWidth: 2, r: 4 }}
              activeDot={{
                r: 6,
                stroke: getColor(emotion, index),
                strokeWidth: 2,
              }}
              name={emotion.charAt(0).toUpperCase() + emotion.slice(1)}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
