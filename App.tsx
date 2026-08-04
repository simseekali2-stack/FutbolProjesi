import React, { useRef, useState, useEffect, useCallback } from 'react';
import { StatusBar, StyleSheet, useColorScheme, View, Text, TouchableOpacity, Platform, PermissionsAndroid, Alert, ActivityIndicator, Animated } from 'react-native';
import { WebView } from 'react-native-webview';
import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Svg, { Path, Circle } from 'react-native-svg';
import AsyncStorage from '@react-native-async-storage/async-storage';
import messaging from '@react-native-firebase/messaging';
import firestore from '@react-native-firebase/firestore';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Modal } from 'react-native';

// Shared
import { slugify } from './src/constants';
import { TeamContext, ThemeMode } from './src/context';

import TeamSelectionScreen from './src/screens/TeamSelectionScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import SplashScreen from './src/screens/SplashScreen';

export const navigationRef = createNavigationContainerRef<any>();

const Tab = createBottomTabNavigator();

const INJECTED_JS = `
  (function() {
    const style = document.createElement('style');
    style.innerHTML = \`
      .bottom-nav { display: none !important; }
      .preloader, #preloader, .loader, .loader-wrapper, #loading, .loading-screen, .spinner-wrapper, .pre-loader { display: none !important; opacity: 0 !important; visibility: hidden !important; pointer-events: none !important; }
    \`;
    document.head.appendChild(style);
    try {
      const preloader = document.querySelector('.preloader, #preloader, .loader, .loader-wrapper, #loading, .loading-screen, .spinner-wrapper, .pre-loader');
      if (preloader) preloader.remove();
    } catch(e) {}
  })();
  true;
`;

function WebViewScreen({ route, navigation }: any) {
  const context = React.useContext(TeamContext);
  const systemColorScheme = useColorScheme();
  const isDarkMode = context?.isDarkMode ?? (systemColorScheme === 'dark');
  const insets = useSafeAreaInsets();
  const selectedTeam = context?.selectedTeam;
  let initialUrl = route.params?.url;

  if (route.name === 'Anasayfa') {
    initialUrl = selectedTeam ? `https://izmirtribunleri.com.tr/takim/${slugify(selectedTeam.name)}` : 'https://izmirtribunleri.com.tr/';
  }

  const webViewRef = useRef<WebView>(null);
  const currentUrl = route.params?.url || initialUrl;
  const [isLoading, setIsLoading] = useState(false);
  const spinAnim = useRef(new Animated.Value(0)).current;
  const spinAnimation = useRef<Animated.CompositeAnimation | null>(null);

  const startSpin = useCallback(() => {
    spinAnim.setValue(0);
    spinAnimation.current = Animated.loop(
      Animated.timing(spinAnim, {
        toValue: 1,
        duration: 700,
        useNativeDriver: true,
      })
    );
    spinAnimation.current.start();
  }, [spinAnim]);

  const stopSpin = useCallback(() => {
    spinAnimation.current?.stop();
    spinAnim.setValue(0);
  }, [spinAnim]);

  useEffect(() => {
    if (isLoading) {
      startSpin();
    } else {
      stopSpin();
    }
  }, [isLoading, startSpin, stopSpin]);

  const spin = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const handleRefresh = useCallback(() => {
    if (webViewRef.current) {
      webViewRef.current.reload();
    }
  }, []);

  const injectedJS = `
    (function() {
      const theme = "${isDarkMode ? 'dark' : 'light'}";
      document.documentElement.setAttribute('data-theme', theme);
      if (document.body) document.body.setAttribute('data-theme', theme);
      try {
        localStorage.setItem('app-theme', theme);
      } catch(e) {}
      const styleId = 'rn-custom-style';
      let style = document.getElementById(styleId);
      if (!style) {
        style = document.createElement('style');
        style.id = styleId;
        (document.head || document.documentElement).appendChild(style);
      }
      style.innerHTML = \`
        .bottom-nav { display: none !important; }
        #themeToggleBtn { display: none !important; }
        .preloader, #preloader, .loader, .loader-wrapper, #loading, .loading-screen, .spinner-wrapper, .pre-loader { display: none !important; opacity: 0 !important; visibility: hidden !important; pointer-events: none !important; }
        ${isDarkMode ? `
          html, body {
            background-color: #000000 !important;
            background: #000000 !important;
            color: #ffffff !important;
          }
        ` : ''}
      \`;
      try {
        const preloader = document.querySelector('.preloader, #preloader, .loader, .loader-wrapper, #loading, .loading-screen, .spinner-wrapper, .pre-loader');
        if (preloader) preloader.remove();
      } catch(e) {}
    })();
    true;
  `;

  useEffect(() => {
    if (webViewRef.current) {
      const themeStr = isDarkMode ? 'dark' : 'light';
      webViewRef.current.injectJavaScript(`
        (function() {
          const theme = '${themeStr}';
          document.documentElement.setAttribute('data-theme', theme);
          if (document.body) document.body.setAttribute('data-theme', theme);
          try { localStorage.setItem('app-theme', theme); } catch(e) {}
        })();
        true;
      `);
    }
  }, [isDarkMode]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('tabPress', () => {
      if (webViewRef.current) {
        webViewRef.current.injectJavaScript(`window.location.href = "${initialUrl}"; true;`);
      }
    });
    return unsubscribe;
  }, [navigation, initialUrl]);

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: isDarkMode ? '#000000' : '#fff' }]}>
      {/* Refresh Header Bar */}
      <View style={[styles.refreshBar, { backgroundColor: isDarkMode ? '#0F0F0F' : '#FFFFFF', borderBottomColor: isDarkMode ? '#1F1F1F' : '#F0F0F0' }]}>
        <TouchableOpacity
          onPress={handleRefresh}
          style={styles.refreshButton}
          activeOpacity={0.7}
          disabled={isLoading}
        >
          <Animated.View style={{ transform: [{ rotate: spin }] }}>
            <Svg viewBox="0 0 24 24" width={22} height={22}>
              <Path
                d="M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"
                fill="none"
                stroke={isLoading ? '#e63946' : (isDarkMode ? '#888' : '#999')}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
          </Animated.View>
        </TouchableOpacity>
      </View>
      <WebView
        ref={webViewRef}
        source={{ uri: currentUrl }}
        style={[styles.webview, { backgroundColor: isDarkMode ? '#000000' : '#fff' }]}
        injectedJavaScript={injectedJS}
        injectedJavaScriptBeforeContentLoaded={injectedJS}
        pullToRefreshEnabled={true}
        domStorageEnabled={true}
        javaScriptEnabled={true}
        showsVerticalScrollIndicator={false}
        overScrollMode="never"
        decelerationRate={0.998}
        allowsBackForwardNavigationGestures={true}
        forceDarkOn={false}
        onLoadStart={() => {
          setIsLoading(true);
          webViewRef.current?.injectJavaScript(injectedJS);
        }}
        onLoadEnd={() => {
          setIsLoading(false);
          webViewRef.current?.injectJavaScript(injectedJS);
        }}
        onNavigationStateChange={(navState) => {
          webViewRef.current?.injectJavaScript(injectedJS);
        }}
      />
    </View>
  );
}

