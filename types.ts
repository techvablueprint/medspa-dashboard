
export type BookingChannel = 'Call' | 'Website' | 'Instagram' | 'Ads' | 'Walk-in';
export type CallStatus = 'Answered' | 'Missed' | 'N/A';
export type AppointmentStatus = 'Booked' | 'Completed' | 'Cancelled' | 'No-show';
export type TreatmentCategory = 'Injectables' | 'Laser' | 'Facial' | 'Body' | 'Skin';
export type ClientType = 'New' | 'Returning' | 'VIP';

export interface BookingData {
  Date: string;
  Client_Name: string;
  Avatar_Url?: string; // Optional field for profile image
  Booking_Channel: BookingChannel;
  Call_Status: CallStatus;
  Appointment_Status: AppointmentStatus;
  Treatment_Type: string;
  Treatment_Category: TreatmentCategory;
  Provider_Name: string;
  Client_Type: ClientType;
  Revenue: number;
  Booking_Time: string;
  Appointment_Time: string;
  Package_Name: string;
  Membership_Status: 'Yes' | 'No';
}

export interface AIAnalysisReport {
  executiveSummary: string[];
  keyInsights: {
    calls: string;
    onlineBookings: string;
    combinedPerformance: string;
  };
  revenueIntelligence: {
    working: string;
    underperforming: string;
  };
  noShowAnalysis: {
    metrics: string;
    businessImpact: string;
  };
  clientBehavior: {
    newVsReturning: string;
    vipPatterns: string;
  };
  operationalBottlenecks: {
    missedCalls: string;
    bookingDropOffs: string;
    idleCapacity: string;
  };
  recommendations: {
    shortTerm: string;
    midTerm: string;
  };
  finalMessage: string;
}
