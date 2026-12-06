
import React from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  Image,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';

import { X, Images, Camera, Plus } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';

import type { CaseDraft } from '../types/case';

interface Props {
  draftCase: CaseDraft;
  setDraftCase: React.Dispatch<React.SetStateAction<CaseDraft>>;
  onCancel: () => void;
  onProceed: () => void;
}

export default function NewPatientScreen({
  draftCase,
  setDraftCase,
  onCancel,
  onProceed,
}: Props) {

  const handleInputChange = (
    field: 'name' | 'age' | 'gender',
    value: string
  ) => {
    setDraftCase((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleImageUpload = async (camera: boolean) => {
    try {
      let result: ImagePicker.ImagePickerResult;

      if (camera) {
        const permission =
          await ImagePicker.requestCameraPermissionsAsync();

        if (!permission.granted) {
          Alert.alert('Permission Required', 'Camera permission is required.');
          return;
        }

        result = await ImagePicker.launchCameraAsync({
          mediaTypes: ['images'],
          quality: 0.8,
        });
      } else {
        result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          allowsMultipleSelection: true,
          quality: 0.8,
        });
      }

      if (!result.canceled) {
        const imageUris = result.assets.map((asset) => asset.uri);

        setDraftCase((prev) => ({
          ...prev,
          slides: [...prev.slides, ...imageUris],
        }));
      }
    } catch {
      Alert.alert('Error', 'Unable to select images.');
    }
  };

  return (
    <View style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={onCancel}>
          <X size={22} color="#FFFFFF" />
        </Pressable>

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>New Patient</Text>
          <Text style={styles.subtitle}>Case Identifier</Text>
        </View>

        <Pressable onPress={onProceed}>
          <Text style={styles.saveText}>Save</Text>
        </Pressable>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.form}
        keyboardShouldPersistTaps="handled"
      >
        <TextInput
          placeholder="Patient Full Name or Unique ID"
          placeholderTextColor="#94A3B8"
          value={draftCase.name}
          onChangeText={(value) => handleInputChange('name', value)}
          style={styles.input}
        />

        <TextInput
          placeholder="Age"
          placeholderTextColor="#94A3B8"
          keyboardType="numeric"
          value={draftCase.age}
          onChangeText={(value) => handleInputChange('age', value)}
          style={styles.input}
        />

        <TextInput
          placeholder="Gender / Sex"
          placeholderTextColor="#94A3B8"
          value={draftCase.gender}
          onChangeText={(value) => handleInputChange('gender', value)}
          style={styles.input}
        />

        <Text style={styles.sectionTitle}>
          PATHOLOGY IMAGES & SLIDES
        </Text>

        <View style={styles.uploadContainer}>
          <Pressable
            onPress={() => handleImageUpload(false)}
            style={styles.galleryButton}
          >
            <Images size={28} color="#FFFFFF" />
            <Text style={styles.galleryText}>From Gallery</Text>
          </Pressable>

          <Pressable
            onPress={() => handleImageUpload(true)}
            style={styles.cameraButton}
          >
            <Camera size={28} color="#1E4DB7" />
            <Text style={styles.cameraText}>Camera Drop</Text>
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.imageList}
        >
          {draftCase.slides.map((url, index) => (
            <View key={`${url}-${index}`} style={styles.imageBox}>
              <Image
                source={{ uri: url }}
                style={styles.image}
              />
            </View>
          ))}

          <Pressable
            onPress={() => handleImageUpload(false)}
            style={styles.addButton}
          >
            <Plus size={18} color="#475569" />
            <Text style={styles.addText}>Add More</Text>
          </Pressable>
        </ScrollView>
      </ScrollView>

      <View style={styles.bottomContainer}>
        <Pressable
          onPress={onProceed}
          style={styles.saveCaseButton}
        >
          <Text style={styles.saveCaseText}>SAVE CASE</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  header: {
    backgroundColor: '#1E4DB7',
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerCenter: { alignItems: 'center' },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  subtitle: { color: '#BFDBFE', fontSize: 11, marginTop: 3 },
  saveText: { color: '#FFFFFF', fontSize: 14, fontWeight: '500' },
  scroll: { flex: 1 },
  form: { padding: 20, gap: 16 },
  input: {
    width: '100%',
    paddingHorizontal: 15,
    paddingVertical: 13,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 9,
    fontSize: 14,
    color: '#1E293B',
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#475569',
    letterSpacing: 1,
    marginTop: 4,
  },
  uploadContainer: {
    flexDirection: 'row',
    gap: 12,
    padding: 12,
    backgroundColor: '#F0F9FF',
    borderWidth: 1,
    borderColor: '#7DD3FC',
    borderStyle: 'dashed',
    borderRadius: 12,
  },
  galleryButton: {
    flex: 1,
    backgroundColor: '#1E4DB7',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  galleryText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
  },
  cameraButton: {
    flex: 1,
    backgroundColor: '#DBEAFE',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  cameraText: {
    color: '#1E4DB7',
    fontSize: 12,
    fontWeight: '600',
  },
  imageList: { alignItems: 'center', gap: 10, paddingVertical: 5 },
  imageBox: {
    width: 56,
    height: 56,
    borderRadius: 9,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  image: { width: '100%', height: '100%' },
  addButton: {
    width: 56,
    height: 56,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addText: { fontSize: 9, color: '#475569', marginTop: 3 },
  bottomContainer: { padding: 20, paddingBottom: 24 },
  saveCaseButton: {
    backgroundColor: '#0E274E',
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveCaseText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
});
