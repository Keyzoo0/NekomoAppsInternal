import { useState, useCallback, useEffect } from 'react';
import { useDailyTracker } from './useDailyTracker';
import { calculateAverageScores } from '../utils/dass21';
import type { FinalScore } from '../types/dailyTracker';

interface HistoricalDataPoint {
  date: string;
  data: {
    hasLogin: boolean;
    hasQuiz: boolean;
    finalScore: FinalScore;
  };
}

export const useHistoricalChart = () => {
  const [showHistoricalModal, setShowHistoricalModal] = useState(false);
  const [historicalData, setHistoricalData] = useState<HistoricalDataPoint[]>([]);
  const [chartLoading, setChartLoading] = useState(false);
  const { getLast7DaysData } = useDailyTracker();

  // Load historical data for 7 days
  const loadHistoricalData = useCallback(async () => {
    setChartLoading(true);
    try {
      const data = await getLast7DaysData();
      setHistoricalData(data);
      console.log('📊 Historical data loaded:', data);
    } catch (error) {
      console.error('❌ Error loading historical data:', error);
      setHistoricalData([]);
    } finally {
      setChartLoading(false);
    }
  }, [getLast7DaysData]);

  // Open historical modal
  const openHistoricalModal = useCallback(async () => {
    setShowHistoricalModal(true);
    await loadHistoricalData();
  }, [loadHistoricalData]);

  // Close historical modal
  const closeHistoricalModal = useCallback(() => {
    setShowHistoricalModal(false);
    setHistoricalData([]);
  }, []);

  // Calculate average scores from historical data
  const calculateHistoricalAverages = useCallback((): FinalScore => {
    if (historicalData.length === 0) return { depression: 0, anxiety: 0, stress: 0 };
    
    const scores = historicalData
      .filter(item => item.data.hasQuiz) // Only include days with quiz
      .map(item => item.data.finalScore);
    
    return calculateAverageScores(scores);
  }, [historicalData]);

  // Create Chart.js chart with brown-orange-yellow theme
  const createChart = useCallback(() => {
    if (historicalData.length === 0) return;

    // Destroy existing chart if it exists
    const canvas = document.getElementById('historicalChart') as HTMLCanvasElement;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const dates = historicalData.map(item => item.date);
    const depressionData = historicalData.map(item => item.data.finalScore.depression);
    const anxietyData = historicalData.map(item => item.data.finalScore.anxiety);
    const stressData = historicalData.map(item => item.data.finalScore.stress);

    // Create chart using Chart.js with brown-orange-yellow theme
    if (typeof window !== 'undefined' && (window as any).Chart) {
      const Chart = (window as any).Chart;
      
      new Chart(ctx, {
        type: 'line',
        data: {
          labels: dates,
          datasets: [
            {
              label: 'Depression',
              data: depressionData,
              borderColor: '#D2691E', // Chocolate/Orange-Brown
              backgroundColor: 'rgba(210, 105, 30, 0.1)',
              tension: 0.4,
              fill: false,
              pointBackgroundColor: '#8B4513',
              pointBorderColor: '#D2691E',
              pointBorderWidth: 2,
              pointRadius: 5
            },
            {
              label: 'Anxiety',
              data: anxietyData,
              borderColor: '#FF8C00', // Dark Orange
              backgroundColor: 'rgba(255, 140, 0, 0.1)',
              tension: 0.4,
              fill: false,
              pointBackgroundColor: '#D2691E',
              pointBorderColor: '#FF8C00',
              pointBorderWidth: 2,
              pointRadius: 5
            },
            {
              label: 'Stress',
              data: stressData,
              borderColor: '#DAA520', // Goldenrod (Yellow-Brown)
              backgroundColor: 'rgba(218, 165, 32, 0.1)',
              tension: 0.4,
              fill: false,
              pointBackgroundColor: '#B8860B',
              pointBorderColor: '#DAA520',
              pointBorderWidth: 2,
              pointRadius: 5
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            title: {
              display: true,
              text: '7-Day Mental Health Scores',
              font: { size: 16, weight: 'bold' },
              color: '#8B4513' // Dark Brown
            },
            legend: {
              display: true,
              position: 'top',
              labels: {
                font: { size: 12, weight: 'bold' },
                color: '#8B4513', // Dark Brown
                usePointStyle: true,
                pointStyle: 'circle'
              }
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              title: {
                display: true,
                text: 'Score',
                font: { size: 12, weight: 'bold' },
                color: '#8B4513'
              },
              ticks: {
                color: '#8B4513'
              },
              grid: {
                color: 'rgba(139, 69, 19, 0.1)'
              }
            },
            x: {
              title: {
                display: true,
                text: 'Date',
                font: { size: 12, weight: 'bold' },
                color: '#8B4513'
              },
              ticks: {
                color: '#8B4513'
              },
              grid: {
                color: 'rgba(139, 69, 19, 0.1)'
              }
            }
          }
        }
      });
    }
  }, [historicalData]);

  // Create chart when historical data is loaded
  useEffect(() => {
    if (showHistoricalModal && historicalData.length > 0 && !chartLoading) {
      // Wait a bit for DOM to render
      const timer = setTimeout(() => {
        createChart();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [historicalData, showHistoricalModal, chartLoading, createChart]);

  return {
    showHistoricalModal,
    historicalData,
    chartLoading,
    openHistoricalModal,
    closeHistoricalModal,
    calculateHistoricalAverages,
    createChart
  };
};