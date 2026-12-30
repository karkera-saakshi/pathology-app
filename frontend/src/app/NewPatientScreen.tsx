
import React, { useState, useRef } from 'react';

import {
  View,
  Text,
  TextInput,
  Pressable,
  Image,
  ScrollView,
  StyleSheet,
  Alert,
  Platform,
  KeyboardAvoidingView,
  Modal,
} from 'react-native';

import {
  X,
  Images,
  Camera,
  Plus,
  User,
  CalendarDays,
  Check,
} from 'lucide-react-native';

import * as ImagePicker from 'expo-image-picker';

import {
  CameraView,
  useCameraPermissions,
} from 'expo-camera';

// ===============================
// TYPES
// ===============================

export interface CaseDraft {
  name: string;
  age: string;
  gender: string;
  slides: string[];
}

interface Props {
  draftCase?: CaseDraft;
  setDraftCase?: React.Dispatch<React.SetStateAction<CaseDraft>>;
  onCancel?: () => void;
  onProceed?: () => void;
}

// ===============================
// INITIAL DATA
// ===============================

const initialDraft: CaseDraft = {
  name: '',
  age: '',
  gender: '',
  slides: [],
};

const GENDER_OPTIONS = ['Male', 'Female', 'Other'];

const MORPHOMETRY_PRESETS = [
  'Overview',
  'Cell',
  'Nucleus',
  'Tissue',
];

const COLORS = {
  primary: '#1E4DB7',
  primaryDark: '#0E274E',
  primarySoft: '#DBEAFE',
  primaryTint: '#F0F9FF',
  primaryBorder: '#7DD3FC',
  headerSub: '#BFDBFE',
  page: '#EEF3FB',
  card: '#FFFFFF',
  border: '#CBD5E1',
  text: '#1E293B',
  muted: '#64748B',
  placeholder: '#94A3B8',
  danger: '#DC2626',
};

// ===============================
// MAIN COMPONENT
// ===============================

