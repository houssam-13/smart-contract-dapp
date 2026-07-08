import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import {
  CameraIcon,
  ShieldCheckIcon,
  ClockIcon,
  CurrencyDollarIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  UserGroupIcon,
  StarIcon,
} from '@heroicons/react/24/outline';

const features = [
  {
    icon: <CameraIcon className="w-8 h-8 text-indigo-500 animate-bounce" />,
    title: 'Pro Equipment',
    description: 'Access high-quality cameras, drones, and lenses for your projects.'
  },
  {
    icon: <ShieldCheckIcon className="w-8 h-8 text-green-500 animate-pulse" />,
    title: 'Smart Contract Secured',
    description: 'All rentals are secured by blockchain technology and smart contracts.'
  },
  {
    icon: <ClockIcon className="w-8 h-8 text-blue-500 animate-spin-slow" />,
    title: 'Fast & Transparent',
    description: 'Quick approval process and transparent rental terms.'
  },
  {
    icon: <CurrencyDollarIcon className="w-8 h-8 text-yellow-500 animate-bounce" />,
    title: 'Competitive Pricing',
    description: 'Affordable rental rates with flexible duration options.'
  }
];

const steps = [
  {
    number: '01',
    title: 'Browse Equipment',
    description: 'Explore our catalog of professional photography and videography equipment.'
  },
  {
    number: '02',
    title: 'Request Rental',
    description: 'Select your desired equipment and submit a rental request.'
  },
  {
    number: '03',
    title: 'Get Approved',
    description: 'Wait for quick approval and pick up your equipment.'
  },
  {
    number: '04',
    title: 'Return & Refund',
    description: 'Return the equipment and receive your deposit back automatically.'
  }
];

const testimonials = [
  {
    name: 'Alex P.',
    avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
    text: "The best rental experience I've ever had! Super easy and secure."
  },
  {
    name: 'Sara L.',
    avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
    text: "Loved the transparency and the quality of the equipment. Highly recommend!"
  },
  {
    name: 'Chris D.',
    avatar: 'https://randomuser.me/api/portraits/men/65.jpg',
    text: "Blockchain-backed rentals gave me peace of mind. Will use again."
  }
];

const partners = [
  '/Sony-logo.png',
  '/nikon-logo.png',
  '/Fujifilm_X_series.png',
  '/canon round logo.jpg',
];

