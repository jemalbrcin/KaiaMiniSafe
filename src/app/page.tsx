import Image from "next/image";
import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#ece9dd] font-sans">
      {/* Main Content */}
      <main className="flex flex-col items-center mt-8 w-full max-w-6xl">
        <h1 className="text-5xl font-bold mb-10 text-[#383838] text-center">
          Welcome to Kaia Safe
        </h1>
        <div className="relative w-full max-w-5xl h-[420px] bg-[#444] rounded-3xl flex items-center justify-center px-8">
          {/* Left Arrow */}
          <button className="slider-arrow absolute left-6 top-1/2 -translate-y-1/2">
            &lt;
          </button>
          {/* Featured Image */}
          <div className="flex flex-col items-center w-[720px] h-[360px]">
            <Image
              src="/slider1.jpg"
              alt="Slider Image 1"
              width={720}
              height={360}
              className="w-full h-full object-cover rounded-lg"
              priority
            />
          </div>
          {/* Right Arrow */}
          <button className="slider-arrow absolute right-6 top-1/2 -translate-y-1/2">
            &gt;
          </button>
        </div>
         {/* Get Started Button */}
        <Link href="/login" passHref>
          <button className="get-started-btn mt-10">
            Get Started
          </button>
        </Link>
      </main>
    </div>
  );
}
