import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { colors } from '@/theme/colors';

interface OtpBoxesProps {
  onComplete: (code: string) => void;
}

export function OtpBoxes({ onComplete }: OtpBoxesProps) {
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const refs = useRef<(TextInput | null)[]>([]);
  const [timeLeft, setTimeLeft] = useState(30);

  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft]);

  useEffect(() => {
    refs.current[0]?.focus();
  }, []);

  const handleChange = (index: number, text: string) => {
    const clean = text.replace(/\D/g, '').slice(-1);
    const nextDigits = [...digits];
    nextDigits[index] = clean;
    setDigits(nextDigits);

    if (clean && index < 5) {
      refs.current[index + 1]?.focus();
    }

    if (nextDigits.every((d) => d !== '')) {
      setTimeout(() => onComplete(nextDigits.join('')), 250);
    }
  };

  const handleKeyPress = (index: number, key: string) => {
    if (key === 'Backspace' && !digits[index] && index > 0) {
      refs.current[index - 1]?.focus();
    }
  };

  const handleResend = () => {
    if (timeLeft > 0) return;
    setTimeLeft(30);
    setDigits(['', '', '', '', '', '']);
    refs.current[0]?.focus();
  };

  return (
    <View style={styles.container}>
      <View style={styles.boxesRow}>
        {digits.map((digit, i) => {
          const isFilled = digit.length > 0;
          return (
            <TextInput
              key={i}
              ref={(ref) => {
                refs.current[i] = ref;
              }}
              value={digit}
              keyboardType="number-pad"
              maxLength={1}
              onChangeText={(text) => handleChange(i, text)}
              onKeyPress={({ nativeEvent }) => handleKeyPress(i, nativeEvent.key)}
              style={[
                styles.box,
                isFilled ? styles.boxFilled : styles.boxEmpty,
              ]}
              textAlign="center"
              selectTextOnFocus
            />
          );
        })}
      </View>

      <TouchableOpacity
        onPress={handleResend}
        disabled={timeLeft > 0}
        activeOpacity={0.7}
      >
        <Text style={styles.resendText}>
          {timeLeft > 0
            ? `Resend code in 0:${String(timeLeft).padStart(2, '0')}`
            : 'Resend code'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  boxesRow: {
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
  },
  box: {
    flex: 1,
    height: 56,
    borderRadius: 16,
    backgroundColor: colors.card,
    fontSize: 22,
    fontWeight: '800',
    color: colors.foreground,
  },
  boxEmpty: {
    borderWidth: 1,
    borderColor: colors.border,
  },
  boxFilled: {
    borderWidth: 2,
    borderColor: colors.coral,
  },
  resendText: {
    marginTop: 20,
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '600',
    color: colors.textMuted,
  },
});