export default function Home() {
  const { isConnected, connect } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-indigo-100">
      {/* Hero Section */}
      <section
        className="relative h-[80vh] flex items-center justify-center overflow-hidden"
        style={{
          backgroundImage: "url('/william-thomas-ny6tO4ItOEY-unsplash.jpg')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        {/* Reduced opacity gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/40 to-blue-900/30 backdrop-blur-sm"></div>
        <div className="relative z-10 text-center text-white max-w-2xl mx-auto p-8 rounded-3xl bg-white/10 backdrop-blur-md shadow-2xl border border-white/20">
          <h1 className="text-5xl md:text-6xl font-extrabold mb-6 drop-shadow-lg">
            Capture More. <span className="text-indigo-400">Rent with Ease.</span>
          </h1>
          <p className="text-xl md:text-2xl mb-8 font-light">
            Discover top-tier photography equipment, rent instantly, and shoot with confidence—protected by blockchain security.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/catalog"
              className="inline-flex items-center px-8 py-3 border border-transparent text-base font-semibold rounded-full text-indigo-700 bg-white hover:bg-indigo-50 shadow-lg transition"
            >
              Browse Equipment
              <ArrowRightIcon className="ml-2 h-5 w-5" />
            </Link>
            {!isConnected && (
              <button
                onClick={connect}
                className="inline-flex items-center px-8 py-3 border border-white text-base font-semibold rounded-full text-white hover:bg-indigo-800 bg-indigo-600/80 shadow-lg transition"
            >
                Connect Wallet
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Trusted By Section */}
      <section className="py-12 bg-white">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">Trusted by leading creators & brands</h3>
          <div className="flex flex-wrap justify-center items-center gap-12 opacity-90">
            {partners.map((src, i) => (
              <img key={i} src={src} alt="Partner logo" className="h-20 w-auto object-contain" />
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gradient-to-br from-white to-indigo-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Why Choose Us?
            </h2>
            <p className="text-xl text-gray-600">
              Experience the future of equipment rental with blockchain technology
            </p>
              </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="p-8 bg-white/80 rounded-2xl shadow-xl hover:shadow-2xl transition-shadow flex flex-col items-center backdrop-blur-md border border-indigo-100"
              >
                <div className="mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2 text-center">
                  {feature.title}
                </h3>
                <p className="text-gray-600 text-center">{feature.description}</p>
              </div>
            ))}
            </div>
        </div>
      </section>

      {/* How It Works Timeline */}
      <section className="py-20 bg-white relative">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              How It Works
            </h2>
            <p className="text-xl text-gray-600">
              Simple, transparent, and secure rental process
            </p>
          </div>
          <div className="relative flex flex-col md:flex-row items-center justify-between gap-12">
            {steps.map((step, i) => (
              <div key={i} className="flex flex-col items-center md:w-1/4">
                <div className="w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center text-2xl font-bold text-indigo-700 shadow-lg mb-4 border-4 border-indigo-300">
                  {step.number}
                </div>
                <h3 className="text-lg font-semibold mb-2 text-gray-800">{step.title}</h3>
                <p className="text-gray-500 text-center mb-4">{step.description}</p>
                <div className="hidden md:block w-2 h-24 bg-gradient-to-b from-indigo-200 to-indigo-400 mx-auto rounded-full"></div>
              </div>
            ))}
            </div>
        </div>
        {/* SVG Wave */}
        <svg className="absolute bottom-0 left-0 w-full" height="60" viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill="#EEF2FF" d="M0,0 C480,60 960,0 1440,60 L1440,60 L0,60 Z"></path></svg>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-indigo-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              What Our Users Say
            </h2>
            <p className="text-xl text-gray-600">
              Real feedback from our community
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((t, i) => (
              <div key={i} className="bg-white rounded-2xl shadow-lg p-8 flex flex-col items-center text-center hover:shadow-2xl transition">
                <img src={t.avatar} alt={t.name} className="w-20 h-20 rounded-full mb-4 border-4 border-indigo-200 shadow" />
                <p className="text-gray-700 text-lg mb-4 italic">"{t.text}"</p>
                <div className="flex items-center gap-1 mb-2">
                  {[...Array(5)].map((_, j) => (
                    <StarIcon key={j} className="w-5 h-5 text-yellow-400" />
                  ))}
                </div>
                <span className="text-indigo-700 font-semibold">{t.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-indigo-700 to-blue-600 text-white relative overflow-hidden">
        <div className="absolute inset-0" style={{backgroundImage: "url('/william-thomas-ny6tO4ItOEY-unsplash.jpg')", backgroundSize: 'cover', backgroundPosition: 'center'}}>
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/40 to-blue-900/30"></div>
        </div>
        <div className="relative max-w-4xl mx-auto px-4 text-center z-10">
          <h2 className="text-4xl font-bold mb-4 drop-shadow-lg">
            Ready to Start Renting?
          </h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Join our community of creators and experience the next generation of equipment rental.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/catalog"
              className="inline-flex items-center px-8 py-3 border border-transparent text-base font-semibold rounded-full text-indigo-700 bg-white hover:bg-indigo-50 shadow-lg transition"
            >
              Browse Equipment
              <ArrowRightIcon className="ml-2 h-5 w-5" />
            </Link>
            {!isConnected && (
              <button
                onClick={connect}
                className="inline-flex items-center px-8 py-3 border border-white text-base font-semibold rounded-full text-white hover:bg-indigo-800 bg-indigo-600/80 shadow-lg transition"
              >
                Connect Wallet
              </button>
            )}
            </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-lg font-semibold mb-4">About Us</h3>
              <p className="text-gray-400">
                Professional equipment rental platform powered by blockchain technology.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
              <ul className="space-y-2">
                <li><Link to="/catalog" className="hover:underline text-gray-300">Catalog</Link></li>
                <li><Link to="/my-rentals" className="hover:underline text-gray-300">My Rentals</Link></li>
                <li><Link to="/admin" className="hover:underline text-gray-300">Admin</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Contact</h3>
              <p className="text-gray-400">Email: info@rentequip.com</p>
              <p className="text-gray-400">Phone: +1 234 567 890</p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Follow Us</h3>
              <div className="flex space-x-4 mt-2">
                <a href="#" className="hover:text-indigo-400"><svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M24 4.56v14.91c0 .97-.79 1.76-1.76 1.76H1.76A1.76 1.76 0 010 19.47V4.56C0 3.59.79 2.8 1.76 2.8h20.47C23.21 2.8 24 3.59 24 4.56zM7.19 20.24V9.56H3.56v10.68h3.63zm-1.81-12.2c1.16 0 2.1-.94 2.1-2.1 0-1.16-.94-2.1-2.1-2.1-1.16 0-2.1.94-2.1 2.1 0 1.16.94 2.1 2.1 2.1zm15.01 12.2v-5.5c0-1.31-.47-2.2-1.65-2.2-.9 0-1.44.61-1.68 1.2-.09.22-.11.53-.11.84v5.66h-3.63s.05-9.19 0-10.68h3.63v1.51c.48-.74 1.34-1.8 3.26-1.8 2.38 0 4.17 1.56 4.17 4.89v6.08h-.01z" /></svg></a>
                <a href="#" className="hover:text-indigo-400"><svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M24 4.56v14.91c0 .97-.79 1.76-1.76 1.76H1.76A1.76 1.76 0 010 19.47V4.56C0 3.59.79 2.8 1.76 2.8h20.47C23.21 2.8 24 3.59 24 4.56zM7.19 20.24V9.56H3.56v10.68h3.63zm-1.81-12.2c1.16 0 2.1-.94 2.1-2.1 0-1.16-.94-2.1-2.1-2.1-1.16 0-2.1.94-2.1 2.1 0 1.16.94 2.1 2.1 2.1zm15.01 12.2v-5.5c0-1.31-.47-2.2-1.65-2.2-.9 0-1.44.61-1.68 1.2-.09.22-.11.53-.11.84v5.66h-3.63s.05-9.19 0-10.68h3.63v1.51c.48-.74 1.34-1.8 3.26-1.8 2.38 0 4.17 1.56 4.17 4.89v6.08h-.01z" /></svg></a>
                <a href="#" className="hover:text-indigo-400"><svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M24 4.56v14.91c0 .97-.79 1.76-1.76 1.76H1.76A1.76 1.76 0 010 19.47V4.56C0 3.59.79 2.8 1.76 2.8h20.47C23.21 2.8 24 3.59 24 4.56zM7.19 20.24V9.56H3.56v10.68h3.63zm-1.81-12.2c1.16 0 2.1-.94 2.1-2.1 0-1.16-.94-2.1-2.1-2.1-1.16 0-2.1.94-2.1 2.1 0 1.16.94 2.1 2.1 2.1zm15.01 12.2v-5.5c0-1.31-.47-2.2-1.65-2.2-.9 0-1.44.61-1.68 1.2-.09.22-.11.53-.11.84v5.66h-3.63s.05-9.19 0-10.68h3.63v1.51c.48-.74 1.34-1.8 3.26-1.8 2.38 0 4.17 1.56 4.17 4.89v6.08h-.01z" /></svg></a>
              </div>
        </div>
          </div>
          <div className="mt-8 text-center text-gray-400">&copy; {new Date().getFullYear()} RentEquip. All rights reserved.</div>
        </div>
      </footer>
    </div>
  );
}
