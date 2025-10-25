import logo from 'figma:asset/c5d1d92c8bc78f0833e7681fe08345760eeade88.png';
import { Settings } from 'lucide-react';

interface FooterProps {
  onAdminClick: () => void;
}

export function Footer({ onAdminClick }: FooterProps) {
  return (
    <footer className="bg-blue-950 text-white py-12 relative">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <img src={logo} alt="Tr3ple-Tech Logo" className="h-12 w-12 object-contain" />
              <div>
                <div className="text-xl">Tr3ple-Tech</div>
                <div className="text-sm text-gray-400">Global Ventures</div>
              </div>
            </div>
            <p className="text-gray-300">
              Certified electrical and solar solutions for homes and businesses.
            </p>
          </div>

          <div>
            <h3 className="text-xl mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <a href="#hero" className="text-gray-300 hover:text-red-500 transition-colors">
                  Home
                </a>
              </li>
              <li>
                <a href="#about" className="text-gray-300 hover:text-red-500 transition-colors">
                  About
                </a>
              </li>
              <li>
                <a href="#services" className="text-gray-300 hover:text-red-500 transition-colors">
                  Services
                </a>
              </li>
              <li>
                <a href="#portfolio" className="text-gray-300 hover:text-red-500 transition-colors">
                  Portfolio
                </a>
              </li>
              <li>
                <a href="#contact" className="text-gray-300 hover:text-red-500 transition-colors">
                  Contact
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xl mb-4">Our Services</h3>
            <ul className="space-y-2 text-gray-300">
              <li>Professional Wiring</li>
              <li>Solar Systems</li>
              <li>Surveillance Systems</li>
              <li>Electrical Repairs</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400">
          <p>&copy; {new Date().getFullYear()} Tr3ple-Tech Global Ventures. All rights reserved.</p>
        </div>
      </div>
      
      {/* Admin access button */}
      <button
        onClick={onAdminClick}
        className="absolute bottom-4 right-4 p-2 rounded-full bg-gray-800 hover:bg-gray-700 transition-colors opacity-30 hover:opacity-100"
        aria-label="Admin Access"
      >
        <Settings className="w-4 h-4 text-gray-400" />
      </button>
    </footer>
  );
}