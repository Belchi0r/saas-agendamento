export type Service = {
  id: string;
  name: string;
  durationMinutes: number;
  price: number;
  description: string;
  category: "Cabelo" | "Barba" | "Combo";
};

export type DateSlotOption = {
  dateStr: string; // "2026-09-03"
  dayOfWeekShort: string; // "QUI"
  dayOfWeekFull: string; // "Quinta-feira"
  dayNumber: string; // "03"
  monthShort: string; // "Set"
  monthFull: string; // "Setembro"
  badgeLabel?: "Hoje" | "Amanhã";
  availableCount: number;
  isInitialSix: boolean;
};

export type TimeSlot = {
  time: string; // "09:00"
  period: "morning" | "afternoon" | "evening";
  available: boolean;
};

export type AppointmentItem = {
  id: string;
  time: string;
  dateStr: string;
  customerName: string;
  phone: string;
  serviceName: string;
  durationMinutes: number;
  price: number;
  status: "CONFIRMED" | "COMPLETED" | "CANCELLED" | "NO_SHOW";
  isNext?: boolean;
  notes?: string;
  history?: Array<{
    title: string;
    timestamp: string;
    actor: string;
  }>;
};

export type CustomerProfile = {
  id: string;
  name: string;
  phone: string;
  totalAppointments: number;
  lastVisit: string;
  nextAppointment?: {
    id: string;
    serviceName: string;
    dateFormatted: string;
    time: string;
  };
};

export const MOCK_BUSINESS = {
  name: "EDMAR BARBERIA",
  tagline: "Corte clássico e contemporâneo com a precisão que você merece.",
  location: "CLN 307 Bloco B, Asa Norte · Brasília",
  phone: "(61) 99440-2561",
  instagram: "@edmarbarberia",
};

export const MOCK_SERVICES: Service[] = [
  {
    id: "serv-1",
    name: "Corte Degradê",
    durationMinutes: 25,
    price: 30,
    description: "Fade clássico, navalhado ou tesoura com acabamento limpo no pescoço.",
    category: "Cabelo",
  },
  {
    id: "serv-2",
    name: "Barba Completa com Toalha Quente",
    durationMinutes: 20,
    price: 25,
    description: "Alinhamento com navalha, toalha quente com óleos essenciais e pós-barba hidratante.",
    category: "Barba",
  },
  {
    id: "serv-3",
    name: "Combo Cabelo & Barba",
    durationMinutes: 45,
    price: 50,
    description: "Experiência completa: corte refinado + barba modelada com toalha aromática.",
    category: "Combo",
  },
  {
    id: "serv-4",
    name: "Acabamento & Pezinho",
    durationMinutes: 15,
    price: 15,
    description: "Contorno do corte, pezinho navalhado e sobrancelha rápida para manter o alinhamento.",
    category: "Cabelo",
  },
  {
    id: "serv-5",
    name: "Barboterapia & Hidratação",
    durationMinutes: 30,
    price: 35,
    description: "Higienização profunda, esfoliação facial, vapor de ozônio e hidratação dos fios.",
    category: "Barba",
  },
];

export const MOCK_DATES: DateSlotOption[] = [
  {
    dateStr: "2026-09-03",
    dayOfWeekShort: "QUI",
    dayOfWeekFull: "Quinta-feira",
    dayNumber: "03",
    monthShort: "Set",
    monthFull: "Setembro",
    badgeLabel: "Hoje",
    availableCount: 4,
    isInitialSix: true,
  },
  {
    dateStr: "2026-09-04",
    dayOfWeekShort: "SEX",
    dayOfWeekFull: "Sexta-feira",
    dayNumber: "04",
    monthShort: "Set",
    monthFull: "Setembro",
    badgeLabel: "Amanhã",
    availableCount: 11,
    isInitialSix: true,
  },
  {
    dateStr: "2026-09-05",
    dayOfWeekShort: "SÁB",
    dayOfWeekFull: "Sábado",
    dayNumber: "05",
    monthShort: "Set",
    monthFull: "Setembro",
    availableCount: 8,
    isInitialSix: true,
  },
  {
    dateStr: "2026-09-07",
    dayOfWeekShort: "SEG",
    dayOfWeekFull: "Segunda-feira",
    dayNumber: "07",
    monthShort: "Set",
    monthFull: "Setembro",
    availableCount: 14,
    isInitialSix: true,
  },
  {
    dateStr: "2026-09-08",
    dayOfWeekShort: "TER",
    dayOfWeekFull: "Terça-feira",
    dayNumber: "08",
    monthShort: "Set",
    monthFull: "Setembro",
    availableCount: 12,
    isInitialSix: true,
  },
  {
    dateStr: "2026-09-09",
    dayOfWeekShort: "QUA",
    dayOfWeekFull: "Quarta-feira",
    dayNumber: "09",
    monthShort: "Set",
    monthFull: "Setembro",
    availableCount: 15,
    isInitialSix: true,
  },
  // Mais datas exibidas via "Ver mais datas"
  {
    dateStr: "2026-09-10",
    dayOfWeekShort: "QUI",
    dayOfWeekFull: "Quinta-feira",
    dayNumber: "10",
    monthShort: "Set",
    monthFull: "Setembro",
    availableCount: 9,
    isInitialSix: false,
  },
  {
    dateStr: "2026-09-11",
    dayOfWeekShort: "SEX",
    dayOfWeekFull: "Sexta-feira",
    dayNumber: "11",
    monthShort: "Set",
    monthFull: "Setembro",
    availableCount: 16,
    isInitialSix: false,
  },
  {
    dateStr: "2026-09-12",
    dayOfWeekShort: "SÁB",
    dayOfWeekFull: "Sábado",
    dayNumber: "12",
    monthShort: "Set",
    monthFull: "Setembro",
    availableCount: 7,
    isInitialSix: false,
  },
  {
    dateStr: "2026-09-14",
    dayOfWeekShort: "SEG",
    dayOfWeekFull: "Segunda-feira",
    dayNumber: "14",
    monthShort: "Set",
    monthFull: "Setembro",
    availableCount: 13,
    isInitialSix: false,
  },
];

