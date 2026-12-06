
import React from 'react';

import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
} from 'react-native';

import {
  Home,
  ClipboardList,
  UserPlus,
  Image as ImageIcon,
  Plus,
} from 'lucide-react-native';

interface CaseRecord {
  id: string;
  name: string;
  ageGender: string;
  procedure: string;
  slides: string[];
  timeAgo: string;
}

interface CaseRecord {
  id: string;
  name: string;
  ageGender: string;
  procedure: string;
  slides: string[];
  timeAgo: string;
}

interface Props {
  cases: CaseRecord[];
  onAddNew: () => void;
  onSelectCase: (item: CaseRecord) => void;
}

export default function WorkspaceScreen({
  cases,
  onAddNew,
  onSelectCase,
}: Props) {
  return (
    <View style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          Pathology Workspace
        </Text>
      </View>

      {/* Case List */}
      <ScrollView
        style={styles.caseList}
        contentContainerStyle={styles.caseContent}
      >
        {cases.length === 0 ? (
          <Text style={styles.emptyText}>
            No cases available. Add your first patient!
          </Text>
        ) : (
          cases.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => onSelectCase(item)}
              style={styles.caseCard}
            >
              <Text style={styles.patientInfo}>
                #{item.id} • {item.name} ({item.ageGender})
              </Text>

              <Text style={styles.procedure}>
                {item.procedure}
              </Text>

              <View style={styles.caseFooter}>
                <ImageIcon size={14} color="#334155" />

                <Text style={styles.footerText}>
                  {item.slides.length} slides
                </Text>

                <Text style={styles.dot}>•</Text>

                <Text style={styles.footerText}>
                  Added {item.timeAgo}
                </Text>
              </View>
            </Pressable>
          ))
        )}
      </ScrollView>

      {/* Floating Add Button */}
      <Pressable
        onPress={onAddNew}
        style={styles.floatingButton}
      >
        <Plus size={24} color="#FFFFFF" strokeWidth={2.5} />
      </Pressable>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <Pressable style={styles.navItem}>
          <Home size={22} color="#94A3B8" />
          <Text style={styles.inactiveNavText}>Home</Text>
        </Pressable>

        <Pressable style={styles.navItem}>
          <ClipboardList size={22} color="#1E4DB7" />
          <Text style={styles.activeNavText}>Cases</Text>
        </Pressable>

        <Pressable
          style={styles.navItem}
          onPress={onAddNew}
        >
          <UserPlus size={22} color="#94A3B8" />
          <Text style={styles.inactiveNavText}>Add Patient</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: {
    backgroundColor: '#1E4DB7',
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 24,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  caseList: { flex: 1 },
  caseContent: {
    padding: 16,
    gap: 14,
    paddingBottom: 100,
  },
  emptyText: {
    textAlign: 'center',
    color: '#64748B',
    fontSize: 14,
    marginTop: 40,
  },
  caseCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#B7C9F0',
    borderRadius: 12,
    padding: 16,
    elevation: 2,
  },
  patientInfo: {
    fontSize: 13,
    fontWeight: '500',
    color: '#334155',
  },
  procedure: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
    marginTop: 7,
    marginBottom: 12,
  },
  caseFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  footerText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  dot: { color: '#94A3B8' },
  floatingButton: {
    position: 'absolute',
    right: 20,
    bottom: 85,
    width: 50,
    height: 50,
    backgroundColor: '#1E4DB7',
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
  },
  bottomNav: {
    height: 65,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  activeNavText: {
    color: '#1E4DB7',
    fontSize: 11,
    fontWeight: '500',
  },
  inactiveNavText: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '500',
  },
});
