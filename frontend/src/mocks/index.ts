export interface Companion {
  id: string;
  name: string;
  age: number;
  initials: string;
  tags: string[];
  bio: string;
  rating: number;
  sessions: number;
  rate: number;
  avatarGradient: string;
}

export interface Cafe {
  id: string;
  name: string;
  area: string;
  address: string;
}

export const companions: Companion[] = [
  {
    id: "1",
    name: "Arjun Mehta",
    age: 28,
    initials: "AM",
    tags: ["Tech & Startups", "Philosophy", "Travel Stories"],
    bio: "Ex-Googler who left the corporate world to explore 23 countries. Loves debating about AI ethics over a good cappuccino.",
    rating: 4.9,
    sessions: 142,
    rate: 499,
    avatarGradient: "linear-gradient(135deg, hsl(153, 45%, 35%), hsl(175, 50%, 40%))",
  },
  {
    id: "2",
    name: "Priya Sharma",
    age: 25,
    initials: "PS",
    tags: ["Emotional Listener", "Books & Poetry", "Mental Wellness"],
    bio: "Certified counselor turned conversation companion. She creates a safe space where you can truly be yourself.",
    rating: 4.8,
    sessions: 98,
    rate: 599,
    avatarGradient: "linear-gradient(135deg, hsl(24, 88%, 52%), hsl(350, 70%, 55%))",
  },
  {
    id: "3",
    name: "Karthik Iyer",
    age: 31,
    initials: "KI",
    tags: ["Movie Geek", "New in Town Guide", "Comedy & Humor"],
    bio: "Stand-up comedian and film critic who'll make your hour fly by. Perfect companion if you're new to the city.",
    rating: 4.7,
    sessions: 76,
    rate: 449,
    avatarGradient: "linear-gradient(135deg, hsl(35, 60%, 45%), hsl(25, 70%, 40%))",
  },
];

export const cafes: Cafe[] = [
  {
    id: "1",
    name: "The Brew Room",
    area: "Koramangala, Bangalore",
    address: "123, 5th Block, Koramangala",
  },
  {
    id: "2",
    name: "Café Mosaic",
    area: "Indiranagar, Bangalore",
    address: "45, 12th Main, Indiranagar",
  },
];

export const timeSlots = [
  "10:00 AM", "11:00 AM", "12:00 PM",
  "1:00 PM", "2:00 PM", "3:00 PM",
  "4:00 PM", "5:00 PM", "6:00 PM",
];
