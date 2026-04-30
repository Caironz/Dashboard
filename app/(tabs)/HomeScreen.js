import React, { useMemo, useState } from 'react';
import {
  Alert,
  SafeAreaView,
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Switch,
  Modal,
  Pressable,
  ActivityIndicator,
  Dimensions,
  Platform,
} from 'react-native';

const { width } = Dimensions.get('window');

const initialStudents = [
  { id: 's1', name: 'John Binas', section: 'Section A', schoolId: '2026-001', active: true },
  { id: 's2', name: 'Aliah Betito', section: 'Section B', schoolId: '2026-014', active: false },
  { id: 's3', name: 'John Lionell Avenilla', section: 'Section A', schoolId: '2026-022', active: true },
];

function FieldLabel({ children }) {
  return <Text style={styles.label}>{children}</Text>;
}

export default function App() {
  const [students, setStudents] = useState(initialStudents);

  const [modalVisible, setModalVisible] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [sectionInput, setSectionInput] = useState('');
  const [schoolIdInput, setSchoolIdInput] = useState('');

  const [isLoading, setIsLoading] = useState(false);

  const modalWidth = width > 820 ? 560 : width > 700 ? 520 : width - 40;

  const canAdd = useMemo(() => {
    return (
      nameInput.trim().length > 0 &&
      sectionInput.trim().length > 0 &&
      schoolIdInput.trim().length > 0
    );
  }, [nameInput, sectionInput, schoolIdInput]);

  const openAddModal = () => {
    setNameInput('');
    setSectionInput('');
    setSchoolIdInput('');
    setModalVisible(true);
  };

  const closeAddModal = () => setModalVisible(false);

  const handleAddStudent = () => {
    if (!canAdd) {
      Alert.alert('Missing Information', 'Please enter student name, section, and school ID.');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      const newStudent = {
        id: `s_${Date.now()}`,
        name: nameInput.trim(),
        section: sectionInput.trim(),
        schoolId: schoolIdInput.trim(),
        active: true,
      };

      setStudents((prev) => [newStudent, ...prev]);
      setIsLoading(false);
      closeAddModal();
      Alert.alert('Saved', 'Student added successfully.');
    }, 350);
  };

  const handleToggleActive = (studentId, nextValue) => {
    setIsLoading(true);
    setTimeout(() => {
      setStudents((prev) =>
        prev.map((s) => (s.id === studentId ? { ...s, active: nextValue } : s))
      );
      setIsLoading(false);
    }, 220);
  };

  const handleDeleteStudent = (studentId) => {
    const runDelete = () => {
      setIsLoading(true);
      setTimeout(() => {
        setStudents((prev) => prev.filter((s) => s.id !== studentId));
        setIsLoading(false);
        Alert.alert('Deleted', 'Student has been removed.');
      }, 220);
    };

    if (Platform.OS === 'web') {
      const ok = window.confirm('Are you sure you want to delete this student?');
      if (ok) runDelete();
      return;
    }

    Alert.alert('Confirm Delete', 'Are you sure you want to delete this student?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: runDelete },
    ]);
  };

  const renderItem = ({ item }) => {
    const badgeStyle = item.active ? styles.badgeActive : styles.badgeInactive;
    const badgeText = item.active ? 'Active' : 'Inactive';

    return (
      <View style={styles.card}>
        <View style={styles.cardTop}>
          <View style={{ flex: 1 }}>
            <Text style={styles.studentName}>{item.name}</Text>

            <View style={styles.metaRow}>
              <Text style={styles.metaKey}>Section:</Text>
              <Text style={styles.metaVal}>{item.section}</Text>
            </View>

            <View style={styles.metaRow}>
              <Text style={styles.metaKey}>School ID:</Text>
              <Text style={styles.metaVal}>{item.schoolId}</Text>
            </View>
          </View>

          <View style={styles.badgeWrap}>
            <View style={[styles.badge, badgeStyle]}>
              <Text style={styles.badgeText}>{badgeText}</Text>
            </View>
          </View>
        </View>

        <View style={styles.cardBottom}>
          <View style={styles.toggleWrap}>
            <Text style={styles.toggleLabel}>Status</Text>
            <Switch
              value={item.active}
              onValueChange={(val) => handleToggleActive(item.id, val)}
              trackColor={{ false: '#d6e7df', true: '#1f7a3a' }}
              thumbColor="#ffffff"
              disabled={isLoading}
            />
          </View>

          <TouchableOpacity
            style={[styles.deleteButton, isLoading && styles.deleteButtonDisabled]}
            onPress={() => handleDeleteStudent(item.id)}
            disabled={isLoading}
          >
            <Text style={styles.deleteButtonText}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.banner}>
        <Text style={styles.bannerTitle}>Student Dashboard</Text>
        <Text style={styles.bannerSubtitle}>Add, toggle status, and delete students.</Text>

        <View style={styles.statsRow}>
          <View style={styles.statPill}>
            <Text style={styles.statValue}>{students.length}</Text>
            <Text style={styles.statLabel}>Students</Text>
          </View>

          <View style={styles.statPillAlt}>
            <Text style={styles.statValue}>{students.filter((s) => s.active).length}</Text>
            <Text style={styles.statLabel}>Active</Text>
          </View>
        </View>
      </View>

      {isLoading ? (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#1f7a3a" />
          <Text style={styles.loadingText}>Working...</Text>
        </View>
      ) : null}

      <View style={styles.content}>
        <FlatList
          data={students}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>No students available</Text>
              <Text style={styles.emptySub}>Tap "Add Student" to create one.</Text>
            </View>
          }
          extraData={students}
        />
      </View>

      <View style={styles.bottomAddBar}>
        <TouchableOpacity
          style={[styles.addButton, isLoading && styles.buttonDisabled]}
          onPress={openAddModal}
          disabled={isLoading}
        >
          <Text style={styles.addButtonIcon}>+</Text>
          <Text style={styles.addButtonText}>Add Student</Text>
        </TouchableOpacity>
      </View>

      <Modal visible={modalVisible} transparent animationType="fade" onRequestClose={closeAddModal}>
        <View style={styles.modalRoot}>
          <Pressable style={styles.modalOverlay} onPress={closeAddModal} />

          <View style={[styles.modalCard, { width: modalWidth }]}>
            <Text style={styles.modalTitle}>Add Student</Text>
            <Text style={styles.modalHint}>All fields are required.</Text>

            <FieldLabel>Student Name</FieldLabel>
            <TextInput
              style={styles.input}
              placeholder="e.g., John Binas"
              placeholderTextColor="#8aa293"
              value={nameInput}
              onChangeText={setNameInput}
              editable={!isLoading}
            />

            <FieldLabel>Section</FieldLabel>
            <TextInput
              style={styles.input}
              placeholder="e.g., Section A"
              placeholderTextColor="#8aa293"
              value={sectionInput}
              onChangeText={setSectionInput}
              editable={!isLoading}
            />

            <FieldLabel>School ID</FieldLabel>
            <TextInput
              style={styles.input}
              placeholder="e.g., 2026-001"
              placeholderTextColor="#8aa293"
              value={schoolIdInput}
              onChangeText={setSchoolIdInput}
              editable={!isLoading}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.cancelBtn, isLoading && styles.buttonDisabled]}
                onPress={closeAddModal}
                disabled={isLoading}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.modalBtn,
                  styles.saveBtn,
                  (!canAdd || isLoading) && styles.saveBtnDisabled,
                ]}
                onPress={handleAddStudent}
                disabled={!canAdd || isLoading}
              >
                <Text style={styles.modalBtnText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#effaf1',
  },

  banner: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 12,
    backgroundColor: '#e9fff1',
    borderBottomWidth: 1,
    borderBottomColor: '#c9ead4',
  },

  bannerTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#136b2e',
    textAlign: 'center',
  },

  bannerSubtitle: {
    marginTop: 6,
    fontSize: 13,
    color: '#2f7d3f',
    textAlign: 'center',
  },

  statsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    marginTop: 10,
  },

  statPill: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#c9ead4',
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 14,
    alignItems: 'center',
    minWidth: 120,
  },

  statPillAlt: {
    backgroundColor: '#dff5e6',
    borderWidth: 1,
    borderColor: '#c9ead4',
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 14,
    alignItems: 'center',
    minWidth: 120,
  },

  statValue: {
    fontSize: 18,
    fontWeight: '900',
    color: '#136b2e',
  },

  statLabel: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: '700',
    color: '#2f7d3f',
  },

  loadingOverlay: {
    position: 'absolute',
    top: 90,
    left: 0,
    right: 0,
    zIndex: 20,
    alignItems: 'center',
    paddingVertical: 12,
  },

  loadingText: {
    marginTop: 8,
    fontSize: 13,
    fontWeight: '800',
    color: '#136b2e',
  },

  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },

  bottomAddBar: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
    backgroundColor: '#effaf1',
    borderTopWidth: 1,
    borderTopColor: '#c9ead4',
  },

  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#1f7a3a',
    paddingVertical: 12,
    borderRadius: 14,
  },

  addButtonIcon: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '900',
  },

  addButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '900',
  },

  buttonDisabled: {
    opacity: 0.6,
  },

  listContent: {
    paddingTop: 4,
    paddingBottom: 90,
  },

  emptyState: {
    marginTop: 40,
    padding: 18,
    borderRadius: 14,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#c9ead4',
    alignItems: 'center',
  },

  emptyTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#136b2e',
  },

  emptySub: {
    marginTop: 6,
    fontSize: 13,
    color: '#3f7f53',
    textAlign: 'center',
  },

  card: {
    backgroundColor: '#136b2e',
    borderWidth: 1,
    borderColor: '#0f5a25',
    borderRadius: 16,
    padding: 14,
    shadowColor: '#0a5a25',
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
    overflow: 'hidden',
  },

  cardTop: {
    flexDirection: 'row',
    gap: 12,
  },

  cardBottom: {
    marginTop: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },

  rowLeft: { flex: 1 },
  rowRight: { justifyContent: 'space-between' },

  studentName: {
    fontSize: 16,
    fontWeight: '900',
    color: '#ffffff',
  },

  metaRow: {
    marginTop: 6,
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },

  metaKey: {
    fontSize: 13,
    fontWeight: '900',
    color: '#d6f5df',
  },

  metaVal: {
    fontSize: 13,
    fontWeight: '700',
    color: '#ffffff',
  },

  badgeWrap: {
    justifyContent: 'flex-start',
  },

  badge: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },

  badgeActive: {
    backgroundColor: '#dff5e6',
    borderColor: '#1f7a3a',
  },

  badgeInactive: {
    backgroundColor: '#eef2f6',
    borderColor: '#aab7c2',
  },

  badgeText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#136b2e',
  },

  toggleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  toggleLabel: {
    fontSize: 12,
    fontWeight: '900',
    color: '#d6f5df',
  },

  switchRow: {
    alignItems: 'flex-end',
    gap: 4,
  },

  switchLabel: {
    fontSize: 12,
    fontWeight: '700',
  },

  deleteButton: {
    backgroundColor: '#ffd9d9',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
  },

  deleteButtonDisabled: {
    opacity: 0.65,
  },

  deleteButtonText: {
    color: '#a12222',
    fontWeight: '900',
    fontSize: 13,
  },

  modalRoot: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 18,
  },

  modalOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },

  modalCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#c9ead4',
    zIndex: 2,
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#136b2e',
    marginBottom: 4,
  },

  modalHint: {
    fontSize: 12,
    color: '#3f7f53',
    fontWeight: '700',
    marginBottom: 12,
  },

  label: {
    fontSize: 12,
    fontWeight: '900',
    color: '#2f7d3f',
    marginBottom: 6,
    marginTop: 10,
  },

  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#b8e4c8',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#136b2e',
  },

  modalButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },

  modalBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },

  cancelBtn: {
    backgroundColor: '#dff5e6',
  },

  cancelBtnText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#136b2e',
  },

  saveBtn: {
    backgroundColor: '#1f7a3a',
  },

  saveBtnDisabled: {
    backgroundColor: '#93c9a3',
  },

  modalBtnText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#fff',
  },
});