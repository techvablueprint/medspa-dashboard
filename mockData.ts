
import { BookingData, BookingChannel, CallStatus, AppointmentStatus, TreatmentCategory, ClientType } from './types';

const providers = ['Dr. Sarah L.', 'Nurse Mia R.', 'Esthetician Chloe', 'Dr. James K.'];
const clientNames = [
  'Sophia Rodriguez', 'Jackson Smith', 'Olivia Chen', 'Liam Murphy', 
  'Isabella Rossi', 'Noah Williams', 'Emma Brown', 'Lucas Garcia', 
  'Ava Martinez', 'Ethan Wright', 'Mia Thompson', 'Aiden Clark',
  'Zoe Lee', 'Leo White', 'Grace Hall', 'Mason Scott'
];

// Profile images for VIP and Returning clients
const profileImages = [
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1552058544-f2b08422138a?w=150&h=150&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1548142813-c348350df52b?w=150&h=150&auto=format&fit=crop'
];

const treatments: Record<TreatmentCategory, string[]> = {
  Injectables: ['Botox 20 Units', 'Lip Filler 1ml', 'Cheek Augmentation'],
  Laser: ['IPL Photofacial', 'Laser Hair Removal', 'Fraxel Rejuvenation'],
  Facial: ['HydraFacial Deluxe', 'Chemical Peel', 'Glow Facial'],
  Body: ['CoolSculpting', 'Emsculpt Neo', 'Radiofrequency Skin Tightening'],
  Skin: ['Microneedling', 'Dermaplaning', 'PRP Facial']
};

const channels: BookingChannel[] = ['Call', 'Website', 'Instagram', 'Ads', 'Walk-in'];

export const generateMockData = (count: number = 300): BookingData[] => {
  const data: BookingData[] = [];
  const now = new Date();

  for (let i = 0; i < count; i++) {
    const channel = channels[Math.floor(Math.random() * channels.length)];
    const categoryKeys = Object.keys(treatments) as TreatmentCategory[];
    const category = categoryKeys[Math.floor(Math.random() * categoryKeys.length)];
    const treatment = treatments[category][Math.floor(Math.random() * treatments[category].length)];
    
    // Revenue logic based on treatment
    let baseRevenue = 0;
    if (category === 'Injectables') baseRevenue = 400 + Math.random() * 800;
    else if (category === 'Laser') baseRevenue = 250 + Math.random() * 500;
    else if (category === 'Body') baseRevenue = 1200 + Math.random() * 2000;
    else baseRevenue = 150 + Math.random() * 200;

    const statusRoll = Math.random();
    let status: AppointmentStatus = 'Completed';
    if (statusRoll < 0.1) status = 'No-show';
    else if (statusRoll < 0.2) status = 'Cancelled';
    else if (statusRoll < 0.3) status = 'Booked';

    const clientTypeRoll = Math.random();
    let clientType: ClientType = 'New';
    if (clientTypeRoll > 0.7) clientType = 'Returning';
    if (clientTypeRoll > 0.9) clientType = 'VIP';

    const date = new Date();
    date.setDate(now.getDate() - Math.floor(Math.random() * 60));

    // Assign avatar only for VIP or Returning
    let avatarUrl = undefined;
    if (clientType === 'VIP' || clientType === 'Returning') {
      avatarUrl = profileImages[Math.floor(Math.random() * profileImages.length)];
    }

    data.push({
      Date: date.toISOString().split('T')[0],
      Client_Name: clientNames[Math.floor(Math.random() * clientNames.length)],
      Avatar_Url: avatarUrl,
      Booking_Channel: channel,
      Call_Status: channel === 'Call' ? (Math.random() > 0.15 ? 'Answered' : 'Missed') : 'N/A',
      Appointment_Status: status,
      Treatment_Type: treatment,
      Treatment_Category: category,
      Provider_Name: providers[Math.floor(Math.random() * providers.length)],
      Client_Type: clientType,
      Revenue: status === 'Completed' ? Math.round(baseRevenue) : 0,
      Booking_Time: `${Math.floor(Math.random() * 12 + 8)}:00`,
      Appointment_Time: `${Math.floor(Math.random() * 12 + 8)}:00`,
      Package_Name: Math.random() > 0.8 ? 'Platinum Package' : '',
      Membership_Status: Math.random() > 0.7 ? 'Yes' : 'No'
    });
  }

  return data.sort((a, b) => new Date(a.Date).getTime() - new Date(b.Date).getTime());
};
