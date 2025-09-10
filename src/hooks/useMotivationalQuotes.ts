import { useState, useCallback } from 'react';
import { cacheService } from '../services/cacheService';

// 100+ kata-kata penyemangat untuk penderita kecemasan dengan tema mental health
const motivationalQuotes = [
  "Kamu lebih kuat dari yang kamu kira 💪",
  "Setiap napas adalah langkah baru menuju ketenangan 🌸",
  "Kecemasan tidak mendefinisikan siapa dirimu ✨",
  "Hari ini adalah kesempatan baru untuk merasa lebih baik 🌅",
  "Kamu sudah melewati hari-hari sulit sebelumnya, kamu pasti bisa lagi 🌈",
  "Tidak apa-apa untuk merasa cemas, itu bagian dari menjadi manusia 💙",
  "Fokus pada hal-hal yang bisa kamu kendalikan hari ini 🎯",
  "Kamu tidak sendirian dalam perjuangan ini 🤝",
  "Setiap langkah kecil adalah kemajuan yang berarti 👣",
  "Bernapas dalam-dalam, semuanya akan baik-baik saja 🍃",
  "Kamu pantas mendapatkan kebahagiaan dan kedamaian 😊",
  "Masa lalu tidak menentukan masa depanmu 🚀",
  "Kamu sudah berbuat yang terbaik dengan kemampuan yang ada 🌟",
  "Perasaan ini bersifat sementara, akan berlalu 🌊",
  "Kamu memiliki kekuatan untuk menghadapi hari ini 💎",
  "Tidak ada yang salah dengan meminta bantuan 🤲",
  "Kamu berharga dan dicintai apa adanya 💕",
  "Fokus pada saat ini, bukan pada kekhawatiran masa depan ⏰",
  "Setiap orang punya kecepatan penyembuhan yang berbeda, dan itu ok 🐌",
  "Kamu telah berhasil bertahan hingga saat ini, itu luar biasa 🏆",
  "Izinkan dirimu merasakan, lalu lepaskan perlahan 🎈",
  "Kamu tidak perlu sempurna, cukup menjadi dirimu sendiri 🦋",
  "Keberanian bukan tidak takut, tapi tetap melangkah meski takut 🦁",
  "Hari yang buruk bukan berarti hidup yang buruk ☀️",
  "Kamu memiliki sejarah untuk pulih dari masa-masa sulit 📈",
  "Self-care bukanlah egois, tapi kebutuhan 🛁",
  "Kamu boleh istirahat tanpa merasa bersalah 😴",
  "Setiap sunrise adalah pengingat bahwa kamu bisa memulai lagi 🌄",
  "Kecemasan berbicara keras, tapi bukan berarti benar 🔇",
  "Kamu sudah cukup, tepat seperti sekarang ini ✅",
  "Progress bukan selalu tentang maju terus, mundur pun ok 🔄",
  "Kamu memiliki tools untuk mengatasi ini dalam dirimu 🛠️",
  "Tidak ada timeline untuk healing, ambil waktu yang kamu butuhkan ⏳",
  "Kamu layak mendapat kebaikan dari diri sendiri 🪞",
  "Setiap hari kamu memilih untuk tetap hidup adalah kemenangan 🎊",
  "Kamu tidak sendirian, banyak orang yang memahami perjuanganmu 👥",
  "Tubuhmu bekerja keras melindungimu setiap hari 💝",
  "Kamu boleh merasa bangga dengan pencapaian sekecil apapun 🎉",
  "Mindfulness adalah kunci: fokus pada sekarang 🧘‍♀️",
  "Kamu tidak perlu menjelaskan perasaanmu kepada siapapun 🤐",
  "Healing bukan destinasi, tapi perjalanan 🛤️",
  "Kamu sudah melakukan yang terbaik dengan sumber daya yang ada 🌱",
  "Anxiety lies. Kamu lebih aman dari yang kamu kira 🏠",
  "Kamu boleh menetapkan boundaries untuk melindungi mental health 🚧",
  "Setiap kali kamu memilih self-compassion, kamu tumbuh 🌺",
  "Kamu tidak perlu memperbaiki semuanya sekaligus 🧩",
  "Tubuh dan pikiranmu terhubung, rawat keduanya 🔗",
  "Kamu memiliki hak untuk merasa nyaman dan aman 🏡",
  "Setiap orang fighting invisible battles, termasuk kamu yang luar biasa ⚔️",
  "Kamu boleh berkata tidak untuk menjaga energimu 🛡️",
  "Gratitude bisa mengubah perspektif, mulai dari hal kecil 🙏",
  "Kamu tidak defined by your worst days 📅",
  "Support system itu penting, jangan ragu mencarinya 🤗",
  "Kamu sudah survive 100% dari hari-hari terburukmu 💯",
  "Setiap emosi valid dan punya tempatnya 🎭",
  "Kamu bukan bebanmu, kamu adalah manusia yang berjuang 🎒",
  "Recovery isn't linear, dan itu perfectly normal 📊",
  "Kamu memiliki inner wisdom yang tahu apa yang terbaik 🦉",
  "Setiap upaya yang kamu lakukan matters, sekecil apapun 🌟",
  "Kamu boleh meminta space ketika membutuhkannya 🚪",
  "Your mental health is just as important as physical health 🧠",
  "Kamu tidak sendirian bahkan di saat tergelap sekalipun 🕯️",
  "Setiap napas adalah kesempatan untuk reset 🔄",
  "Kamu layak mendapat cinta dan pengertian, terutama dari diri sendiri 💗",
  "Tidak ada shame dalam struggling, itu bagian dari human experience 🤲",
  "Kamu memiliki strength yang bahkan kamu sendiri belum tahu 💪",
  "Setiap hari kamu bangun adalah act of courage 🦸‍♀️",
  "Kamu tidak perlu membuktikan worth-mu kepada siapapun 👑",
  "Healing happens in waves, naik turun itu normal 🌊",
  "Kamu boleh proud dengan small victories 🏅",
  "Your pace is perfect for you, jangan compare 🐢",
  "Kamu memiliki permission untuk rest and recharge 🔋",
  "Setiap kali kamu choose hope over fear, kamu menang 🏆",
  "Kamu tidak broken, kamu sedang healing 🩹",
  "Your feelings are valid, jangan dismiss them 📋",
  "Kamu memiliki power untuk create safe spaces untuk dirimu 🏕️",
  "Setiap progress, sekecil apapun, worth celebrating 🎈",
  "Kamu tidak perlu strong sepanjang waktu 🤗",
  "Trust the process, even when you can't see the whole picture 🧩",
  "Kamu layak mendapat kindness, especially from yourself 🌸",
  "Setiap sunrise adalah reminder bahwa darkness doesn't last forever 🌅",
  "Kamu memiliki survived so much, kamu absolutely can handle this 💎",
  "Your mental health journey is uniquely yours 🛤️",
  "Kamu boleh take things one breath at a time 🫁",
  "Setiap act of self-care is an act of self-love 💕",
  "Kamu tidak defined by your anxiety or depression 🏷️",
  "Healing isn't about forgetting, it's about learning to live with 📚",
  "Kamu memiliki more resilience than you realize 🌱",
  "Setiap moment of peace, sekecil apapun, is a victory 🕊️",
  "Kamu boleh change your mind, it's not giving up 🔄",
  "Your worth isn't determined by your productivity 📊",
  "Kamu tidak sendirian dalam silence, banyak yang understand 🤫",
  "Setiap step forward, even tiny ones, is moving forward ➡️",
  "Kamu memiliki permission untuk not be okay sometimes 💙",
  "Trust yourself, kamu tahu dirimu better than anyone else 🔮",
  "Kamu boleh proud of how far you've come 📏",
  "Setiap day you choose recovery is a day worth celebrating 🗓️",
  "Your story isn't over yet, masih banyak beautiful chapters ahead 📖",
  "Kamu memiliki everything within you to get through this 🎒",
  "Setiap time you reach out for help is an act of bravery 🦸‍♂️",
  "Kamu layak mendapat all the love and support in the world 🌍",
  "Be gentle with yourself, you're doing better than you think 🤍",
  "Kamu tidak alone, dan kamu absolutely going to be okay 🌈",
  "Setiap moment kamu choose to keep going is heroic 🦸‍♀️",
  "You are enough, you have always been enough ✨",
  "Setiap breath you take is proof kamu masih fighting 🫁",
  "Kamu memiliki made it through 100% of your bad days so far 💯",
  "Today is a new opportunity untuk be kind to yourself 🌅"
];

