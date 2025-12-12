import React, { useState, useEffect } from 'react';
import { Alert, Image, ScrollView, Text, TextInput, TouchableOpacity, View, ActivityIndicator } from 'react-native';
import { AIService } from './lib/ai-service';
import { storage, VideoProject, GeneratedScript } from './lib/storage';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('home');
  const [topic, setTopic] = useState('');
  const [style, setStyle] = useState<'realistic' | 'cartoon' | 'watercolor'>('realistic');
  const [duration, setDuration] = useState<30 | 60 | 90>(30);
  const [customPrompt, setCustomPrompt] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');
  const [currentProject, setCurrentProject] = useState<VideoProject | null>(null);
  const [generatedScript, setGeneratedScript] = useState<GeneratedScript | null>(null);
  const [recentProjects, setRecentProjects] = useState<VideoProject[]>([]);
  const [currentScene, setCurrentScene] = useState(0);

  useEffect(() => {
    loadRecentProjects();
  }, []);

  const loadRecentProjects = async () => {
    try {
      const projects = await storage.getProjects();
      const sorted = projects
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5);
      setRecentProjects(sorted);
    } catch (error) {
      console.error('Failed to load projects:', error);
    }
  };

  const handleCreateVideo = async () => {
    if (!topic.trim()) {
      Alert.alert('Error', 'Please enter a topic');
      return;
    }

    // Create new project
    const projectId = `project_${Date.now()}`;
    const project: VideoProject = {
      id: projectId,
      topic,
      style,
      duration,
      customPrompt,
      status: 'processing',
      createdAt: new Date().toISOString()
    };

    try {
      await storage.saveProject(project);
      setCurrentProject(project);
      setCurrentScreen('processing');
      setIsProcessing(true);
      await processVideoGeneration(project);
    } catch (error) {
      console.error('Failed to create project:', error);
      Alert.alert('Error', 'Failed to create project');
    }
  };

  const processVideoGeneration = async (project: VideoProject) => {
    try {
      // Step 1: Generate Script
      setStatus('🤖 Generating Tamil script with AI...');
      setProgress(0.2);
      
      const script = await AIService.generateScript(
        project.topic,
        project.style,
        project.duration,
        project.customPrompt
      );
      
      await storage.saveScript(project.id, script);
      setGeneratedScript(script);
      setProgress(0.4);

      // Step 2: Generate Images
      setStatus('🎨 Creating visual content...');
      const totalScenes = script.scenes.length;
      
      for (let i = 0; i < totalScenes; i++) {
        const scene = script.scenes[i];
        setStatus(`🎨 Generating image ${i + 1}/${totalScenes}...`);
        
        try {
          const imageUrl = await AIService.generateImage(scene.imagePrompt);
          scene.imagePath = imageUrl;
        } catch (error) {
          console.warn(`Failed to generate image for scene ${i + 1}:`, error);
          scene.imagePath = 'placeholder';
        }
        
        setProgress(0.4 + (i + 1) / totalScenes * 0.4);
      }

      // Step 3: Generate Audio (mocked)
      setStatus('🔊 Generating Tamil audio...');
      for (let i = 0; i < totalScenes; i++) {
        const scene = script.scenes[i];
        scene.audioPath = await AIService.generateAudio(scene.tamilText);
      }
      setProgress(0.9);

      // Save updated script with media paths
      await storage.saveScript(project.id, script);
      
      // Update project status
      await storage.updateProjectStatus(project.id, 'completed');
      setProgress(1.0);
      setStatus('✨ Video ready!');
      setIsProcessing(false);

      // Navigate to player after delay
      setTimeout(() => {
        setCurrentScreen('player');
        loadRecentProjects(); // Refresh project list
      }, 1500);

    } catch (error) {
      console.error('Generation failed:', error);
      setStatus('❌ Generation failed. Please try again.');
      await storage.updateProjectStatus(project.id, 'failed');
      setIsProcessing(false);
      
      Alert.alert(
        'Generation Failed',
        'There was an error generating your video. Please check your API keys and try again.',
        [
          { text: 'OK', onPress: () => setCurrentScreen('create') }
        ]
      );
    }
  };

  const openProject = async (projectId: string) => {
    try {
      const project = await storage.getProject(projectId);
      const script = await storage.getScript(projectId);
      
      if (project && script) {
        setCurrentProject(project);
        setGeneratedScript(script);
        setCurrentScene(0);
        setCurrentScreen('player');
      }
    } catch (error) {
      console.error('Failed to open project:', error);
      Alert.alert('Error', 'Failed to open project');
    }
  };

  const renderHomeScreen = () => (
    <ScrollView style={{ flex: 1, backgroundColor: '#111827' }}>
      <View style={{ padding: 24 }}>
        <View style={{ alignItems: 'center', marginBottom: 32, marginTop: 20 }}>
          <Text style={{ color: 'white', fontSize: 32, fontWeight: 'bold', marginBottom: 16, textAlign: 'center' }}>
            Tamil Video AI
          </Text>
          <Text style={{ color: '#9CA3AF', fontSize: 18, textAlign: 'center', marginBottom: 32 }}>
            Create educational videos in Tamil using AI
          </Text>
          <TouchableOpacity
            onPress={() => setCurrentScreen('create')}
            style={{ backgroundColor: '#1D4ED8', paddingHorizontal: 32, paddingVertical: 16, borderRadius: 12 }}
          >
            <Text style={{ color: 'white', fontSize: 20, fontWeight: 'bold' }}>
              🎬 Create Video
            </Text>
          </TouchableOpacity>
        </View>

        {recentProjects.length > 0 && (
          <View>
            <Text style={{ color: 'white', fontSize: 20, fontWeight: 'bold', marginBottom: 16 }}>
              📚 Recent Projects
            </Text>
            {recentProjects.map((project) => (
              <TouchableOpacity
                key={project.id}
                onPress={() => openProject(project.id)}
                style={{
                  backgroundColor: '#374151',
                  padding: 16,
                  borderRadius: 12,
                  marginBottom: 12,
                  borderWidth: 1,
                  borderColor: '#4B5563'
                }}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                  <Text style={{ color: 'white', fontWeight: '600', flex: 1, marginRight: 8 }}>
                    {project.topic}
                  </Text>
                  <View style={{
                    paddingHorizontal: 8,
                    paddingVertical: 4,
                    borderRadius: 20,
                    backgroundColor: project.status === 'completed' ? '#059669' :
                                   project.status === 'processing' ? '#D97706' :
                                   project.status === 'failed' ? '#DC2626' : '#6B7280'
                  }}>
                    <Text style={{ color: 'white', fontSize: 12, fontWeight: '500', textTransform: 'capitalize' }}>
                      {project.status}
                    </Text>
                  </View>
                </View>
                <Text style={{ color: '#9CA3AF', fontSize: 14, textTransform: 'capitalize' }}>
                  {project.style} • {project.duration}s • {new Date(project.createdAt).toLocaleDateString()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );

  const renderCreateScreen = () => (
    <View style={{ flex: 1, backgroundColor: '#111827' }}>
      <ScrollView style={{ flex: 1, padding: 24 }}>
        <Text style={{ color: 'white', fontSize: 28, fontWeight: 'bold', marginBottom: 32, textAlign: 'center' }}>
          Create Tamil Video
        </Text>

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

        <View style={{ marginBottom: 24 }}>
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

        <View style={{ marginBottom: 32 }}>
          <Text style={{ color: '#D1D5DB', fontSize: 18, marginBottom: 12, fontWeight: '600' }}>
            Custom Instructions (Optional)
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
            placeholder="Any specific requirements or focus areas..."
            placeholderTextColor="#9CA3AF"
            value={customPrompt}
            onChangeText={setCustomPrompt}
            multiline
          />
        </View>

        <TouchableOpacity
          onPress={handleCreateVideo}
          style={{ backgroundColor: '#1D4ED8', padding: 20, borderRadius: 12, alignItems: 'center', marginBottom: 24 }}
        >
          <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 20 }}>
            🎬 Generate Video
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setCurrentScreen('home')}
          style={{ backgroundColor: '#374151', padding: 16, borderRadius: 12, alignItems: 'center' }}
        >
          <Text style={{ color: 'white', fontWeight: '600' }}>← Back to Home</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );

  const renderProcessingScreen = () => (
    <View style={{ flex: 1, backgroundColor: '#111827', justifyContent: 'center', alignItems: 'center', padding: 32 }}>
      <ActivityIndicator size="large" color="#3B82F6" style={{ marginBottom: 32 }} />
      
      <Text style={{ color: 'white', fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 16 }}>
        Creating Your Tamil Video
      </Text>
      
      <Text style={{ color: '#9CA3AF', textAlign: 'center', marginBottom: 32, fontSize: 18 }}>
        {status || 'Initializing...'}
      </Text>

      {currentProject && (
        <View style={{ backgroundColor: '#374151', padding: 16, borderRadius: 12, marginBottom: 32, width: '100%' }}>
          <Text style={{ color: 'white', fontWeight: '600', marginBottom: 8 }}>Topic:</Text>
          <Text style={{ color: '#D1D5DB', marginBottom: 12 }}>{currentProject.topic}</Text>
          <Text style={{ color: 'white', fontWeight: '600', marginBottom: 8 }}>Style:</Text>
          <Text style={{ color: '#D1D5DB', textTransform: 'capitalize' }}>{currentProject.style}</Text>
          {currentProject.customPrompt && (
            <>
              <Text style={{ color: 'white', fontWeight: '600', marginBottom: 8, marginTop: 8 }}>Instructions:</Text>
              <Text style={{ color: '#D1D5DB' }}>{currentProject.customPrompt}</Text>
            </>
          )}
        </View>
      )}

      <View style={{ width: '100%', height: 12, backgroundColor: '#374151', borderRadius: 6, overflow: 'hidden', marginBottom: 16 }}>
        <View style={{ height: '100%', backgroundColor: '#3B82F6', width: `${progress * 100}%`, borderRadius: 6 }} />
      </View>
      
      <Text style={{ color: '#9CA3AF', fontSize: 18, fontWeight: '600' }}>
        {Math.round(progress * 100)}%
      </Text>
    </View>
  );

  const renderPlayerScreen = () => {
    if (!currentProject || !generatedScript) {
      return (
        <View style={{ flex: 1, backgroundColor: '#111827', justifyContent: 'center', alignItems: 'center', padding: 32 }}>
          <Text style={{ color: 'white', fontSize: 18 }}>Loading...</Text>
        </View>
      );
    }

    const scene = generatedScript.scenes[currentScene];
    const nextScene = () => {
      if (currentScene < generatedScript.scenes.length - 1) {
        setCurrentScene(currentScene + 1);
      }
    };
    const prevScene = () => {
      if (currentScene > 0) {
        setCurrentScene(currentScene - 1);
      }
    };

    return (
      <View style={{ flex: 1, backgroundColor: '#111827' }}>
        <ScrollView style={{ flex: 1, padding: 24 }}>
          <Text style={{ color: 'white', fontSize: 24, fontWeight: 'bold', marginBottom: 8 }}>
            {generatedScript.title || currentProject.topic}
          </Text>
          <Text style={{ color: '#9CA3AF', marginBottom: 24, textTransform: 'capitalize' }}>
            {currentProject.style} • {currentProject.duration}s • {generatedScript.scenes.length} scenes
          </Text>

          {/* Video Preview Area */}
          <View style={{
            backgroundColor: 'black',
            aspectRatio: 9/16,
            borderRadius: 12,
            overflow: 'hidden',
            marginBottom: 24,
            position: 'relative'
          }}>
            {scene?.imagePath && scene.imagePath !== 'placeholder' && !scene.imagePath.includes('via.placeholder.com') ? (
              <Image 
                source={{ uri: scene.imagePath }}
                style={{ width: '100%', height: '100%' }}
                resizeMode="cover"
              />
            ) : (
              <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#374151' }}>
                <Text style={{ color: '#9CA3AF', fontSize: 16 }}>🎨 {scene?.imagePath && !scene.imagePath.includes('via.placeholder.com') ? 'Loading Image...' : 'Image Preview'}</Text>
                <Text style={{ color: '#6B7280', textAlign: 'center', marginTop: 8, paddingHorizontal: 16, fontSize: 14 }}>
                  {scene?.imagePrompt}
                </Text>
                {scene?.imagePath && scene.imagePath.includes('via.placeholder.com') && (
                  <Text style={{ color: '#EF4444', fontSize: 12, marginTop: 4 }}>Using placeholder (API limit reached)</Text>
                )}
              </View>
            )}
            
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
                {currentScene + 1}/{generatedScript.scenes.length}
              </Text>
            </View>
          </View>
          
          {/* Current Scene Text */}
          <View style={{ backgroundColor: '#374151', padding: 16, borderRadius: 12, marginBottom: 24 }}>
            <Text style={{ color: '#D1D5DB', fontSize: 18, lineHeight: 24 }}>
              {scene?.tamilText || 'தமிழ் உரை உருவாக்கப்படுகிறது...'}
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
              disabled={currentScene === generatedScript.scenes.length - 1}
              style={{
                flex: 1,
                padding: 16,
                borderRadius: 12,
                marginLeft: 8,
                backgroundColor: currentScene === generatedScript.scenes.length - 1 ? '#374151' : '#4B5563'
              }}
            >
              <Text style={{
                textAlign: 'center',
                fontWeight: '600',
                color: currentScene === generatedScript.scenes.length - 1 ? '#6B7280' : 'white'
              }}>
                Next →
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            onPress={() => {
              setCurrentScreen('create');
              setTopic('');
              setCustomPrompt('');
              setProgress(0);
              setCurrentProject(null);
              setGeneratedScript(null);
            }}
            style={{ backgroundColor: '#1D4ED8', padding: 16, borderRadius: 12, alignItems: 'center', marginBottom: 16 }}
          >
            <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 18 }}>
              🎬 Create Another Video
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setCurrentScreen('home')}
            style={{ backgroundColor: '#374151', padding: 16, borderRadius: 12, alignItems: 'center' }}
          >
            <Text style={{ color: 'white', fontWeight: '600' }}>🏠 Back to Home</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    );
  };

  switch (currentScreen) {
    case 'create':
      return renderCreateScreen();
    case 'processing':
      return renderProcessingScreen();
    case 'player':
      return renderPlayerScreen();
    default:
      return renderHomeScreen();
  }
}