export default function NewPatientScreen({
  draftCase: externalDraft,
  setDraftCase: externalSetDraft,
  onCancel,
  onProceed,
}: Props) {

  // Patient state
  const [localDraft, setLocalDraft] =
    useState<CaseDraft>(initialDraft);

  const draftCase = externalDraft ?? localDraft;
  const setDraftCase = externalSetDraft ?? setLocalDraft;

  const [focused, setFocused] = useState<string | null>(null);

  // Camera state
  const cameraRef = useRef<CameraView>(null);

  const [cameraPermission, requestCameraPermission] =
    useCameraPermissions();

  const [cameraOpen, setCameraOpen] = useState(false);

  const [capturedImage, setCapturedImage] =
    useState<string | null>(null);

  const [selectedPreset, setSelectedPreset] =
    useState('Overview');

  const [showGrid, setShowGrid] = useState(true);

  const [isCapturing, setIsCapturing] = useState(false);

  const canSave = draftCase.name.trim().length > 0;

  // ===============================
  // PATIENT INPUT HANDLER
  // ===============================

  const handleInputChange = (
    field: 'name' | 'age' | 'gender',
    value: string
  ) => {
    setDraftCase((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // ===============================
  // REMOVE IMAGE
  // ===============================

  const removeSlide = (index: number) => {
    setDraftCase((prev) => ({
      ...prev,
      slides: prev.slides.filter((_, i) => i !== index),
    }));
  };

  // ===============================
  // GALLERY UPLOAD
  // ===============================

  const handleGalleryUpload = async () => {
    try {
      const result =
        await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          allowsMultipleSelection: true,
          quality: 0.9,
        });

      if (!result.canceled) {
        const imageUris = result.assets.map(
          (asset) => asset.uri
        );

        setDraftCase((prev) => ({
          ...prev,
          slides: [...prev.slides, ...imageUris],
        }));
      }
    } catch (error) {
      Alert.alert(
        'Error',
        'Unable to select images from gallery.'
      );
    }
  };

  // ===============================
  // OPEN MORPHOMETRY CAMERA
  // ===============================

  const openMorphometryCamera = async () => {
    try {
      let granted = cameraPermission?.granted;

      if (!granted) {
        const permission = await requestCameraPermission();
        granted = permission.granted;
      }

      if (!granted) {
        Alert.alert(
          'Permission Required',
          'Camera permission is required to capture pathology images.'
        );
        return;
      }

      setCapturedImage(null);
      setSelectedPreset('Overview');
      setCameraOpen(true);

    } catch (error) {
      Alert.alert(
        'Camera Error',
        'Unable to open camera.'
      );
    }
  };

  // ===============================
  // CAPTURE IMAGE
  // ===============================

  const captureMorphometryImage = async () => {
    if (!cameraRef.current || isCapturing) return;

    try {
      setIsCapturing(true);

      const photo =
        await cameraRef.current.takePictureAsync({
          quality: 0.9,
          skipProcessing: false,
        });

      if (photo?.uri) {
        setCapturedImage(photo.uri);
      }

    } catch (error) {
      Alert.alert(
        'Capture Error',
        'Unable to capture pathology image.'
      );
    } finally {
      setIsCapturing(false);
    }
  };

  // ===============================
  // RETAKE IMAGE
  // ===============================

  const retakeImage = () => {
    setCapturedImage(null);
  };

  // ===============================
  // USE CAPTURED IMAGE
  // ===============================

  const useCapturedImage = () => {
    if (!capturedImage) return;

    setDraftCase((prev) => ({
      ...prev,
      slides: [...prev.slides, capturedImage],
    }));

    setCapturedImage(null);
    setCameraOpen(false);
  };

  // ===============================
  // CLOSE CAMERA
  // ===============================

  const closeCamera = () => {
    setCapturedImage(null);
    setCameraOpen(false);
  };

  // ===============================
  // SAVE PATIENT CASE
  // ===============================

  const handleProceed = () => {
    if (!draftCase.name.trim()) {
      Alert.alert(
        'Required',
        'Please enter patient name or unique ID.'
      );
      return;
    }

    console.log('Patient Case Draft:', draftCase);

    if (onProceed) {
      onProceed();
    } else {
      Alert.alert(
        'Success',
        'Patient case details are ready (frontend only).'
      );
    }
  };

  // ===============================
  // INPUT STYLE
  // ===============================

  const inputWrap = (key: string) => [
    styles.inputWrap,
    focused === key && styles.inputWrapFocused,
  ];

  // ===============================
  // MAIN UI
  // ===============================

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >

      {/* ================= HEADER ================= */}

      <View style={styles.header}>
        <View style={styles.headerRow}>

          <Pressable
            onPress={onCancel ?? (() => {})}
            style={styles.iconButton}
            hitSlop={8}
            accessibilityLabel="Close"
          >
            <X size={20} color="#FFFFFF" />
          </Pressable>

          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>
              New Patient
            </Text>

            <Text style={styles.subtitle}>
              Case identifier
            </Text>
          </View>

          <Pressable
            onPress={handleProceed}
            style={styles.savePill}
            hitSlop={8}
          >
            <Text style={styles.saveText}>
              Save
            </Text>
          </Pressable>

        </View>
      </View>

      {/* ================= PATIENT FORM ================= */}

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.form}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >

        {/* Patient Details */}

        <View style={styles.card}>

          <Text style={styles.cardTitle}>
            Patient details
          </Text>

          <Text style={styles.label}>
            Name or unique ID
          </Text>

          <View style={inputWrap('name')}>

            <User size={18} color={COLORS.primary} />

            <TextInput
              placeholder="Patient full name or unique ID"
              placeholderTextColor={COLORS.placeholder}
              value={draftCase.name}
              onChangeText={(value) =>
                handleInputChange('name', value)
              }
              onFocus={() => setFocused('name')}
              onBlur={() => setFocused(null)}
              style={styles.input}
            />

          </View>

          <Text style={styles.label}>
            Age
          </Text>

          <View style={inputWrap('age')}>

            <CalendarDays
              size={18}
              color={COLORS.primary}
            />

            <TextInput
              placeholder="Age in years"
              placeholderTextColor={COLORS.placeholder}
              keyboardType="numeric"
              value={draftCase.age}
              onChangeText={(value) =>
                handleInputChange('age', value)
              }
              onFocus={() => setFocused('age')}
              onBlur={() => setFocused(null)}
              style={styles.input}
            />

          </View>

          <Text style={styles.label}>
            Gender / Sex
          </Text>

          <View style={styles.chipRow}>

            {GENDER_OPTIONS.map((option) => {

              const selected =
                draftCase.gender === option;

              return (
                <Pressable
                  key={option}
                  onPress={() =>
                    handleInputChange('gender', option)
                  }
                  style={[
                    styles.chip,
                    selected && styles.chipSelected,
                  ]}
                >

                  {selected && (
                    <Check size={14} color="#FFFFFF" />
                  )}

                  <Text
                    style={[
                      styles.chipText,
                      selected && styles.chipTextSelected,
                    ]}
                  >
                    {option}
                  </Text>

                </Pressable>
              );
            })}

          </View>

        </View>

        {/* ================= IMAGES CARD ================= */}

        <View style={styles.card}>

          <View style={styles.cardTitleRow}>

            <Text style={styles.cardTitle}>
              Pathology images & slides
            </Text>

            {draftCase.slides.length > 0 && (
              <View style={styles.countBadge}>
                <Text style={styles.countText}>
                  {draftCase.slides.length}
                </Text>
              </View>
            )}

          </View>

          {/* Upload Options */}

          <View style={styles.uploadContainer}>

            {/* Gallery */}

            <Pressable
              onPress={handleGalleryUpload}
              style={({ pressed }) => [
                styles.galleryButton,
                pressed && styles.pressed,
              ]}
            >

              <View style={styles.galleryIcon}>
                <Images size={22} color="#FFFFFF" />
              </View>

              <Text style={styles.galleryText}>
                From gallery
              </Text>

            </Pressable>

            {/* Morphometry Camera */}

            <Pressable
              onPress={openMorphometryCamera}
              style={({ pressed }) => [
                styles.cameraButton,
                pressed && styles.pressed,
              ]}
            >

              <View style={styles.cameraIcon}>
                <Camera
                  size={22}
                  color={COLORS.primary}
                />
              </View>

              <Text style={styles.cameraText}>
                Morphometry Camera
              </Text>

            </Pressable>

          </View>

          {/* Image Thumbnails */}

          {draftCase.slides.length === 0 ? (

            <Text style={styles.emptyText}>
              No slides added yet. Pick from your gallery
              or capture using the Morphometry Camera.
            </Text>

          ) : (

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.imageList}
            >

              {draftCase.slides.map((url, index) => (

                <View
                  key={`${url}-${index}`}
                  style={styles.imageBox}
                >

                  <Image
                    source={{ uri: url }}
                    style={styles.image}
                  />

                  <Pressable
                    onPress={() => removeSlide(index)}
                    style={styles.removeButton}
                    hitSlop={6}
                    accessibilityLabel="Remove image"
                  >
                    <X size={12} color="#FFFFFF" />
                  </Pressable>

                </View>

              ))}

              <Pressable
                onPress={handleGalleryUpload}
                style={styles.addButton}
              >
                <Plus size={20} color={COLORS.primary} />

                <Text style={styles.addText}>
                  Add more
                </Text>
              </Pressable>

            </ScrollView>

          )}

        </View>

      </ScrollView>

      {/* ================= BOTTOM SAVE BAR ================= */}

      <View style={styles.bottomContainer}>

        <Pressable
          onPress={handleProceed}
          disabled={!canSave}
          style={({ pressed }) => [
            styles.saveCaseButton,
            !canSave && styles.saveCaseButtonDisabled,
            pressed && styles.pressed,
          ]}
        >

          <Text style={styles.saveCaseText}>
            Save case
          </Text>

        </Pressable>

      </View>

      {/* ================================================== */}
      {/*              MORPHOMETRY CAMERA MODAL               */}
      {/* ================================================== */}

      <Modal
        visible={cameraOpen}
        animationType="slide"
        onRequestClose={closeCamera}
        statusBarTranslucent
      >

        <View style={styles.cameraScreen}>

          {/* Camera Header */}

          <View style={styles.cameraHeader}>

            <Pressable
              onPress={closeCamera}
              style={styles.cameraCloseButton}
            >
              <X size={25} color="#FFFFFF" />
            </Pressable>

            <View style={styles.cameraHeaderCenter}>

              <Text style={styles.cameraTitle}>
                Morphometry Camera
              </Text>

              <Text style={styles.cameraSubtitle}>
                Pathology Image Capture
              </Text>

            </View>

            <Pressable
              onPress={() => setShowGrid(!showGrid)}
              style={styles.gridToggleButton}
            >

              <Text style={styles.gridToggle}>
                {showGrid ? 'Grid ON' : 'Grid OFF'}
              </Text>

            </Pressable>

          </View>

          {/* Live Camera Preview */}

          <View style={styles.cameraPreview}>

            {capturedImage ? (

              <Image
                source={{ uri: capturedImage }}
                style={styles.previewImage}
                resizeMode="contain"
              />

            ) : (

              <CameraView
                ref={cameraRef}
                style={StyleSheet.absoluteFill}
                facing="back"
                mode="picture"
              />

            )}

            {/* Grid Overlay */}

            {!capturedImage && showGrid && (

              <View
                pointerEvents="none"
                style={styles.gridOverlay}
              >

                <View style={styles.gridVerticalLeft} />

                <View style={styles.gridVerticalRight} />

                <View style={styles.gridHorizontalTop} />

                <View style={styles.gridHorizontalBottom} />

              </View>

            )}

            {/* Crosshair */}

            {!capturedImage && (

              <View
                pointerEvents="none"
                style={styles.crosshair}
              >

                <View
                  style={styles.crosshairHorizontal}
                />

                <View
                  style={styles.crosshairVertical}
                />

              </View>

            )}

            {/* Selected Preset Label */}

            {!capturedImage && (

              <View style={styles.presetIndicator}>

                <Text style={styles.presetIndicatorText}>
                  {selectedPreset} Mode
                </Text>

              </View>

            )}

          </View>

          {/* Morphometry Presets */}

          {!capturedImage && (

            <View style={styles.presetContainer}>

              <Text style={styles.presetHeading}>
                Morphometry Presets
              </Text>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.presetList}
              >

                {MORPHOMETRY_PRESETS.map((preset) => {

                  const selected =
                    selectedPreset === preset;

                  return (

                    <Pressable
                      key={preset}
                      onPress={() =>
                        setSelectedPreset(preset)
                      }
                      style={[
                        styles.presetButton,
                        selected &&
                          styles.presetButtonActive,
                      ]}
                    >

                      <Text
                        style={[
                          styles.presetText,
                          selected &&
                            styles.presetTextActive,
                        ]}
                      >
                        {preset}
                      </Text>

                    </Pressable>

                  );
                })}

              </ScrollView>

              <Text style={styles.presetDescription}>
                Select the image capture category before
                taking your pathology image.
              </Text>

            </View>

          )}

          {/* Capture and Review Controls */}

          <View style={styles.cameraControls}>

            {capturedImage ? (

              <>

                <Pressable
                  style={styles.retakeButton}
                  onPress={retakeImage}
                >

                  <Camera size={18} color="#FFFFFF" />

                  <Text style={styles.retakeText}>
                    Retake
                  </Text>

                </Pressable>

                <Pressable
                  style={styles.usePhotoButton}
                  onPress={useCapturedImage}
                >

                  <Check size={20} color="#FFFFFF" />

                  <Text style={styles.usePhotoText}>
                    Use Photo
                  </Text>

                </Pressable>

              </>

            ) : (

              <Pressable
                style={[
                  styles.captureButton,
                  isCapturing && styles.captureDisabled,
                ]}
                onPress={captureMorphometryImage}
                disabled={isCapturing}
              >

                <View style={styles.captureInner} />

              </Pressable>

            )}

          </View>

        </View>

      </Modal>

    </KeyboardAvoidingView>
  );
}

