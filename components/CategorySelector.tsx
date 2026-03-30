import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { categories } from '../constants/categories';
import { colors } from '../constants/colors';

interface CategorySelectorProps {
  selected: string;
  onSelect: (category: string) => void;
}

export function CategorySelector({ selected, onSelect }: CategorySelectorProps) {
  return (
    <View style={styles.container}>
      {categories.map((category) => {
        const isSelected = selected === category;
        return (
          <TouchableOpacity
            key={category}
            onPress={() => onSelect(category)}
            activeOpacity={0.7}
            style={[
              styles.item,
              {
                backgroundColor: isSelected
                  ? 'rgba(167,139,250,0.12)'
                  : 'rgba(255,255,255,0.025)',
                borderColor: isSelected
                  ? 'rgba(167,139,250,0.35)'
                  : 'rgba(255,255,255,0.06)',
              },
            ]}
          >
            <Text
              style={[
                styles.label,
                { color: isSelected ? colors.primaryLight : '#55556A' },
              ]}
            >
              {category}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  item: {
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: 11,
    borderWidth: 1.5,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
  },
});