export const useMotivationalQuotes = () => {
  // Try to restore previous state from cache
  const [currentQuote, setCurrentQuote] = useState<string>(() => {
    const cached = cacheService.get<{quote: string, isGreeting: boolean}>('motivationalQuotes');
    return cached?.quote || '';
  });
  
  const [isInitialGreeting, setIsInitialGreeting] = useState<boolean>(() => {
    const cached = cacheService.get<{quote: string, isGreeting: boolean}>('motivationalQuotes');
    return cached?.isGreeting ?? true;
  });

  // Function to get random motivational quote
  const getRandomQuote = useCallback((): string => {
    const randomIndex = Math.floor(Math.random() * motivationalQuotes.length);
    return motivationalQuotes[randomIndex];
  }, []);

  // Generate greeting message
  const generateGreeting = useCallback((nickname?: string): string => {
    return `Halo, ${nickname || 'Neko'}! 🐾`;
  }, []);

  // Get new random quote and update state
  const getNewQuote = useCallback((): string => {
    if (isInitialGreeting) {
      setIsInitialGreeting(false);
    }
    const randomQuote = getRandomQuote();
    setCurrentQuote(randomQuote);
    
    // Cache the new state
    cacheService.set('motivationalQuotes', {
      quote: randomQuote,
      isGreeting: false
    });
    
    return randomQuote;
  }, [isInitialGreeting, getRandomQuote]);

  // Set initial greeting
  const setInitialGreeting = useCallback((nickname?: string) => {
    const greeting = generateGreeting(nickname);
    setCurrentQuote(greeting);
    setIsInitialGreeting(true);
    
    // Cache the greeting state
    cacheService.set('motivationalQuotes', {
      quote: greeting,
      isGreeting: true
    });
  }, [generateGreeting]);

  // Reset to initial state
  const resetQuoteState = useCallback(() => {
    setCurrentQuote('');
    setIsInitialGreeting(true);
  }, []);

  return {
    currentQuote,
    isInitialGreeting,
    getNewQuote,
    getRandomQuote,
    setInitialGreeting,
    resetQuoteState,
    totalQuotes: motivationalQuotes.length
  };
};