import React, { useEffect, useRef } from 'react';
import { View, Image, StyleSheet, Animated, StatusBar, useColorScheme } from 'react-native';

const darkSplash = require('../assets/dark.jpeg');
const whiteSplash = require('../assets/white.jpeg');

const SplashScreen = () => {
  const systemColorScheme = useColorScheme();
  const isDarkMode = systemColorScheme === 'dark';
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim]);

  const splashSource = isDarkMode ? darkSplash : whiteSplash;

  return (
    <View style={[styles.container, { backgroundColor: isDarkMode ? '#000000' : '#FFFFFF' }]}>
      <StatusBar hidden={true} />
      <Animated.View style={[styles.logoContainer, { opacity: fadeAnim }]}>
        <Image
          source={splashSource}
          style={styles.logo}
          resizeMode="cover"
        />
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    width: '100%',
    height: '100%',
  },
  logo: {
    width: '100%',
    height: '100%',
  },
});

export default SplashScreen;
