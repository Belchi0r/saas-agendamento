export interface V2Service {
  id: string;
  name: string;
  durationMinutes: number;
  price: number;
  description: string;
  popular?: boolean;
}

export const V2_SERVICES: V2Service[] = [
  {
    id: "degrade",
    name: "Corte Degradê",
    durationMinutes: 25,
    price: 30,
    description: "Fade clássico, navalhado ou tesoura com acabamento limpo no pescoço e alinhamento milimétrico.",
    popular: true,
  },
  {
    id: "barba",
    name: "Barba com Toalha Quente",
    durationMinutes: 20,
    price: 25,
    description: "Modelagem navalhada, óleo essencial, toalha aromática e hidratação profunda da pele.",
  },
  {
    id: "combo",
    name: "Combo Cabelo & Barba",
    durationMinutes: 45,
    price: 50,
    description: "A experiência completa de barbearia: corte executivo ou fade acompanhado do ritual clássico de barba.",
  },
  {
    id: "pezinho",
    name: "Pezinho & Acabamento",
    durationMinutes: 15,
    price: 15,
    description: "Alinhamento das costeletas, contorno na navalha e limpeza da nuca.",
  },
];

export interface V2DateOption {
  iso: string;
  weekdayShort: string;
  dayNumber: string;
  weekdayLong: string;
  monthLong: string;
  badge?: "Hoje" | "Amanhã";
  availableSlotCount: number;
  firstTime: string;
  isInitialSix?: boolean;
}

export const V2_AVAILABLE_DATES: V2DateOption[] = [
  {
    iso: "2026-09-03",
    weekdayShort: "QUI",
    dayNumber: "03",
    weekdayLong: "Quinta-feira",
    monthLong: "Setembro",
    badge: "Hoje",
    availableSlotCount: 4,
    firstTime: "16:30",
    isInitialSix: true,
  },
  {
    iso: "2026-09-04",
    weekdayShort: "SEX",
    dayNumber: "04",
    weekdayLong: "Sexta-feira",
    monthLong: "Setembro",
    badge: "Amanhã",
    availableSlotCount: 8,
    firstTime: "09:00",
    isInitialSix: true,
  },
  {
    iso: "2026-09-05",
    weekdayShort: "SÁB",
    dayNumber: "05",
    weekdayLong: "Sábado",
    monthLong: "Setembro",
    availableSlotCount: 6,
    firstTime: "09:30",
    isInitialSix: true,
  },
  {
    iso: "2026-09-07",
    weekdayShort: "SEG",
    dayNumber: "07",
    weekdayLong: "Segunda-feira",
    monthLong: "Setembro",
    availableSlotCount: 11,
    firstTime: "09:00",
    isInitialSix: true,
  },
  {
    iso: "2026-09-08",
    weekdayShort: "TER",
    dayNumber: "08",
    weekdayLong: "Terça-feira",
    monthLong: "Setembro",
    availableSlotCount: 9,
    firstTime: "10:00",
    isInitialSix: true,
  },
  {
    iso: "2026-09-09",
    weekdayShort: "QUA",
    dayNumber: "09",
    weekdayLong: "Quarta-feira",
    monthLong: "Setembro",
    availableSlotCount: 12,
    firstTime: "09:00",
    isInitialSix: true,
  },
  // Expansão do horizonte de 30 dias ("Mostrar mais datas")
  {
    iso: "2026-09-10",
    weekdayShort: "QUI",
    dayNumber: "10",
    weekdayLong: "Quinta-feira",
    monthLong: "Setembro",
    availableSlotCount: 7,
    firstTime: "11:00",
    isInitialSix: false,
  },
  {
    iso: "2026-09-11",
    weekdayShort: "SEX",
    dayNumber: "11",
    weekdayLong: "Sexta-feira",
    monthLong: "Setembro",
    availableSlotCount: 10,
    firstTime: "09:00",
    isInitialSix: false,
  },
  {
    iso: "2026-09-12",
    weekdayShort: "SÁB",
    dayNumber: "12",
    weekdayLong: "Sábado",
    monthLong: "Setembro",
    availableSlotCount: 5,
    firstTime: "10:30",
    isInitialSix: false,
  },
  {
    iso: "2026-09-14",
    weekdayShort: "SEG",
    dayNumber: "14",
    weekdayLong: "Segunda-feira",
    monthLong: "Setembro",
    availableSlotCount: 14,
    firstTime: "09:00",
    isInitialSix: false,
  },
  {
    iso: "2026-09-15",
    weekdayShort: "TER",
    dayNumber: "15",
    weekdayLong: "Terça-feira",
    monthLong: "Setembro",
    availableSlotCount: 8,
    firstTime: "13:00",
    isInitialSix: false,
  },
  {
    iso: "2026-09-16",
    weekdayShort: "QUA",
    dayNumber: "16",
    weekdayLong: "Quarta-feira",
    monthLong: "Setembro",
    availableSlotCount: 12,
    firstTime: "09:00",
    isInitialSix: false,
  },
];

export interface V2TimeSlot {
  time: string;
  status: "available" | "unavailable";
  period: "MANHÃ" | "TARDE" | "NOITE";
}

