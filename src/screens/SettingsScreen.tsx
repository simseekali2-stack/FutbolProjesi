import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Platform,
  Share,
  Linking,
  Modal,
  Dimensions,
  StatusBar,
  useColorScheme,
  RefreshControl
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Circle, Rect } from 'react-native-svg';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { TeamContext } from '../context';

const { width } = Dimensions.get('window');

const Icons = {
  Profile: ({ color = '#333', size = 24 }) => (
    <Svg viewBox="0 0 24 24" width={size} height={size}>
      <Path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <Circle cx="12" cy="7" r="4" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  ),
  Share: ({ color = '#333', size = 24 }) => (
    <Svg viewBox="0 0 24 24" width={size} height={size}>
      <Path d="M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8M16 6l-4-4-4 4M12 2v13" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  ),
  Document: ({ color = '#333', size = 24 }) => (
    <Svg viewBox="0 0 24 24" width={size} height={size}>
      <Path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  ),
  Refresh: ({ color = '#333', size = 24 }) => (
    <Svg viewBox="0 0 24 24" width={size} height={size}>
      <Path d="M23 4v6h-6M1 20v-6h6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  ),
  ArrowLeft: ({ color = '#333', size = 24 }) => (
    <Svg viewBox="0 0 24 24" width={size} height={size}>
      <Path d="M19 12H5M12 19l-7-7 7-7" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  ),
  Close: ({ color = '#333', size = 24 }) => (
    <Svg viewBox="0 0 24 24" width={size} height={size}>
      <Path d="M18 6L6 18M6 6l12 12" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  ),
  ChevronRight: ({ color = '#999', size = 20 }) => (
    <Svg viewBox="0 0 24 24" width={size} height={size}>
      <Path d="M9 18l6-6-6-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  ),
  Facebook: ({ color = '#1877F2', size = 24 }) => (
    <Svg viewBox="0 0 24 24" width={size} height={size}>
      <Path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z" fill={color} />
    </Svg>
  ),
  Instagram: ({ color = '#E1306C', size = 24 }) => (
    <Svg viewBox="0 0 24 24" width={size} height={size}>
      <Rect x="2" y="2" width="20" height="20" rx="5" ry="5" fill="none" stroke={color} strokeWidth="2" />
      <Path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z" fill="none" stroke={color} strokeWidth="2" />
      <Circle cx="17.5" cy="6.5" r="1" fill={color} />
    </Svg>
  ),
  X: ({ color = '#000000', size = 22 }) => (
    <Svg viewBox="0 0 24 24" width={size} height={size}>
      <Path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.25 2.25h6.634l4.717 6.237 5.643-6.237z" fill={color} />
    </Svg>
  ),
  Youtube: ({ color = '#FF0000', size = 24 }) => (
    <Svg viewBox="0 0 24 24" width={size} height={size}>
      <Path d="M22.54 6.42a2.78 2.78 0 00-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 00-1.94 2A29 29 0 001 11.75a29 29 0 00.46 5.33 2.78 2.78 0 001.94 2C5.12 19.5 12 19.5 12 19.5s6.88 0 8.6-.46a2.78 2.78 0 001.94-2 29 29 0 00.46-5.33 29 29 0 00-.46-5.33z" fill={color} />
      <Path d="M9.75 15.02l5.75-3.27-5.75-3.27v6.54z" fill="#FFF" />
    </Svg>
  ),
  Shield: ({ color = '#333', size = 24 }) => (
    <Svg viewBox="0 0 24 24" width={size} height={size}>
      <Path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  ),
  Mail: ({ color = '#333', size = 24 }) => (
    <Svg viewBox="0 0 24 24" width={size} height={size}>
      <Path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M22 6l-10 7L2 6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  ),
  Device: ({ color = '#333', size = 18 }) => (
    <Svg viewBox="0 0 24 24" width={size} height={size}>
      <Rect x="5" y="2" width="14" height="20" rx="3" fill="none" stroke={color} strokeWidth="2" />
      <Path d="M12 18h.01" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" />
    </Svg>
  ),
  Moon: ({ color = '#333', size = 18 }) => (
    <Svg viewBox="0 0 24 24" width={size} height={size}>
      <Path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  ),
  Sun: ({ color = '#333', size = 18 }) => (
    <Svg viewBox="0 0 24 24" width={size} height={size}>
      <Circle cx="12" cy="12" r="5" fill="none" stroke={color} strokeWidth="2" />
      <Path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" />
    </Svg>
  ),
};

const SOCIAL_LINKS = [
  { id: 'facebook', icon: Icons.Facebook, url: 'https://fb.com/izmirtribunleri' },
  { id: 'instagram', icon: Icons.Instagram, url: 'https://instagram.com/izmirtribunleri' },
  { id: 'x', icon: Icons.X, url: 'https://x.com/izmirtribunleri' },
  { id: 'youtube', icon: Icons.Youtube, url: 'https://youtube.com/izmirtribunleri' },
];

const SettingsScreen = ({ navigation }: any) => {
  const systemColorScheme = useColorScheme();
  const context = React.useContext(TeamContext);
  const isDarkMode = context?.isDarkMode ?? (systemColorScheme === 'dark');
  const themeMode = context?.themeMode ?? 'system';
  const [modalVisible, setModalVisible] = useState(false);
  const [modalContent, setModalContent] = useState({ title: '', text: '' });
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const insets = useSafeAreaInsets();

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 800);
  }, []);

  const onShare = async () => {
    try {
      const playStoreUrl = 'https://play.google.com/store/apps/details?id=com.futbolprojesi';
      const appStoreUrl = 'https://apps.apple.com/pk/app/i-zmir-tr%C3%BCbinleri/id6772522932';
      const shareUrl = Platform.OS === 'ios' ? appStoreUrl : playStoreUrl;

      await Share.share(
        Platform.select({
          ios: {
            message: `İzmir Tribünleri uygulamasını hemen indir!`,
            url: shareUrl,
          },
          default: {
            message: `İzmir Tribünleri uygulamasını hemen indir!\n\nAndroid: ${playStoreUrl}\n\niOS: ${appStoreUrl}`,
          },
        }) as any
      );
    } catch (error: any) {
      console.log(error.message);
    }
  };

  const openLink = (url: string) => {
    Linking.openURL(url).catch(err => console.error("An error occurred", err));
  };

  const showLegal = (type: 'privacy' | 'kvkk' | 'contact') => {
    let title = '';
    let text = '';

    switch (type) {
      case 'privacy':
        title = 'Gizlilik Politikası';
        text = `İzmir Tribünleri Uygulaması Gizlilik Politikası\n\nBu gizlilik politikası, İzmir Tribünleri mobil uygulamasının kullanımına ilişkin kuralları belirler. Uygulamamız, kullanıcı deneyimini iyileştirmek ve kişiselleştirilmiş içerik sunmak amacıyla temel kullanım verilerini toplayabilir. Kişisel verileriniz asla üçüncü taraflarla paylaşılmaz ve güvenli sunucularda saklanır.`;
        break;
      case 'kvkk':
        title = 'K.V.K.K Metni';
        text = `Kişisel Verilerin Korunması Kanunu (KVKK) Aydınlatma Metni\n\n1. Veri Sorumlusu\nİzmir Tribünleri Uygulaması, kişisel verilerinizin güvenliği hususuna azami hassasiyet göstermektedir.\n\n2. Kişisel Verilerin İşlenme Amacı\nToplanan kişisel verileriniz, uygulama hizmetlerinin sunulabilmesi ve taraftar deneyiminin iyileştirilmesi amaçlarıyla işlenmektedir.\n\n3. Haklarınız\nKVKK uyarınca verilerinizin silinmesini veya düzeltilmesini isteme haklarına sahipsiniz.`;
        break;
      case 'contact':
        title = 'İletişim';
        text = `Bizimle İletişime Geçin\n\nHer türlü soru, görüş ve önerileriniz için aşağıdaki kanallardan bize ulaşabilirsiniz:\n\nEmail: destek@izmirtribunleri.com.tr\nWeb: www.izmirtribunleri.com.tr\n\nİzmir Tribünleri ekibi olarak size yardımcı olmaktan mutluluk duyarız.`;
        break;
    }

    setModalContent({ title, text });
    setModalVisible(true);
  };

  const changeTeam = async () => {
    setConfirmVisible(true);
  };

  const handleConfirmChange = async () => {
    setConfirmVisible(false);
    await AsyncStorage.removeItem('selectedTeam');
    context?.setSelectedTeam(null);
    context?.showToast('Takım seçiminiz sıfırlandı.');
  };

  return (
    <View style={[styles.container, isDarkMode && { backgroundColor: '#000000' }]}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} backgroundColor={isDarkMode ? '#000000' : '#FFFFFF'} translucent={false} />
      <View style={[styles.safeArea, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Icons.ArrowLeft size={28} color={isDarkMode ? '#FFF' : '#000'} />
          </TouchableOpacity>
          <View style={styles.logoContainer}>
            <Image
              source={{ uri: 'https://izmirtribunleri.com.tr/assets/images/logo.png' }}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>
          <View style={styles.placeholder} />
        </View>

        <ScrollView
          contentContainerStyle={[styles.scrollContent, { paddingBottom: 85 + insets.bottom + 20 }]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#e63946']}
              tintColor={isDarkMode ? '#ffffff' : '#e63946'}
            />
          }
        >
          <View style={styles.titleSection}>
            <Text style={[styles.titleText, isDarkMode && { color: '#FFF' }]}>Ayarlar</Text>
            <Text style={[styles.subtitleText, isDarkMode && { color: '#AAA' }]}>Uygulama tercihlerini buradan yönetebilirsiniz.</Text>
          </View>

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, isDarkMode && { color: '#888' }]}>GENEL</Text>
            <View style={[styles.card, isDarkMode && { backgroundColor: '#0F0F0F', borderColor: '#1F1F1F', borderWidth: 1 }]}>
              <View style={styles.menuItem}>
                <View style={styles.menuItemLeft}>
                  <View style={[styles.iconBox, { backgroundColor: isDarkMode ? '#332E1B' : '#FFF9E6' }]}>
                    <Svg viewBox="0 0 24 24" width={22} height={22}>
                      <Path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" fill="none" stroke="#D4AF37" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </Svg>
                  </View>
                  <View>
                    <Text style={[styles.menuItemText, isDarkMode && { color: '#F0F0F0' }]}>Uygulama Teması</Text>
                    <Text style={[styles.menuSubText, isDarkMode && { color: '#888' }]}>Cihaz Temasına Göre (Otomatik)</Text>
                  </View>
                </View>
                <View style={styles.menuItemRight}>
                  <Text style={[styles.themeStatusText, isDarkMode && { color: '#D4AF37' }]}>
                    {isDarkMode ? 'Karanlık' : 'Aydınlık'}
                  </Text>
                </View>
              </View>
              <View style={[styles.divider, isDarkMode && { backgroundColor: '#1F1F1F' }]} />
              <TouchableOpacity style={styles.menuItem} onPress={changeTeam}>
                <View style={styles.menuItemLeft}>
                  <View style={[styles.iconBox, { backgroundColor: isDarkMode ? '#2B281B' : '#FFF9E6' }]}>
                    <Icons.Refresh size={22} color="#D4AF37" />
                  </View>
                  <Text style={[styles.menuItemText, isDarkMode && { color: '#F0F0F0' }]}>Takım Değiştir</Text>
                </View>
                <View style={styles.menuItemRight}>
                  <Text style={styles.selectedTeamName}>{context?.selectedTeam?.name || 'Seçilmedi'}</Text>
                  <Icons.ChevronRight color={isDarkMode ? '#666' : '#999'} />
                </View>
              </TouchableOpacity>
              <View style={[styles.divider, isDarkMode && { backgroundColor: '#1F1F1F' }]} />
              <TouchableOpacity style={styles.menuItem} onPress={onShare}>
                <View style={styles.menuItemLeft}>
                  <View style={[styles.iconBox, { backgroundColor: isDarkMode ? '#1A2B3C' : '#E6F2FF' }]}>
                    <Icons.Share size={22} color="#007AFF" />
                  </View>
                  <Text style={[styles.menuItemText, isDarkMode && { color: '#F0F0F0' }]}>Uygulamayı Paylaş</Text>
                </View>
                <Icons.ChevronRight color={isDarkMode ? '#666' : '#999'} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, isDarkMode && { color: '#888' }]}>YASAL VE İLETİŞİM</Text>
            <View style={[styles.card, isDarkMode && { backgroundColor: '#0F0F0F', borderColor: '#1F1F1F', borderWidth: 1 }]}>
              <TouchableOpacity style={styles.menuItem} onPress={() => showLegal('privacy')}>
                <View style={styles.menuItemLeft}>
                  <View style={[styles.iconBox, { backgroundColor: isDarkMode ? '#1B2E1E' : '#E8F5E9' }]}>
                    <Icons.Shield size={22} color="#4CAF50" />
                  </View>
                  <Text style={[styles.menuItemText, isDarkMode && { color: '#F0F0F0' }]}>Gizlilik Politikası</Text>
                </View>
                <Icons.ChevronRight color={isDarkMode ? '#666' : '#999'} />
              </TouchableOpacity>
              <View style={[styles.divider, isDarkMode && { backgroundColor: '#1F1F1F' }]} />
              <TouchableOpacity style={styles.menuItem} onPress={() => showLegal('kvkk')}>
                <View style={styles.menuItemLeft}>
                  <View style={[styles.iconBox, { backgroundColor: isDarkMode ? '#1F1F1F' : '#F2F2F2' }]}>
                    <Icons.Document size={22} color={isDarkMode ? '#DDD' : '#333'} />
                  </View>
                  <Text style={[styles.menuItemText, isDarkMode && { color: '#F0F0F0' }]}>K.V.K.K Metni</Text>
                </View>
                <Icons.ChevronRight color={isDarkMode ? '#666' : '#999'} />
              </TouchableOpacity>
              <View style={[styles.divider, isDarkMode && { backgroundColor: '#1F1F1F' }]} />
              <TouchableOpacity style={styles.menuItem} onPress={() => showLegal('contact')}>
                <View style={styles.menuItemLeft}>
                  <View style={[styles.iconBox, { backgroundColor: isDarkMode ? '#3C1E1E' : '#FFF0F0' }]}>
                    <Icons.Mail size={22} color="#FF5252" />
                  </View>
                  <Text style={[styles.menuItemText, isDarkMode && { color: '#F0F0F0' }]}>İletişim</Text>
                </View>
                <Icons.ChevronRight color={isDarkMode ? '#666' : '#999'} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.socialSection}>
            <Text style={[styles.socialTitle, isDarkMode && { color: '#E0E0E0' }]}>Bizi Takip Edin</Text>
            <View style={styles.socialContainer}>
              {SOCIAL_LINKS.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={[styles.socialButton, isDarkMode && { backgroundColor: '#1E1E1E', borderColor: '#2C2C2C' }]}
                  onPress={() => openLink(item.url)}
                  activeOpacity={0.7}
                >
                  <item.icon color={item.id === 'x' ? (isDarkMode ? '#FFF' : '#000') : undefined} />
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.footer}>
            <Text style={[styles.copyrightText, isDarkMode && { color: '#777' }]}>Copyright ©️ {new Date().getFullYear()} İzmir Tribünleri</Text>
            <Text style={[styles.copyrightText, isDarkMode && { color: '#777' }]}>Tüm hakları saklıdır.</Text>
          </View>
        </ScrollView>
      </View>

      {/* Legal Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.kvkkCard, isDarkMode && { backgroundColor: '#1E1E1E' }]}>
            <View style={styles.kvkkHeader}>
              <Text style={[styles.kvkkTitle, isDarkMode && { color: '#FFF' }]}>{modalContent.title}</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Icons.Close size={24} color={isDarkMode ? '#FFF' : '#333'} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.kvkkScroll} showsVerticalScrollIndicator={false}>
              <Text style={[styles.kvkkText, isDarkMode && { color: '#AAA' }]}>
                {modalContent.text}
              </Text>
            </ScrollView>
            <TouchableOpacity style={[styles.kvkkCloseButton, isDarkMode && { backgroundColor: '#e63946' }]} onPress={() => setModalVisible(false)}>
              <Text style={styles.kvkkCloseButtonText}>Anladım</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Confirmation Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={confirmVisible}
        onRequestClose={() => setConfirmVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.confirmCard, isDarkMode && { backgroundColor: '#1E1E1E' }]}>
            <View style={[styles.confirmIconBox, isDarkMode && { backgroundColor: '#2B281B' }]}>
              <Icons.Refresh size={32} color="#D4AF37" />
            </View>
            <Text style={[styles.confirmTitle, isDarkMode && { color: '#FFF' }]}>Takım Değiştir</Text>
            <Text style={[styles.confirmText, isDarkMode && { color: '#AAA' }]}>Mevcut takım seçiminizi değiştirmek istediğinize emin misiniz?</Text>
            <View style={styles.confirmActions}>
              <TouchableOpacity
                style={[styles.confirmButton, styles.cancelButton, isDarkMode && { backgroundColor: '#2C2C2C' }]}
                onPress={() => setConfirmVisible(false)}
              >
                <Text style={[styles.cancelButtonText, isDarkMode && { color: '#AAA' }]}>Vazgeç</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.confirmButton, styles.confirmActionBtn]}
                onPress={handleConfirmChange}
              >
                <Text style={styles.confirmButtonText}>Evet, Değiştir</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    height: 60,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },
  logoContainer: {
    flex: 1,
    alignItems: 'center',
  },
  logo: {
    width: 140,
    height: 50,
  },
  placeholder: {
    width: 40,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  titleSection: {
    paddingHorizontal: 25,
    paddingVertical: 30,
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
  section: {
    marginBottom: 25,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#999',
    marginBottom: 10,
    marginLeft: 5,
    letterSpacing: 1,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  menuItemText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  menuItemRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  selectedTeamName: {
    fontSize: 14,
    color: '#D4AF37',
    marginRight: 8,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: '#F0F0F0',
    marginHorizontal: 16,
  },
  socialSection: {
    marginTop: 20,
    paddingHorizontal: 25,
    alignItems: 'center',
  },
  socialTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 20,
  },
  socialContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 15,
  },
  socialButton: {
    width: 48,
    height: 48,
    backgroundColor: '#fff',
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  footer: {
    marginTop: 40,
    alignItems: 'center',
  },
  versionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  copyrightText: {
    fontSize: 12,
    color: '#999',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  kvkkCard: {
    backgroundColor: '#fff',
    borderRadius: 25,
    padding: 25,
    width: '90%',
    maxHeight: '80%',
  },
  kvkkHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  kvkkTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  kvkkScroll: {
    marginBottom: 25,
  },
  kvkkText: {
    fontSize: 15,
    color: '#666',
    lineHeight: 24,
  },
  kvkkCloseButton: {
    backgroundColor: '#000',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  kvkkCloseButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  confirmCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 25,
    width: '85%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 15,
    elevation: 10,
  },
  confirmIconBox: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FFF9E6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  confirmTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  confirmText: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 25,
  },
  confirmActions: {
    flexDirection: 'row',
    gap: 12,
  },
  confirmButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  confirmActionBtn: {
    backgroundColor: '#007AFF',
  },
  cancelButton: {
    backgroundColor: '#F2F2F2',
  },
  confirmButtonText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#fff',
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#666',
  },
  menuColumnItem: {
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  menuItemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  menuSubText: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  themeStatusText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
  },
  themePickerContainer: {
    flexDirection: 'row',
    backgroundColor: '#F0F2F5',
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  themeOptionPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  themeOptionPillDark: {
    backgroundColor: 'transparent',
  },
  themeOptionActive: {
    backgroundColor: '#e63946',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
    elevation: 2,
  },
  themeOptionActiveDark: {
    backgroundColor: '#e63946',
  },
  themeOptionText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#555',
  },
  themeOptionTextActive: {
    color: '#FFF',
    fontWeight: '700',
  },
});

export default SettingsScreen;
