import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function CreateScreen() {
  const [topic, setTopic] = useState('');
  const [style, setStyle] = useState<'realistic' | 'cartoon' | 'watercolor'>('realistic');
  const [duration, setDuration] = useState<30 | 60 | 90>(30);

  const handleCreate = () => {
    if (!topic.trim()) {
      Alert.alert('Error', 'Please enter a topic');
      return;
    }

    // Navigate to processing with parameters
    router.push({
      pathname: '/processing',
      params: { topic, style, duration: duration.toString() }
    });
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#111827' }}>
      <ScrollView style={{ flex: 1, padding: 24 }}>
        <Text style={{ color: 'white', fontSize: 28, fontWeight: 'bold', marginBottom: 32, textAlign: 'center' }}>
          Create Tamil Video
        </Text>

        {/* Topic Input */}
        <View style={{ marginBottom: 24 }}>
          <Text style={{ color: '#D1D5DB', fontSize: 18, marginBottom: 12, fontWeight: '600' }}>
            What's your topic?
          </Text>
          <TextInput
            style={{
              backgroundColor: '#374151',
              color: 'white',
              padding: 16,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: '#4B5563',
              fontSize: 16,
              minHeight: 80,
              textAlignVertical: 'top'
            }}
            placeholder="e.g., History of Tamil Literature"
            placeholderTextColor="#9CA3AF"
            value={topic}
            onChangeText={setTopic}
            multiline
          />
        </View>

        {/* Style Selection */}
        <View style={{ marginBottom: 24 }}>
          <Text style={{ color: '#D1D5DB', fontSize: 18, marginBottom: 12, fontWeight: '600' }}>
            Visual Style
          </Text>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            {(['realistic', 'cartoon', 'watercolor'] as const).map((styleOption) => (
              <TouchableOpacity
                key={styleOption}
                onPress={() => setStyle(styleOption)}
                style={{
                  flex: 1,
                  padding: 16,
                  borderRadius: 12,
                  borderWidth: 2,
                  borderColor: style === styleOption ? '#2563EB' : '#4B5563',
                  backgroundColor: style === styleOption ? '#1D4ED8' : '#374151',
                }}
              >
                <Text style={{ color: 'white', fontWeight: '600', textAlign: 'center', textTransform: 'capitalize' }}>
                  {styleOption}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Duration Selection */}
        <View style={{ marginBottom: 32 }}>
          <Text style={{ color: '#D1D5DB', fontSize: 18, marginBottom: 12, fontWeight: '600' }}>
            Video Duration
          </Text>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            {([30, 60, 90] as const).map((durationOption) => (
              <TouchableOpacity
                key={durationOption}
                onPress={() => setDuration(durationOption)}
                style={{
                  flex: 1,
                  padding: 16,
                  borderRadius: 12,
                  borderWidth: 2,
                  borderColor: duration === durationOption ? '#2563EB' : '#4B5563',
                  backgroundColor: duration === durationOption ? '#1D4ED8' : '#374151',
                }}
              >
                <Text style={{ color: 'white', fontWeight: '600', textAlign: 'center' }}>
                  {durationOption}s
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Create Button */}
        <TouchableOpacity
          onPress={handleCreate}
          style={{
            backgroundColor: '#1D4ED8',
            padding: 20,
            borderRadius: 12,
            alignItems: 'center',
            marginBottom: 24
          }}
        >
          <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 20 }}>
            🎬 Generate Video
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}
