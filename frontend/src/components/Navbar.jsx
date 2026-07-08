import React, { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { Bars3Icon, XMarkIcon, MoonIcon, SunIcon } from '@heroicons/react/24/outline'
import ConnectWalletButton from './ConnectWalletButton'
import { useTheme } from '@/contexts/ThemeContext'   // ← our hook

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const { theme, toggleTheme } = useTheme()

  const linkClass = ({ isActive }) =>
    `block py-2 px-4 text-sm md:text-base font-medium ${
      isActive
        ? 'text-purple-700 underline'
        : 'text-gray-700 dark:text-gray-300'
    } hover:text-purple-600`

  return (
    <nav className="sticky top-0 z-50 bg-white/70 dark:bg-gray-900/70 border-b shadow-lg backdrop-blur-xl transition-colors">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        <div className="text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight flex items-center gap-2">
          <span className="bg-gradient-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent">SmartContract</span>
          <span className="text-purple-600">SaaS</span>
        </div>

        {/* desktop links */}
        <div className="hidden md:flex space-x-4 items-center">
          <NavLink to="/" className={linkClass}>Home</NavLink>
          <NavLink to="/dashboard" className={linkClass}>Dashboard</NavLink>
          <NavLink to="/create-contract" className={linkClass}>Create</NavLink>
          <NavLink to="/test-create-contract" className={linkClass}>Test Create</NavLink>
          <NavLink to="/test-read-contract"   className={linkClass}>Test Read</NavLink>
          <NavLink to="/test-withdraw"        className={linkClass}>Test Withdraw</NavLink>
          <ConnectWalletButton />
          <button
            onClick={toggleTheme}
            className="ml-4 p-2 rounded-full text-gray-700 dark:text-gray-200 hover:bg-indigo-100 dark:hover:bg-indigo-800 transition border border-indigo-100 dark:border-indigo-800 shadow"
            aria-label="Toggle dark mode"
          >
            {theme === 'dark'
              ? <SunIcon className="w-5 h-5" />
              : <MoonIcon className="w-5 h-5" />
            }
          </button>
        </div>

        {/* mobile buttons */}
        <div className="md:hidden flex items-center gap-2">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-full text-gray-700 dark:text-gray-200 hover:bg-indigo-100 dark:hover:bg-indigo-800 transition border border-indigo-100 dark:border-indigo-800 shadow"
            aria-label="Toggle dark mode"
          >
            {theme === 'dark'
              ? <SunIcon className="w-5 h-5" />
              : <MoonIcon className="w-5 h-5" />
            }
          </button>
          <button onClick={() => setIsOpen(o => !o)} className="text-gray-800 dark:text-gray-200 focus:outline-none">
            {isOpen
              ? <XMarkIcon className="w-6 h-6" />
              : <Bars3Icon className="w-6 h-6" />
            }
          </button>
        </div>
      </div>

      {/* mobile nav */}
      <div
        className={`md:hidden px-4 pb-4 pt-2 space-y-2 bg-white/80 dark:bg-gray-900/80 border-t border-gray-200 dark:border-gray-700 backdrop-blur-xl transition-all duration-300 ease-in-out ${
          isOpen ? 'max-h-screen opacity-100' : 'max-h-0 opacity-0 overflow-hidden'
        }`}
      >
        <NavLink to="/" className={linkClass} onClick={() => setIsOpen(false)}>Home</NavLink>
        <NavLink to="/dashboard" className={linkClass} onClick={() => setIsOpen(false)}>Dashboard</NavLink>
        <NavLink to="/create-contract" className={linkClass} onClick={() => setIsOpen(false)}>Create</NavLink>
        <NavLink to="/test-create-contract" className={linkClass} onClick={() => setIsOpen(false)}>Test Create</NavLink>
        <NavLink to="/test-read-contract"   className={linkClass} onClick={() => setIsOpen(false)}>Test Read</NavLink>
        <NavLink to="/test-withdraw"        className={linkClass} onClick={() => setIsOpen(false)}>Test Withdraw</NavLink>
        <ConnectWalletButton />
      </div>
    </nav>
)
}
