import { Movie, Character } from '../types';

// CORS-friendly direct character image map
const CHARACTER_IMAGE_MAP: { [key: string]: string } = {
  'Luke Skywalker': 'https://i.imgur.com/gK9C1aJ.png',
  'C-3PO': 'https://i.imgur.com/Mvhv8gN.png',
  'R2-D2': 'https://i.imgur.com/k2G8W21.png',
  'Darth Vader': 'https://i.imgur.com/492G31K.png',
  'Leia Organa': 'https://i.imgur.com/T09Wwz7.png',
  'Owen Lars': 'https://i.imgur.com/J32Gq3K.png',
  'Beru Whitesun lars': 'https://i.imgur.com/gq5kS6q.png',
  'R5-D4': 'https://i.imgur.com/3V7GgP7.png',
  'Biggs Darklighter': 'https://i.imgur.com/lO7q72s.png',
  'Obi-Wan Kenobi': 'https://i.imgur.com/bKj3U49.png',
};

export const fetchMovies = async (): Promise<Movie[]> => {
  const res = await fetch('https://swapi.py4e.com/api/films/');
  if (!res.ok) throw new Error('Failed to fetch movies');
  const data = await res.json();
  return data.results;
};

export const fetchCharacterByUrl = async (url: string): Promise<Character> => {
  const res = await fetch(url);
  const data = await res.json();

  // Match by name or use a high-reliability fallback avatar
  const directImage = CHARACTER_IMAGE_MAP[data.name] || 
    `https://api.dicebear.com/7.x/bottts/png?seed=${encodeURIComponent(data.name)}&backgroundColor=1f1f2e`;

  return {
    name: data.name,
    image: directImage,
  };
};