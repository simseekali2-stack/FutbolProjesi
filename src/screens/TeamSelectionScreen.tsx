import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  FlatList,
  TextInput,
  Dimensions,
  Animated,
  StatusBar,
  Platform,
  useColorScheme,
  RefreshControl
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { TEAMS } from '../constants';
import { TeamContext } from '../context';

const { width } = Dimensions.get('window');

const Icons = {
  ChevronRight: ({ color = '#999', size = 20 }) => (
    <Svg viewBox="0 0 24 24" width={size} height={size}>
      <Path d="M9 18l6-6-6-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  ),
  Search: ({ color = '#999', size = 18 }) => (
    <Svg viewBox="0 0 24 24" width={size} height={size}>
      <Path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  ),
};

const TeamSelectionScreen = ({ onSelectTeam }: { onSelectTeam: (team: any) => void }) => {
  const context = React.useContext(TeamContext);
  const systemColorScheme = useColorScheme();
  const isDarkMode = context ? context.isDarkMode : (systemColorScheme === 'dark');
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const fadeAnim = useState(new Animated.Value(0))[0];
  const insets = useSafeAreaInsets();

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 800);
  }, []);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, []);

  const filteredTeams = useMemo(() => {
    return [...TEAMS]
      .sort((a, b) => a.name.localeCompare(b.name, 'tr'))
      .filter((team) =>
        team.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
  }, [searchQuery]);

  const renderTeamItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.teamItem}
      onPress={() => onSelectTeam(item)}
      activeOpacity={0.7}
    >
      <Text style={[styles.teamName, isDarkMode && { color: '#F0F0F0' }]}>{item.name}</Text>
      <Icons.ChevronRight color="#FFBE3D" />
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, isDarkMode && { backgroundColor: '#000000' }]}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} backgroundColor={isDarkMode ? '#000000' : '#FFFFFF'} translucent={false} />
      <View style={[styles.safeArea, { paddingTop: insets.top }]}>
        {/* Header Area */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <Image
              source={{ uri: 'https://izmirtribunleri.com.tr/assets/images/logo.png' }}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>
        </View>

        <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
          {/* Header Title */}
          <View style={styles.titleSection}>
            <Text style={[styles.titleText, isDarkMode && { color: '#FFFFFF' }]}>Takımınızı Seçin</Text>
            <Text style={[styles.subtitleText, isDarkMode && { color: '#AAAAAA' }]}>Uygulamayı kişiselleştirmek için favori takımınızı belirleyin.</Text>
          </View>

          {/* Search Card */}
          <View style={styles.searchSection}>
            <View style={[styles.searchCard, isDarkMode && { backgroundColor: '#0F0F0F', borderColor: '#1F1F1F', borderWidth: 1 }]}>
              <View style={styles.searchIconBox}>
                <Icons.Search color={isDarkMode ? '#777' : '#999'} />
              </View>
              <TextInput
                style={[styles.searchInput, isDarkMode && { color: '#FFFFFF' }]}
                placeholder="Takım Ara..."
                placeholderTextColor={isDarkMode ? '#777777' : '#999'}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>
          </View>

          {/* List Card */}
          <View style={styles.listSection}>
            <View style={[styles.card, isDarkMode && { backgroundColor: '#0F0F0F', borderColor: '#1F1F1F', borderWidth: 1 }]}>
              <FlatList
                data={filteredTeams}
                keyExtractor={(item) => item.team_id}
                renderItem={renderTeamItem}
                style={styles.list}
                showsVerticalScrollIndicator={false}
                refreshControl={
                  <RefreshControl
                    refreshing={refreshing}
                    onRefresh={onRefresh}
                    colors={['#e63946']}
                    tintColor={isDarkMode ? '#ffffff' : '#e63946'}
                  />
                }
                ItemSeparatorComponent={() => <View style={[styles.divider, isDarkMode && { backgroundColor: '#1F1F1F' }]} />}
              />
            </View>
          </View>
        </Animated.View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    height: 60,
  },
  logoContainer: {
    alignItems: 'center',
  },
  logo: {
    width: 140,
    height: 50,
  },
  content: {
    flex: 1,
  },
  titleSection: {
    paddingHorizontal: 25,
    paddingVertical: 20,
  },
  titleText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 5,
  },
  subtitleText: {
    fontSize: 14,
    color: '#666',
  },
  searchSection: {
    paddingHorizontal: 20,
    marginBottom: 15,
  },
  searchCard: {
    backgroundColor: '#FFF',
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    height: 55,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  searchIconBox: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    height: '100%',
  },
  listSection: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  card: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  list: {
    flex: 1,
  },
  teamItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 18,
  },
  teamName: {
    fontSize: 17,
    color: '#333',
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: '#F0F0F0',
    marginHorizontal: 20,
  },
});

export default TeamSelectionScreen;
