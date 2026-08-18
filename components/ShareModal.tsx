import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { submitCalculationLead } from '../lib/api';
import { LeadPayload } from '../types';
import { useTheme } from '../lib/theme';

interface Props {
  visible: boolean;
  onClose: () => void;
  calculatorType: string;
  inputs: Record<string, unknown>;
  results: Record<string, unknown>;
  brokerCode?: string;
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export default function ShareModal({ visible, onClose, calculatorType, inputs, results, brokerCode }: Props) {
  const theme = useTheme();
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleClose() {
    setEmail('');
    setSent(false);
    setError(null);
    onClose();
  }

  async function handleSend() {
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    setSending(true);
    setError(null);
    try {
      const payload: LeadPayload = {
        brokerCode,
        clientEmail: email,
        calculatorType,
        inputs,
        results,
      };
      await submitCalculationLead(payload);
      setSent(true);
    } catch {
      setError('Failed to send. Please try again.');
    } finally {
      setSending(false);
    }
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={handleClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.overlay}>
        <View style={[styles.sheet, { backgroundColor: theme.surface }]}>
          <Text style={[styles.heading, { color: theme.text }]}>Share with Client</Text>

          {sent ? (
            <View style={styles.sentBox}>
              <Text style={styles.sentIcon}>✅</Text>
              <Text style={[styles.sentText, { color: theme.text }]}>Sent to {email}</Text>
              <Text style={[styles.sentSub, { color: theme.muted }]}>
                Your client will receive the calculation results by email.
              </Text>
              <TouchableOpacity onPress={handleClose} style={[styles.btn, { backgroundColor: theme.accent }]}>
                <Text style={styles.btnText}>Done</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <Text style={[styles.label, { color: theme.muted }]}>Client's email address</Text>
              <TextInput
                style={[styles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.bg }]}
                value={email}
                onChangeText={setEmail}
                placeholder="client@example.com"
                placeholderTextColor={theme.muted}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />

              <View style={[styles.preview, { backgroundColor: theme.bg, borderColor: theme.border }]}>
                <Text style={[styles.previewLabel, { color: theme.muted }]}>WHAT WILL BE SENT</Text>
                <Text style={[styles.previewText, { color: theme.text }]}>
                  Calculator: {calculatorType.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
                </Text>
                {Object.entries(results).slice(0, 3).map(([k, v]) => (
                  <Text key={k} style={[styles.previewText, { color: theme.muted }]}>
                    {k.replace(/([A-Z])/g, ' $1').trim()}: {String(v)}
                  </Text>
                ))}
              </View>

              {error && <Text style={styles.errorText}>{error}</Text>}

              <View style={styles.buttons}>
                <TouchableOpacity
                  onPress={handleClose}
                  style={[styles.btn, styles.cancelBtn, { borderColor: theme.border }]}
                >
                  <Text style={[styles.btnText, { color: theme.muted }]}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleSend}
                  disabled={sending}
                  style={[styles.btn, { backgroundColor: theme.accent, flex: 1 }]}
                >
                  {sending ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.btnText}>Send</Text>
                  )}
                </TouchableOpacity>
              </View>
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  sheet: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    paddingBottom: 36,
  },
  heading: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 20,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 14,
    fontSize: 15,
    marginBottom: 16,
  },
  preview: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 12,
    marginBottom: 16,
  },
  previewLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  previewText: {
    fontSize: 13,
    marginBottom: 2,
  },
  errorText: {
    color: '#EF4444',
    fontSize: 13,
    marginBottom: 12,
  },
  buttons: {
    flexDirection: 'row',
    gap: 10,
  },
  btn: {
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 100,
  },
  cancelBtn: {
    borderWidth: 1,
    backgroundColor: 'transparent',
  },
  btnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
  sentBox: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  sentIcon: {
    fontSize: 40,
    marginBottom: 12,
  },
  sentText: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 6,
  },
  sentSub: {
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 19,
  },
});