const getIcon = (routeName: string, color: string, size: number) => {
  switch (routeName) {
    case 'Anasayfa':
      return (
        <Svg viewBox="0 0 24 24" width={size} height={size}>
          <Path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <Path d="M9 22V12h6v10" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );
    case 'Canlı':
      return (
        <Svg viewBox="0 0 24 24" width={size} height={size}>
          <Circle cx="12" cy="12" r="7" fill="none" stroke={color} strokeWidth="2" />
          <Path d="M6.6 12c1.8-2 3.6-3 5.4-3s3.6 1 5.4 3" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" />
          <Path d="M6.6 12c1.8 2 3.6 3 5.4 3s3.6-1 5.4-3" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" opacity=".8" />
        </Svg>
      );
    case 'Haberler':
      return (
        <Svg viewBox="0 0 24 24" width={size} height={size}>
          <Path d="M7 4h10a3 3 0 013 3v11a2 2 0 01-2 2H8a3 3 0 01-3-3V6a2 2 0 012-2z" fill="none" stroke={color} strokeWidth="2" opacity=".9" />
          <Path d="M9 9h8M9 13h7" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" opacity=".9" />
          <Circle cx="8.5" cy="18" r="1.8" fill="none" stroke={color} strokeWidth="2" opacity=".9" />
        </Svg>
      );
    case 'Anket':
      return (
        <Svg viewBox="0 0 24 24" width={size} height={size}>
          <Path d="M5 4h14a2 2 0 012 2v12a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2z" fill="none" stroke={color} strokeWidth="2" />
          <Path d="M7 8h10M7 12h6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" opacity=".9" />
          <Path d="M14 14l2 2 3-4" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );
    case 'Fikstür':
      return (
        <Svg viewBox="0 0 24 24" width={size} height={size}>
          <Path d="M7 3v3M17 3v3" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" />
          <Path d="M6 5h12a3 3 0 013 3v11a2 2 0 01-2 2H7a3 3 0 01-3-3V8a3 3 0 013-3z" fill="none" stroke={color} strokeWidth="2" />
          <Circle cx="12" cy="14" r="2.6" fill="none" stroke={color} strokeWidth="2" opacity=".9" />
        </Svg>
      );
    case 'Puan':
      return (
        <Svg viewBox="0 0 24 24" width={size} height={size}>
          <Path d="M8 4h8v3a4 4 0 01-8 0V4z" fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" />
          <Path d="M6 4H4v2a5 5 0 005 5h1M18 4h2v2a5 5 0 01-5 5h-1" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" opacity=".9" />
          <Path d="M10 13h4v3l2 2v2H8v-2l2-2v-3z" fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" />
        </Svg>
      );
    case 'Ayarlar':
      return (
        <Svg viewBox="0 0 24 24" width={size} height={size}>
          <Circle cx="12" cy="12" r="3" fill="none" stroke={color} strokeWidth="2" />
          <Path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );
    default:
      return null;
  }
};

