import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Linking,
  Modal,
  TextInput,
  ActivityIndicator,
  Image,
  Share,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useBroker } from '../../hooks/useBroker';
import { useTheme } from '../../lib/theme';

export default function BrokerScreen() {
  const theme = useTheme();
  const { broker, loading, error, activate, deactivate } = useBroker();
  const [modalVisible, setModalVisible] = useState(false);
  const [codeInput, setCodeInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [inputError, setInputError] = useState<string | null>(null);

  async function handleActivate() {
    if (!codeInput.trim()) {
      setInputError('Please enter a broker code.');
      return;
    }
    setSubmitting(true);
    setInputError(null);
    await activate(codeInput);
    setSubmitting(false);
    if (!error) {
      setModalVisible(false);
      setCodeInput('');
    } else {
      setInputError(error);
    }
  }

  async function handleShare() {
    try {
      await Share.share({
        message: `Check out Nordaux for Canadian mortgage rates and calculators. ${broker ? `https://nordaux.com/get/${broker.code}` : 'https://nordaux.com'}`,
        url: broker ? `https://nordaux.com/get/${broker.code}` : 'https://nordaux.com',
      });
    } catch {
      // ignore
    }
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={[styles.header, { backgroundColor: theme.primary }]}>
          <Text style={styles.headerTitle}>Your Broker</Text>
        </View>

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator color={theme.accent} />
          </View>
        ) : broker ? (
          <View style={styles.content}>
            {broker.headshotUrl ? (
              <Image source={{ uri: broker.headshotUrl }} style={styles.headshot} />
            ) : (
              <View style={[styles.avatarPlaceholder, { backgroundColor: theme.accent }]}>
                <Text style={styles.avatarInitials}>
                  {broker.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
                </Text>
              </View>
            )}

            <Text style={[styles.name, { color: theme.text }]}>{broker.name}</Text>
            <Text style={[styles.title, { color: theme.muted }]}>{broker.title}</Text>
            <Text style={[styles.brokerage, { color: theme.accent }]}>{broker.brokerage}</Text>

            <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <InfoRow label="License #" value={broker.licenseNumber} theme={theme} />
              <TouchableOpacity onPress={() => Linking.openURL(`tel:${broker.phone}`)}>
                <InfoRow label="Phone" value={broker.phone} theme={theme} tappable />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => Linking.openURL(`mailto:${broker.email}`)}>
                <InfoRow label="Email" value={broker.email} theme={theme} tappable last />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              onPress={handleShare}
              style={[styles.btn, { backgroundColor: theme.accent }]}
            >
              <Text style={styles.btnText}>Share this App</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setModalVisible(true)}
              style={[styles.btn, styles.secondaryBtn, { borderColor: theme.border }]}
            >
              <Text style={[styles.btnText, { color: theme.muted }]}>Change Broker Code</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={deactivate} style={styles.removeLink}>
              <Text style={[styles.removeText, { color: theme.muted }]}>Remove broker</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.content}>
            <View style={[styles.defaultCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <Text style={[styles.defaultLogo, { color: theme.primary }]}>NORDAUX</Text>
              <Text style={[styles.defaultTagline, { color: theme.muted }]}>
                Canadian mortgage rates, calculators, and education — in one app.
              </Text>
              <TouchableOpacity
                onPress={() => Linking.openURL('https://nordaux.com')}
                style={[styles.visitBtn, { borderColor: theme.accent }]}
              >
                <Text style={[styles.visitText, { color: theme.accent }]}>Visit nordaux.com</Text>
              </TouchableOpacity>
            </View>

            <Text style={[styles.codePrompt, { color: theme.muted }]}>
              Working with a mortgage broker? Enter their code to see their profile and personalize the app.
            </Text>

            <TouchableOpacity
              onPress={() => setModalVisible(true)}
              style={[styles.btn, { backgroundColor: theme.accent }]}
            >
              <Text style={styles.btnText}>Enter Broker Code</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={handleShare} style={[styles.btn, styles.secondaryBtn, { borderColor: theme.border }]}>
              <Text style={[styles.btnText, { color: theme.muted }]}>Share this App</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* Broker code modal */}
      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.overlay}>
          <View style={[styles.modalSheet, { backgroundColor: theme.surface }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>Enter Broker Code</Text>
            <Text style={[styles.modalSub, { color: theme.muted }]}>
              Your broker will give you their unique code.
            </Text>
            <TextInput
              style={[styles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.bg }]}
              value={codeInput}
              onChangeText={v => { setCodeInput(v); setInputError(null); }}
              placeholder="e.g. MN2026"
              placeholderTextColor={theme.muted}
              autoCapitalize="characters"
              autoCorrect={false}
            />
            {inputError && <Text style={styles.errorText}>{inputError}</Text>}
            <View style={styles.modalBtns}>
              <TouchableOpacity
                onPress={() => { setModalVisible(false); setCodeInput(''); setInputError(null); }}
                style={[styles.modalBtn, { borderColor: theme.border }]}
              >
                <Text style={[styles.modalBtnText, { color: theme.muted }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleActivate}
                disabled={submitting}
                style={[styles.modalBtn, { backgroundColor: theme.accent, flex: 1 }]}
              >
                {submitting
                  ? <ActivityIndicator color="#fff" />
                  : <Text style={[styles.modalBtnText, { color: '#fff' }]}>Activate</Text>
                }
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

function InfoRow({ label, value, theme, tappable = false, last = false }: {
  label: string;
  value: string;
  theme: ReturnType<typeof useTheme>;
  tappable?: boolean;
  last?: boolean;
}) {
  return (
    <View style={[infoStyles.row, !last && { borderBottomWidth: 1, borderBottomColor: theme.border }]}>
      <Text style={[infoStyles.label, { color: theme.muted }]}>{label}</Text>
      <Text style={[infoStyles.value, { color: tappable ? theme.accent : theme.text }]}>{value}</Text>
    </View>
  );
}

const infoStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  label: {
    fontSize: 13,
  },
  value: {
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },
});

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { flexGrow: 1 },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '800',
  },
  content: {
    padding: 20,
    alignItems: 'center',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  headshot: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 16,
    marginTop: 8,
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    marginTop: 8,
  },
  avatarInitials: {
    color: '#fff',
    fontSize: 32,
    fontWeight: '800',
  },
  name: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 4,
    textAlign: 'center',
  },
  title: {
    fontSize: 14,
    marginBottom: 4,
    textAlign: 'center',
  },
  brokerage: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 20,
    textAlign: 'center',
  },
  card: {
    width: '100%',
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 20,
    overflow: 'hidden',
  },
  btn: {
    width: '100%',
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
    marginBottom: 12,
  },
  secondaryBtn: {
    backgroundColor: 'transparent',
    borderWidth: 1,
  },
  btnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
  removeLink: {
    marginTop: 4,
    padding: 8,
  },
  removeText: {
    fontSize: 13,
  },
  defaultCard: {
    width: '100%',
    borderRadius: 12,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 8,
  },
  defaultLogo: {
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 4,
    marginBottom: 10,
  },
  defaultTagline: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 16,
  },
  visitBtn: {
    borderWidth: 1.5,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  visitText: {
    fontWeight: '700',
    fontSize: 14,
  },
  codePrompt: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 20,
  },
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  modalSheet: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    paddingBottom: 36,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 6,
  },
  modalSub: {
    fontSize: 13,
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 14,
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: 12,
  },
  errorText: {
    color: '#EF4444',
    fontSize: 13,
    marginBottom: 12,
  },
  modalBtns: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  modalBtn: {
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    minWidth: 100,
  },
  modalBtnText: {
    fontWeight: '700',
    fontSize: 15,
  },
});
