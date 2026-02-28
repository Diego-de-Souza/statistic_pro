export const statistics = {
    mean: (arr: number[]): number => {
      return arr.reduce((a, b) => a + b, 0) / arr.length;
    },
    
    median: (arr: number[]): number => {
      const sorted = [...arr].sort((a, b) => a - b);
      const mid = Math.floor(sorted.length / 2);
      return sorted.length % 2 !== 0 
        ? sorted[mid] 
        : (sorted[mid - 1] + sorted[mid]) / 2;
    },
    
    mode: (arr: number[]): number[] => {
      const freq = new Map<number, number>();
      arr.forEach(v => freq.set(v, (freq.get(v) || 0) + 1));
      const maxFreq = Math.max(...freq.values());
      return Array.from(freq.entries())
        .filter(([_, f]) => f === maxFreq)
        .map(([v]) => v)
        .sort((a, b) => a - b);
    },
    
    variance: (arr: number[], sample: boolean = true): number => {
      const mean = statistics.mean(arr);
      const sqDiff = arr.map(v => Math.pow(v - mean, 2));
      const sumSqDiff = sqDiff.reduce((a, b) => a + b, 0);
      return sample 
        ? sumSqDiff / (arr.length - 1)
        : sumSqDiff / arr.length;
    },
    
    stdDev: (arr: number[], sample: boolean = true): number => {
      return Math.sqrt(statistics.variance(arr, sample));
    },
    
    quartiles: (arr: number[]): { q1: number; q2: number; q3: number } => {
      const sorted = [...arr].sort((a, b) => a - b);
      const q2 = statistics.median(sorted);
      
      const lowerHalf = sorted.slice(0, Math.floor(sorted.length / 2));
      const upperHalf = sorted.slice(Math.ceil(sorted.length / 2));
      
      return {
        q1: statistics.median(lowerHalf),
        q2: q2,
        q3: statistics.median(upperHalf)
      };
    }
  };