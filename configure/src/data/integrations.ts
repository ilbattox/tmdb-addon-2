interface Integration {
  id: string;
  name: string;
  icon: string;
  description: string;
}

export const integrations: Integration[] = [
  {
    id: "tmdb",
    name: "TMDB Lists",
    icon: "/logo.png",
    description: "Sync your TMDB lists to discover new movies and TV shows.",
  },
  {
    id: "rpdb",
    name: "Rating Poster Database",
    icon: "/rpdb.svg",
    description: "Add ratings and scores to your movies and TV shows posters.",
  },
  {
    id: "topposters",
    name: "Top Posters",
    icon: "/topposters.svg",
    description: "High-quality posters with rating and trend badges. Takes priority over RPDB for posters.",
  },
  {
    id: "streaming",
    name: "Streaming Catalogs",
    icon: "/streaming.svg",
    description: "Set up your streaming services to see content availability. Based on rleroi/Stremio-Streaming-Catalogs-Addon.",
  },
  {
    id: "mdblist",
    name: "MDBList",
    icon: "/mdblist.svg",
    description: "Integrate your MDBList lists to expand your content library.",
  },
  {
    id: "gemini",
    name: "Gemini AI Search",
    icon: "/gemini.svg",
    description: "Improve your searches using Google Gemini's artificial intelligence.",
  },
  {
    id: "groq",
    name: "Groq AI Search",
    icon: "/groq.svg",
    description: "Ultra-fast AI search using Groq (Llama 3).",
  },
  {
    id: "trakt",
    name: "Trakt",
    icon: "/trakt.svg",
    description: "Track what you watch and sync your progress with Trakt.tv.",
  },
]; 
