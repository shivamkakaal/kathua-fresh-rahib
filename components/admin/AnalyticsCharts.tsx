"use client";

import { useMemo } from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface OrderData {
  created_at: string;
  total_amount: number;
}

export default function AnalyticsCharts({ orders }: { orders: OrderData[] }) {
  // Process orders into daily aggregated data for the last 30 days
  const data = useMemo(() => {
    // 1. Create a map of the last 30 days initialized to 0
    const last30Days = [...Array(30)].map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (29 - i));
      return d.toISOString().split("T")[0]; // YYYY-MM-DD format
    });

    const aggregated = last30Days.reduce((acc, dateStr) => {
      // Format display date like "Mar 12"
      const d = new Date(dateStr);
      const displayDate = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      
      acc[dateStr] = {
        date: displayDate,
        revenue: 0,
        orders: 0
      };
      return acc;
    }, {} as Record<string, { date: string; revenue: number; orders: number }>);

    // 2. Aggregate the orders into the map
    orders.forEach((order) => {
      const dateStr = new Date(order.created_at).toISOString().split("T")[0];
      if (aggregated[dateStr]) {
        aggregated[dateStr].revenue += Number(order.total_amount);
        aggregated[dateStr].orders += 1;
      }
    });

    // 3. Return as ordered array
    return last30Days.map(dateStr => aggregated[dateStr]);
  }, [orders]);

  return (
    <div className="w-full bg-white p-6 rounded-2xl border border-gray-100 shadow-sm mt-8">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-[var(--brand-dark)]">Revenue & Orders (Last 30 Days)</h2>
        <p className="text-sm text-gray-500">Track your store's performance over the past month.</p>
      </div>
      
      <div className="h-[350px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2ECC71" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#2ECC71" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
            <XAxis 
              dataKey="date" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fontSize: 12, fill: '#888' }} 
              dy={10}
            />
            <YAxis 
              yAxisId="left"
              axisLine={false} 
              tickLine={false} 
              tick={{ fontSize: 12, fill: '#888' }}
              tickFormatter={(value) => `₹${value}`}
              dx={-10}
            />
            <Tooltip 
              contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}
              formatter={(value, name) => [name === 'revenue' ? `₹${value}` : value, name === 'revenue' ? 'Revenue' : 'Orders']}
            />
            <Area 
              yAxisId="left"
              type="monotone" 
              dataKey="revenue" 
              stroke="#2ECC71" 
              strokeWidth={3}
              fillOpacity={1} 
              fill="url(#colorRevenue)" 
              activeDot={{ r: 6, strokeWidth: 0, fill: '#2ECC71' }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
