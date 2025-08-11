type TrendSparklineProps = {
  values: number[]; // assumed 0..100
  width?: number;
  height?: number;
  stroke?: string;
};

export function TrendSparkline({ values, width = 120, height = 32, stroke = "#1E3A5F" }: TrendSparklineProps) {
  const max = Math.max(1, ...values);
  const min = Math.min(0, ...values);
  const norm = (v: number) => (max === min ? 0.5 : (v - min) / (max - min));
  const points = values.map((v, i) => {
    const x = (i / Math.max(1, values.length - 1)) * width;
    const y = height - norm(v) * height;
    return `${x},${y}`;
  }).join(" ");

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden>
      <polyline
        fill="none"
        stroke={stroke}
        strokeWidth="2"
        points={points}
      />
    </svg>
  );
}

export default TrendSparkline;


