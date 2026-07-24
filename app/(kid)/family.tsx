import { HapticTouchableOpacity as TouchableOpacity } from '../../src/components/ui/HapticTouchableOpacity';
import React, { useRef, useState, useEffect } from 'react';
import { View, StyleSheet, Text, ScrollView, Switch, Image } from 'react-native';
import MapView, { Marker, PROVIDER_DEFAULT } from 'react-native-maps';
import { Typography } from '../../src/constants/Typography';
import { useFamilyControllerGetFamilyDetails } from '../../src/api/family-management/family-management';
import { useLiveLocation } from '../../src/hooks/useLiveLocation';
import { useSocket } from '../../src/hooks/useSocket';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Playful Map Style (Candy-style)
const kidMapStyle = [
  { elementType: 'geometry', stylers: [{ color: '#ebe3cd' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#523735' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#f5f1e6' }] },
  { featureType: 'administrative', elementType: 'geometry.stroke', stylers: [{ color: '#c9b2a6' }] },
  { featureType: 'administrative.land_parcel', elementType: 'geometry.stroke', stylers: [{ color: '#dcd2be' }] },
  { featureType: 'administrative.land_parcel', elementType: 'labels.text.fill', stylers: [{ color: '#ae9e90' }] },
  { featureType: 'landscape.natural', elementType: 'geometry', stylers: [{ color: '#dcf1c4' }] },
  { featureType: 'poi', elementType: 'geometry', stylers: [{ color: '#dfd2ae' }] },
  { featureType: 'poi', elementType: 'labels.text.fill', stylers: [{ color: '#93817c' }] },
  { featureType: 'poi.park', elementType: 'geometry.fill', stylers: [{ color: '#a5b076' }] },
  { featureType: 'poi.park', elementType: 'labels.text.fill', stylers: [{ color: '#447530' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#f5f1e6' }] },
  { featureType: 'road.arterial', elementType: 'geometry', stylers: [{ color: '#fdfcf8' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#f8c967' }] },
  { featureType: 'road.highway', elementType: 'geometry.stroke', stylers: [{ color: '#e9bc62' }] },
  { featureType: 'road.highway.controlled_access', elementType: 'geometry', stylers: [{ color: '#e98d58' }] },
  { featureType: 'road.highway.controlled_access', elementType: 'geometry.stroke', stylers: [{ color: '#db8555' }] },
  { featureType: 'road.local', elementType: 'labels.text.fill', stylers: [{ color: '#806b63' }] },
  { featureType: 'transit.line', elementType: 'geometry', stylers: [{ color: '#dfd2ae' }] },
  { featureType: 'transit.line', elementType: 'labels.text.fill', stylers: [{ color: '#8f7d77' }] },
  { featureType: 'transit.line', elementType: 'labels.text.stroke', stylers: [{ color: '#ebe3cd' }] },
  { featureType: 'transit.station', elementType: 'geometry', stylers: [{ color: '#dfd2ae' }] },
  { featureType: 'water', elementType: 'geometry.fill', stylers: [{ color: '#b9d3c2' }] },
  { featureType: 'water', elementType: 'labels.text.fill', stylers: [{ color: '#92998d' }] },
];

export default function FamilyScreen() {
  const mapRef = useRef<MapView>(null);
  const insets = useSafeAreaInsets();
  const [isSharingLocation, setIsSharingLocation] = useState(false);
  const [memberLocations, setMemberLocations] = useState<Record<string, { lat: number; lng: number }>>({});

  // Socket
  const { socket, emitLocation } = useSocket();

  // Location Hook
  const { currentLocation, hasPermission } = useLiveLocation(isSharingLocation, emitLocation);

  // Data
  const { data: familyData } = useFamilyControllerGetFamilyDetails();

  useEffect(() => {
    if (socket) {
      // Listen to other members' locations
      socket.on('location_updated', (data: any) => {
        if (data && data.userId) {
          setMemberLocations((prev) => ({
            ...prev,
            [data.userId]: { lat: data.latitude, lng: data.longitude },
          }));
        }
      });
    }

    return () => {
      if (socket) {
        socket.off('location_updated');
      }
    };
  }, [socket]);

  // Center on member
  const handleMemberPress = (memberId: string) => {
    const loc = memberLocations[memberId];
    if (loc && mapRef.current) {
      mapRef.current.animateToRegion({
        latitude: loc.lat,
        longitude: loc.lng,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      }, 1000);
    }
  };

  return (
    <View style={styles.container}>
      {/* MAP */}
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        provider={PROVIDER_DEFAULT}
        customMapStyle={kidMapStyle}
        initialRegion={{
          latitude: currentLocation?.coords.latitude || 21.028511,
          longitude: currentLocation?.coords.longitude || 105.804817,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
        showsUserLocation={false}
      >
        {/* Render own location if sharing */}
        {isSharingLocation && currentLocation && (
          <Marker
            coordinate={{
              latitude: currentLocation.coords.latitude,
              longitude: currentLocation.coords.longitude,
            }}
            title="Bé (Bạn)"
            pinColor="#10B981"
          />
        )}

        {/* Render other members' locations */}
        {familyData?.members.map((member: any) => {
          const loc = memberLocations[member.id];
          if (!loc) return null;
          return (
            <Marker
              key={member.id}
              coordinate={{
                latitude: loc.lat,
                longitude: loc.lng,
              }}
              title={member.name}
              pinColor="#F59E0B"
            >
              <View style={styles.markerContainer}>
                <Image source={{ uri: member.avatarUrl || 'https://i.pravatar.cc/100' }} style={styles.markerAvatar} />
              </View>
            </Marker>
          );
        })}
      </MapView>

      {/* TOP FLOATING UI */}
      <View style={[styles.topControls, { top: insets.top + 16 }]}>
        <View style={styles.shareToggleContainer}>
          <Text style={styles.shareText}>📍 Chia sẻ vị trí</Text>
          <View style={{ height: 32, justifyContent: 'center' }}>
            <Switch
              value={isSharingLocation}
              onValueChange={setIsSharingLocation}
              trackColor={{ false: '#CBD5E1', true: '#34D399' }}
              thumbColor={isSharingLocation ? '#10B981' : '#F8FAFC'}
              style={{ alignSelf: 'center' }}
            />
          </View>
        </View>

        {/* Chat UI Space */}
        <TouchableOpacity style={styles.chatBtn}>
          <Ionicons name="chatbubble-ellipses-outline" size={24} color="#FFF" />
          <Text style={styles.chatBtnText}>Nhắn tin</Text>
        </TouchableOpacity>
      </View>

      {/* BOTTOM SHEET - CANDY CARDS */}
      <View style={[styles.bottomSheet, { paddingBottom: insets.bottom + 80 }]}>
        <Text style={styles.bottomSheetTitle}>Gia đình của bé 👨‍👩‍👧‍👦</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.membersScroll}>
          {familyData?.members.map((member: any) => (
            <TouchableOpacity
              key={member.id}
              style={styles.candyCard}
              onPress={() => handleMemberPress(member.id)}
            >
              <Image source={{ uri: member.avatarUrl || 'https://i.pravatar.cc/150' }} style={styles.avatar} />
              <Text style={styles.memberName} numberOfLines={1}>{member.name}</Text>
              <Text style={styles.memberRole}>{member.role === 'PARENT' ? 'Bố/Mẹ' : 'Anh/Chị/Em'}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  topControls: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 10,
  },
  shareToggleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    gap: 8,
  },
  shareText: {
    ...Typography.bodyLarge,
    fontWeight: 'bold',
    color: '#475569',
  },
  chatBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F59E0B',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 24,
    shadowColor: '#F59E0B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5,
    gap: 6,
  },
  chatBtnText: {
    ...Typography.bodyLarge,
    fontWeight: 'bold',
    color: '#FFF',
  },
  bottomSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 10,
  },
  bottomSheetTitle: {
    ...Typography.h3,
    color: '#334155',
    marginLeft: 16,
    marginBottom: 12,
  },
  membersScroll: {
    paddingHorizontal: 12,
    gap: 12,
  },
  candyCard: {
    backgroundColor: '#FFF',
    width: 100,
    padding: 12,
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 2,
    borderColor: '#ECFDF5',
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: '#34D399',
  },
  memberName: {
    ...Typography.bodyMedium,
    fontWeight: 'bold',
    color: '#334155',
    textAlign: 'center',
  },
  memberRole: {
    ...Typography.bodySmall,
    color: '#94A3B8',
    textAlign: 'center',
    marginTop: 2,
  },
  markerContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFF',
    padding: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  markerAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
  }
});