const Toast = ({ message, visible, onHide }: { message: string, visible: boolean, onHide: () => void }) => {
  const slideAnim = useRef(new Animated.Value(100)).current;

  useEffect(() => {
    if (visible) {
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
        tension: 50,
        friction: 8
      }).start();

      const timer = setTimeout(() => {
        hide();
      }, 3000);

      return () => clearTimeout(timer);
    } else {
      hide();
    }
  }, [visible]);

  const hide = () => {
    Animated.timing(slideAnim, {
      toValue: 100,
      duration: 300,
      useNativeDriver: true
    }).start(() => onHide());
  };

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.toastContainer,
        { transform: [{ translateY: slideAnim }] }
      ]}
    >
      <View style={styles.toastContent}>
        <View style={styles.toastIconBox}>
          <Svg viewBox="0 0 24 24" width={20} height={20}>
            <Path d="M20 6L9 17l-5-5" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </Svg>
        </View>
        <Text style={styles.toastText}>{message}</Text>
      </View>
    </Animated.View>
  );
};

const SuccessModal = ({ visible, teamName, onHome, isDarkMode }: { visible: boolean, teamName: string, onHome: () => void, isDarkMode?: boolean }) => {
  return (
    <Modal animationType="fade" transparent={true} visible={visible} onRequestClose={onHome}>
      <View style={styles.modalOverlay}>
        <View style={[styles.successCard, isDarkMode && { backgroundColor: '#1E1E1E' }]}>
          <View style={[styles.successIconBox, isDarkMode && { backgroundColor: '#2C1F21' }]}>
            <Svg viewBox="0 0 24 24" width={40} height={40}>
              <Path d="M20 6L9 17l-5-5" fill="none" stroke="#e63946" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </Svg>
          </View>
          <Text style={[styles.successTitle, isDarkMode && { color: '#FFF' }]}>Takımınız Seçildi!</Text>
          <Text style={[styles.successText, isDarkMode && { color: '#AAA' }]}>
            <Text style={{ fontWeight: 'bold', color: isDarkMode ? '#FFF' : '#000' }}>{teamName}</Text> taraftarı olarak uygulamayı kullanmaya başlayabilirsiniz.
          </Text>
          <TouchableOpacity style={styles.successButton} onPress={onHome}>
            <Text style={styles.successButtonText}>Tamam</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

function App(): React.JSX.Element {
  const systemColorScheme = useColorScheme();
  const [themeMode, setThemeModeState] = useState<ThemeMode>('dark');
  const [selectedTeam, setSelectedTeam] = useState<any>(null);
  const [pendingTeam, setPendingTeam] = useState<any>(null);
  const [toast, setToast] = useState({ visible: false, message: '' });
  const [successModal, setSuccessModal] = useState({ visible: false, teamName: '' });
  const [showSplash, setShowSplash] = useState(true);

  const isDarkMode = themeMode === 'system' ? systemColorScheme === 'dark' : themeMode === 'dark';

  const handleSetThemeMode = async (mode: ThemeMode) => {
    setThemeModeState(mode);
    try {
      await AsyncStorage.setItem('appTheme', mode);
    } catch (e) {}
  };

  const showToast = (message: string) => {
    setToast({ visible: true, message });
  };

  const handleNotificationUrl = (remoteMessage: any) => {
    const targetUrl = remoteMessage?.data?.url || remoteMessage?.data?.link || remoteMessage?.data?.targetUrl || remoteMessage?.notification?.android?.link;
    if (targetUrl && navigationRef.isReady()) {
      navigationRef.navigate('Anasayfa', { url: targetUrl });
    }
  };

  useEffect(() => {
    initializeApp();

    // Foreground notification handler
    const unsubscribeForeground = messaging().onMessage(async remoteMessage => {
      showToast(`${remoteMessage.notification?.title || 'Yeni Bildirim'}: ${remoteMessage.notification?.body || ''}`);
      // Bildirimi Firestore'a kaydet
      await saveNotificationToFirestore(remoteMessage);
    });

    // Background/Quit state notification handler (when app is opened from notification)
    messaging().onNotificationOpenedApp(async remoteMessage => {
      console.log('Notification caused app to open from background state:', remoteMessage.notification);
      await saveNotificationToFirestore(remoteMessage);
      handleNotificationUrl(remoteMessage);
    });

    // Check if app was opened from a quit state via a notification
    messaging()
      .getInitialNotification()
      .then(remoteMessage => {
        if (remoteMessage) {
          console.log('Notification caused app to open from quit state:', remoteMessage.notification);
          handleNotificationUrl(remoteMessage);
        }
      });

    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2500);

    return () => {
      unsubscribeForeground();
      clearTimeout(timer);
    };
  }, []);

  const checkSelectedTeam = async () => {
    try {
      const savedTeamJson = await AsyncStorage.getItem('selectedTeam');
      if (savedTeamJson) {
        const team = JSON.parse(savedTeamJson);
        setSelectedTeam(team);
        return team;
      }
      return null;
    } catch (e) {
      return null;
    }
  };

  const initializeApp = async () => {
    try {
      const team = await checkSelectedTeam();
      await requestUserPermission(team);
    } catch (e) {
      console.error('App init error:', e);
    }
  };

  const requestUserPermission = async (currentTeam: any) => {
    try {
      if (Platform.OS === 'android' && Platform.Version >= 33) {
        await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
      }
      const authStatus = await messaging().requestPermission();
      const enabled = authStatus === messaging.AuthorizationStatus.AUTHORIZED || authStatus === messaging.AuthorizationStatus.PROVISIONAL;

      if (enabled) {
        const token = await messaging().getToken();
        console.log('FCM Token:', token);

        if (currentTeam) {
          await saveUserToFirestore(token, currentTeam);
          // Ensure subscription is active
          await messaging().subscribeToTopic(slugify(currentTeam.name));
        }
      }
    } catch (e) {
      console.log('Permission error:', e);
    }
  };

  const saveUserToFirestore = async (token: string, team: any) => {
    if (!token) {
      console.warn('Firestore kaydı için token bulunamadı.');
      return;
    }

    try {
      console.log('Firestore güncelleniyor:', team.name, token.substring(0, 10) + '...');
      await firestore().collection('subscribers').doc(token).set({
        fcmToken: token,
        teamId: team.team_id,
        teamName: team.name,
        lastUpdated: firestore.FieldValue.serverTimestamp(),
        platform: 'android'
      }, { merge: true });
      console.log('Firestore güncellendi!');
    } catch (e: any) {
      console.error('Firestore yazma hatası:', e);
    }
  };

  const saveNotificationToFirestore = async (remoteMessage: any) => {
    try {
      const token = await messaging().getToken();
      const notificationData = {
        title: remoteMessage.notification?.title || '',
        body: remoteMessage.notification?.body || '',
        data: remoteMessage.data || {},
        receivedAt: firestore.FieldValue.serverTimestamp(),
        fcmToken: token,
        teamName: selectedTeam?.name || 'Bilinmiyor',
        teamId: selectedTeam?.team_id || '',
        status: 'foreground'
      };

      await firestore()
        .collection('notifications')
        .add(notificationData);

      console.log('Bildirim Firestore\'a kaydedildi (Takım: ' + (selectedTeam?.name) + ')');
    } catch (e) {
      console.error('Bildirim kaydedilirken hata oluştu:', e);
    }
  };

  const onSelectTeam = async (team: any) => {
    // Show modal immediately for better feedback
    setPendingTeam(team);
    setSuccessModal({ visible: true, teamName: team.name });

    try {
      // 1. Storage
      await AsyncStorage.setItem('selectedTeam', JSON.stringify(team));

      // 2. Messaging - Unsubscribe old
      if (selectedTeam) {
        await messaging().unsubscribeFromTopic(slugify(selectedTeam.name)).catch(() => { });
      }

      // 3. Messaging - Subscribe new
      await messaging().subscribeToTopic(slugify(team.name)).catch(() => { });

      // 4. Firestore
      const token = await messaging().getToken().catch(() => null);
      if (token) {
        await saveUserToFirestore(token, team);
      }
    } catch (e) {
      console.error('Selection background error:', e);
    }
  };

  const handleModalClose = () => {
    setSuccessModal({ ...successModal, visible: false });
    if (pendingTeam) {
      setSelectedTeam(pendingTeam);
      setPendingTeam(null);
    }
  };


  if (showSplash) {
    return <SplashScreen />;
  }

  return (
    <SafeAreaProvider>
      <TeamContext.Provider value={{ selectedTeam, setSelectedTeam, showToast }}>
        {!selectedTeam ? (
          <TeamSelectionScreen onSelectTeam={onSelectTeam} />
        ) : (
          <NavigationContainer ref={navigationRef}>
            <StatusBar
              barStyle={isDarkMode ? 'light-content' : 'dark-content'}
              backgroundColor={isDarkMode ? '#000000' : '#FFFFFF'}
              translucent={false}
            />
            <Tab.Navigator
              screenOptions={({ route }) => ({
                headerShown: false,
                tabBarIcon: ({ color, size }) => getIcon(route.name, color, size),
                tabBarActiveTintColor: '#e63946',
                tabBarInactiveTintColor: isDarkMode ? '#888888' : 'gray',
                tabBarStyle: {
                  position: 'absolute',
                  bottom: Platform.OS === 'ios' ? 24 : 16,
                  left: 15,
                  right: 15,
                  backgroundColor: isDarkMode ? '#0F0F0F' : '#FFFFFF',
                  borderRadius: 25,
                  height: 60,
                  paddingBottom: Platform.OS === 'ios' ? 0 : 4,
                  paddingTop: 4,
                  borderTopWidth: isDarkMode ? 1 : 0,
                  borderColor: isDarkMode ? '#1F1F1F' : 'transparent',
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.1,
                  shadowRadius: 10,
                  elevation: 8,
                },
                tabBarItemStyle: {
                  justifyContent: 'center',
                  alignItems: 'center',
                },
                tabBarLabelStyle: {
                  fontSize: 10,
                  fontWeight: '600',
                  marginTop: 2,
                  marginBottom: Platform.OS === 'ios' ? 2 : 4,
                },
              })}
            >
              <Tab.Screen name="Anasayfa" component={WebViewScreen} />
              <Tab.Screen name="Canlı" component={WebViewScreen} initialParams={{ url: 'https://izmirtribunleri.com.tr/canli-maclar' }} />
              <Tab.Screen name="Haberler" component={WebViewScreen} initialParams={{ url: 'https://izmirtribunleri.com.tr/haberler' }} />
              <Tab.Screen name="Anket" component={WebViewScreen} initialParams={{ url: 'https://izmirtribunleri.com.tr/anketler' }} />
              <Tab.Screen name="Fikstür" component={WebViewScreen} initialParams={{ url: 'https://izmirtribunleri.com.tr/fikstur' }} />
              <Tab.Screen name="Puan" component={WebViewScreen} initialParams={{ url: 'https://izmirtribunleri.com.tr/puan-durumu' }} />
              <Tab.Screen name="Ayarlar" component={SettingsScreen} />
            </Tab.Navigator>
          </NavigationContainer>
        )}
        <Toast
          message={toast.message}
          visible={toast.visible}
          onHide={() => setToast({ ...toast, visible: false })}
        />
        <SuccessModal
          visible={successModal.visible}
          teamName={successModal.teamName}
          onHome={handleModalClose}
          isDarkMode={isDarkMode}
        />
      </TeamContext.Provider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff'
  },
  refreshBar: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  refreshButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  webview: {
    flex: 1,
  },

  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  toastContainer: {
    position: 'absolute',
    bottom: 100,
    left: 20,
    right: 20,
    zIndex: 9999,
  },
  toastContent: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  toastIconBox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  toastText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  successCard: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 30,
    width: '85%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 8,
  },
  successIconBox: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FFF0F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  successTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  successText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 30,
  },
  successButton: {
    backgroundColor: '#e63946',
    paddingHorizontal: 40,
    paddingVertical: 15,
    borderRadius: 15,
    width: '100%',
    alignItems: 'center',
  },
  successButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default App;
