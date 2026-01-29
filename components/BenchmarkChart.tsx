
import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';

interface Props {
  data: {
    metric: string;
    businessValue: number;
    industryAverage: number;
  }[];
}

export const BenchmarkChart: React.FC<Props> = ({ data }) => {
  return (
    <div className="w-full h-[300px] bg-white p-6 rounded-xl shadow-sm border border-slate-100">
      <h3 className="text-lg font-semibold mb-6 text-slate-800">Industry Benchmark Comparison</h3>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical">
          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
          <XAxis type="number" hide />
          <YAxis 
            dataKey="metric" 
            type="category" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: '#475569', fontSize: 11 }}
            width={120}
          />
          <Tooltip 
             cursor={{fill: 'transparent'}}
             contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
          />
          <Bar dataKey="businessValue" fill="#6366f1" radius={[0, 4, 4, 0]} name="Your Business" barSize={15} />
          <Bar dataKey="industryAverage" fill="#cbd5e1" radius={[0, 4, 4, 0]} name="Industry Avg" barSize={15} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
