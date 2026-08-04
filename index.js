import {AppRegistry} from 'react-native';
import App from './App';
import {name as appName} from './app.json';
import messaging from '@react-native-firebase/messaging';
import firestore from '@react-native-firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Background notification handler
messaging().setBackgroundMessageHandler(async remoteMessage => {
  console.log('Message handled in the background!', remoteMessage);

  try {
    const token = await messaging().getToken();

    // Get team info from storage in background
    let teamName = 'Bilinmiyor';
    let teamId = '';

    try {
      const savedTeamJson = await AsyncStorage.getItem('selectedTeam');
      if (savedTeamJson) {
        const team = JSON.parse(savedTeamJson);
        teamName = team.name;
        teamId = team.team_id;
      }
    } catch (storageError) {
      console.error('Background storage error:', storageError);
    }

    await firestore()
      .collection('notifications')
      .add({
        title: remoteMessage.notification?.title || '',
        body: remoteMessage.notification?.body || '',
        data: remoteMessage.data || {},
        receivedAt: firestore.FieldValue.serverTimestamp(),
        fcmToken: token,
        teamName: teamName,
        teamId: teamId,
        status: 'background'
      });
  } catch (e) {
    console.error('Background Firestore save error:', e);
  }
});

AppRegistry.registerComponent(appName, () => App);