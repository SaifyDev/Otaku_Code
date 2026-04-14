import { useEffect, useRef } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

const base = import.meta.env.BASE_URL;

const floatingSymbols = ["💥", "✨", "💢", "❓", "⚡", "🌀"];

const AmbientSymbols = () => {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {Array.from({ length: 20 }).map((_, i) => {
        const symbol = floatingSymbols[Math.floor(Math.random() * floatingSymbols.length)];
        const left = `${Math.random() * 100}%`;
        const animationDuration = `${10 + Math.random() * 20}s`;
        const animationDelay = `${-Math.random() * 20}s`;
        const fontSize = `${1 + Math.random() * 2}rem`;

        return (
          <div
            key={i}
            className="absolute bottom-0 text-white opacity-0 animate-float-up"
            style={{
              left,
              animationDuration,
              animationDelay,
              fontSize,
            }}
          >
            {symbol}
          </div>
        );
      })}
    </div>
  );
};

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground font-mono overflow-x-hidden">
      <AmbientSymbols />

      {/* Infinite Ticker */}
      <div className="bg-primary text-primary-foreground overflow-hidden whitespace-nowrap py-2 border-b-4 border-black z-50 relative">
        <div className="inline-block animate-scroll-ticker font-black text-xl tracking-widest">
          {Array.from({ length: 10 }).map((_, i) => (
            <span key={i} className="mx-8">
              🔥 HOT NEW DROP ⚡ POWER LEVEL OVER 9000 💖 CUTE BUT DEADLY
            </span>
          ))}
        </div>
      </div>

      {/* Header */}
      <header className="border-b-4 border-white bg-black/80 backdrop-blur-md sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/">
            <div className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-secondary tracking-tighter cursor-pointer select-none" style={{ WebkitTextStroke: '1px white' }}>
              OTAKU OUTBURST
            </div>
          </Link>
          <nav className="hidden md:flex gap-6 font-bold text-lg">
            <Link href="/" className="hover:text-primary transition-colors uppercase">Drops</Link>
            <Link href="/" className="hover:text-accent transition-colors uppercase">Best Sellers</Link>
            <Link href="/" className="hover:text-secondary transition-colors uppercase">About</Link>
          </nav>
          <Button variant="outline" className="border-2 border-primary bg-transparent text-primary hover:bg-primary hover:text-black font-bold uppercase rounded-none">
            Join Guild
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="grid md:grid-cols-2 relative z-10 border-b-4 border-white">
        <div className="absolute inset-0 speed-lines opacity-20 pointer-events-none"></div>
        
        {/* Left Side: Mascot */}
        <div className="p-8 py-16 flex flex-col justify-center items-center border-b-4 md:border-b-0 md:border-r-4 border-white halftone-bg">
          <div className="manga-speech-bubble mb-8 animate-bounce text-center max-w-sm">
            <h1 className="text-4xl font-black uppercase italic leading-tight">
              NEW DROP UNLOCKED! 🔥
            </h1>
          </div>
          
          <div className="relative w-64 h-64 mt-8">
            <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-[0_0_15px_rgba(255,0,127,0.8)]">
              <circle cx="100" cy="100" r="80" fill="#FF007F" />
              <path d="M60 40 L80 80 L100 20 L120 80 L140 40" fill="none" stroke="#000" strokeWidth="8" strokeLinejoin="round" />
              <circle cx="70" cy="110" r="10" fill="#000" />
              <circle cx="130" cy="110" r="10" fill="#000" />
              <path d="M85 140 Q100 160 115 140" fill="none" stroke="#000" strokeWidth="6" strokeLinecap="round" />
              <rect x="50" y="160" width="100" height="40" rx="10" fill="#B000FF" stroke="#000" strokeWidth="6" />
            </svg>
          </div>
        </div>

        {/* Right Side: Product */}
        <div className="p-8 py-16 flex flex-col justify-center items-center bg-black relative">
          <div className="absolute top-8 right-8 rotate-12 bg-yellow-400 text-black font-black p-4 rounded-full border-4 border-black shadow-[4px_4px_0_#FF007F] animate-pulse z-20">
            ⚡ LIMITED EDITION ⚡
          </div>
          
          <div className="relative w-full max-w-md aspect-square flex items-center justify-center mb-8">
            <div className="absolute inset-0 bg-primary/20 rounded-full blur-3xl animate-manga-pulse"></div>
            <img src={`${base}images/hero-shirt.png`} alt="Energy Wave Tee" className="relative z-10 w-full h-full object-contain drop-shadow-[0_0_20px_rgba(0,255,204,0.5)] hover:scale-105 transition-transform duration-300" />
          </div>
          
          <Button size="lg" className="w-full max-w-sm text-2xl h-16 font-black uppercase bg-primary text-black hover:bg-white hover:text-black border-4 border-primary hover:border-white animate-manga-pulse rounded-none shadow-[8px_8px_0_#FF007F]">
            🌀 SUMMON THE DROP
          </Button>
        </div>
      </section>

      {/* Product Grid */}
      <section className="py-24 px-4 container mx-auto relative z-10">
        <div className="flex justify-center mb-16">
          <div className="manga-speech-bubble bg-secondary text-white border-white max-w-2xl text-center">
            <h2 className="text-3xl md:text-5xl font-black uppercase italic">Choose Your Fighter</h2>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-12">
          {/* Card 1 */}
          <div className="manga-panel bg-zinc-900 p-6 flex flex-col items-center group">
            <div className="absolute -top-6 -left-6 bg-yellow-400 text-black font-bold px-4 py-2 border-2 border-black rotate-[-10deg] shadow-[4px_4px_0_#000] z-20">
              🏆 BEST SELLER
            </div>
            <div className="w-full aspect-square bg-zinc-800 border-2 border-zinc-700 mb-6 p-4 flex items-center justify-center overflow-hidden">
               <img src={`${base}images/hero-shirt.png`} alt="Tee" className="w-full h-full object-contain group-hover:scale-110 transition-transform" />
            </div>
            <h3 className="text-2xl font-black text-white mb-2 uppercase text-center">Kamehame-Wave Tee</h3>
            <p className="text-3xl text-primary font-black mb-4">$34.99</p>
            
            <div className="w-full mb-6">
              <div className="flex justify-between text-xs font-bold mb-1 uppercase">
                <span>Power Level</span>
                <span className="text-accent">9800</span>
              </div>
              <div className="h-4 bg-zinc-800 border-2 border-zinc-600 rounded-full overflow-hidden">
                <div className="h-full bg-accent w-[98%]"></div>
              </div>
            </div>
            
            <Button className="w-full font-black uppercase rounded-none border-2 border-white hover:bg-white hover:text-black">
              ⚡ EQUIP NOW
            </Button>
          </div>

          {/* Card 2 */}
          <div className="manga-panel bg-zinc-900 p-6 flex flex-col items-center group translate-y-4">
            <div className="absolute -top-6 -right-6 bg-accent text-white font-bold px-4 py-2 border-2 border-white rotate-[10deg] shadow-[4px_4px_0_#00FFCC] z-20">
              💖 FAN FAVE
            </div>
            <div className="w-full aspect-square bg-zinc-800 border-2 border-zinc-700 mb-6 p-4 flex items-center justify-center overflow-hidden">
               <img src={`${base}images/chibi-crew.png`} alt="Chibi Chaos Crew Tee" className="w-full h-full object-contain group-hover:scale-110 transition-transform" />
            </div>
            <h3 className="text-2xl font-black text-white mb-2 uppercase text-center">Chibi Chaos Crew</h3>
            <p className="text-3xl text-primary font-black mb-4">$32.99</p>
            
            <div className="w-full mb-6">
              <div className="flex justify-between text-xs font-bold mb-1 uppercase">
                <span>Power Level</span>
                <span className="text-primary">7800</span>
              </div>
              <div className="h-4 bg-zinc-800 border-2 border-zinc-600 rounded-full overflow-hidden">
                <div className="h-full bg-primary w-[78%]"></div>
              </div>
            </div>
            
            <Button className="w-full font-black uppercase rounded-none border-2 border-white hover:bg-white hover:text-black">
              ⚡ EQUIP NOW
            </Button>
          </div>

          {/* Card 3 */}
          <div className="manga-panel bg-zinc-900 p-6 flex flex-col items-center group">
            <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-secondary text-white font-bold px-4 py-2 border-2 border-white shadow-[4px_4px_0_#000] z-20">
              🌙 NEW
            </div>
            <div className="w-full aspect-square bg-zinc-800 border-2 border-zinc-700 mb-6 p-4 flex items-center justify-center overflow-hidden">
               <img src={`${base}images/villain-hoodie.png`} alt="Villain Arc Hoodie" className="w-full h-full object-contain group-hover:scale-110 transition-transform" />
            </div>
            <h3 className="text-2xl font-black text-white mb-2 uppercase text-center">Villain Arc Hoodie</h3>
            <p className="text-3xl text-primary font-black mb-4">$49.99</p>
            
            <div className="w-full mb-6">
              <div className="flex justify-between text-xs font-bold mb-1 uppercase text-yellow-400">
                <span>Power Level</span>
                <span>9999 (MAX)</span>
              </div>
              <div className="h-4 bg-zinc-800 border-2 border-zinc-600 rounded-full overflow-hidden">
                <div className="h-full bg-yellow-400 w-full animate-pulse"></div>
              </div>
            </div>
            
            <Button className="w-full font-black uppercase rounded-none border-2 border-white hover:bg-white hover:text-black">
              ⚡ EQUIP NOW
            </Button>
          </div>
        </div>
      </section>

      {/* Banner Section */}
      <section className="py-20 border-y-4 border-white bg-gradient-to-r from-secondary to-accent relative overflow-hidden flex flex-col items-center justify-center text-center px-4 z-10">
        <div className="absolute inset-0 speed-lines opacity-30 pointer-events-none mix-blend-overlay"></div>
        
        <div className="text-8xl mb-6 drop-shadow-[0_0_20px_rgba(255,255,255,0.5)]">🧙</div>
        <h2 className="text-4xl md:text-6xl font-black text-white uppercase italic mb-8 drop-shadow-[4px_4px_0_#000] max-w-3xl leading-tight relative z-10">
          Which anime energy matches YOU? ✨
        </h2>
        
        <Button size="lg" className="h-16 px-12 text-2xl font-black uppercase bg-white text-black hover:bg-black hover:text-white border-4 border-black hover:border-white rounded-full shadow-[8px_8px_0_#00FFCC] relative z-10 transition-all hover:translate-y-1 hover:shadow-[4px_4px_0_#00FFCC]">
          🔮 TAKE THE QUIZ →
        </Button>
      </section>

      {/* Social Feed */}
      <section className="py-24 px-4 container mx-auto relative z-10">
        <h2 className="text-4xl md:text-6xl font-black text-white uppercase italic text-center mb-16 drop-shadow-[4px_4px_0_#B000FF]">
          #OTAKUOUTBURST
        </h2>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="manga-panel p-2 bg-white rotate-[-2deg] even:rotate-[3deg] hover:rotate-0 transition-transform cursor-pointer group">
              <div className="w-full aspect-[3/4] bg-zinc-200 overflow-hidden relative">
                <img src={`${base}images/fan-${i}.png`} alt={`Fan photo ${i}`} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <span className="text-white text-3xl">❤️</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t-4 border-white bg-black relative z-10">
        <div className="container mx-auto px-4 py-16">
          <div className="grid md:grid-cols-12 gap-8 border-4 border-white">
            
            <div className="md:col-span-5 p-8 border-b-4 md:border-b-0 md:border-r-4 border-white flex flex-col justify-center">
              <h3 className="text-3xl font-black text-primary uppercase mb-4">Join the Guild</h3>
              <p className="text-zinc-400 mb-6 font-bold">Get drop alerts before everyone else. No filler arcs, just the good stuff.</p>
              <div className="flex">
                <input type="email" placeholder="ENTER EMAIL..." className="bg-zinc-900 border-2 border-white text-white px-4 py-3 w-full focus:outline-none focus:border-primary font-bold uppercase" />
                <Button className="rounded-none border-2 border-l-0 border-white font-black uppercase px-8 hover:bg-primary hover:text-black">
                  SEND
                </Button>
              </div>
            </div>
            
            <div className="md:col-span-4 p-8 border-b-4 md:border-b-0 md:border-r-4 border-white flex flex-col justify-center">
              <div className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-secondary tracking-tighter mb-4" style={{ WebkitTextStroke: '1px white' }}>
                OTAKU OUTBURST
              </div>
              <p className="text-zinc-500 text-sm font-bold">© 2024 OTAKU OUTBURST. POWERED BY ANIME AND CAFFEINE.</p>
            </div>
            
            <div className="md:col-span-3 p-8 flex flex-col justify-center items-start gap-2">
              <Link href="/" className="text-white font-bold hover:text-accent uppercase text-xl transition-colors">SHOP ALL</Link>
              <Link href="/" className="text-white font-bold hover:text-accent uppercase text-xl transition-colors">FAQ</Link>
              <Link href="/" className="text-white font-bold hover:text-accent uppercase text-xl transition-colors">SHIPPING</Link>
              <Link href="/" className="text-white font-bold hover:text-accent uppercase text-xl transition-colors">TERMS</Link>
            </div>
            
          </div>
        </div>
      </footer>
    </div>
  );
}
