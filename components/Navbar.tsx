import Link from "next/link";
import Image from "next/image";

export default function Navbar() {
  return (
    <nav className="w-full bg-[#a7a79b] py-4 px-8 flex items-center justify-center shadow border-b-8 border-[#444]">
      {/* Logo and Brand Centered */}
      <Link href="/" className="flex items-center gap-4">
        <Image
          src="/KaiaLogo.jpg" // Replace with your logo path
          alt="Kaia logo"
          width={200}
          height={200}
          className="rounded-full"
        />
      </Link>
    </nav>
  );
}