export const V2_TIME_SLOTS: V2TimeSlot[] = [
  // Manhã
  { time: "09:00", status: "available", period: "MANHÃ" },
  { time: "09:30", status: "available", period: "MANHÃ" },
  { time: "10:00", status: "unavailable", period: "MANHÃ" },
  { time: "10:30", status: "available", period: "MANHÃ" },
  { time: "11:00", status: "available", period: "MANHÃ" },
  { time: "11:30", status: "unavailable", period: "MANHÃ" },

  // Tarde
  { time: "14:00", status: "available", period: "TARDE" },
  { time: "14:30", status: "available", period: "TARDE" },
  { time: "15:00", status: "unavailable", period: "TARDE" },
  { time: "15:30", status: "available", period: "TARDE" },
  { time: "16:00", status: "unavailable", period: "TARDE" },
  { time: "16:30", status: "available", period: "TARDE" },
  { time: "17:00", status: "available", period: "TARDE" },
  { time: "17:30", status: "available", period: "TARDE" },

  // Noite
  { time: "18:00", status: "available", period: "NOITE" },
  { time: "18:30", status: "unavailable", period: "NOITE" },
  { time: "19:00", status: "available", period: "NOITE" },
];

export interface V2CustomerInfo {
  name: string;
  whatsapp: string;
}

export const V2_MOCK_CUSTOMER: V2CustomerInfo = {
  name: "Rafael Medeiros",
  whatsapp: "(61) 99123-4567",
};

export interface V2AdminAppointment {
  id: string;
  time: string;
  customerName: string;
  serviceName: string;
  durationMinutes: number;
  status: "CONFIRMED" | "COMPLETED" | "CANCELLED" | "NO_SHOW";
  isNext?: boolean;
  phone?: string;
  price?: number;
}

export const V2_TODAY_APPOINTMENTS: V2AdminAppointment[] = [
  {
    id: "app-1",
    time: "18:00",
    customerName: "João da Silva",
    serviceName: "Corte Degradê",
    durationMinutes: 25,
    price: 30,
    status: "CONFIRMED",
    isNext: true,
    phone: "(61) 99123-4567",
  },
  {
    id: "app-2",
    time: "15:15",
    customerName: "Luan Pereira",
    serviceName: "Corte Degradê",
    durationMinutes: 25,
    price: 30,
    status: "NO_SHOW",
    phone: "(61) 99222-3344",
  },
  {
    id: "app-3",
    time: "16:30",
    customerName: "João Carlos",
    serviceName: "Corte Degradê",
    durationMinutes: 25,
    price: 30,
    status: "CANCELLED",
    phone: "(61) 98888-1122",
  },
  {
    id: "app-4",
    time: "17:15",
    customerName: "Lucas Lima",
    serviceName: "Barba com Toalha Quente",
    durationMinutes: 20,
    price: 25,
    status: "COMPLETED",
    phone: "(61) 99777-6655",
  },
  {
    id: "app-5",
    time: "19:30",
    customerName: "Zeca Moreira",
    serviceName: "Corte Degradê",
    durationMinutes: 25,
    price: 30,
    status: "CANCELLED",
    phone: "(61) 99444-5566",
  },
];

export interface V2AppointmentHistoryEvent {
  id: string;
  eventType: "CREATED" | "RESCHEDULED" | "CANCELLED" | "COMPLETED" | "NO_SHOW";
  occurredAt: string;
  actor: "CLIENTE" | "ADMIN";
  description: string;
  details?: string;
}

export const V2_APPOINTMENT_HISTORY: V2AppointmentHistoryEvent[] = [
  {
    id: "ev-3",
    eventType: "RESCHEDULED",
    occurredAt: "03/09/2026 às 14:10",
    actor: "ADMIN",
    description: "Horário remarcado pelo estabelecimento",
    details: "De 03/09 às 16:30 para 04/09 às 08:00 (Ajuste de intervalo).",
  },
  {
    id: "ev-2",
    eventType: "RESCHEDULED",
    occurredAt: "02/09/2026 às 19:45",
    actor: "CLIENTE",
    description: "Remarcado pelo cliente",
    details: "De 03/09 às 11:00 para 03/09 às 16:30.",
  },
  {
    id: "ev-1",
    eventType: "CREATED",
    occurredAt: "01/09/2026 às 10:22",
    actor: "CLIENTE",
    description: "Agendamento confirmado online",
    details: "Corte Degradê · R$ 30,00.",
  },
];

export interface V2CustomerItem {
  id: string;
  name: string;
  whatsapp: string;
  totalVisits: number;
  lastVisit: string;
  nextAppointment?: string;
}

export const V2_CUSTOMERS_LIST: V2CustomerItem[] = [
  {
    id: "cust-1",
    name: "João da Silva",
    whatsapp: "(61) 99123-4567",
    totalVisits: 14,
    lastVisit: "20/08/2026",
    nextAppointment: "Hoje às 18:00 (Corte Degradê)",
  },
  {
    id: "cust-2",
    name: "Rafael Medeiros",
    whatsapp: "(61) 99440-2561",
    totalVisits: 8,
    lastVisit: "12/08/2026",
    nextAppointment: "Amanhã às 08:00 (Corte Degradê)",
  },
  {
    id: "cust-3",
    name: "Luan Pereira",
    whatsapp: "(61) 99222-3344",
    totalVisits: 3,
    lastVisit: "15/07/2026",
  },
  {
    id: "cust-4",
    name: "Zeca Moreira",
    whatsapp: "(61) 99444-5566",
    totalVisits: 5,
    lastVisit: "02/08/2026",
  },
  {
    id: "cust-5",
    name: "Lucas Lima",
    whatsapp: "(61) 99777-6655",
    totalVisits: 19,
    lastVisit: "Hoje às 17:15",
  },
  {
    id: "cust-6",
    name: "Gabriel Santos",
    whatsapp: "(61) 98111-2233",
    totalVisits: 2,
    lastVisit: "05/08/2026",
    nextAppointment: "Sábado às 10:30 (Combo)",
  },
];
