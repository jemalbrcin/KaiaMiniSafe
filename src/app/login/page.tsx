import RegisterForm from "../../../components/registerForm";
import { FaGoogle, FaInstagram, FaGithub, FaTiktok } from "react-icons/fa";

export default function Register() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#eceadd]">
      {/* Card */}
      <div className="bg-white rounded-xl shadow-md p-8 w-full max-w-md flex flex-col items-center">
        <p className="text-xl font-semibold mb-2 text-black">Sign Up</p>
        <p className="text-sm mb-6 text-center text-gray-400">
          Your Web3Auth wallet with one click
        </p>

        {/* Social Buttons */}
        <button className="w-full flex items-center justify-center gap-2 border border-gray-300 rounded-lg px-4 py-2 mb-3 hover:bg-gray-50 text-black">
          <FaGoogle className="text-red-500" />
          Continue with Google
        </button>

        <div className="flex w-full gap-2 mb-6 justify-center">
          <button className="flex items-center justify-center border border-gray-300 rounded-full w-10 h-10 hover:bg-gray-50 text-black">
            <FaInstagram className="text-purple-600" />
          </button>
          <button className="flex items-center justify-center border border-gray-300 rounded-full w-10 h-10 hover:bg-gray-50 text-black">
            <FaTiktok className="text-black" />
          </button>
          <button className="flex items-center justify-center border border-gray-300 rounded-full w-10 h-10 hover:bg-gray-50 text-black">
            <FaGithub className="text-gray-700" />
          </button>
        </div>

        <RegisterForm />

        {/* Wallet Button */}
        <button className="w-full border border-gray-300 rounded-lg px-4 py-2 mb-2 hover:bg-gray-50 text-black">
          Continue with a wallet
        </button>
        <p className="text-xs text-center mt-2 text-gray-400">
          Self-custody via Web3auth
        </p>
      </div>
    </div>
  );
}
