import { Text, View } from 'react-native';

export default function HomeScreen() {
  return (
    <View style={{ 
      flex: 1, 
      backgroundColor: '#111827', 
      justifyContent: 'center', 
      alignItems: 'center', 
      padding: 24 
    }}>
      <Text style={{ 
        color: 'white', 
        fontSize: 32, 
        fontWeight: 'bold', 
        textAlign: 'center' 
      }}>
        Tamil Video AI - TEST
      </Text>
      
      <Text style={{ 
        color: '#9CA3AF', 
        fontSize: 18, 
        textAlign: 'center', 
        marginTop: 16 
      }}>
        If you see this, the app is working!
      </Text>
    </View>
  );
}
