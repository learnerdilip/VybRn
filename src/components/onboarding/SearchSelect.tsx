import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { Search } from 'lucide-react-native';
import { colors } from '@/theme/colors';

interface SearchSelectProps {
  options: string[];
  value?: string;
  onPick: (val: string) => void;
  placeholder: string;
}

export function SearchSelect({ options, value, onPick, placeholder }: SearchSelectProps) {
  const [query, setQuery] = useState('');

  const filtered = options.filter((item) =>
    item.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <View style={styles.container}>
      <View style={styles.searchBar}>
        <Search size={18} color={colors.textMuted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          style={styles.input}
          autoCorrect={false}
          autoCapitalize="none"
        />
      </View>

      <ScrollView
        style={styles.listContainer}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {filtered.map((item) => {
          const isSelected = value === item;
          return (
            <TouchableOpacity
              key={item}
              activeOpacity={0.8}
              onPress={() => onPick(item)}
              style={[
                styles.optionItem,
                isSelected ? styles.optionItemSelected : styles.optionItemDefault,
              ]}
            >
              <Text
                style={[
                  styles.optionText,
                  isSelected ? styles.optionTextSelected : styles.optionTextDefault,
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          );
        })}

        {filtered.length === 0 && (
          <Text style={styles.emptyText}>Nothing matching that.</Text>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: 180,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: colors.foreground,
    padding: 0,
  },
  listContainer: {
    flex: 1,
    marginTop: 12,
  },
  listContent: {
    gap: 8,
    paddingBottom: 16,
  },
  optionItem: {
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  optionItemDefault: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  optionItemSelected: {
    backgroundColor: colors.coral,
    shadowColor: colors.coral,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 3,
  },
  optionText: {
    fontSize: 14,
    fontWeight: '600',
  },
  optionTextDefault: {
    color: colors.foreground,
  },
  optionTextSelected: {
    color: colors.white,
    fontWeight: '700',
  },
  emptyText: {
    paddingHorizontal: 4,
    paddingVertical: 16,
    fontSize: 13,
    color: colors.textMuted,
  },
});
