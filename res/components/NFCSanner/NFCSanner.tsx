import React, { useEffect, useState } from 'react';
import {
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

type Props = {
  onScanSuccess: (nfcData: string) => void;
  onScanError: (error: string) => void;
  onInitError?: (error: string) => void;
  isVisible: boolean;
};

const NFCSanner = ({ onScanSuccess, onScanError, isVisible }: Props) => {
  const [cardId, setCardId] = useState('');

  useEffect(() => {
    if (!isVisible) {
      setCardId('');
    }
  }, [isVisible]);

  const handleConfirm = () => {
    const value = cardId.trim();
    if (!value) {
      onScanError('Vui long nhap ma the');
      return;
    }
    onScanSuccess(value);
    setCardId('');
  };

  const handleClose = () => {
    setCardId('');
    onScanError('Nguoi dung dong bo quet the');
  };

  return (
    <Modal transparent animationType="fade" visible={isVisible}>
      <View style={styles.backdrop}>
        <View style={styles.panel}>
          <Text style={styles.title}>Quet the NFC</Text>
          <Text style={styles.desc}>
            Chua tim thay module quet NFC. Tam thoi nhap ma the thu cong.
          </Text>
          <TextInput
            value={cardId}
            onChangeText={setCardId}
            placeholder="Nhap ma the"
            placeholderTextColor="#9CA3AF"
            style={styles.input}
            autoCapitalize="characters"
            autoCorrect={false}
          />

          <View style={styles.row}>
            <TouchableOpacity style={[styles.button, styles.secondary]} onPress={handleClose}>
              <Text style={styles.secondaryText}>Dong</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.button, styles.primary]} onPress={handleConfirm}>
              <Text style={styles.primaryText}>Xac nhan</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  panel: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  desc: {
    marginTop: 8,
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 20,
  },
  input: {
    marginTop: 14,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#111827',
    fontSize: 15,
  },
  row: {
    marginTop: 14,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  button: {
    minWidth: 110,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  secondary: {
    backgroundColor: '#E5E7EB',
  },
  primary: {
    backgroundColor: '#2563EB',
  },
  secondaryText: {
    color: '#111827',
    fontWeight: '600',
  },
  primaryText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});

export default NFCSanner;
