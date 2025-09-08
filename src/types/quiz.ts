export interface Question {
  id: number;
  text: string;
  category: 'stress' | 'anxiety' | 'depression';
}

export interface QuizResult {
  depression: number;
  anxiety: number;
  stress: number;
  depressionLevel: string;
  anxietyLevel: string;
  stressLevel: string;
}

export const questions: Question[] = [
  { id: 1, text: "Saya merasa sulit untuk tenang", category: 'stress' },
  { id: 2, text: "Saya menyadari mulut saya kering", category: 'anxiety' },
  { id: 3, text: "Saya sepertinya tidak bisa merasakan perasaan positif sama sekali", category: 'depression' },
  { id: 4, text: "Saya mengalami kesulitan bernapas (misalnya bernapas terlalu cepat, sesak napas tanpa aktivitas fisik)", category: 'anxiety' },
  { id: 5, text: "Saya merasa sulit untuk memulai melakukan sesuatu", category: 'depression' },
  { id: 6, text: "Saya cenderung bereaksi berlebihan terhadap situasi", category: 'stress' },
  { id: 7, text: "Saya mengalami gemetar (misalnya di tangan)", category: 'anxiety' },
  { id: 8, text: "Saya merasa menggunakan banyak energi saraf", category: 'stress' },
  { id: 9, text: "Saya khawatir tentang situasi dimana saya mungkin panik dan mempermalukan diri sendiri", category: 'anxiety' },
  { id: 10, text: "Saya merasa tidak ada yang bisa ditunggu-tunggu", category: 'depression' },
  { id: 11, text: "Saya mendapati diri saya menjadi gelisah", category: 'stress' },
  { id: 12, text: "Saya merasa sulit untuk rileks", category: 'stress' },
  { id: 13, text: "Saya merasa sedih dan murung", category: 'depression' },
  { id: 14, text: "Saya tidak sabar dengan hal apapun yang mengganggu apa yang sedang saya lakukan", category: 'stress' },
  { id: 15, text: "Saya merasa hampir panik", category: 'anxiety' },
  { id: 16, text: "Saya tidak bisa antusias dengan apapun", category: 'depression' },
  { id: 17, text: "Saya merasa tidak berharga sebagai seseorang", category: 'depression' },
  { id: 18, text: "Saya merasa agak mudah tersinggung", category: 'stress' },
  { id: 19, text: "Saya menyadari kerja jantung saya tanpa aktivitas fisik (misalnya merasakan detak jantung meningkat, jantung terlewat satu detakan)", category: 'anxiety' },
  { id: 20, text: "Saya merasa takut tanpa alasan yang jelas", category: 'anxiety' },
  { id: 21, text: "Saya merasa bahwa hidup tidak berarti", category: 'depression' }
];