import React, { useEffect, useState, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  ActivityIndicator,
  FlatList,
  SafeAreaView,
  Linking,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Movie, Character } from './src/types';
import { fetchMovies, fetchCharacterByUrl } from './src/services/swapi';

const STORAGE_KEY = '@sw_favourites';

const EMPIRE_POSTER_SVG =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='450' viewBox='0 0 300 450'><rect width='100%' height='100%' fill='%230B1220'/><rect x='10' y='10' width='280' height='430' fill='none' stroke='%234A90E2' stroke-width='3'/><text x='50%' y='120' text-anchor='middle' fill='%23FFE81F' font-family='sans-serif' font-weight='900' font-size='22' letter-spacing='2'>STAR WARS</text><text x='50%' y='210' text-anchor='middle' fill='%23FFFFFF' font-family='sans-serif' font-weight='800' font-size='26'>THE EMPIRE</text><text x='50%' y='245' text-anchor='middle' fill='%23FFFFFF' font-family='sans-serif' font-weight='800' font-size='22'>STRIKES BACK</text><text x='50%' y='340' text-anchor='middle' fill='%234A90E2' font-family='sans-serif' font-weight='700' font-size='16'>EPISODE V</text><text x='50%' y='380' text-anchor='middle' fill='%23888888' font-family='sans-serif' font-size='14'>1980</text></svg>";

const MOVIE_POSTERS: { [key: number]: string } = {
  1: 'https://upload.wikimedia.org/wikipedia/en/4/40/Star_Wars_Phantom_Menace_poster.jpg',
  2: 'https://upload.wikimedia.org/wikipedia/en/3/32/Star_Wars_-_Episode_II_Attack_of_the_Clones_%28movie_poster%29.jpg',
  3: 'https://upload.wikimedia.org/wikipedia/en/9/93/Star_Wars_Episode_III_Revenge_of_the_Sith_poster.jpg',
  4: 'https://upload.wikimedia.org/wikipedia/en/8/87/StarWarsMoviePoster1977.jpg',
  5: 'https://m.media-amazon.com/images/M/MV5BMTkxNGFlNDktZmJkNC00MDdhLTg0MTEtZjZiYWI3MGE5NWIwXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg',
  6: 'https://upload.wikimedia.org/wikipedia/en/b/b2/ReturnOfTheJediPoster1983.jpg',
  7: 'https://upload.wikimedia.org/wikipedia/en/a/a2/Star_Wars_The_Force_Awakens_Theatrical_Poster.jpg',
};

const TITLE_POSTERS: { [key: string]: string } = {
  'The Phantom Menace': 'https://upload.wikimedia.org/wikipedia/en/4/40/Star_Wars_Phantom_Menace_poster.jpg',
  'Attack of the Clones': 'https://upload.wikimedia.org/wikipedia/en/3/32/Star_Wars_-_Episode_II_Attack_of_the_Clones_%28movie_poster%29.jpg',
  'Revenge of the Sith': 'https://upload.wikimedia.org/wikipedia/en/9/93/Star_Wars_Episode_III_Revenge_of_the_Sith_poster.jpg',
  'A New Hope': 'https://upload.wikimedia.org/wikipedia/en/8/87/StarWarsMoviePoster1977.jpg',
  'The Empire Strikes Back':'https://m.media-amazon.com/images/M/MV5BMTkxNGFlNDktZmJkNC00MDdhLTg0MTEtZjZiYWI3MGE5NWIwXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg',
  'Return of the Jedi': 'https://upload.wikimedia.org/wikipedia/en/b/b2/ReturnOfTheJediPoster1983.jpg',
  'The Force Awakens': 'https://upload.wikimedia.org/wikipedia/en/a/a2/Star_Wars_The_Force_Awakens_Theatrical_Poster.jpg',
};
const ADS_DATA = [
  {
    id: '1',
    title: 'Watch the Galactic Saga on Disney+',
    subtitle: 'Stream all Star Wars movies in 4K HDR',
    image: 'https://images.unsplash.com/photo-1579566346927-c68383817a25?w=800&q=80',
    url: 'https://www.disneyplus.com',
  },
  {
    id: '2',
    title: 'Galactic Collectibles & Lightsabers',
    subtitle: 'Shop official Lucasfilm replica sabers at 20% off',
    image: 'https://images.unsplash.com/photo-1518331647614-7a1f04cd34cf?w=800&q=80',
    url: 'https://www.starwars.com',
  },
];

