import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { PollAnswer } from '@/services/api';

interface PollChartProps {
  options: string[];
  answers: PollAnswer[];
  className?: string;
}

export const PollChart = ({ options, answers, className }: PollChartProps) => {
  const chartData = options.map((option) => {
    const count = answers.filter((answer) => answer.option === option).length;
    return {
      option: option.length > 20 ? option.substring(0, 20) + '...' : option,
      votes: count,
      fullOption: option,
    };
  });

  const maxVotes = Math.max(...chartData.map(d => d.votes), 1);

  return (
    <div className={className}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          margin={{
            top: 20,
            right: 30,
            left: 20,
            bottom: 60,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
          <XAxis
            dataKey="option"
            angle={-45}
            textAnchor="end"
            height={80}
            interval={0}
            fontSize={12}
            className="fill-muted-foreground"
          />
          <YAxis
            domain={[0, maxVotes]}
            className="fill-muted-foreground"
          />
          <Tooltip
            content={({ active, payload, label }) => {
              if (active && payload && payload.length) {
                const data = payload[0].payload;
                return (
                  <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
                    <p className="font-medium text-card-foreground">{data.fullOption}</p>
                    <p className="text-sm text-primary">
                      Votes: <span className="font-bold">{data.votes}</span>
                    </p>
                  </div>
                );
              }
              return null;
            }}
          />
          <Bar
            dataKey="votes"
            className="fill-primary"
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};