// Hotel Satkar - Configuration
export const HOTEL_CONFIG = {
  name: 'Hotel Satkar',
  tagline: 'Comfortable Stay in Nayagarh at Affordable Prices',
  address: 'Nayagarh College Road, Infront of Rajeev Market, Nayagarh',
  phone: '06753-252266',
  email: 'hotelsatkar@gmail.com',
  
  // Location details
  city: 'Nayagarh',
  state: 'Odisha',
  pincode: '752069',
  
  // Social links (placeholders)
  social: {
    facebook: '#',
    instagram: '#',
    whatsapp: 'https://wa.me/916753252266',
  },
  
  // Nearby places
  nearbyPlaces: [
    { name: 'Rajeev Market', distance: '50m', icon: '🛒' },
    { name: 'Nayagarh College', distance: '200m', icon: '🎓' },
    { name: 'Bus Stand', distance: '500m', icon: '🚌' },
    { name: 'Maa Bhagabati Temple', distance: '1km', icon: '🛕' },
    { name: 'Railway Station', distance: '2km', icon: '🚂' },
    { name: 'Nayagarh Hospital', distance: '1.5km', icon: '🏥' },
  ],
  
  // Hotel features
  features: [
    { title: 'Prime Location', description: 'Located near Rajeev Market, easy access to shops and transport', icon: '📍' },
    { title: 'Comfortable Rooms', description: 'Clean, spacious rooms with modern amenities', icon: '🛏️' },
    { title: 'Affordable Prices', description: 'Best rates in Nayagarh for quality accommodation', icon: '💰' },
    { title: '24/7 Service', description: 'Round the clock front desk and room service', icon: '🕐' },
    { title: 'Safe & Secure', description: 'CCTV surveillance and secure parking', icon: '🔒' },
    { title: 'Easy Transport', description: 'Near bus stand and railway station', icon: '🚗' },
  ],
  
  // Room types (without prices - prices shown only after login)
  roomTypes: [
    {
      id: 'standard',
      name: 'Standard Room',
      description: 'Comfortable room perfect for solo travelers or couples',
      amenities: ['AC', 'TV', 'Attached Bathroom', 'Free WiFi'],
      maxGuests: 2,
      image: '/rooms/standard.jpg',
    },
    {
      id: 'deluxe',
      name: 'Deluxe Room',
      description: 'Spacious room with premium amenities for a luxurious stay',
      amenities: ['AC', 'LED TV', 'Attached Bathroom', 'Free WiFi', 'Mini Fridge', 'Room Service'],
      maxGuests: 3,
      image: '/rooms/deluxe.jpg',
    },
    {
      id: 'family',
      name: 'Family Suite',
      description: 'Large suite ideal for families with extra space and comfort',
      amenities: ['AC', 'LED TV', 'Attached Bathroom', 'Free WiFi', 'Mini Fridge', 'Room Service', 'Sofa Set'],
      maxGuests: 4,
      image: '/rooms/family.jpg',
    },
  ],
  
  // Gallery images (placeholders - use actual hotel images)
  gallery: [
    { id: 1, title: 'Hotel Exterior', category: 'exterior', placeholder: '🏨' },
    { id: 2, title: 'Reception', category: 'lobby', placeholder: '🛎️' },
    { id: 3, title: 'Standard Room', category: 'rooms', placeholder: '🛏️' },
    { id: 4, title: 'Deluxe Room', category: 'rooms', placeholder: '🛋️' },
    { id: 5, title: 'Bathroom', category: 'amenities', placeholder: '🚿' },
    { id: 6, title: 'Parking Area', category: 'exterior', placeholder: '🅿️' },
  ],
};
