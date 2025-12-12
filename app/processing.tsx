import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

export default function ProcessingScreen() {
  const { topic, style, duration } = useLocalSearchParams<{
    topic: string;
    style: string;
    duration: string;
  }>();
  
  const [status, setStatus] = useState('Initializing...');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    startGeneration();
  }, []);

  const startGeneration = async () => {
    try {
      // Step 1: Generate Script
      setStatus('🤖 Generating Tamil script with AI...');
      setProgress(0.2);
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Step 2: Generate Images
      setStatus('🎨 Creating visual content...');
      setProgress(0.5);
      await new Promise(resolve => setTimeout(resolve, 3000));

      // Step 3: Generate Audio
      setStatus('🔊 Generating Tamil audio...');
      setProgress(0.8);
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Complete
      setStatus('✨ Video ready!');
      setProgress(1.0);
      
      setTimeout(() => {
        router.replace({
          pathname: '/player',
          params: { topic, style, duration }
        });
      }, 1500);

    } catch (error) {
      setStatus('❌ Generation failed. Please try again.');
    }
  };

  return (
    <View style={{ 
      flex: 1, 
      backgroundColor: '#111827', 
      justifyContent: 'center', 
      alignItems: 'center', 
      padding: 32 
    }}>
      <ActivityIndicator size="large" color="#3B82F6" style={{ marginBottom: 32 }} />
      
      <Text style={{ 
        color: 'white', 
        fontSize: 24, 
        fontWeight: 'bold', 
        textAlign: 'center', 
        marginBottom: 16 
      }}>
        Creating Your Tamil Video
      </Text>
      
      <Text style={{ 
        color: '#9CA3AF', 
        textAlign: 'center', 
        marginBottom: 32, 
        fontSize: 18 
      }}>
        {status}
      </Text>

      {topic && (
        <View style={{ 
          backgroundColor: '#374151', 
          padding: 16, 
          borderRadius: 12, 
          marginBottom: 32, 
          width: '100%' 
        }}>
          <Text style={{ color: 'white', fontWeight: '600', marginBottom: 8 }}>Topic:</Text>
          <Text style={{ color: '#D1D5DB', marginBottom: 12 }}>{topic}</Text>
          <Text style={{ color: 'white', fontWeight: '600', marginBottom: 8 }}>Style:</Text>
          <Text style={{ color: '#D1D5DB', textTransform: 'capitalize' }}>{style}</Text>
        </View>
      )}

      {/* Progress Bar */}
      <View style={{ 
        width: '100%', 
        height: 12, 
        backgroundColor: '#374151', 
        borderRadius: 6, 
        overflow: 'hidden', 
        marginBottom: 16 
      }}>
        <View
          style={{
            height: '100%',
            backgroundColor: '#3B82F6',
            width: `${progress * 100}%`,
            borderRadius: 6
          }}
        />
      </View>
      
      <Text style={{ color: '#9CA3AF', fontSize: 18, fontWeight: '600' }}>
        {Math.round(progress * 100)}%
      </Text>
    </View>
  );
}
