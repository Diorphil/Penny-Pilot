import { Ionicons } from '@expo/vector-icons'; 
import * as ImagePicker from 'expo-image-picker'; 
import { useCallback, useEffect, useState } from 'react'; 
import { AppState, Image, Linking, StyleSheet, Text, View } from 'react-native'; 
import { useTheme } from '@/context/ThemeContext'; 
import type { ReceiptPhoto } from '@/context/FinanceContext'; 
import { Button } from './Button'; 
 
type PermissionState = 'unknown' | 'granted' | 'denied'; 
 
type Props = { 
  photo: ReceiptPhoto | null; 
  onChange: (photo: ReceiptPhoto | null) => void; 
}; 
 
/** 
 * The camera feature. The permission flow follows Phase 2, Part A, Question 4: 
 * the camera is only asked for when the user taps the button, a refusal never 
 * blocks saving, and the status is checked again when the app comes back. 
 */ 
export function ReceiptPicker({ photo, onChange }: Props) { 
  const { colors } = useTheme(); 
  const [permission, setPermission] = useState<PermissionState>('unknown'); 
  const [message, setMessage] = useState<string | null>(null); 
 
  // Check (without asking) whether the camera is already allowed or refused. 
  const checkPermission = useCallback(async () => { 
    try { 
      const result = await ImagePicker.getCameraPermissionsAsync(); 
      if (result.granted) setPermission('granted'); 
      else if (result.status === 'denied') setPermission('denied'); 
      else setPermission('unknown'); 
    } catch { 
      setPermission('unknown'); 
    } 
  }, []); 
 
  useEffect(() => { 
    void checkPermission(); 
    // Situation 7: the user may change the permission in phone Settings and come back. 
    const sub = AppState.addEventListener('change', (state) => { 
      if (state === 'active') void checkPermission(); 
    }); 
    return () => sub.remove(); 
  }, [checkPermission]); 
 
  const takePhoto = useCallback(async () => { 
    setMessage(null); 
    try { 
      let granted = permission === 'granted'; 
      if (!granted) { 
        const result = await ImagePicker.requestCameraPermissionsAsync(); 
        granted = result.granted; 
        setPermission(result.granted ? 'granted' : 'denied'); 
      } 
      if (!granted) return; // refused: the notice below explains, saving still works 
 
      const result = await ImagePicker.launchCameraAsync({ 
        mediaTypes: ['images'], 
        quality: 0.5, 
        base64: true, 
      }); 
      if (result.canceled) return; // closed the camera without a photo: no change, no error 
 
      const asset = result.assets[0]; 
      if (!asset?.base64) { 
        setMessage('The photo could not be read. Please try again.'); 
        return; 
      } 
      onChange({ uri: asset.uri, base64: asset.base64 }); 
    } catch { 
      setMessage('The camera could not be opened. You can still save without a receipt photo.'); 
    } 
  }, [permission, onChange]); 
 
  return ( 
    <View style={styles.wrap}> 
      <Text style={[styles.label, { color: colors.text }]}>Receipt (optional)</Text> 
 
      {photo ? ( 
        <View style={[styles.preview, { backgroundColor: colors.card, borderColor: colors.border }]}> 
          <Image 
            source={{ uri: photo.uri }} 
            style={styles.thumb} 
            accessibilityLabel="Receipt photo preview" 
          /> 
          <View style={styles.previewText}> 
            <Text style={[styles.attached, { color: colors.text }]}>Receipt photo</Text> 
            <Text style={{ color: colors.textSecondary, fontSize: 13 }}>Attached</Text> 
          </View> 
          <View style={styles.previewButtons}> 
            <Button title="Retake" variant="outline" onPress={takePhoto} /> 
            <Button title="Remove" variant="danger" onPress={() => onChange(null)} /> 
          </View> 
        </View> 
      ) : permission === 'denied' ? ( 
        <View style={[styles.notice, { backgroundColor: colors.warningBg, borderColor: colors.warning }]}> 
          <View style={styles.noticeRow}> 
            <Ionicons name="videocam-off-outline" size={20} color={colors.warning} /> 
            <Text style={[styles.noticeText, { color: colors.text }]}> 
              Camera is off. This transaction will be saved without a receipt photo. 
            </Text> 
          </View> 
          <Text style={[styles.noticeSub, { color: colors.textSecondary }]}> 
            You can turn the camera on in your phone's Settings. 
          </Text> 
          <Button title="Open Settings" variant="outline" onPress={() => void Linking.openSettings()} /> 
        </View> 
      ) : ( 
        <> 
          <Text style={[styles.helper, { color: colors.textSecondary }]}> 
            We use the camera only to take a photo of your receipt. 
          </Text> 
          <Button title="Take Receipt Photo" variant="outline" onPress={takePhoto} /> 
        </> 
      )} 
 
      {message ? <Text style={[styles.error, { color: colors.expense }]}>{message}</Text> : null} 
    </View> 
  ); 
} 
 
const styles = StyleSheet.create({ 
  wrap: { marginBottom: 18 }, 
  label: { fontSize: 15, fontWeight: '600', marginBottom: 4 }, 
  helper: { fontSize: 13, marginBottom: 8 }, 
  preview: { borderWidth: 1, borderRadius: 12, padding: 12, gap: 10 }, 
  thumb: { width: '100%', height: 140, borderRadius: 8 }, 
  previewText: { gap: 2 }, 
  attached: { fontSize: 15, fontWeight: '600' }, 
  previewButtons: { gap: 8 }, 
  notice: { borderWidth: 1, borderRadius: 12, padding: 12, gap: 8 }, 
  noticeRow: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' }, 
  noticeText: { flex: 1, fontSize: 14 }, 
  noticeSub: { fontSize: 13 }, 
  error: { fontSize: 13, marginTop: 8 }, 
}); 