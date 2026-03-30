import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { TestCase } from '../../types';
import { testCaseRepository } from '../../database/testCaseRepository';
import Svg, { Path, Circle } from 'react-native-svg';

interface TestCasePickerProps {
  selectedTC: TestCase | null;
  onSelect: (tc: TestCase | null) => void;
}

export function TestCasePicker({ selectedTC, onSelect }: TestCasePickerProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [testCases, setTestCases] = useState<TestCase[]>([]);
  const [suites, setSuites] = useState<string[]>([]);

  useEffect(() => {
    loadTestCases();
  }, []);

  const loadTestCases = async () => {
    const all = await testCaseRepository.getAll();
    setTestCases(all);
    setSuites([...new Set(all.map((tc) => tc.suite))]);
  };

  const filteredBySuite = (suite: string) => {
    return testCases.filter(
      (tc) =>
        tc.suite === suite &&
        (search === '' ||
          tc.id.toLowerCase().includes(search.toLowerCase()) ||
          tc.name.includes(search))
    );
  };

  if (selectedTC) {
    return (
      <View style={styles.selectedCard}>
        <View style={styles.failBadge}>
          <Text style={styles.failText}>
            {selectedTC.status === 'fail' ? 'FAIL' : selectedTC.status.toUpperCase()}
          </Text>
        </View>
        <View style={styles.selectedInfo}>
          <View style={styles.idRow}>
            <Text style={styles.tcId}>{selectedTC.id}</Text>
            <View style={styles.priorityBadge}>
              <Text style={styles.priorityText}>{selectedTC.priority}</Text>
            </View>
          </View>
          <Text style={styles.tcName}>{selectedTC.name}</Text>
          <Text style={styles.tcMeta}>
            {selectedTC.suite} · {selectedTC.steps}단계
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => {
            onSelect(null);
            setOpen(false);
          }}
          style={styles.clearButton}
        >
          <Svg width={14} height={14} viewBox="0 0 24 24">
            <Path
              d="M18 6L6 18M6 6l12 12"
              stroke="#55556A"
              strokeWidth={2}
              strokeLinecap="round"
            />
          </Svg>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View>
      {/* Picker button */}
      <TouchableOpacity
        style={styles.pickerButton}
        onPress={() => setOpen(!open)}
        activeOpacity={0.7}
      >
        <View style={styles.pickerIcon}>
          <Text style={{ fontSize: 14 }}>🧪</Text>
        </View>
        <Text style={styles.pickerPlaceholder}>테스트 케이스를 선택하세요</Text>
        <Svg
          width={14}
          height={14}
          viewBox="0 0 24 24"
          style={{ transform: [{ rotate: open ? '180deg' : '0deg' }] }}
        >
          <Path d="M6 9l6 6 6-6" stroke="#55556A" strokeWidth={2} fill="none" />
        </Svg>
      </TouchableOpacity>

      {/* Dropdown */}
      {open && (
        <View style={styles.dropdown}>
          {/* Search */}
          <View style={styles.searchContainer}>
            <View style={styles.searchBox}>
              <Svg width={13} height={13} viewBox="0 0 24 24" fill="none">
                <Circle cx={11} cy={11} r={8} stroke="#44445A" strokeWidth={2} />
                <Path d="M21 21l-4.35-4.35" stroke="#44445A" strokeWidth={2} />
              </Svg>
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="TC ID 또는 이름 검색..."
                placeholderTextColor="#44445A"
                style={styles.searchInput}
              />
            </View>
          </View>

          {/* TC List grouped by suite */}
          <ScrollView style={styles.tcList}>
            {suites.map((suite) => {
              const items = filteredBySuite(suite);
              if (items.length === 0) return null;
              return (
                <View key={suite}>
                  <Text style={styles.suiteHeader}>{suite}</Text>
                  {items.map((tc) => (
                    <TouchableOpacity
                      key={tc.id}
                      onPress={() => {
                        onSelect(tc);
                        setOpen(false);
                        setSearch('');
                      }}
                      style={styles.tcRow}
                      activeOpacity={0.7}
                    >
                      <View
                        style={[
                          styles.tcStatusIcon,
                          {
                            backgroundColor:
                              tc.status === 'fail'
                                ? 'rgba(255,59,92,0.12)'
                                : 'rgba(78,205,196,0.12)',
                          },
                        ]}
                      >
                        <Text
                          style={{
                            fontSize: 9,
                            fontWeight: '800',
                            color: tc.status === 'fail' ? '#FF3B5C' : '#4ECDC4',
                          }}
                        >
                          {tc.status === 'fail' ? '✗' : '✓'}
                        </Text>
                      </View>
                      <View style={styles.tcRowInfo}>
                        <View style={styles.tcRowIdRow}>
                          <Text style={styles.tcRowId}>{tc.id}</Text>
                          <View style={styles.tcRowPriority}>
                            <Text style={styles.tcRowPriorityText}>
                              {tc.priority}
                            </Text>
                          </View>
                        </View>
                        <Text style={styles.tcRowName}>{tc.name}</Text>
                      </View>
                      <Text style={styles.tcRowSteps}>{tc.steps}단계</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              );
            })}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  selectedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 11,
    paddingHorizontal: 14,
    borderRadius: 13,
    backgroundColor: 'rgba(255,210,63,0.06)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,210,63,0.2)',
  },
  failBadge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: 'rgba(255,59,92,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  failText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FF3B5C',
  },
  selectedInfo: {
    flex: 1,
  },
  idRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  tcId: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFD23F',
  },
  priorityBadge: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 5,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  priorityText: {
    fontSize: 9,
    fontWeight: '600',
    color: '#8B8BA0',
  },
  tcName: {
    fontSize: 11,
    color: '#ccc',
    marginTop: 2,
    fontWeight: '600',
  },
  tcMeta: {
    fontSize: 10,
    color: '#55556A',
    marginTop: 1,
  },
  clearButton: {
    padding: 4,
  },
  pickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 13,
    paddingHorizontal: 14,
    borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.035)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.07)',
  },
  pickerIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: 'rgba(255,210,63,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickerPlaceholder: {
    fontSize: 13,
    color: '#55556A',
    flex: 1,
  },
  dropdown: {
    marginTop: 8,
    borderRadius: 13,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    backgroundColor: 'rgba(9,9,15,0.98)',
  },
  searchContainer: {
    padding: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  searchInput: {
    flex: 1,
    fontSize: 12,
    color: '#E8E6F0',
    padding: 0,
  },
  tcList: {
    maxHeight: 220,
  },
  suiteHeader: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    fontSize: 10,
    fontWeight: '700',
    color: '#44445A',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  tcRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.03)',
  },
  tcStatusIcon: {
    width: 24,
    height: 24,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tcRowInfo: {
    flex: 1,
  },
  tcRowIdRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  tcRowId: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FFD23F',
  },
  tcRowPriority: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  tcRowPriorityText: {
    fontSize: 9,
    fontWeight: '600',
    color: '#6B6B80',
  },
  tcRowName: {
    fontSize: 11,
    color: '#aaa',
    marginTop: 1,
  },
  tcRowSteps: {
    fontSize: 10,
    color: '#44445A',
  },
});