export const MOCK_TIMES: TimeSlot[] = [
  { time: "09:00", period: "morning", available: true },
  { time: "09:30", period: "morning", available: true },
  { time: "10:00", period: "morning", available: false },
  { time: "10:30", period: "morning", available: true },
  { time: "11:00", period: "morning", available: true },
  { time: "11:30", period: "morning", available: false },
  { time: "14:00", period: "afternoon", available: true },
  { time: "14:30", period: "afternoon", available: true },
  { time: "15:00", period: "afternoon", available: true },
  { time: "15:30", period: "afternoon", available: false },
  { time: "16:00", period: "afternoon", available: true },
  { time: "16:30", period: "afternoon", available: true },
  { time: "17:00", period: "evening", available: true },
  { time: "17:30", period: "evening", available: true },
  { time: "18:00", period: "evening", available: true },
];

export const MOCK_TODAY_APPOINTMENTS: AppointmentItem[] = [
  {
    id: "app-101",
    time: "18:00",
    dateStr: "2026-09-03",
    customerName: "João da Silva",
    phone: "(61) 99123-4567",
    serviceName: "Corte Degradê",
    durationMinutes: 25,
    price: 30,
    status: "CONFIRMED",
    isNext: true,
    history: [
      { title: "Agendamento criado", timestamp: "02/09 às 14:10", actor: "pelo cliente via link público" },
    ],
  },
  {
    id: "app-102",
    time: "15:15",
    dateStr: "2026-09-03",
    customerName: "Luan Pereira",
    phone: "(61) 98765-4321",
    serviceName: "Corte Degradê",
    durationMinutes: 25,
    price: 30,
    status: "NO_SHOW",
    history: [
      { title: "Agendamento criado", timestamp: "01/09 às 11:00", actor: "pelo cliente" },
      { title: "Marcado como não compareceu", timestamp: "03/09 às 15:30", actor: "pelo estabelecimento" },
    ],
  },
  {
    id: "app-103",
    time: "16:30",
    dateStr: "2026-09-03",
    customerName: "Matheus Borges",
    phone: "(61) 98222-1133",
    serviceName: "Combo Cabelo & Barba",
    durationMinutes: 45,
    price: 50,
    status: "CANCELLED",
    notes: "Cancelado pelo cliente com 4h de antecedência.",
    history: [
      { title: "Agendamento criado", timestamp: "30/08 às 19:40", actor: "pelo cliente" },
      { title: "Agendamento cancelado", timestamp: "03/09 às 12:15", actor: "pelo cliente (online)" },
    ],
  },
  {
    id: "app-104",
    time: "17:15",
    dateStr: "2026-09-03",
    customerName: "Zeca Moreira",
    phone: "(61) 99345-6789",
    serviceName: "Barba Completa",
    durationMinutes: 20,
    price: 25,
    status: "COMPLETED",
    history: [
      { title: "Agendamento criado", timestamp: "02/09 às 08:30", actor: "pelo cliente" },
      { title: "Atendimento concluído", timestamp: "03/09 às 17:35", actor: "pelo estabelecimento" },
    ],
  },
  {
    id: "app-105",
    time: "19:00",
    dateStr: "2026-09-03",
    customerName: "Carlos Eduardo",
    phone: "(61) 98111-9988",
    serviceName: "Corte Degradê",
    durationMinutes: 25,
    price: 30,
    status: "CONFIRMED",
    isNext: false,
    history: [
      { title: "Agendamento criado", timestamp: "03/09 às 09:12", actor: "pelo cliente" },
    ],
  },
];

export const MOCK_CUSTOMERS: CustomerProfile[] = [
  {
    id: "cust-1",
    name: "João da Silva",
    phone: "(61) 99123-4567",
    totalAppointments: 14,
    lastVisit: "20/08/2026",
    nextAppointment: {
      id: "app-101",
      serviceName: "Corte Degradê",
      dateFormatted: "Hoje, 03/09",
      time: "18:00",
    },
  },
  {
    id: "cust-2",
    name: "Carlos Eduardo",
    phone: "(61) 98111-9988",
    totalAppointments: 6,
    lastVisit: "12/08/2026",
    nextAppointment: {
      id: "app-105",
      serviceName: "Corte Degradê",
      dateFormatted: "Hoje, 03/09",
      time: "19:00",
    },
  },
  {
    id: "cust-3",
    name: "Matheus Borges",
    phone: "(61) 98222-1133",
    totalAppointments: 9,
    lastVisit: "15/07/2026",
  },
  {
    id: "cust-4",
    name: "Zeca Moreira",
    phone: "(61) 99345-6789",
    totalAppointments: 22,
    lastVisit: "Hoje, 17:15",
  },
  {
    id: "cust-5",
    name: "Luan Pereira",
    phone: "(61) 98765-4321",
    totalAppointments: 2,
    lastVisit: "28/06/2026",
  },
  {
    id: "cust-6",
    name: "Rafael Guimarães",
    phone: "(61) 99887-7665",
    totalAppointments: 11,
    lastVisit: "29/08/2026",
    nextAppointment: {
      id: "app-202",
      serviceName: "Combo Cabelo & Barba",
      dateFormatted: "Amanhã, 04/09",
      time: "10:30",
    },
  },
];
