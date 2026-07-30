import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Image, TouchableOpacity, Alert, Platform, FlatList, Dimensions } from "react-native";
// Acesso às fotos salvas e à câmera física
import * as ImagePicker from 'expo-image-picker';
// Acesso ao acelerômetro (sensor de movimento)
import { Accelerometer } from 'expo-sensors';
//Garante que o app respeite os limites físicos da tela (nortch, câmera)
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');
const columnWidth = width / 3 - 15;

export default function TravelLog() {
  const [images, setImages] = useState<string[]>([]);

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();

    if (status !== 'granted') {
      Alert.alert("Erro", "Precisamos de permissão para usar a câmera!");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    });
    
    if (!result.canceled) {
      setImages(prev => [result.assets[0].uri, ...prev]);
    }
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (status !== 'granted') {
      Alert.alert("Erro", "Precisamos de acesso às suas fotos!");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    });

    if (!result.canceled) {
      setImages(prev => [result.assets[0].uri, ...prev]);
    }
  };

  useEffect(() => {
    if (Platform.OS === 'web') return;

    Accelerometer.setUpdateInterval(100);

    const subscription = Accelerometer.addListener(({x, y, z}) => {
      const totalForce = Math.abs(x) + Math.abs(y) + Math.abs(z);

      if (totalForce > 3.5) {
        handleShake();
      }
    });

    return () => subscription.remove();
  }, [images]);

  const handleShake = () => {
    if (images.length > 0) {
      setImages([]);
      Alert.alert("Viagem Resetada", "Você apagou todas as fotos da galeria!");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>TravelLog ✈️</Text>

      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.button} onPress={takePhoto}>
          <Text style={styles.buttonText}>Tirar Foto 📸</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.button, styles.btnGallery]} onPress={pickImage}>
          <Text style={styles.buttonText}>Galeria 🖼️</Text>
        </TouchableOpacity>
        </View>

        <Text style={styles.subtitle}>Minha Galeria de Viagem</Text>
        <FlatList
        data={images}
        keyExtractor={(item, index) => index.toString()}
        numColumns={3}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <Image source ={{ uri: item }} style={styles.thumbnail} />
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Nenhuma foto registrada ainda.</Text>
        }
      />

        <Text style={styles.hint}>Dica: Choacoalhe para limpar a galeria!</Text>
        </SafeAreaView>
        );
      }

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 10 
  },

  title: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 20,
    color: '#2c3e50' 
  },

  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20 
  },

  button: {
    flex: 1,
    backgroundColor: '#3498db',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginHorizontal: 5,
    elevation: 3
  },

  btnGallery: {
    backgroundColor: '#2ecc71' 
  },

  buttonText: {
    color: '#fff',
    fontWeight: 'bold' 
  },

  subtitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#34495e' 
  },

  listContent: {
    paddingBottom: 20 
  },

  thumbnail: {
    width: columnWidth, 
    height: columnWidth,
    margin: 5, 
    borderRadius: 8, 
    backgroundColor: '#eee'
  },

  emptyText: {
    textAlign: 'center',
    marginTop: 50,
    color: '#95a5a6',
    fontStyle: 'italic' 
  },

  hint: {
    textAlign: 'center',
    marginVertical: 15,
    color: '#bdc3c7',
    fontSize: 12 
  },
});