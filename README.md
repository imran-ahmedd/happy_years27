# Midnight Romance

## চালানো
npm install
npm run dev
npm run build   # আউটপুট: dist/

## নিজের মতো করা
- ছবি: public/images/memory-01.webp … memory-05.webp (ছোট সাইজে, প্রতিটা ~300KB)
- গান: public/audio/background.mp3
- চিঠি, ক্যাপশন, পাসকোড, কাউন্টডাউন: src/data/siteContent.ts

## Vercel
GitHub-এ পুরো ফোল্ডার push করো (node_modules ছাড়া) → vercel.com → Add New Project → repo বেছে নাও → Framework: Vite → Deploy.

## সতর্কতা
পাসকোড শুধু সাজানো একটা দরজা, আসল নিরাপত্তা নয়। লিংক যার কাছে আছে সে চাইলে ছবি ও কোড দেখতে পারবে।

## নতুন ফিচার
- ওপেনিংয়ে ওর নাম: siteContent.ts-এর herName
- চিঠি নিজের গলায়: public/audio/letter.mp3 (সমান গতিতে, শিরোনাম থেকে শেষ লাইন পর্যন্ত পড়ো)। ফাইল না থাকলে ফোনের ভয়েস পড়বে।