export default function App() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [favourites, setFavourites] = useState<number[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | 'favourites'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [expandedMovie, setExpandedMovie] = useState<number | null>(null);
  const [characters, setCharacters] = useState<{ [key: number]: Character[] }>({});

  useEffect(() => {
    let isMounted = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        if (saved && isMounted) {
          setFavourites(JSON.parse(saved));
        }
      })
      .catch((err) => console.log('Storage read error:', err));

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    fetchMovies()
      .then((data) => {
        if (isMounted) setMovies(data || []);
      })
      .catch((err) => console.log('Fetch movies error:', err))
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const toggleFavourite = useCallback(async (episodeId: number) => {
    setFavourites((prev) => {
      const updated = prev.includes(episodeId)
        ? prev.filter((id) => id !== episodeId)
        : [...prev, episodeId];
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated)).catch(() => {});
      return updated;
    });
  }, []);

  const handleToggleExpand = async (movie: Movie) => {
    if (expandedMovie === movie.episode_id) {
      setExpandedMovie(null);
      return;
    }
    setExpandedMovie(movie.episode_id);

    if (!characters[movie.episode_id]) {
      const topUrls = (movie.characters || []).slice(0, 5);
      try {
        const charData = await Promise.all(
          topUrls.map((url) => fetchCharacterByUrl(url))
        );
        setCharacters((prev) => ({ ...prev, [movie.episode_id]: charData }));
      } catch (err) {
        console.log('Character load failed:', err);
      }
    }
  };

  const filteredMovies = movies
    .filter((movie) => {
      const isFav = favourites.includes(movie.episode_id);
      const matchesTab = activeTab === 'all' || isFav;
      const term = searchQuery.toLowerCase();
      return (
        matchesTab &&
        (movie.title.toLowerCase().includes(term) ||
          movie.opening_crawl.toLowerCase().includes(term))
      );
    })
    .sort((a, b) => {
      const timeA = new Date(a.release_date).getTime() || 0;
      const timeB = new Date(b.release_date).getTime() || 0;
      return sortOrder === 'asc' ? timeA - timeB : timeB - timeA;
    });

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#FFE81F" />
        <Text style={styles.loadingText}>Fetching Galactic Archives...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>STAR WARS ARCHIVES</Text>

      {/* Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'all' && styles.activeTab]}
          onPress={() => setActiveTab('all')}
        >
          <Text style={[styles.tabText, activeTab === 'all' && styles.activeTabText]}>
            All Movies ({movies.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'favourites' && styles.activeTab]}
          onPress={() => setActiveTab('favourites')}
        >
          <Text style={[styles.tabText, activeTab === 'favourites' && styles.activeTabText]}>
            Favourites ({favourites.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Controls */}
      <View style={styles.controlsContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search movie or crawl..."
          placeholderTextColor="#777"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        <TouchableOpacity
          style={styles.sortButton}
          onPress={() => setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
        >
          <Text style={styles.sortButtonText}>
            {sortOrder === 'asc' ? 'Oldest ↑' : 'Newest ↓'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Ads */}
      <View style={styles.adSection}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={ADS_DATA}
          keyExtractor={(ad) => ad.id}
          renderItem={({ item }) => (
            <TouchableOpacity
              activeOpacity={0.9}
              style={styles.adCard}
              onPress={() => Linking.openURL(item.url)}
            >
              <Image source={{ uri: item.image }} style={styles.adImage} resizeMode="cover" />
              <View style={styles.adOverlay}>
                <View style={styles.adBadge}>
                  <Text style={styles.adBadgeText}>SPONSORED</Text>
                </View>
                <Text style={styles.adTitle}>{item.title}</Text>
                <Text style={styles.adSubtitle}>{item.subtitle}</Text>
              </View>
            </TouchableOpacity>
          )}
        />
      </View>

      {/* Movie List */}
      <ScrollView contentContainerStyle={styles.list}>
        {filteredMovies.length === 0 ? (
          <Text style={styles.emptyText}>No movies match your criteria.</Text>
        ) : (
          filteredMovies.map((movie) => {
            const isFav = favourites.includes(movie.episode_id);
            const isExpanded = expandedMovie === movie.episode_id;
            const posterUrl =
              MOVIE_POSTERS[movie.episode_id] ||
              TITLE_POSTERS[movie.title] ||
              'https://image.tmdb.org/t/p/w500/6FfCtAuVAW8XJjZ7eWeLibRLWTw.jpg';

            return (
              <View key={`movie-${movie.episode_id}`} style={styles.card}>
                <View style={styles.cardContent}>
                  {/* Poster with Error Fallback */}
                  <MoviePoster uri={posterUrl} title={movie.title} />

                  {/* Info */}
                  <View style={styles.movieInfo}>
                    <View style={styles.cardHeader}>
                      <View style={{ flex: 1, paddingRight: 8 }}>
                        <Text style={styles.movieTitle}>{movie.title}</Text>
                        <Text style={styles.releaseDate}>Episode {movie.episode_id} • {movie.release_date}</Text>
                      </View>
                      <TouchableOpacity
                        style={[styles.favButton, isFav && styles.favButtonActive]}
                        onPress={() => toggleFavourite(movie.episode_id)}
                      >
                        <Text style={styles.favButtonText}>{isFav ? '★ Saved' : '☆ Favourite'}</Text>
                      </TouchableOpacity>
                    </View>

                    <Text style={styles.crawl} numberOfLines={3}>
                      {movie.opening_crawl}
                    </Text>

                    <TouchableOpacity
                      style={styles.expandButton}
                      onPress={() => handleToggleExpand(movie)}
                    >
                      <Text style={styles.expandText}>
                        {isExpanded ? 'Hide Characters ▲' : 'View Key Characters ▼'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Character List */}
                {isExpanded && (
                  <View style={styles.characterContainer}>
                    <Text style={styles.characterSectionTitle}>Key Characters</Text>
                    {!characters[movie.episode_id] ? (
                      <ActivityIndicator color="#FFE81F" />
                    ) : (
                      <FlatList
                        horizontal
                        nestedScrollEnabled
                        showsHorizontalScrollIndicator={false}
                        data={characters[movie.episode_id]}
                        keyExtractor={(item, index) => `${item.name}-${index}`}
                        renderItem={({ item }) => (
                          <View style={styles.characterCard}>
                            <Image
                              source={{ uri: item.image }}
                              style={styles.characterImage}
                              resizeMode="cover"
                            />
                            <Text numberOfLines={1} style={styles.characterName}>
                              {item.name}
                            </Text>
                          </View>
                        )}
                      />
                    )}
                  </View>
                )}
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

// Self-healing Poster Component
const MoviePoster = ({ uri, title }: { uri: string; title: string }) => {
  const [posterSrc, setPosterSrc] = useState(uri);

  useEffect(() => {
    setPosterSrc(uri);
  }, [uri]);

  return (
    <Image
      source={{ uri: posterSrc }}
      style={styles.moviePoster}
      resizeMode="cover"
      onError={() => {
        setPosterSrc(
          `https://ui-avatars.com/api/?name=${encodeURIComponent(title)}&background=1F1F2E&color=FFE81F&size=256`
        );
      }}
    />
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B0B0E', paddingHorizontal: 16, paddingTop: 30 },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0B0B0E' },
  header: { fontSize: 24, fontWeight: '900', color: '#FFE81F', textAlign: 'center', letterSpacing: 1.5, marginBottom: 16 },
  loadingText: { color: '#FFF', marginTop: 12, fontSize: 15 },
  tabContainer: { flexDirection: 'row', justifyContent: 'center', marginBottom: 12 },
  tab: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20, borderWidth: 1, borderColor: '#333', marginHorizontal: 4 },
  activeTab: { backgroundColor: '#FFE81F', borderColor: '#FFE81F' },
  tabText: { color: '#888', fontWeight: 'bold', fontSize: 13 },
  activeTabText: { color: '#000' },
  controlsContainer: { flexDirection: 'row', maxWidth: 800, width: '100%', alignSelf: 'center', marginBottom: 14, gap: 8 },
  searchInput: { flex: 1, backgroundColor: '#1A1A24', borderWidth: 1, borderColor: '#333', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8, color: '#FFF', fontSize: 13 },
  sortButton: { backgroundColor: '#1A1A24', borderWidth: 1, borderColor: '#333', borderRadius: 8, paddingHorizontal: 12, justifyContent: 'center' },
  sortButtonText: { color: '#FFE81F', fontSize: 12, fontWeight: 'bold' },

  adSection: { maxWidth: 800, width: '100%', alignSelf: 'center', marginBottom: 16 },
  adCard: { width: 340, height: 110, borderRadius: 10, marginRight: 12, overflow: 'hidden', backgroundColor: '#1F1F2E' },
  adImage: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%', opacity: 0.4 },
  adOverlay: { flex: 1, padding: 12, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.3)' },
  adBadge: { alignSelf: 'flex-start', backgroundColor: '#FFE81F', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, marginBottom: 4 },
  adBadgeText: { color: '#000', fontSize: 9, fontWeight: '900' },
  adTitle: { color: '#FFF', fontSize: 13, fontWeight: 'bold' },
  adSubtitle: { color: '#BBB', fontSize: 11, marginTop: 2 },

  list: { paddingBottom: 40, maxWidth: 800, width: '100%', alignSelf: 'center' },
  card: { backgroundColor: '#1A1A24', borderRadius: 10, padding: 14, marginBottom: 14, borderWidth: 1, borderColor: '#2A2A3A' },
  cardContent: { flexDirection: 'row', gap: 12 },
  moviePoster: { width: 85, height: 125, borderRadius: 8, backgroundColor: '#2A2A3A' },
  movieInfo: { flex: 1, justifyContent: 'space-between' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  movieTitle: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  releaseDate: { color: '#888', fontSize: 11, marginTop: 2 },
  crawl: { color: '#CCC', fontSize: 12, lineHeight: 16, marginTop: 6 },
  favButton: { borderWidth: 1, borderColor: '#555', borderRadius: 6, paddingVertical: 4, paddingHorizontal: 8 },
  favButtonActive: { borderColor: '#FFE81F', backgroundColor: 'rgba(255, 232, 31, 0.15)' },
  favButtonText: { color: '#FFE81F', fontSize: 11, fontWeight: '600' },
  expandButton: { marginTop: 8, alignSelf: 'flex-start' },
  expandText: { color: '#FFE81F', fontSize: 12, fontWeight: '600' },
  characterContainer: { marginTop: 14, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#2A2A3A' },
  characterSectionTitle: { color: '#888', fontSize: 11, fontWeight: 'bold', marginBottom: 8, textTransform: 'uppercase' },
  characterCard: { width: 75, alignItems: 'center', marginRight: 10 },
  characterImage: { width: 60, height: 80, borderRadius: 6, backgroundColor: '#333' },
  characterName: { color: '#FFF', fontSize: 10, marginTop: 4, textAlign: 'center' },
  emptyText: { color: '#666', textAlign: 'center', marginTop: 30, fontSize: 15 },
});