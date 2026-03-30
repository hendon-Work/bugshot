import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { bugReportDb } from './database/bugReportDb';

import CapturePreview from './app/(overlay)/CapturePreview';
import AnnotationEditor from './app/(overlay)/AnnotationEditor';
import BugReportForm from './app/report/BugReportForm';
import HistoryList from './app/history/HistoryList';
import BugDetail from './app/history/BugDetail';
import SettingsMain from './app/settings/SettingsMain';
import JiraConfigScreen from './app/settings/JiraConfig';

const queryClient = new QueryClient();

export type RootStackParamList = {
  Home: undefined;
  CapturePreview: { imagePath: string };
  AnnotationEditor: { imagePath: string };
  BugReportForm: { imagePath?: string; recordingPath?: string };
  HistoryList: undefined;
  BugDetail: { bugId: string };
  Settings: undefined;
  JiraConfig: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

function HomeScreen({ navigation }: any) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>BugShot</Text>
      <Text style={styles.subtitle}>오버레이 버그 리포터</Text>
      <Text style={styles.hint}>Android에서 오버레이 FAB이 활성화됩니다</Text>

      <View style={styles.menuContainer}>
        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => navigation.navigate('BugReportForm', {})}
          activeOpacity={0.7}
        >
          <Text style={styles.menuIcon}>📝</Text>
          <Text style={styles.menuLabel}>버그 리포트</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => navigation.navigate('HistoryList')}
          activeOpacity={0.7}
        >
          <Text style={styles.menuIcon}>📋</Text>
          <Text style={styles.menuLabel}>리포트 기록</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => navigation.navigate('Settings')}
          activeOpacity={0.7}
        >
          <Text style={styles.menuIcon}>⚙️</Text>
          <Text style={styles.menuLabel}>설정</Text>
        </TouchableOpacity>
      </View>

      <StatusBar style="light" />
    </View>
  );
}

export default function App() {
  useEffect(() => {
    bugReportDb.init().catch(console.warn);
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <NavigationContainer>
            <Stack.Navigator
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: '#09090F' },
                animation: 'slide_from_right',
              }}
            >
              <Stack.Screen name="Home" component={HomeScreen} />
              <Stack.Screen name="CapturePreview" component={CapturePreview} />
              <Stack.Screen name="AnnotationEditor" component={AnnotationEditor} />
              <Stack.Screen name="BugReportForm" component={BugReportForm} />
              <Stack.Screen name="HistoryList" component={HistoryList} />
              <Stack.Screen name="BugDetail" component={BugDetail} />
              <Stack.Screen name="Settings" component={SettingsMain} />
              <Stack.Screen name="JiraConfig" component={JiraConfigScreen} />
            </Stack.Navigator>
          </NavigationContainer>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#09090F',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 36,
    fontWeight: '900',
  },
  subtitle: {
    color: '#9CA3AF',
    fontSize: 16,
    marginTop: 8,
  },
  hint: {
    color: '#44445A',
    fontSize: 11,
    marginTop: 12,
    textAlign: 'center',
  },
  menuContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 40,
  },
  menuButton: {
    flex: 1,
    paddingVertical: 20,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
    gap: 8,
  },
  menuIcon: {
    fontSize: 24,
  },
  menuLabel: {
    color: '#E8E6F0',
    fontSize: 12,
    fontWeight: '700',
  },
});