// ==================================================
// STYLES
// ==================================================

const cardShadow = Platform.select({
  ios: {
    shadowColor: '#1E4DB7',
    shadowOpacity: 0.12,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
  },
  android: {
    elevation: 4,
  },
  default: {},
});

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: COLORS.page,
  },

  // Header

  header: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 56 : 36,
    paddingBottom: 30,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },

  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerCenter: {
    alignItems: 'center',
  },

  headerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },

  subtitle: {
    color: COLORS.headerSub,
    fontSize: 12,
    marginTop: 3,
  },

  savePill: {
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 18,
  },

  saveText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },

  // Scroll and Cards

  scroll: {
    flex: 1,
    marginTop: -14,
  },

  form: {
    paddingHorizontal: 16,
    paddingTop: 0,
    paddingBottom: 16,
    gap: 16,
  },

  card: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    padding: 18,
    ...cardShadow,
  },

  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.primaryDark,
    marginBottom: 14,
  },

  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  label: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.muted,
    marginBottom: 6,
    marginTop: 2,
  },

  // Inputs

  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    marginBottom: 14,
  },

  inputWrapFocused: {
    borderColor: COLORS.primary,
    backgroundColor: '#FFFFFF',
  },

  input: {
    flex: 1,
    paddingVertical: 13,
    fontSize: 15,
    color: COLORS.text,
  },

  // Gender

  chipRow: {
    flexDirection: 'row',
    gap: 10,
  },

  chip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: '#F8FAFC',
  },

  chipSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },

  chipText: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.muted,
  },

  chipTextSelected: {
    color: '#FFFFFF',
    fontWeight: '600',
  },

  // Uploads

  countBadge: {
    minWidth: 26,
    height: 26,
    paddingHorizontal: 8,
    borderRadius: 13,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },

  countText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '700',
  },

  uploadContainer: {
    flexDirection: 'row',
    gap: 12,
    padding: 12,
    backgroundColor: COLORS.primaryTint,
    borderWidth: 1.5,
    borderColor: COLORS.primaryBorder,
    borderStyle: 'dashed',
    borderRadius: 16,
  },

  galleryButton: {
    flex: 1,
    backgroundColor: COLORS.primary,
    paddingVertical: 18,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },

  galleryIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  galleryText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },

  cameraButton: {
    flex: 1,
    backgroundColor: COLORS.primarySoft,
    paddingVertical: 18,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },

  cameraIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  cameraText: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },

  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },

  emptyText: {
    marginTop: 14,
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.muted,
    textAlign: 'center',
  },

  // Thumbnails

  imageList: {
    alignItems: 'center',
    gap: 12,
    paddingTop: 16,
    paddingBottom: 4,
    paddingRight: 4,
  },

  imageBox: {
    width: 72,
    height: 72,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },

  image: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
  },

  removeButton: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.danger,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  addButton: {
    width: 72,
    height: 72,
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },

  addText: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.primary,
    marginTop: 3,
  },

  // Bottom Save Bar

  bottomContainer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 30 : 20,
    backgroundColor: COLORS.card,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    ...Platform.select({
      ios: {
        shadowColor: '#0E274E',
        shadowOpacity: 0.1,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: -4 },
      },
      android: {
        elevation: 10,
      },
      default: {},
    }),
  },

  saveCaseButton: {
    backgroundColor: COLORS.primaryDark,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
  },

  saveCaseButtonDisabled: {
    opacity: 0.55,
  },

  saveCaseText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.3,
  },

  // ===================================
  // MORPHOMETRY CAMERA STYLES
  // ===================================

  cameraScreen: {
    flex: 1,
    backgroundColor: '#071426',
  },

  cameraHeader: {
    paddingTop: Platform.OS === 'ios' ? 55 : 40,
    paddingHorizontal: 16,
    paddingBottom: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },

  cameraCloseButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#243B58',
    alignItems: 'center',
    justifyContent: 'center',
  },

  cameraHeaderCenter: {
    flex: 1,
    alignItems: 'center',
  },

  cameraTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },

  cameraSubtitle: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 3,
  },

  gridToggleButton: {
    padding: 8,
    borderRadius: 10,
    backgroundColor: '#243B58',
  },

  gridToggle: {
    color: '#93C5FD',
    fontSize: 11,
    fontWeight: '700',
  },

  // Camera Preview

  cameraPreview: {
    flex: 1,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#000000',
  },

  previewImage: {
    width: '100%',
    height: '100%',
  },

  // Grid

