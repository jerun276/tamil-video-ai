import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';

export default function PlayerScreen() {
  const { topic, style, duration } = useLocalSearchParams<{
    topic: string;
    style: string;
    duration: string;
  }>();
  
  const [currentScene, setCurrentScene] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  // Mock scenes data
  const scenes = [
    { id: 1, tamilText: "தமிழ் இலக்கியத்தின் வரலாறு மிகவும் பழமையானது", imagePrompt: "Ancient Tamil manuscripts" },
    { id: 2, tamilText: "சங்க காலம் தமிழ் இலக்கியத்தின் பொற்காலம்", imagePrompt: "Sangam period poets" },
    { id: 3, tamilText: "திருக்குறள் உலக இலக்கியத்தின் சிகரம்", imagePrompt: "Thirukkural manuscript" }
  ];

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const nextScene = () => {
    if (currentScene < scenes.length - 1) {
      setCurrentScene(currentScene + 1);
    }
  };

  const prevScene = () => {
    if (currentScene > 0) {
      setCurrentScene(currentScene - 1);
    }
  };

  const createNewVideo = () => {
    router.push('/create');
  };

  const scene = scenes[currentScene];

  return (
    <View style={{ flex: 1, backgroundColor: '#111827' }}>
      <ScrollView style={{ flex: 1 }}>
        {/* Video Preview Area */}
        <View style={{ 
          backgroundColor: 'black', 
          aspectRatio: 9/16, 
          marginHorizontal: 16, 
          marginTop: 16, 
          borderRadius: 12, 
          overflow: 'hidden',
          position: 'relative'
        }}>
          <View style={{ 
            flex: 1, 
            justifyContent: 'center', 
            alignItems: 'center', 
            backgroundColor: '#374151' 
          }}>
            <Text style={{ color: '#9CA3AF', fontSize: 18 }}>🎨 Image Preview</Text>
            <Text style={{ color: '#6B7280', textAlign: 'center', marginTop: 8, paddingHorizontal: 16 }}>
              {scene?.imagePrompt}
            </Text>
          </View>
          
          {/* Play Button Overlay */}
          <TouchableOpacity
            onPress={handlePlayPause}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              justifyContent: 'center',
              alignItems: 'center'
            }}
          >
            <View style={{ 
              backgroundColor: 'rgba(0,0,0,0.5)', 
              borderRadius: 50, 
              padding: 16 
            }}>
              <Text style={{ color: 'white', fontSize: 32 }}>
                {isPlaying ? '⏸️' : '▶️'}
              </Text>
            </View>
          </TouchableOpacity>

          {/* Scene Counter */}
          <View style={{ 
            position: 'absolute', 
            top: 16, 
            right: 16, 
            backgroundColor: 'rgba(0,0,0,0.7)', 
            paddingHorizontal: 12, 
            paddingVertical: 4, 
            borderRadius: 20 
          }}>
            <Text style={{ color: 'white', fontWeight: '600' }}>
              {currentScene + 1}/{scenes.length}
            </Text>
          </View>
        </View>

        {/* Video Info */}
        <View style={{ padding: 24 }}>
          <Text style={{ color: 'white', fontSize: 24, fontWeight: 'bold', marginBottom: 8 }}>
            {topic}
          </Text>
          
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
            <Text style={{ color: '#9CA3AF', textTransform: 'capitalize' }}>
              {style} • {duration}s • {scenes.length} scenes
            </Text>
          </View>

          {/* Current Scene Text */}
          <View style={{ 
            backgroundColor: '#374151', 
            padding: 16, 
            borderRadius: 12, 
            marginBottom: 24 
          }}>
            <Text style={{ color: '#D1D5DB', fontSize: 18, lineHeight: 24 }}>
              {scene?.tamilText}
            </Text>
          </View>

          {/* Scene Navigation */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24 }}>
            <TouchableOpacity
              onPress={prevScene}
              disabled={currentScene === 0}
              style={{
                flex: 1,
                padding: 16,
                borderRadius: 12,
                marginRight: 8,
                backgroundColor: currentScene === 0 ? '#374151' : '#4B5563'
              }}
            >
              <Text style={{
                textAlign: 'center',
                fontWeight: '600',
                color: currentScene === 0 ? '#6B7280' : 'white'
              }}>
                ← Previous
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={nextScene}
              disabled={currentScene === scenes.length - 1}
              style={{
                flex: 1,
                padding: 16,
                borderRadius: 12,
                marginLeft: 8,
                backgroundColor: currentScene === scenes.length - 1 ? '#374151' : '#4B5563'
              }}
            >
              <Text style={{
                textAlign: 'center',
                fontWeight: '600',
                color: currentScene === scenes.length - 1 ? '#6B7280' : 'white'
              }}>
                Next →
              </Text>
            </TouchableOpacity>
          </View>

          {/* Action Buttons */}
          <TouchableOpacity
            onPress={createNewVideo}
            style={{
              backgroundColor: '#1D4ED8',
              padding: 16,
              borderRadius: 12,
              alignItems: 'center',
              marginBottom: 16
            }}
          >
            <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 18 }}>
              🎬 Create Another Video
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.push('/')}
            style={{
              backgroundColor: '#374151',
              padding: 16,
              borderRadius: 12,
              alignItems: 'center'
            }}
          >
            <Text style={{ color: 'white', fontWeight: '600' }}>
              🏠 Back to Home
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}
