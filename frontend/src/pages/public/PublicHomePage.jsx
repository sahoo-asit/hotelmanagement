import { Link, useNavigate } from 'react-router-dom';
import { MapPin, Phone, Wifi, Car, Tv, Shield, Clock, ChevronRight, LogIn, BedDouble } from 'lucide-react';
import { HOTEL_CONFIG } from '../../config/hotel';
import { useAuth } from '../../context/AuthContext';

export default function PublicHomePage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleBookClick = () => {
    if (user) {
      navigate('/book');
    } else {
      navigate('/login', { state: { from: '/book' } });
    }
  };

  return (
    <div className="bg-white">
      {/* ========== HERO SECTION ========== */}
      <section className="relative bg-gradient-to-br from-primary-700 via-primary-600 to-primary-800 text-white">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23ffffff" fill-opacity="0.4"%3E%3Cpath d="M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")' }}></div>
        </div>
        
        <div className="relative px-4 py-16 text-center">
          {/* Hotel badge */}
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full mb-4">
            <span className="text-yellow-300">★★★</span>
            <span className="text-sm font-medium">Premium Hotel</span>
          </div>
          
          <h1 className="text-4xl font-bold mb-3">{HOTEL_CONFIG.name}</h1>
          <p className="text-primary-100 mb-2 text-lg">{HOTEL_CONFIG.tagline}</p>
          <p className="text-primary-200 text-sm flex items-center justify-center gap-1 mb-8">
            <MapPin className="w-4 h-4" /> {HOTEL_CONFIG.city}, {HOTEL_CONFIG.state}
          </p>
          
          <div className="flex gap-3 justify-center flex-wrap">
            <Link 
              to="/our-rooms" 
              className="bg-white text-primary-700 font-semibold px-6 py-3.5 rounded-xl text-sm shadow-lg hover:shadow-xl transition-shadow"
            >
              <BedDouble className="w-4 h-4 inline mr-2" />
              View Rooms
            </Link>
            <button 
              onClick={handleBookClick}
              className="bg-white/20 backdrop-blur-sm text-white font-semibold px-6 py-3.5 rounded-xl text-sm border border-white/30"
            >
              <LogIn className="w-4 h-4 inline mr-2" />
              {user ? 'Book Now' : 'Login to Book'}
            </button>
          </div>
        </div>
      </section>

      {/* ========== QUICK FEATURES ========== */}
      <section className="px-4 py-6 bg-gray-50 border-b">
        <div className="flex justify-center gap-6 overflow-x-auto">
          {[
            { icon: Wifi, label: 'Free WiFi' },
            { icon: Car, label: 'Parking' },
            { icon: Tv, label: 'LED TV' },
            { icon: Shield, label: 'Security' },
            { icon: Clock, label: '24/7 Service' },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="flex flex-col items-center gap-1.5 min-w-fit">
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm">
                <Icon className="w-5 h-5 text-primary-600" />
              </div>
              <span className="text-xs text-gray-600 font-medium whitespace-nowrap">{label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ========== GALLERY SECTION ========== */}
      <section className="px-4 py-8">
        <h2 className="text-xl font-bold text-center mb-2">Hotel Gallery</h2>
        <p className="text-gray-500 text-sm text-center mb-6">Take a look at our property</p>
        
        <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 snap-x">
          {HOTEL_CONFIG.gallery.map((item) => (
            <div 
              key={item.id} 
              className="min-w-[200px] h-32 bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl flex items-center justify-center snap-start"
            >
              <div className="text-center">
                <span className="text-4xl">{item.placeholder}</span>
                <p className="text-xs text-gray-500 mt-1">{item.title}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ========== ROOMS SECTION (NO PRICES) ========== */}
      <section className="px-4 py-8 bg-gray-50">
        <h2 className="text-xl font-bold text-center mb-2">Our Rooms</h2>
        <p className="text-gray-500 text-sm text-center mb-6">Choose your perfect stay</p>
        
        <div className="space-y-4 max-w-lg mx-auto">
          {HOTEL_CONFIG.roomTypes.map((room) => (
            <div key={room.id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
              {/* Room image placeholder */}
              <div className="h-32 bg-gradient-to-br from-primary-50 to-primary-100 rounded-xl mb-3 flex items-center justify-center">
                <BedDouble className="w-12 h-12 text-primary-300" />
              </div>
              
              <h3 className="font-bold text-lg">{room.name}</h3>
              <p className="text-sm text-gray-500 mt-1">{room.description}</p>
              
              {/* Amenities */}
              <div className="flex flex-wrap gap-2 mt-3">
                {room.amenities.slice(0, 4).map((amenity) => (
                  <span key={amenity} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                    {amenity}
                  </span>
                ))}
                {room.amenities.length > 4 && (
                  <span className="text-xs text-primary-600 px-2 py-1">+{room.amenities.length - 4} more</span>
                )}
              </div>
              
              {/* Login to see price */}
              <button
                onClick={handleBookClick}
                className="mt-4 w-full bg-primary-600 text-white py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2"
              >
                <LogIn className="w-4 h-4" />
                {user ? 'Book This Room' : 'Login to View Price & Book'}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* ========== ABOUT SECTION ========== */}
      <section className="px-4 py-8">
        <h2 className="text-xl font-bold text-center mb-2">About {HOTEL_CONFIG.name}</h2>
        <p className="text-gray-500 text-sm text-center mb-6">Why choose us?</p>
        
        <div className="grid grid-cols-2 gap-3 max-w-lg mx-auto">
          {HOTEL_CONFIG.features.map((feature) => (
            <div key={feature.title} className="bg-gray-50 rounded-xl p-4">
              <span className="text-2xl">{feature.icon}</span>
              <h3 className="font-semibold mt-2 text-sm">{feature.title}</h3>
              <p className="text-xs text-gray-500 mt-1">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ========== NEARBY PLACES ========== */}
      <section className="px-4 py-8 bg-gray-50">
        <h2 className="text-xl font-bold text-center mb-2">Nearby Places</h2>
        <p className="text-gray-500 text-sm text-center mb-6">Explore the area</p>
        
        <div className="grid grid-cols-2 gap-3 max-w-lg mx-auto">
          {HOTEL_CONFIG.nearbyPlaces.map((place) => (
            <div key={place.name} className="bg-white rounded-xl p-3 flex items-center gap-3 shadow-sm">
              <span className="text-2xl">{place.icon}</span>
              <div>
                <p className="font-medium text-sm">{place.name}</p>
                <p className="text-xs text-gray-400">{place.distance}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ========== CONTACT SECTION ========== */}
      <section className="px-4 py-10 bg-primary-700 text-white">
        <h2 className="text-xl font-bold text-center mb-6">Contact Us</h2>
        
        <div className="max-w-lg mx-auto space-y-4">
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <p className="font-semibold">Address</p>
                <p className="text-sm text-primary-100 mt-1">{HOTEL_CONFIG.address}</p>
              </div>
            </div>
          </div>
          
          <a 
            href={`tel:${HOTEL_CONFIG.phone}`}
            className="bg-white/10 backdrop-blur-sm rounded-xl p-4 flex items-center gap-3 active:bg-white/20"
          >
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0">
              <Phone className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <p className="font-semibold">Call Us</p>
              <p className="text-sm text-primary-100 mt-1">{HOTEL_CONFIG.phone}</p>
            </div>
            <ChevronRight className="w-5 h-5 text-primary-200" />
          </a>
        </div>
        
        {/* CTA */}
        <div className="mt-8 text-center">
          <button
            onClick={handleBookClick}
            className="bg-white text-primary-700 font-bold px-8 py-4 rounded-xl text-lg shadow-lg"
          >
            {user ? 'Book Your Stay Now' : 'Login to Book'}
          </button>
        </div>
      </section>
    </div>
  );
}