gridOverlay: {
  ...StyleSheet.absoluteFill,
},

  gridVerticalLeft: {
    position: 'absolute',
    width: 1,
    height: '100%',
    left: '33.33%',
    backgroundColor: 'rgba(255,255,255,0.4)',
  },

  gridVerticalRight: {
    position: 'absolute',
    width: 1,
    height: '100%',
    left: '66.66%',
    backgroundColor: 'rgba(255,255,255,0.4)',
  },

  gridHorizontalTop: {
    position: 'absolute',
    height: 1,
    width: '100%',
    top: '33.33%',
    backgroundColor: 'rgba(255,255,255,0.4)',
  },

  gridHorizontalBottom: {
    position: 'absolute',
    height: 1,
    width: '100%',
    top: '66.66%',
    backgroundColor: 'rgba(255,255,255,0.4)',
  },

  // Crosshair

  crosshair: {
    position: 'absolute',
    width: 36,
    height: 36,
    top: '50%',
    left: '50%',
    marginLeft: -18,
    marginTop: -18,
    alignItems: 'center',
    justifyContent: 'center',
  },

  crosshairHorizontal: {
    position: 'absolute',
    width: 36,
    height: 1,
    backgroundColor: '#38BDF8',
  },

  crosshairVertical: {
    position: 'absolute',
    height: 36,
    width: 1,
    backgroundColor: '#38BDF8',
  },

  // Preset Indicator

  presetIndicator: {
    position: 'absolute',
    top: 14,
    left: 14,
    backgroundColor: 'rgba(7,20,38,0.8)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },

  presetIndicatorText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },

  // Presets

  presetContainer: {
    padding: 16,
    backgroundColor: '#10233D',
  },

  presetHeading: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 12,
  },

  presetList: {
    alignItems: 'center',
    paddingRight: 8,
  },

  presetButton: {
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 20,
    backgroundColor: '#243B58',
    marginRight: 9,
  },

  presetButtonActive: {
    backgroundColor: '#2563EB',
  },

  presetText: {
    color: '#CBD5E1',
    fontSize: 12,
    fontWeight: '600',
  },

  presetTextActive: {
    color: '#FFFFFF',
  },

  presetDescription: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 12,
    lineHeight: 16,
  },

  // Camera Controls

  cameraControls: {
    minHeight: 115,
    backgroundColor: '#071426',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 30,
    paddingHorizontal: 20,
    paddingBottom: Platform.OS === 'ios' ? 25 : 15,
  },

  captureButton: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 5,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  captureInner: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#FFFFFF',
  },

  captureDisabled: {
    opacity: 0.5,
  },

  retakeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 15,
    borderRadius: 12,
    backgroundColor: '#334155',
  },

  retakeText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },

  usePhotoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 15,
    borderRadius: 12,
    backgroundColor: '#2563EB',
  },

  usePhotoText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },

});
