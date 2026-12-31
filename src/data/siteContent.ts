// সব লেখা ও ছবি এই একটা ফাইল থেকেই বদলাও
export const content = {
  startYear: 2024,
  herName: '', // ওর নাম দাও, ওপেনিংয়ে সোনালি ধুলোয় ফুটবে
  letterAudio: 'audio/letter.mp3',
  password: '2024',
  countdownTarget: '2027-01-01T00:00:00+06:00',
  gateNote: 'আমাদের গল্পের শুরু কোন বছরে? সেই বছরটাই লিখে প্রবেশ করো।',
  gateError: 'উঁহু, এই বছরটা নয়। আরেকবার মনে করে দেখো…',
  heading: 'Happy New Year 2027',
  heroLines: ['A little world, created just for you.', 'Some people make ordinary moments feel extraordinary.'],
  letterTitle: 'To My Favorite Person',
  letter: [
    'There are some feelings that words can never fully express, but I still wanted to try.',
    'নতুন বছর শুরুর আগে শুধু এটুকু জানাতে চাই, তুমি আমার কাছে খুব বিশেষ একজন।',
    'তোমার হাসিটা যেন সারা বছর এমনই থাকে।',
  ],
  signature: 'Yours, always',
  photos: [1, 2, 3, 4, 5].map((n) => ({
    src: `images/memory-0${n}.webp`, alt: `আমাদের স্মৃতি ${n}`, date: '',
    caption: ['একটি প্রিয় মুহূর্ত', 'তোমার হাসি', 'আমাদের দিন', 'মনে রাখার মতো', 'আরও অনেক বাকি'][n - 1],
  })),
  reasons: [
    ['Your Beautiful Smile', 'তোমার হাসি দেখলে খারাপ দিনও ভালো হয়ে যায়।'],
    ['Your Kind Heart', 'তুমি যেভাবে অন্যের কথা ভাবো, সেটা সত্যিই সুন্দর।'],
    ['Your Beautiful Soul', 'তোমার ভেতরের মানুষটা আরও বেশি সুন্দর।'],
    ['The Little Things You Do', 'তোমার ছোট ছোট যত্নগুলো অনেক বড় হয়ে থাকে।'],
    ['The Happiness You Bring', 'তুমি পাশে থাকলে সাধারণ সময়ও আনন্দের হয়।'],
  ],
  finalWish: 'May this year bring you everything your heart quietly wishes for.',
  finalNote: 'তোমার নতুন বছরটা আলো, হাসি আর শান্তিতে ভরে উঠুক।',
};
