import type { FinalScore, ScoreCategory, ScoreWithCategory } from '../types/dailyTracker';

// DASS-21 Score calculation (raw score × 2)
export const calculateDASS21Score = (rawScore: number): number => {
  return rawScore * 2;
};

// Get category based on final score
export const getScoreCategory = (finalScore: number, type: 'depression' | 'anxiety' | 'stress'): ScoreCategory => {
  switch (type) {
    case 'depression':
      if (finalScore <= 9) return 'Normal';
      if (finalScore <= 13) return 'Mild';
      if (finalScore <= 20) return 'Moderate';
      if (finalScore <= 27) return 'Severe';
      return 'Extremely Severe';
      
    case 'anxiety':
      if (finalScore <= 7) return 'Normal';
      if (finalScore <= 9) return 'Mild';
      if (finalScore <= 14) return 'Moderate';
      if (finalScore <= 19) return 'Severe';
      return 'Extremely Severe';
      
    case 'stress':
      if (finalScore <= 14) return 'Normal';
      if (finalScore <= 18) return 'Mild';
      if (finalScore <= 25) return 'Moderate';
      if (finalScore <= 33) return 'Severe';
      return 'Extremely Severe';
      
    default:
      return 'Normal';
  }
};

// Get score with category
export const getScoreWithCategory = (finalScore: number, type: 'depression' | 'anxiety' | 'stress'): ScoreWithCategory => {
  return {
    score: finalScore,
    category: getScoreCategory(finalScore, type)
  };
};

// Calculate final scores from raw DASS-21 responses
export const calculateFinalScores = (responses: number[]): FinalScore => {
  if (responses.length !== 21) {
    throw new Error('DASS-21 requires exactly 21 responses');
  }

  // DASS-21 item mapping
  // Depression: items 3, 5, 10, 13, 16, 17, 21 (0-indexed: 2, 4, 9, 12, 15, 16, 20)
  // Anxiety: items 2, 4, 7, 9, 15, 19, 20 (0-indexed: 1, 3, 6, 8, 14, 18, 19)
  // Stress: items 1, 6, 8, 11, 12, 14, 18 (0-indexed: 0, 5, 7, 10, 11, 13, 17)

  const depressionItems = [2, 4, 9, 12, 15, 16, 20];
  const anxietyItems = [1, 3, 6, 8, 14, 18, 19];
  const stressItems = [0, 5, 7, 10, 11, 13, 17];

  const rawDepression = depressionItems.reduce((sum, index) => sum + responses[index], 0);
  const rawAnxiety = anxietyItems.reduce((sum, index) => sum + responses[index], 0);
  const rawStress = stressItems.reduce((sum, index) => sum + responses[index], 0);

  return {
    depression: calculateDASS21Score(rawDepression),
    anxiety: calculateDASS21Score(rawAnxiety),
    stress: calculateDASS21Score(rawStress)
  };
};

// Get average scores from array of FinalScore
export const calculateAverageScores = (scores: FinalScore[]): FinalScore => {
  if (scores.length === 0) {
    return { depression: 0, anxiety: 0, stress: 0 };
  }

  const sum = scores.reduce(
    (acc, score) => ({
      depression: acc.depression + score.depression,
      anxiety: acc.anxiety + score.anxiety,
      stress: acc.stress + score.stress
    }),
    { depression: 0, anxiety: 0, stress: 0 }
  );

  return {
    depression: Math.round(sum.depression / scores.length),
    anxiety: Math.round(sum.anxiety / scores.length),
    stress: Math.round(sum.stress / scores.length)
  };
};

// Get color for category (for UI display)
export const getCategoryColor = (category: ScoreCategory): string => {
  switch (category) {
    case 'Normal': return '#28a745';      // Green
    case 'Mild': return '#ffc107';        // Yellow  
    case 'Moderate': return '#fd7e14';    // Orange
    case 'Severe': return '#dc3545';      // Red
    case 'Extremely Severe': return '#6f1e51'; // Dark Red
    default: return '#6c757d';            // Gray
  }
};

// Format score display
export const formatScoreDisplay = (score: number, type: 'depression' | 'anxiety' | 'stress'): string => {
  const category = getScoreCategory(score, type);
  return `${score} (${category})`;
};