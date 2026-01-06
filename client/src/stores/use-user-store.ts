import { create } from 'zustand';

interface UserState {
  user: {
    id: number;
    name: string;
    role: "admin" | "editor" | "viewer";
    tenant: string;
    avatarUrl?: string;
  };
  logout: () => void;
}

// Mock initial user state for development
export const useUserStore = create<UserState>((set) => ({
  user: {
    id: 1,
    name: "Dr. Jane Doe",
    role: "admin",
    tenant: "Global Pharma QMS",
    avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=faces"
  },
  logout: () => {
    // In a real app, this would clear tokens/cookies
    console.log("Logging out...");
  }
}));
