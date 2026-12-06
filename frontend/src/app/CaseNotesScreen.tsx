
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { ArrowLeft, Mic } from 'lucide-react-native';

interface CaseDraft {
  name: string;
  age: string;
  gender: string;
  slides: string[];
  notes: string;
}

interface Props {
  draftCase: CaseDraft;
  setDraftCase: React.Dispatch<React.SetStateAction<CaseDraft>>;
  onBack: () => void;
  onComplete: () => void;
}

const SUGGESTED_TAGS = [
  'H&E Stain',
  'Biopsy',
  'Malignant',
  'Benign',
  'Frozen Section',
];

export default function CaseNotesScreen({
  draftCase,
  setDraftCase,
  onBack,
  onComplete,
}: Props) {
  const [isRecording, setIsRecording] = useState(false);

  const handleAddTag = (tag: string) => {
    setDraftCase((prev) => ({
      ...prev,
      notes: prev.notes
        ? `${prev.notes.trimEnd()}, ${tag}`
        : tag,
    }));
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={onBack} style={styles.backButton}>
          <ArrowLeft color="#FFFFFF" size={22} />
        </Pressable>
        <Text style={styles.headerTitle}>Add Case Notes</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.card}>
          <View style={styles.textAreaContainer}>
            <TextInput
              value={draftCase.notes}
              onChangeText={(text) =>
                setDraftCase((prev) => ({
                  ...prev,
                  notes: text,
                }))
              }
              placeholder="Enter gross pathology observations, tissue origin, stain details (e.g., H&E, IHC)..."
              placeholderTextColor="#94A3B8"
              multiline
              textAlignVertical="top"
              style={styles.textArea}
            />

            <Pressable
              onPress={() => setIsRecording((prev) => !prev)}
              style={[
                styles.micButton,
                isRecording && styles.recordingButton,
              ]}
            >
              <Mic
                size={18}
                color={isRecording ? '#DC2626' : '#1E4DB7'}
              />
            </Pressable>
          </View>

          <View style={styles.tagsContainer}>
            <ScrollView
              contentContainerStyle={styles.tags}
              showsVerticalScrollIndicator={false}
            >
              {SUGGESTED_TAGS.map((tag) => (
                <Pressable
                  key={tag}
                  onPress={() => handleAddTag(tag)}
                  style={styles.tag}
                >
                  <Text style={styles.tagText}>{tag}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>

          <Pressable
            onPress={onComplete}
            style={styles.completeButton}
          >
            <Text style={styles.completeText}>
              COMPLETE & SAVE
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: {
    backgroundColor: '#1E4DB7',
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: { marginRight: 14, padding: 4 },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  content: { flex: 1, padding: 16 },
  card: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 18,
    padding: 16,
  },
  textAreaContainer: {
    flex: 1,
    minHeight: 160,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingBottom: 12,
  },
  textArea: {
    flex: 1,
    paddingRight: 40,
    fontSize: 13,
    lineHeight: 21,
    color: '#1E293B',
  },
  micButton: {
    position: 'absolute',
    right: 0,
    top: 0,
    padding: 10,
    borderRadius: 12,
    backgroundColor: '#EFF6FF',
  },
  recordingButton: {
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
  tagsContainer: { paddingTop: 14, maxHeight: 110 },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  tagText: {
    color: '#334155',
    fontSize: 12,
    fontWeight: '500',
  },
  completeButton: {
    backgroundColor: '#1E4DB7',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  completeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
});
